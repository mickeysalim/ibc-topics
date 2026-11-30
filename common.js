// Shared by the topic page (app.js) and the speaker page (speaker.js).
(function () {
  "use strict";

  var CONFIG = window.IBC_CONFIG || {};
  var API_URL = (CONFIG.API_URL || "").trim();

  // Sends one form to the Google Sheet. Resolves when the row is saved.
  function post(payload) {
    if (!API_URL) {
      // Preview mode: pretend it worked so the flow can be tested.
      return new Promise(function (resolve) { setTimeout(resolve, 700); });
    }
    return fetch(API_URL, {
      method: "POST",
      // text/plain avoids a CORS preflight, which Apps Script doesn't answer.
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    })
      .then(function (r) { return r.json(); })
      .then(function (data) { if (!data || !data.ok) throw new Error((data && data.error) || "Not saved"); });
  }

  // Confetti burst inside the given element (the success panel).
  function celebrate(container) {
    Array.prototype.forEach.call(container.querySelectorAll(".confetti"), function (c) { c.remove(); });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var colors = ["#f5c344", "#ffd700", "#279745", "#e9a6c4", "#8c5926", "#f0bfd5"];
    for (var i = 0; i < 34; i++) {
      var c = document.createElement("span");
      c.className = "confetti";
      var a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 120;
      c.style.cssText = "background:" + colors[i % colors.length] +
        ";--x:" + (Math.cos(a) * d) + "px;--y:" + (Math.sin(a) * d * 0.8 + 30) + "px;--r:" +
        ((Math.random() * 720 - 360) | 0) + "deg;animation-delay:" + (Math.random() * 80) + "ms";
      container.appendChild(c);
      (function (el) { setTimeout(function () { el.remove(); }, 1500); })(c);
    }
  }

  window.IBC = { API_URL: API_URL, post: post, celebrate: celebrate };
})();
