# SAMÜ Talep Yönetim Sistemi · Ön Yüz

Samsun Üniversitesi için rol tabanlı talep yönetim sisteminin **ön yüz (front-end)** çalışması.
Web Erişilebilirliği dersi projesidir.

- Yalnızca **HTML5, CSS3 ve sade JavaScript**. Çerçeve, derleme aracı, API veya veritabanı yoktur.
- Sayfalar örnek (kurgusal) içerikle hazırlanmış statik sayfalardır; formlar veri göndermez,
  doğrulamadan sonra sonuç ekranına yönlendirir.
- JavaScript yalnızca arayüz davranışları içindir: menü çekmecesi, modallar, akordeon, sekmeler,
  form doğrulama, liste filtreleme ve erişilebilirlik ayarları.
- Erişilebilirlik hedefi: **WCAG 2.2 Düzey AA** (W3C, https://www.w3.org/WAI/standards-guidelines/wcag/).
- Tasarım kaynağı: Figma (sayfa 25–32).

## Çalıştırma

Bir derleme adımı yoktur. `index.html` dosyasını tarayıcıda açmak yeterlidir.
Yerel sunucu ile açmak isterseniz: `npx serve .` veya VS Code “Live Server”.

## Klasör yapısı

```
index.html            Giriş
panel/                Başvuran (öğrenci, akademik ve idari personel) sayfaları
yonetim/              Yönetici sayfaları
css/                  tokens · base · layout · components · pages
js/                   main.js (ortak arayüz davranışları)
assets/               logo, ikonlar, yazı tipi
```
