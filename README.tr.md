# Bilgi Yarışması (Quiz App)

[English](README.md) | **Türkçe**

Bilgini test edebileceğin ya da arkadaşlarınla telefonlarınızda birlikte oynayabileceğin ücretsiz bir online bilgi yarışması:
- Kategoriye göre kolay, orta ve zor sorular, ayrıca yazılım alanı.
- Arkadaşlarınla oyna: bir oda kur, kodu paylaş; herkes aynı soruyu aynı anda cevaplasın.
- Herkese aynı gelen günün sorusu.
- Gerçek veriden üretilen binlerce soru ve ikinci bir modelle denetlenen yapay zekâ soruları.

Cevaplar, sen cevaplamadan önce tarayıcıya hiç gelmez. Bu yüzden geliştirici araçlarını açarak hile yapılamaz.

**Canlı demo:** [quiz.miracdeprem.com](https://quiz.miracdeprem.com)

![Cevaplandıktan sonra açıklamasıyla bir JavaScript kod sorusu](docs/screenshot-code.png)

## Özellikler

- **Kategoriler ve üç zorluk:** Bir kategori kartı seçilir, ardından Kolay, Orta ya da Zor.
  - **Genel:** Tarih, Coğrafya, Fen Bilimleri, Matematik, Edebiyat ve Sanat, Spor, Sinema ve Müzik, Genel Kültür ya da hepsi karışık.
  - **Yazılım:** Kodlamaya Giriş, Algoritmalar, HTML ve CSS, Python, JavaScript, SQL, Git, Web Güvenliği ve C# ya da hepsi karışık.
- **Üç kaynaktan sorular:**
  - **Elle yazılmış 796 soruluk banka:** Türkçe ve İngilizce, her birinde kısa bir açıklama var. "Bu kod ne yazdırır?" sorularının hepsi, kod gerçekten Python, Node.js ya da .NET ile çalıştırılarak doğrulandı.
  - **Gerçek veriden üretilen sorular:** Şablonlar kişilerden ve nehirlerden (Wikidata), 129 ülkeden, dağlardan, ünlü eserlerden, kimyasal elementlerden, Dünya Kupaları ve Olimpiyatlardan, tarihî olaylardan ve buluşlardan yeni sorular kurar. Matematik soruları her seferinde yeni sayılarla gelir. Yanlış şıklar her zaman aynı türden seçilir; iki şıkkın birden doğru olabileceği soru hiç kurulmaz.
  - **Her gece büyüyen yapay zekâ soru havuzu:** Bir Vercel cron görevi Gemini'den Türkçe ve İngilizce yeni sorular ister. Her soru önce biçim denetiminden geçer (dört farklı şık, "hepsi/hiçbiri" yok, cevap soruda geçmiyor, Türkçe karakterler doğru); sonra ikinci bir model (Groq) soruyu cevabı görmeden çözer, doğru, tek anlamlı ve iyi çevrilmiş olup olmadığına karar verir. Sadece her denetimden geçen soru havuza girer. Bir tura en fazla 3 tanesi girer; etiketlidir ve "Bildir" düğmesi hatalı soruyu kaldırır.
- **Dört soru tipi:**
  - Çoktan seçmeli.
  - Bayrak sorusu.
  - Kronolojik sıralama: sürükle-bırak ya da ↑/↓ düğmeleriyle.
  - "Bu kod ne yazdırır?"
- **10 soruluk turlar:**
  - Süre ve hız bonusu.
  - İki joker: 50:50 ve +10 saniye.
  - Her sorudan sonra doğru cevap ve açıklama; turun sonunda bütün soruların özeti.
- **Her kategori ve zorluğun kendi adresi:** örneğin [/matematik/kolay](https://quiz.miracdeprem.com/matematik/kolay) ya da [/python/zor](https://quiz.miracdeprem.com/python/zor) yarışmayı o seçimle açar; Türkçe ya da İngilizce (`?lang=en`). Okul seviyelerini kullanan ilk sürümün adresleri karşılık gelen zorluğa yönlendirilir.
- **Tekrar yok:** Bir konuda gördüğün sorular, havuz bitene kadar tekrar sorulmaz.
- **Günün sorusu:** Herkese aynı soru, günde bir deneme. Sonuç WhatsApp, X, LinkedIn, Telegram, Facebook ya da Instagram'da paylaşılabilir veya kopyalanabilir.
- **İlerleme** (hepsi kendi tarayıcında saklanır):
  - Günlük seri.
  - Başarı istatistikleri ve kategori-zorluk başına en iyi puan; kategori kartlarında görünür.
  - 11 rozet.
  - Yanlış yaptığın soruları doğru cevaplayana kadar tekrar soran **"Hatalarım"** turu.
- **Türkçe ve İngilizce**, TV yarışma stüdyosundan gelen sade bir görünüm: tek renk sahne bandı, ampullerden oluşan süre sayacı; renk yalnızca doğru ve yanlış cevapta kullanılıyor.
- **Erişilebilir:**
  - Cevap için 1-4 tuşları, devam için Enter.
  - Ekran okuyucu duyuruları.
  - "Hareketi azalt" ayarına uyar.
- **Arkadaşlarınla oyna:** Bir oda kurulur, 6 haneli kod ya da link paylaşılır; herkes aynı soruyu aynı anda kendi telefonunda cevaplar.
  - Oda kuran her şeyi kurarken seçer: soru sayısı, soru başına süre ya da süresiz, elle ya da kendiliğinden geçiş, sorunun telefonlarda görünüp görünmeyeceği (ya da sınıf için sadece şekilli cevap düğmeleri), doğru cevabın telefonlarda gösterilmesi, her sorudan sonra sıralama, hız bonusu, kendisinin de oynayıp oynamayacağı ve geç katılım.
  - Oyun sırasında moderatör duraklatabilir, soruyu atlayabilir, sonucu erken gösterebilir, oyunu bitirebilir ve oyuncu çıkarabilir.
  - Cevaplar sonuç gösterilene kadar telefonlara hiç gitmez; puanı sunucu hesaplar.
- **Geri bildirim:** Küçük bir düğme; ad (isteğe bağlı), e-posta ya da telefon ve mesaj içeren formu açar. Mesaj portfolyo sitem üzerinden doğrudan bana ulaşır.

## Hile nasıl önleniyor

Yarışmanın tamamı sunucuda (Vercel Functions) çalışıyor.

| Ne | Nasıl |
|---|---|
| Cevaplar | Soru bankası, yayınlanmayan bir klasörde duruyor. Tarayıcıya her seferinde tek soru, cevabı olmadan gidiyor. |
| Tur durumu | **AES-256-GCM** ile şifrelenmiş bir jetonda tutuluyor. Tarayıcı jetonu saklıyor ama ne okuyabiliyor ne değiştirebiliyor. |
| Jetonu tekrar kullanmak | Her jeton **bir kez** kullanılabiliyor; kullanılanları Upstash Redis hatırlıyor. "Sahte cevap gönder, doğruyu öğren, sonra doğruyu seç" hilesi çalışmıyor. |
| Süre ve puan | Sunucuda ölçülüp hesaplanıyor. Tarayıcıdaki süre çubuğu sadece gösterim. |
| Bayrak resimleri | Sorunun içinde data URL olarak gidiyor; içlerindeki ülke kodları temizlendi. Dosya adı cevabı ele veremiyor. |
| Kötüye kullanım | IP başına dakikada 120 istek sınırı, her alanın sunucuda doğrulanması, aynı kaynak kontrolü (sadece günün sorusu, onu ana sayfasında gösteren [miracdeprem.com](https://www.miracdeprem.com) için tam adresli bir CORS izin listesiyle açıktır) ve genel hata mesajları. |

**Bilinen sınırlar:** Hesap sistemi olmadığı için bazı şeyler zorlanamıyor:
- Günün sorusundaki "günde bir deneme" tarayıcı başına geçerli.
- Seri ve istatistikler tarayıcının yerel deposunda duruyor.
- Repo herkese açık olduğu için soru bankası GitHub'da okunabiliyor.

## Ekran Görüntüleri

| Ana sayfa: kategoriler, zorluk, günün sorusu | Kronolojik sıralama sorusu |
|---|---|
| ![Kategori kartları, zorluk ve günün sorusuyla ana sayfa](docs/screenshot-home.png) | ![Sıralama sorusu](docs/screenshot-order.png) |

| Etiketli yapay zekâ sorusu ve Bildir bağlantısı | Telefonda bayrak sorusu |
|---|---|
| ![Cevaplandıktan sonra yapay zekâ sorusu, etiket ve bildirme bağlantısı](docs/screenshot-ai.png) | ![Telefonda bayrak sorusu](docs/screenshot-flag-mobile.png) |

**Arkadaşlarınla oyna** (telefonda):

| Moderatörün lobisi | Oyuncunun sorusu | Moderatörün sonuç ekranı |
|---|---|---|
| ![Oda kodu, paylaş düğmesi ve oyuncularla lobi](docs/screenshot-room-lobby.png) | ![Şekilli şıklarla oyuncunun sorusu](docs/screenshot-room-question.png) | ![Doğru cevap, şık sayıları ve moderatör araçlarıyla sonuç](docs/screenshot-room-reveal.png) |

<p align="center"><img src="docs/screenshot-result.png" width="480" alt="Puan, sonuç ızgarası ve soru özetiyle sonuç ekranı"></p>

## Kullanılan Teknolojiler

- HTML, CSS, JavaScript (ES modülleri, framework yok, derleme adımı yok)
- API ve gece görevi için Vercel Functions (Node.js); Upstash Redis (REST API'si üzerinden, SDK'sız)
- Arkadaşlarınla oyna: sadece Node'un yerleşik `http` modülünü kullanan küçük bir sunucu; telefonlara Server-Sent Events, telefonlardan normal POST istekleri. Oracle Cloud'da Caddy'nin arkasında systemd servisi olarak çalışır
- Yapay zekâ sorularını Gemini yazar, Groq denetler (ikisi de `fetch` ile, SDK'sız)
- AES-256-GCM jetonları ve güvenli rastgele sayılar için `node:crypto`
- `node --test`: 215 birim testi
- **Hiç npm bağımlılığı yok**

## Kurulum ve Çalıştırma

[quiz.miracdeprem.com](https://quiz.miracdeprem.com) adresinden çevrim içi oynayabilir ya da kendi bilgisayarında çalıştırabilirsin (Node.js 20.12 veya üstü).

1. Depoyu indir:
   ```bash
   git clone https://github.com/MrcDprm/quiz-app.git
   cd quiz-app
   ```
2. `.env` dosyasını oluştur. `.env.example`'ı kopyala ve `QUIZ_TOKEN_KEY` alanına rastgele bir anahtar yaz:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```
   Redis yerine bellek içi depo kullanmak için `QUIZ_DEV=1` satırını bırak. Yapay zekâ havuzu isteğe bağlıdır: `GEMINI_API_KEY` ve `GROQ_API_KEY` yoksa yarışma banka ve şablonlarla çalışır.
3. Yerel sunucuyu başlat:
   ```bash
   npm run dev
   ```
4. `http://localhost:5173` adresini aç. Geliştirme sunucusu `public/` klasörünü sunar ve Vercel'deki API fonksiyonlarının aynısını çalıştırır.

Testleri çalıştırmak için:
```bash
npm test
```

Yapay zekâ havuzunu bir kategori ve zorluk için denemek için (iki anahtar gerekir; hiçbir şey kaydedilmez):
```bash
node scripts/ai-preview.mjs history medium
```

Arkadaşlarınla oynamayı yerelde denemek için `npm run dev`'in yanında oda sunucusunu başlat (`.env` içinde `LIVE_ORIGINS=http://localhost:5173` kalsın):
```bash
npm run live
```

### Proje yapısı

```
public/                 Yayınlanan tek klasör: sayfa, stiller, tarayıcı modülleri
  src/main.js           Ekranlar, süre, cevaplar, sonuç
  src/progress.js       İstatistik, Hatalarım listesi, görülen sorular, rozetler
  src/storage.js        localStorage'daki ayarlar; her okumada doğrulanır
api/                    Vercel Functions: round, daily, review, answer, joker, report ve her adresi kendi başlığıyla sunan page
  cron/refill.js        Yapay zekâ havuzunu dolduran gece görevi
lib/
  quiz.js               Tur kuralları: süre, puan, jokerler
  token.js              AES-256-GCM tur jetonları
  store.js              Tek kullanımlık jeton ve rate limit (Upstash REST ya da bellek)
  http.js               Doğrulama, kaynak kontrolü, rate limit, genel hata mesajları
  catalog.js            Bankayı yükler, banka ve üretilmiş soruları karıştırır, görülenleri atlar
  generators.js         Şablon motoru; templates/ içinde kişi, ülke, eser, element, matematik, spor, nehir, dağ, olay ve buluş şablonları
  ai/                   Yapay zekâ havuzu: talimatlar, model çağrıları, biçim denetimi, Redis'teki havuz, gece doldurma
data/                   Soru bankası, üreteç verileri, bayraklar ve sayfa şablonu app.html (yayınlanmaz)
live/                   Arkadaşlarınla oyna sunucusu: rooms.js (oyun kuralları), server.js (HTTP ve olay akışı), questions.js
scripts/                Yerel sunucu, Wikidata veri betiği ve yapay zekâ havuzu önizlemesi
tests/                  Birim testleri
```

## Öğrendiklerim

- **Tarayıcıya asla güvenmemek.** İlk planım soruları cevaplarıyla birlikte göndermekti. Sonra herkesin ağ sekmesini açıp cevapları okuyabileceğini fark ettim. Kuralları, süreyi ve puanı sunucuya taşıdım; tarayıcı artık sadece o anki soruyu gösteriyor. Şıkları karıştıran rastgele tohum bile gizli kalıyor, çünkü tohum ve açık kaynak kodla cevap hesaplanabilirdi.
- **Şifreli jetonla durumsuz sunucu.** Her turu bir veritabanında tutmak yerine tur durumunu AES-256-GCM ile şifreleyip tarayıcıya verdim. GCM hem veriyi gizliyor hem de en küçük değişikliği fark ediyor. Aynı jetonun iki kez kullanılmaması için kimliğini Redis'e `SET ... NX` ile bir kez yazıyorum; bu komut atomik çalışıyor.
- **Tohumlu rastgelelik.** Küçük bir tohumlu üreteçle (mulberry32) aynı tohum hep aynı karıştırmayı veriyor. Bu, testleri tekrarlanabilir yaptı ve günün sorusunu bedavaya getirdi. İlk başta tohum yalnızca tarihti; bir okur, kod ve soru bankası açık olduğu için herkesin yarının sorusunu ve cevabını hesaplayabileceğini fark etti. Artık tohum, tarihin yalnızca sunucuda duran gizli bir anahtarla alınmış HMAC'i: herkes yine hiçbir yerde saklamadan aynı soruyu görüyor, ama kimse önceden hesaplayamıyor.
- **Veriden soru üretmek.** SPARQL ile Wikidata'dan tanınmış kişileri çeken bir betik yazdım. Üretilen soruların adil olmasını da öğrendim: yanlış şıklar aynı türden seçiliyor, iki şıkkın birden doğru olabileceği sorular hiç sorulmuyor.
- **Yazdığımı test etmek.** Her kod sorusu bankaya girmeden önce gerçekten çalıştırıldı; bu, kendi yaptığım birkaç hatayı yakaladı. Tarayıcı modüllerinin içe aktarmalarını denetleyen bir test de boş commit'lediğim bir dosyayı yakaladı.
- **Pointer Events.** Sürükle-bırakta tek bir olay kümesi fareyi, dokunmatik ekranı ve kalemi birlikte yönetiyor. Klavye ve ekran okuyucu kullananlar için ↑/↓ düğmeleri de kaldı.
- **WebSocket olmadan gerçek zamanlı.** Telefonların sadece sunucuyu dinlemesi gerekiyordu; bu yüzden Server-Sent Events yetti: tarayıcı kopan bağlantıyı kendisi yeniden kuruyor, Node'un yerleşik `http` modülü bunu sunabiliyor ve proje hâlâ bağımlılıksız. Cevaplar normal POST istekleriyle gidiyor. Vercel fonksiyonları bağlantıyı açık tutamadığı için bu sunucu Oracle Cloud'daki her zaman açık bir makinede, Caddy'nin arkasında çalışıyor.
- **Sahte saatle test.** Oda mantığı saati parametre olarak alıyor; testler zamanı 60 saniye ileri sarıp duraklatılan sorunun süresinin dolmadığını, duraklatmadan sonra hız puanının adil kaldığını kontrol edebiliyor. Üç tarayıcı penceresiyle baştan sona oyun oynamak birim testlerin bulamadığı iki hatayı yakaladı: sayfa yenilenince oyuncu odadan düşüyordu, ad yazıp hemen bir seçeneğe dokununca dokunuş kayboluyordu.
- **Modele de güvenmemek.** İlk yapay zekâ soruları Türkçe karakter kullanılmadan yazılmıştı; biri de Charlemagne'ı Kutsal Roma İmparatorluğu'nun kurucusu diye anıyordu, oysa bu tarihçiler arasında tartışmalı. Denetleyen model ikisini de onaylamıştı. Türkçe harfler için bir kod denetimi ekledim, denetleyiciye her ifadenin doğru olup olmadığını sordurdum ve şüphede kalırsa reddetmesini istedim. Artık en zor soruların yaklaşık yarısını geri çeviriyor. Denetleyen model hiçbir zaman soruyu yazanla aynı değil.
- **Bağımlılıksız geliştirmek.** Redis, Gemini ve Groq'un hepsini REST API'leri üzerinden `fetch` ile çağırıyorum. Kurulacak paket yok, güncellenmesi gereken açıklı bir paket de yok.

## Kaynaklar

- Kişi ve nehir verileri: [Wikidata](https://www.wikidata.org) (CC0). Ülke, dağ, eser, element, spor, olay ve buluş verileri elle derlendi.
- Bayraklar: Panayiotis Lipiridis'in [flag-icons](https://github.com/lipis/flag-icons) paketi (MIT). Lisans metni `data/flags/LICENSE` dosyasında.

## Lisans

[MIT](LICENSE)
