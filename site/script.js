/*
 * script.js · Kampüs Talep Merkezi
 * Üç sayfanın ortak betiği. Kütüphane kullanılmaz, sunucuya veri gönderilmez.
 *
 *   1. Yardımcılar                       5. Şifreyi göster / gizle
 *   2. Erişilebilirlik tercihleri        6. Kategoriye göre form alanları
 *   3. Mobil menü                        7. Form doğrulama ve sonuç iletisi
 *   4. Akordeon ve ayar penceresi        8. Dosya seçimi
 */
"use strict";

/* ==========================================================================
   1. Yardımcılar
   ========================================================================== */
const bul = (secici, kapsam = document) => kapsam.querySelector(secici);
const hepsi = (secici, kapsam = document) => [...kapsam.querySelectorAll(secici)];

const SIMGELER = {
  hata: '<path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/><path d="M15 9l-6 6M9 9l6 6"/>',
  onay: '<path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/><path d="M8 12l3 3 5-6"/>',
  kapat: '<path d="M18 6 6 18M6 6l12 12"/>',
  goz: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><path d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/>',
  gozKapali: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24M10.73 5.08A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-1.67 2.68M6.61 6.61A17.4 17.4 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.39-1.61M2 2l20 20"/>',
  dosya: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z"/><path d="M14 2v6h6"/>'
};

/* Simgeler süsleme amaçlıdır; ekran okuyucudan gizlenir (WCAG 1.1.1) */
function simge(ad, sinif = "") {
  return `<svg class="icon ${sinif}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${SIMGELER[ad]}</svg>`;
}

/* Ekran okuyucuya kısa duyuru: görünmeyen canlı bölge (WCAG 4.1.3) */
let canliBolge = null;
function duyur(ileti) {
  canliBolge.textContent = "";
  setTimeout(() => { canliBolge.textContent = ileti; }, 60);
}

/* ==========================================================================
   2. Erişilebilirlik tercihleri
   Tercihler yalnız bu tarayıcıda (localStorage) saklanır ve <html> öğesine
   data-* özniteliği olarak yazılır; görünümü style.css değiştirir.
   ========================================================================== */
const TERCIH_ANAHTARI = "ktm.a11y";
const VARSAYILAN = {
  theme: "", textSize: "100", spacing: "normal", motion: "normal",
  focus: "normal", links: "normal", font: "normal"
};
const OZNITELIK = {
  theme: "data-theme", textSize: "data-text-size", spacing: "data-spacing", motion: "data-motion",
  focus: "data-focus", links: "data-links", font: "data-font"
};

function tercihleriOku() {
  try {
    return JSON.parse(localStorage.getItem(TERCIH_ANAHTARI)) || {};
  } catch (hata) {
    return {}; /* Depolama kapalıysa varsayılanlar geçerlidir */
  }
}

function tercihleriYaz(tercihler) {
  try {
    localStorage.setItem(TERCIH_ANAHTARI, JSON.stringify(tercihler));
  } catch (hata) { /* Tercih yalnız bu sayfada geçerli kalır */ }
}

function tercihleriUygula(tercihler) {
  Object.keys(OZNITELIK).forEach((ad) => {
    const deger = tercihler[ad];
    if (deger && deger !== VARSAYILAN[ad]) document.documentElement.setAttribute(OZNITELIK[ad], deger);
    else document.documentElement.removeAttribute(OZNITELIK[ad]);
  });
}

/* Betik <head> içinde çalıştığı için tema, sayfa çizilmeden önce uygulanır */
let tercihler = tercihleriOku();
tercihleriUygula(tercihler);
document.documentElement.classList.add("js");

function tercihleriKur() {
  const temaDugmesi = bul("[data-theme-toggle]");
  const secenekler = hepsi("[data-pref]");
  const sistemKoyu = window.matchMedia("(prefers-color-scheme: dark)");
  const koyuMu = () => tercihler.theme === "dark" || (!tercihler.theme && sistemKoyu.matches);

  /* Pencere ve tema düğmesi her zaman geçerli tercihi göstersin */
  function eslestir() {
    secenekler.forEach((secenek) => {
      const ad = secenek.dataset.pref;
      secenek.checked = secenek.value === (tercihler[ad] || VARSAYILAN[ad]);
    });
    temaDugmesi.setAttribute("aria-pressed", String(koyuMu()));
  }

  function kaydet() {
    tercihleriYaz(tercihler);
    tercihleriUygula(tercihler);
    eslestir();
  }

  secenekler.forEach((secenek) => {
    secenek.addEventListener("change", () => {
      const ad = secenek.dataset.pref;
      tercihler[ad] = secenek.checked ? secenek.value : VARSAYILAN[ad];
      kaydet();
      const etiket = secenek.closest("label").textContent.trim();
      duyur(etiket + (secenek.checked ? " uygulandı." : " kapatıldı."));
    });
  });

  bul("[data-pref-reset]").addEventListener("click", () => {
    tercihler = {};
    kaydet();
    duyur("Erişilebilirlik ayarları varsayılana döndü.");
  });

  temaDugmesi.addEventListener("click", () => {
    tercihler.theme = koyuMu() ? "light" : "dark";
    kaydet();
    duyur(koyuMu() ? "Koyu tema uygulandı." : "Açık tema uygulandı.");
  });

  sistemKoyu.addEventListener("change", eslestir);
  eslestir();
}

/* ==========================================================================
   3. Mobil menü (960 px altı)
   Durum aria-expanded ile bildirilir; Esc kapatır ve odak düğmeye döner
   (WCAG 2.1.1, 2.4.3, 4.1.2).
   ========================================================================== */
function menuyuKur() {
  const dugme = bul("[data-nav-toggle]");
  const menu = bul("#site-menu");
  const acikMi = () => dugme.getAttribute("aria-expanded") === "true";

  function ayarla(acik) {
    dugme.setAttribute("aria-expanded", String(acik));
    bul("[data-nav-toggle-label]", dugme).textContent = acik ? "Kapat" : "Menü";
    menu.classList.toggle("is-open", acik);
  }

  dugme.addEventListener("click", () => ayarla(!acikMi()));

  document.addEventListener("keydown", (olay) => {
    /* Ayar penceresi açıkken Esc yalnız pencereyi kapatsın */
    if (olay.key === "Escape" && acikMi() && !bul("dialog[open]")) {
      ayarla(false);
      dugme.focus();
    }
  });
  document.addEventListener("click", (olay) => {
    if (acikMi() && !olay.target.closest(".site-header, dialog")) ayarla(false);
  });
  window.matchMedia("(min-width: 960px)").addEventListener("change", (sorgu) => {
    if (sorgu.matches) ayarla(false);
  });
}

/* ==========================================================================
   4. Akordeon ve ayar penceresi
   ========================================================================== */
/* Başlıklar gerçek <button> olduğu için Enter ve Boşluk kendiliğinden çalışır */
function akordeonuKur() {
  hepsi(".accordion-trigger").forEach((baslik) => {
    const panel = document.getElementById(baslik.getAttribute("aria-controls"));
    baslik.addEventListener("click", () => {
      const acik = baslik.getAttribute("aria-expanded") === "true";
      baslik.setAttribute("aria-expanded", String(!acik));
      panel.hidden = acik;
    });
  });
}

/* <dialog> odağı içeride tutar, Esc ile kapanır; kapanınca odak düğmeye döner */
function pencereyiKur() {
  const acan = bul("[data-dialog-open]");
  const pencere = document.getElementById(acan.dataset.dialogOpen);

  acan.addEventListener("click", () => pencere.showModal());
  bul("[data-dialog-close]", pencere).addEventListener("click", () => pencere.close());
  pencere.addEventListener("click", (olay) => {
    if (olay.target === pencere) pencere.close(); /* arka plana tıklama */
  });
  pencere.addEventListener("close", () => acan.focus());
}

/* ==========================================================================
   5. Şifreyi göster / gizle (yapıştırma engellenmez, WCAG 3.3.8)
   ========================================================================== */
function sifreyiKur() {
  hepsi("[data-password-toggle]").forEach((dugme) => {
    const alan = document.getElementById(dugme.getAttribute("aria-controls"));
    dugme.addEventListener("click", () => {
      const goster = alan.type === "password";
      alan.type = goster ? "text" : "password";
      dugme.setAttribute("aria-label", goster ? "Şifreyi gizle" : "Şifreyi göster");
      dugme.innerHTML = simge(goster ? "gozKapali" : "goz");
    });
  });
}

/* ==========================================================================
   6. Kategoriye göre form alanları (Misafir Talebi)
   "Bilgi İşlem Desteği" seçilince o kategoriye özgü alanlar gösterilir.
   Seçim yalnız alanları değiştirir, formu göndermez (WCAG 3.2.2).
   ========================================================================== */
function kategoriyiKur() {
  const kategori = bul("#kategori");
  if (!kategori) return;
  const temel = bul("#temel-alanlar");
  const bilgiIslem = bul("#bilgi-islem-alanlari");
  const telefon = bul("#telefon");
  const irtibat = bul("#bi-tel");

  function alanlariGoster() {
    const ozel = kategori.value === "bilgi-islem";
    temel.hidden = ozel;
    bilgiIslem.hidden = !ozel;
    /* Daha önce yazılan telefon yeniden istenmez (WCAG 3.3.7) */
    if (ozel && !irtibat.value) irtibat.value = telefon.value;
    if (!ozel && !telefon.value) telefon.value = irtibat.value;
    return ozel;
  }

  let oncekiOzel = alanlariGoster();
  kategori.addEventListener("change", () => {
    const ozel = alanlariGoster();
    if (ozel !== oncekiOzel) {
      duyur(ozel ? "Bilgi İşlem Desteği alanları gösteriliyor." : "Temel talep alanları gösteriliyor.");
    }
    oncekiOzel = ozel;
  });
}

/* ==========================================================================
   7. Form doğrulama ve sonuç iletisi (WCAG 3.3.1, 3.3.3, 4.1.3)
   Hata; metinle, alanın altında ve formun üstündeki özette gösterilir.
   ========================================================================== */
const EN_BUYUK_DOSYA = 10 * 1024 * 1024;
const DOSYA_TURLERI = ["jpg", "jpeg", "png", "pdf", "doc", "docx", "xls", "xlsx"];

/* Alanın görünen etiketi; onay kutusu ve seçenek grubunda <legend> */
function etiketMetni(alan) {
  const etiket = bul(`label[for="${alan.id}"]`) || bul("legend", alan.closest("fieldset"));
  return etiket.textContent.replace("*", "").replace("(isteğe bağlı)", "").trim();
}

/* Alanın hata iletisini döndürür; alan geçerliyse boş metin döner */
function hataBul(alan) {
  const deger = alan.value.trim();
  const etiket = etiketMetni(alan);

  if (alan.type === "radio") {
    const secili = bul(`input[name="${alan.name}"]:checked`, alan.form);
    return secili ? "" : `${etiket} için bir seçenek seçin.`;
  }
  if (alan.type === "checkbox") {
    return alan.required && !alan.checked ? "Devam etmek için “Evet, onaylıyorum” kutusunu işaretleyin." : "";
  }
  if (alan.type === "file") {
    const dosya = alan.files[0];
    if (!dosya) return "";
    if (dosya.size > EN_BUYUK_DOSYA) return "Dosya 10 MB sınırını aşıyor. Daha küçük bir dosya seçin.";
    const uzanti = dosya.name.split(".").pop().toLowerCase();
    return DOSYA_TURLERI.includes(uzanti) ? "" : `Bu dosya türü desteklenmiyor. Şu türlerden birini seçin: ${DOSYA_TURLERI.join(", ")}.`;
  }

  if (!deger) {
    /* Tarayıcı, yarım bırakılan tarih ve saati boş değer olarak verir */
    if (alan.validity.badInput) return `${etiket} eksik yazıldı. Tamamlayın ya da silin.`;
    if (!alan.required) return "";
    if (alan.tagName === "SELECT") return `${etiket} için listeden bir seçenek seçin.`;
    const ornek = alan.placeholder.startsWith("Örn") ? ` ${alan.placeholder}` : "";
    return `${etiket} alanını doldurun.${ornek}`;
  }
  if ("username" in alan.dataset && !/^[a-z0-9._-]+$/i.test(deger)) {
    return "Kullanıcı adı yalnız harf, rakam, nokta, tire ve alt çizgi içerebilir; Türkçe karakter kullanılmaz (ör. elif.kaya).";
  }
  if (alan.type === "tel" && (!/^\+?[\d\s()-]+$/.test(deger) || deger.replace(/\D/g, "").length < 10)) {
    return `${etiket} en az 10 rakam içermeli (ör. 0555 000 00 00).`;
  }
  if ("mac" in alan.dataset && !/^([\da-f]{2}[:-]){5}[\da-f]{2}$/i.test(deger)) {
    return `${etiket} ikişerli 6 gruptan oluşmalı (ör. 3C:52:82:4A:1F:90).`;
  }
  if (alan.minLength > 0 && deger.length < alan.minLength) {
    return `${etiket} en az ${alan.minLength} karakter olmalı.`;
  }
  return "";
}

/* İletiyi alanın altına yazar ve alana bağlar: aria-invalid + aria-describedby */
function hataGoster(alan, ileti) {
  const kutu = alan.closest(".field");
  const grup = alan.type === "radio" ? hepsi(`input[name="${alan.name}"]`, alan.form) : [alan];
  const hataId = `${alan.type === "radio" ? alan.name : alan.id}-hata`;

  let hata = document.getElementById(hataId);
  if (!hata) {
    hata = document.createElement("p");
    hata.className = "error";
    hata.id = hataId;
    kutu.append(hata);
  }
  /* "Hata:" sözcüğü ve simge sayesinde bilgi yalnız renge dayanmaz (WCAG 1.4.1) */
  hata.innerHTML = ileti ? `${simge("hata", "icon-sm")}<span></span>` : "";
  if (ileti) bul("span", hata).textContent = `Hata: ${ileti}`;
  kutu.classList.toggle("has-error", Boolean(ileti));

  grup.forEach((oge) => {
    const aciklamalar = (oge.getAttribute("aria-describedby") || "").split(" ").filter((id) => id && id !== hataId);
    if (ileti) {
      aciklamalar.push(hataId);
      oge.setAttribute("aria-invalid", "true");
    } else {
      oge.removeAttribute("aria-invalid");
    }
    if (aciklamalar.length) oge.setAttribute("aria-describedby", aciklamalar.join(" "));
    else oge.removeAttribute("aria-describedby");
  });
}

function alaniDenetle(alan) {
  const ileti = hataBul(alan);
  hataGoster(alan, ileti);
  return ileti;
}

/* Formun üstündeki özet: her madde ilgili alana götürür */
function ozetiGoster(ozet, hatalar) {
  ozet.innerHTML = `${simge("hata")}<div class="alert-body"><strong class="alert-title"></strong><ul></ul></div>`;
  bul(".alert-title", ozet).textContent = `${ozet.dataset.intro} (${hatalar.length} hata)`;
  hatalar.forEach(({ alan, ileti }) => {
    const baglanti = document.createElement("a");
    const etiket = etiketMetni(alan);
    baglanti.href = `#${alan.id}`;
    baglanti.textContent = ileti.startsWith(etiket) ? ileti : `${etiket}: ${ileti}`;
    baglanti.addEventListener("click", (olay) => {
      olay.preventDefault();
      alan.focus();
    });
    const madde = document.createElement("li");
    madde.append(baglanti);
    bul("ul", ozet).append(madde);
  });
  ozet.hidden = false;
  ozet.focus();
}

/* Sonuç kutuları role="status" taşır; içleri dolunca ekran okuyucu iletiyi okur */
function girisBasarili(form) {
  bul(".form-status", form).innerHTML =
    `<div class="alert alert-success">${simge("onay")}<div class="alert-body">` +
    '<strong class="alert-title">Giriş bilgileri doğrulandı.</strong>' +
    "<p>Bu bir örnektir; hiçbir veri gönderilmedi.</p></div></div>";
}

function misafirBasarili(form) {
  const kutu = bul(".form-status");
  kutu.replaceChildren(bul("#basari-iletisi").content.cloneNode(true));
  form.hidden = true;
  /* Form gizlendiği için odak kaybolmasın: sonuç başlığına taşınır (WCAG 2.4.3) */
  bul("#sonuc-baslik").focus();

  bul("[data-yeni-talep]", kutu).addEventListener("click", () => {
    form.reset();
    hepsi(".file-chip", form).forEach((dosya) => dosya.remove());
    bul("#kategori").dispatchEvent(new Event("change"));
    kutu.replaceChildren();
    form.hidden = false;
    bul("#kategori").focus();
  });
}

function formlariKur() {
  hepsi("form[data-form]").forEach((form) => {
    const ozet = bul(".form-summary", form);
    form.noValidate = true; /* tarayıcı balonları yerine kalıcı, erişilebilir iletiler */

    form.addEventListener("submit", (olay) => {
      olay.preventDefault();
      if (form.dataset.form === "giris") bul(".form-status", form).innerHTML = "";

      const denetlenenGruplar = new Set();
      const hatalar = [];
      hepsi("input, select, textarea", form).forEach((alan) => {
        if (alan.closest("[hidden]")) return; /* gizli kategori alanları */
        if (alan.type === "radio") {
          if (denetlenenGruplar.has(alan.name)) return;
          denetlenenGruplar.add(alan.name);
        }
        const ileti = alaniDenetle(alan);
        if (ileti) hatalar.push({ alan, ileti });
      });

      if (hatalar.length) {
        ozetiGoster(ozet, hatalar);
        return;
      }
      ozet.hidden = true;
      if (form.dataset.form === "giris") girisBasarili(form);
      else misafirBasarili(form);
    });

    /* Hatalı alan düzeltilince ileti hemen kalkar */
    form.addEventListener("change", (olay) => {
      if (olay.target.getAttribute("aria-invalid") === "true") alaniDenetle(olay.target);
    });
  });
}

/* ==========================================================================
   8. Dosya seçimi
   Sürükleme isteğe bağlıdır; dosya, tıklayarak ya da klavyeyle de seçilir
   (WCAG 2.5.7).
   ========================================================================== */
function dosyalariKur() {
  hepsi(".upload").forEach((kutu) => {
    const alan = bul('input[type="file"]', kutu);
    const sonuc = document.getElementById(kutu.dataset.output);

    ["dragenter", "dragover"].forEach((ad) => kutu.addEventListener(ad, () => kutu.classList.add("is-dragover")));
    ["dragleave", "drop"].forEach((ad) => kutu.addEventListener(ad, () => kutu.classList.remove("is-dragover")));

    alan.addEventListener("change", () => {
      sonuc.innerHTML = "";
      const dosya = alan.files[0];
      if (alaniDenetle(alan) || !dosya) return;

      const satir = document.createElement("div");
      satir.className = "file-chip";
      satir.innerHTML = `${simge("dosya")}<span></span><button type="button" class="btn btn-ghost btn-sm">${simge("kapat", "icon-sm")} Kaldır</button>`;
      bul("span", satir).textContent = `Seçildi: ${dosya.name} (${(dosya.size / 1024 / 1024).toFixed(2)} MB)`;
      bul("button", satir).addEventListener("click", () => {
        alan.value = "";
        satir.remove();
        duyur("Dosya kaldırıldı.");
        alan.focus();
      });
      sonuc.append(satir);
    });
  });
}

/* ==========================================================================
   Başlangıç: sayfa hazır olunca bölümler kurulur
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  canliBolge = document.createElement("div");
  canliBolge.className = "sr-only";
  canliBolge.setAttribute("role", "status");
  document.body.append(canliBolge);

  tercihleriKur();
  menuyuKur();
  akordeonuKur();
  pencereyiKur();
  sifreyiKur();
  kategoriyiKur();
  formlariKur();
  dosyalariKur();
});
