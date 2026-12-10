// API uçlarının işi: isteği doğrula, jetonu aç, kuralı uygula, yeni jetonla yanıtla.
// Bağımlılıklar (katalog, depo, anahtar, saat) dışarıdan verilir; testler sahtelerini kullanır.
import { createHmac, webcrypto } from 'node:crypto';
import { LANGS, isValidSelection } from '../public/src/topics.js';
import { DAILY_TIME_ZONE, dayKey } from '../public/src/dates.js';
import { endpoint, readJson, pick, oneOf, optional, json, fail, clientIp } from './http.js';
import { AI_ID } from './ai/validate.js';
import { createRound, answer, useJoker, currentQuestion, timeLimit } from './quiz.js';
import { seal, open, TOKEN_TTL_MS } from './token.js';
import { makeRef, parseRef, toPublic } from './questions.js';
import { mulberry32, randomInt, shuffle } from './random.js';


export const ROUND_SIZE = 10;

// Günün sorusu herkes için aynı havuzdan, aynı tohumla seçilir: genel kültür, kolay.
const DAILY_SELECTION = { area: 'general', topic: 'general', difficulty: 'easy' };

const isString = (value) => typeof value === 'string';
const isChoice = (value) => value === null || Number.isInteger(value) || Array.isArray(value);
// Tarayıcının bu seçimde daha önce gördüğü soru kimlikleri (en fazla 50); tekrar sorulmamaları için.
export const MAX_SEEN = 50;
const isSeenList = (value) =>
  Array.isArray(value) &&
  value.length <= MAX_SEEN &&
  value.every((id) => typeof id === 'string' && id.length <= 80 && !id.includes('~'));

// "Hatalarım" turu için 1-10 soru kimliği; biçim ayrıntısını katalog doğrular.
const isIdList = (value) =>
  Array.isArray(value) &&
  value.length >= 1 &&
  value.length <= ROUND_SIZE &&
  value.every((id) => typeof id === 'string' && id.length <= 80 && !id.includes('~'));

// Her istek için tahmin edilemez bir tohum.
function secureRandom() {
  return mulberry32(webcrypto.getRandomValues(new Uint32Array(1))[0]);
}

// Günün sorusunun tohumu. Sadece tarihten üretilseydi, soru bankası ve kod açık olduğu için
// herkes yarının sorusunu ve cevabını kendi bilgisayarında hesaplayabilirdi. Tohum sunucudaki
// gizli anahtarla HMAC'lenir: aynı gün herkese aynı soru gelir ama anahtarı bilmeyen tahmin edemez.
// Jeton anahtarı doğrudan kullanılmaz; önce bu işe özel bir alt anahtar türetilir.
// Not: QUIZ_TOKEN_KEY değişirse o günün sorusu da değişir.
export function dailySeed(key, date) {
  const dailyKey = createHmac('sha256', key).update('daily-seed').digest();
  return createHmac('sha256', dailyKey).update(`daily:${date}`).digest().readUInt32BE(0);
}

// Bir IP'den saatte en fazla bu kadar soru bildirimi (havuzu boşaltmaya çalışan biri sınırlı kalsın)
export const REPORT_LIMIT = 10;
const HOUR_MS = 60 * 60 * 1000;

export function createApi({ catalog, getStore, getKey, aiPool = null, now = Date.now, newRandom = secureRandom }) {
  // Sıradaki sorunun tarayıcıya gidecek hâli: cevap ve açıklama yok.
  async function questionView(state, lang) {
    const question = await catalog.resolve(currentQuestion(state).ref, lang);
    return {
      ...toPublic(question),
      index: state.index,
      total: state.questions.length,
      timeLimit: timeLimit(state),
      removed: state.removed,
    };
  }

  async function withQuestion(state, lang, extra = {}) {
    return json({
      ...extra,
      score: state.score,
      token: seal({ lang, state }, getKey(), now()),
      question: await questionView(state, lang),
    });
  }

  // Jetonun kimliğini "kullanıldı" diye kaydeder; daha önce kullanılmışsa false.
  function claim(store, jti) {
    return store.claim(`jti:${jti}`, TOKEN_TTL_MS);
  }

  // Ref'lerden turun durumunu kurar: jetona sadece ref, tip, doğru cevap ve şık sayısı girer.
  async function roundOf(refs, lang, options) {
    const questions = await Promise.all(refs.map((ref) => catalog.resolve(ref, lang)));
    const slots = questions.map(({ ref, type, answer, size }) => ({ ref, type, answer, size }));
    return createRound(slots, now(), options);
  }

  async function startRound(request) {
    const body = await readJson(request);
    const input = body && pick(body, {
      area: isString,
      topic: isString,
      difficulty: isString,
      lang: oneOf(...LANGS),
      seen: optional(isSeenList),
    });
    if (!input || !isValidSelection(input)) return fail(400, 'bad_request');

    const seen = input.seen ?? [];
    const refs = await catalog.pick(input, newRandom(), ROUND_SIZE, seen);
    if (refs.length === 0) return fail(404, 'no_questions');
    // Görülmemiş soru yetmediyse eskiler tekrar kullanıldı: tarayıcı listesini sıfırlar.
    const recycled = refs.some((ref) => seen.includes(parseRef(ref).id));
    return withQuestion(await roundOf(refs, input.lang), input.lang, { recycled });
  }

  // Tarihten ve gizli anahtardan üretilen tohum sayesinde aynı gün herkes aynı soruyu (aynı şık sırasıyla) görür.
  async function startDaily(request) {
    const body = await readJson(request);
    const input = body && pick(body, { lang: oneOf(...LANGS) });
    if (!input) return fail(400, 'bad_request');

    const date = dayKey(new Date(now()), DAILY_TIME_ZONE);
    // Havuz soruları gece değişebildiği için günün sorusuna girmez (herkes aynı soruyu görsün)
    const refs = await catalog.pick(DAILY_SELECTION, mulberry32(dailySeed(getKey(), date)), 1, [], { aiCount: 0 });
    if (refs.length === 0) return fail(404, 'no_questions');
    return withQuestion(await roundOf(refs, input.lang, { jokers: false }), input.lang, { date });
  }

  // Tarayıcının sakladığı yanlış soruları yeni tohumlarla tekrar sorar. Bilinmeyen kimlikler atlanır.
  async function startReview(request) {
    const body = await readJson(request);
    const input = body && pick(body, { ids: isIdList, lang: oneOf(...LANGS) });
    if (!input) return fail(400, 'bad_request');

    const random = newRandom();
    const refs = [];
    for (const id of new Set(input.ids)) {
      const ref = makeRef(id, randomInt(random, 0, 0xffffffff));
      if (await catalog.resolve(ref, input.lang)) refs.push(ref);
    }
    if (refs.length === 0) return fail(404, 'no_questions');
    return withQuestion(await roundOf(shuffle(random, refs), input.lang), input.lang);
  }


  async function answerQuestion(request, store) {
    const body = await readJson(request);
    const input = body && pick(body, { token: isString, choice: isChoice });
    if (!input) return fail(400, 'bad_request');

    const opened = open(input.token, getKey(), now());
    if (!opened) return fail(400, 'invalid_token');
    const { state, lang } = opened.data;

    const next = answer(state, input.choice, now());
    if (next === state) return fail(400, 'bad_request');
    if (!(await claim(store, opened.jti))) return fail(409, 'already_used');

    const result = next.results.at(-1);
    const question = await catalog.resolve(result.ref, lang);
    const reveal = {
      id: question.id,
      correct: result.correct,
      timedOut: result.timedOut,
      points: result.points,
      answer: question.answer,
      explain: question.explain,
    };

    if (next.finished) {
      const correct = next.results.filter((item) => item.correct).length;
      return json({ result: reveal, score: next.score, summary: { score: next.score, correct, total: next.questions.length } });
    }
    return withQuestion(next, lang, { result: reveal });
  }

  async function playJoker(request, store) {
    const body = await readJson(request);
    const input = body && pick(body, { token: isString, kind: oneOf('fifty', 'time') });
    if (!input) return fail(400, 'bad_request');

    const opened = open(input.token, getKey(), now());
    if (!opened) return fail(400, 'invalid_token');
    const { state, lang } = opened.data;

    const next = useJoker(state, input.kind, now(), newRandom());
    if (next === state) return fail(400, 'bad_request');
    if (!(await claim(store, opened.jti))) return fail(409, 'already_used');

    return json({
      token: seal({ lang, state: next }, getKey(), now()),
      removed: next.removed,
      timeLimit: timeLimit(next),
    });
  }

  // "Hatalı soru bildir": yapay zekâ sorusu havuzdan gizlenir. Sonuç her zaman aynı yanıtla döner;
  // soru var mı yok mu dışarıdan anlaşılmaz.
  async function reportQuestion(request, store) {
    const body = await readJson(request);
    const input = body && pick(body, { id: (value) => typeof value === 'string' && AI_ID.test(value) });
    if (!input) return fail(400, 'bad_request');
    if ((await store.hit(`report:${clientIp(request)}`, HOUR_MS)) > REPORT_LIMIT) return fail(429, 'rate_limited');
    if (aiPool) await aiPool.hide(input.id);
    return json({ ok: true });
  }

  return {
    round: endpoint(startRound, { getStore }),
    // Günün sorusu portfolyoda da oynanır: bu iki uç CROSS_ORIGINS listesine açıktır.
    daily: endpoint(startDaily, { getStore, cors: true }),
    review: endpoint(startReview, { getStore }),
    answer: endpoint(answerQuestion, { getStore, cors: true }),
    joker: endpoint(playJoker, { getStore }),
    report: endpoint(reportQuestion, { getStore }),
  };
}