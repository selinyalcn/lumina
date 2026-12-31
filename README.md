# ⚡ LUMINA

Yazılım ekipleri için yapay zekâ destekli mobil görev yönetimi uygulaması.

Form doldurmak yerine ne yapılacağını yazarsınız:

> "Logoyu yenile, @Ali yapsın, yarın 17:00'ye kadar bitsin."

LUMINA bu mesajı başlık, sorumlu, teslim tarihi, öncelik ve alt görevler içeren bir göreve çevirir, çakışma varsa uyarır ve onayınızdan sonra panoya ekler. Başkasına atanan görev, o kişi kabul edince başlar.

## Ekran görüntüleri

| Görev kabulü | Biten alt görevler | Görev düzenleme |
|:---:|:---:|:---:|
| <img src="docs/screenshots/board.jpg" width="240" alt="Kabul bekleyen görevlerin göründüğü Kanban panosu"> | <img src="docs/screenshots/completed.jpg" width="240" alt="Biten görev ve tek tek görünen alt görevler"> | <img src="docs/screenshots/edit.jpg" width="240" alt="Başlık, öncelik ve teslim zamanı düzenleme ekranı"> |

## Özellikler

- **Projeler:** Görevler projelere ayrılır, var olan projeye istenildiği zaman yeni görev eklenir. Projenin sahibi adını değiştirebilir veya projeyi silebilir.
- **Doğal dilden görev:** Google Gemini mesajı yapılandırılmış JSON'a dönüştürür. Görev, kullanıcı onaylamadan kaydedilmez.
- **AI ile alt görev ekleme:** Var olan göreve sonradan mesajla yeni alt görevler eklenir.
- **Kişiye özel görevler:** Bir mesajda birden fazla kişiye iş verilirse herkese yalnızca kendi işini içeren ayrı bir görev gider.
- **Görev kabulü:** Atanan kişi görevi kabul eder veya reddeder. Kabul edilen görevi yalnızca o kişi ilerletebilir.
- **Görev düzenleme:** Görevi oluşturan kişi başlığı, açıklamayı, önceliği ve teslim zamanını değiştirebilir.
- **Çakışma uyarısı:** Aynı kişinin birbirine 2 saatten yakın teslimlerini ve günlük 3 görev sınırını onaydan önce bildirir.
- **Ekip listesi:** Kayıtlı üyeler ve rolleri mesaj kutusunun üstünde görünür, dokununca `@isim` mesaja eklenir.
- **Atama önerisi:** Mesajda kişi yoksa görevin konusuna uygun roldeki en az yüklü ekip üyesini önerir.
- **Kanban panosu:** Yapılacaklar, Yapılıyor ve Bitti kolonları Firestore ile anlık güncellenir. Biten alt görevler tek tek Bitti kolonunda görünür, görevin kendisi hepsi bitince taşınır.
- **Analiz:** Yalnızca kişinin kendi görevlerinden hesaplanan verimlilik skoru ve bu haftanın iş yükü grafiği.
- **Hesap ve ayarlar:** E-posta ile giriş, şifre sıfırlama, rol seçimi. Her ad bir kez kullanılabilir. Oturum ve ayarlar telefonda saklanır.

Çakışma uyarısı, atama önerisi ve verimlilik skoru yapay zekâ değil, uygulamanın kendi algoritmalarıdır.

## Teknolojiler

| Alan | Teknoloji |
|---|---|
| Mobil | React Native, Expo SDK 58, TypeScript |
| Navigasyon | Expo Router |
| Durum yönetimi | Zustand |
| Sunucu | Expo Router API Routes |
| Yapay zekâ | Google Gemini API |
| Veri ve giriş | Cloud Firestore, Firebase Authentication |
| Test | Jest (jest-expo) |

## Nasıl çalışır?

```mermaid
flowchart LR
  A[Kullanıcı mesajı] --> S[API: oturum ve hız kontrolü]
  S --> B[Gemini API]
  B --> C[JSON görev]
  C --> D[Atama ve çakışma kontrolü]
  D --> E{Kullanıcı onayı}
  E -- Onay --> F[(Firestore)]
  F --> I[Atanan kişi kabul eder]
  E -- Ret --> G[İptal]
  F --> H[Kanban ve Analiz]
```

## Klasör yapısı

```
app/              Ekranlar (Expo Router)
  api/            Sunucu uçları
src/
  algorithms/     Çakışma, atama, iş yükü ve verimlilik hesapları
  components/     Arayüz bileşenleri
  hooks/          Görev çıkarma ve yardımcı hook'lar
  server/         Yalnızca sunucuda çalışan kod (Gemini, oturum doğrulama)
  services/       Firebase ve API bağlantıları
  store/          Zustand store'ları
  __tests__/      Birim testleri
```

## Kurulum

Node.js, bir Firebase projesi ve Gemini API anahtarı gerekir.

```bash
git clone https://github.com/selinyalcn/lumina.git
cd lumina
npm install
```

1. `.env.example` dosyasını `.env` adıyla kopyalayıp Firebase ve Gemini değerlerini doldurun.
2. Firebase'de **Email/Password** girişini açın ve bir **Firestore** veritabanı oluşturun.
3. `firestore.rules` dosyasının içeriğini Firebase'de **Firestore → Rules** bölümüne yapıştırıp yayınlayın.
4. Uygulamayı başlatıp QR kodu Expo Go (SDK 58) ile okutun:

```bash
npx expo start --go
```

## Testler

```bash
npm test
npm run typecheck
```

## Güvenlik

- **Gemini anahtarı** yalnızca sunucuda okunur, uygulama paketine girmez.
- **API uçları** Firebase oturumunu doğrular ve kullanıcı başına dakikada 20 istek kabul eder.
- **Firestore kuralları** yetkileri veritabanında da uygular: görevi yalnızca atanan kişi kabul eder ve ilerletir, projeyi yalnızca oluşturan yeniden adlandırır ve siler.

## Verimlilik skoru

| Ölçüt | Puan |
|---|---|
| Tamamlanan görev oranı | 40 |
| Zamanında teslim oranı | 30 |
| Gecikme durumu (geciken her görev 5 puan düşürür) | 30 |

## Bilinen sınırlar ve sonraki adımlar

- Push bildirimi ve sürükle-bırak henüz yok.
- Hız sınırı sunucunun belleğinde tutulur. Birden fazla sunucuda ortak bir depo gerekir.
- Projeler bütün ekibe açık. Sonraki adım proje üyeliği.

## Lisans

[MIT](LICENSE) © 2026 Selin Yalçın
