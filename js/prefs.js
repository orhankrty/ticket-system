/*
 * prefs.js · Erişilebilirlik tercihlerini sayfa çizilmeden önce uygular.
 * <head> içinde, CSS'ten hemen sonra ve "defer" olmadan yüklenir; böylece
 * koyu tema ya da büyük yazı seçen kullanıcı sayfada "parlama" görmez.
 * Tercihler yalnızca bu tarayıcıda (localStorage) tutulur; hiçbir yere gönderilmez.
 */
(function () {
  "use strict";
  var KEY = "samu.a11y";
  var ALLOWED = {
    theme: ["light", "dark", "contrast"],
    textSize: ["100", "125", "150", "200"],
    spacing: ["normal", "wide", "wider"],
    motion: ["normal", "reduce"],
    focus: ["normal", "strong"],
    links: ["normal", "underline"],
    font: ["normal", "readable"],
    shortcuts: ["on", "off"]
  };
  var ATTR = {
    theme: "data-theme",
    textSize: "data-text-size",
    spacing: "data-spacing",
    motion: "data-motion",
    focus: "data-focus",
    links: "data-links",
    font: "data-font",
    shortcuts: "data-shortcuts"
  };
  var prefs = {};
  try {
    prefs = JSON.parse(localStorage.getItem(KEY)) || {};
  } catch (e) {
    prefs = {};
  }
  var root = document.documentElement;
  Object.keys(ATTR).forEach(function (k) {
    var v = prefs[k];
    if (v && ALLOWED[k].indexOf(v) !== -1) {
      root.setAttribute(ATTR[k], v);
    }
  });
  root.classList.add("js");

  /* Kurumsal açılış ekranı (preloader): oturum başına bir kez, toplam 2,7 sn.
     Hareketi azalt tercihinde gösterilmez. ?acilis ile gösterim için zorla açılabilir. */
  try {
    var reduce = prefs.motion === "reduce" ||
      (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    var forced = /[?&]acilis(=|&|$)/.test(window.location.search);
    if (forced || (!reduce && !sessionStorage.getItem("samu.preloaded"))) {
      root.classList.add("is-preloading");
    }
  } catch (e) { /* sessionStorage kapalıysa açılış ekranı gösterilmez */ }
})();
