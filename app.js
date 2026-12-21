(function () {
  "use strict";

  var CONFIG = window.IBC_CONFIG || {};
  var API_URL = (CONFIG.API_URL || "").trim();
  var TINTS = ["#f6dbe6", "#f0dba3", "#d7ead9", "#f3e1c4", "#e6e2c6"];
  var TITLES = /^(Bhante|Ajahn|Ayya|Bhikkhu|Bhikkhuni|Venerable|Ven\.?|Romo|Ibu|Pak|Bapak)$/i;

  var $ = function (id) { return document.getElementById(id); };
  var track = $("track"), viewport = $("viewport");
  var topic = $("topic"), who = $("who"), submit = $("submit"), form = $("form"), success = $("success"), errorEl = $("error");

  var speakers = [];
  var sent = {};
  var idx = 0;

  // ---------- helpers ----------
  function initials(name) {
    var parts = name.split(/\s+/).filter(function (w) { return w && !TITLES.test(w); });
    if (!parts.length) parts = name.split(/\s+/);
    return ((parts[0] || "")[0] + ((parts[1] || "")[0] || "")).toUpperCase();
  }

  // Accepts a normal image URL, a path in this site (speakers/x.jpg),
  // or a Google Drive share link (file must be shared "Anyone with the link").
  // With no photo given, uses a photo from the speakers/ folder (listed in
  // config.js) whose file name contains every word of the speaker's name,
  // so "Metta", "Metta Wijaya" and "Metta Surya Wijaya" all find
  // speakers/metta-surya-wijaya.jpg.
  function photoUrl(raw, name) {
    var s = String(raw || "").trim();
    if (!s) {
      var file = matchPhoto(name);
      return file ? "speakers/" + file + ".jpg" : "";
    }
    var m = s.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/);
    if (m) return "https://drive.google.com/thumbnail?id=" + m[1] + "&sz=w400";
    return s;
  }

  function slug(name) {
    return String(name || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  function matchPhoto(name) {
    var want = slug(name);
    var photos = CONFIG.SPEAKER_PHOTOS || [];
    if (!want) return "";
    if (photos.indexOf(want) !== -1) return want;
    var words = want.split("-");
    var hits = photos.filter(function (p) {
      var have = p.split("-");
      return words.every(function (w) { return have.indexOf(w) !== -1; });
    });
    return hits.length === 1 ? hits[0] : "";
  }

  function showNotice(text) {
    var n = $("notice");
    n.textContent = text;
    n.hidden = !text;
  }

  // ---------- carousel ----------
  function build() {
    track.innerHTML = "";
    speakers.forEach(function (s, i) {
      var el = document.createElement("div");
      el.className = "slide";
      el.tabIndex = 0;
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", s.name);

      var av = document.createElement("div");
      av.className = "avatar";
      av.style.background = TINTS[i % TINTS.length];
      var ini = document.createElement("span");
      ini.textContent = initials(s.name);
      av.appendChild(ini);

      var src = photoUrl(s.photo, s.name);
      if (src) {
        var img = document.createElement("img");
        img.alt = "";
        img.loading = "lazy";
        img.src = src;
        img.onerror = function () { img.remove(); };
        av.appendChild(img);
      }

      var badge = document.createElement("span");
      badge.className = "done-badge";
      badge.hidden = true;
      badge.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
      av.appendChild(badge);

      var nm = document.createElement("div");
      nm.className = "name";
      nm.textContent = s.name;

      el.appendChild(av);
      el.appendChild(nm);
      el.addEventListener("click", function () { go(i); });
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(i); }
      });
      track.appendChild(el);
    });
  }

  function render() {
    if (!speakers.length) return;
    var slide = track.firstElementChild;
    var w = slide ? slide.offsetWidth : 124;
    track.style.transform = "translateX(" + (viewport.clientWidth / 2 - w / 2 - idx * w) + "px)";
    Array.prototype.forEach.call(track.children, function (el, i) {
      el.classList.toggle("active", i === idx);
      el.querySelector(".done-badge").hidden = !sent[i];
    });
    var s = speakers[idx];
    $("spName").textContent = s.name;
    $("forName").textContent = s.name;
    $("counter").textContent = (idx + 1) + " of " + speakers.length;
    $("prev").disabled = idx === 0;
    $("next").disabled = idx === speakers.length - 1;
  }

  function go(i) {
    if (i < 0 || i >= speakers.length || i === idx) return;
    idx = i;
    showForm();
    render();
    setLink();
  }

  // ---------- speaker links ----------
  // Each speaker has a link made of their name without spaces,
  // e.g. ibc-topics.vercel.app/ayyasantini opens on Ayya Santini.
  // Part of a name works too if it fits only one speaker (/santini).
  function linkKey(name) { return slug(name).replace(/-/g, ""); }

  function wantedKey() {
    var path = decodeURIComponent(location.pathname).split("/").pop().replace(/\.html$/, "");
    if (path === "index") path = "";
    return linkKey(path || location.hash.slice(1));
  }

  function findSpeaker(key) {
    if (!key) return -1;
    var keys = speakers.map(function (s) { return linkKey(s.name); });
    var exact = keys.indexOf(key);
    if (exact !== -1) return exact;
    var hits = [];
    keys.forEach(function (k, i) { if (k.indexOf(key) !== -1) hits.push(i); });
    return hits.length === 1 ? hits[0] : -1;
  }

  // Keeps the address bar on the speaker shown, so it can be copied and shared.
  function setLink() {
    if (!/^https?:$/.test(location.protocol) || !history.replaceState) return;
    try { history.replaceState(null, "", "/" + linkKey(speakers[idx].name)); } catch (e) {}
  }

  $("prev").addEventListener("click", function () { go(idx - 1); });
  $("next").addEventListener("click", function () { go(idx + 1); });
  window.addEventListener("resize", render);

  var startX = null;
  $("carousel").addEventListener("pointerdown", function (e) {
    if (e.target.closest("button")) return;
    startX = e.clientX;
  });
  window.addEventListener("pointerup", function (e) {
    if (startX === null) return;
    var dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1));
  });
  document.addEventListener("keydown", function (e) {
    var a = document.activeElement;
    if (a === topic || a === who) return;
    if (e.key === "ArrowRight") go(idx + 1);
    if (e.key === "ArrowLeft") go(idx - 1);
  });

  // ---------- form ----------
  function grow() {
    topic.style.height = "auto";
    topic.style.height = Math.max(120, topic.scrollHeight) + "px";
  }
  function updateButton() { submit.disabled = !topic.value.trim() || !speakers.length; }

  topic.addEventListener("input", function () { grow(); updateButton(); });

  function showForm() {
    success.hidden = true;
    form.hidden = false;
    errorEl.hidden = true;
    topic.value = "";
    submit.innerHTML = "Submit suggestion";
    updateButton();
    grow();
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = topic.value.trim();
    if (!text || !speakers.length) return;
    var s = speakers[idx], name = who.value.trim(), here = idx;

    submit.disabled = true;
    submit.innerHTML = '<span class="spinner"></span>Sending…';
    errorEl.hidden = true;

    IBC.post({ type: "topic", speaker: s.name, topic: text, name: name })
      .then(function () {
        sent[here] = true;
        render();
        form.hidden = true;
        success.hidden = false;
        $("thanks").textContent = name ? "Thank you, " + name + "!" : "Thank you!";
        $("successMsg").textContent = "Your suggestion for " + s.name + " has been sent.";
        var last = here === speakers.length - 1;
        $("nextSpeaker").textContent = last ? "Back to the first speaker" : "Suggest for the next speaker →";
        IBC.celebrate(success);
        $("nextSpeaker").focus({ preventScroll: true });
      })
      .catch(function () {
        submit.innerHTML = "Submit suggestion";
        updateButton();
        errorEl.textContent = "Your suggestion wasn't sent. Check your internet connection and tap Submit again.";
        errorEl.hidden = false;
      });
  });

  $("nextSpeaker").addEventListener("click", function () {
    idx = idx < speakers.length - 1 ? idx + 1 : 0;
    showForm();
    render();
    topic.focus({ preventScroll: true });
  });

  // ---------- load speakers ----------
  function useSpeakers(list) {
    speakers = (list || []).filter(function (s) { return s && s.name; });
    if (!speakers.length) {
      $("spName").textContent = "No speakers listed yet";
      $("counter").textContent = "";
      return;
    }
    var start = findSpeaker(wantedKey());
    idx = start === -1 ? 0 : start;
    if (start !== -1) setLink();
    build();
    render();
    requestAnimationFrame(render);
    updateButton();
  }

  if (!API_URL) {
    showNotice("Preview mode: suggestions are not saved yet.");
    useSpeakers(CONFIG.FALLBACK_SPEAKERS);
  } else {
    fetch(API_URL)
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (!data || !data.ok || !Array.isArray(data.speakers)) throw new Error("Bad response");
        useSpeakers(data.speakers);
      })
      .catch(function () { useSpeakers(CONFIG.FALLBACK_SPEAKERS); });
  }
})();
