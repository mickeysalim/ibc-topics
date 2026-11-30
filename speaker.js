(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var form = $("form"), success = $("success"), submit = $("submit"), errorEl = $("error");
  var fields = ["spName", "spOrg", "spCity", "spPhone", "spLink", "spWhy", "who"];
  var why = $("spWhy");

  if (!IBC.API_URL) {
    $("notice").textContent = "Preview mode: suggestions are not saved yet.";
    $("notice").hidden = false;
  }

  function val(id) { return $(id).value.trim(); }
  function updateButton() { submit.disabled = !val("spName") || !val("who"); }
  $("spName").addEventListener("input", updateButton);
  $("who").addEventListener("input", updateButton);

  function grow() {
    why.style.height = "auto";
    why.style.height = Math.max(120, why.scrollHeight) + "px";
  }
  why.addEventListener("input", grow);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!val("spName") || !val("who")) return;
    var speaker = val("spName"), name = val("who");

    submit.disabled = true;
    submit.innerHTML = '<span class="spinner"></span>Sending…';
    errorEl.hidden = true;

    IBC.post({
      type: "speaker",
      speaker: speaker,
      organisation: val("spOrg"),
      city: val("spCity"),
      phone: val("spPhone"),
      link: val("spLink"),
      why: val("spWhy"),
      name: name
    })
      .then(function () {
        form.hidden = true;
        success.hidden = false;
        $("thanks").textContent = "Thank you, " + name + "!";
        $("successMsg").textContent = "We've passed " + speaker + " on to the service committee.";
        IBC.celebrate(success);
        $("another").focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: "smooth" });
      })
      .catch(function () {
        submit.innerHTML = "Submit speaker";
        updateButton();
        errorEl.textContent = "Your suggestion wasn't sent. Check your internet connection and tap Submit again.";
        errorEl.hidden = false;
      });
  });

  $("another").addEventListener("click", function () {
    fields.forEach(function (id) { if (id !== "who") $(id).value = ""; });
    success.hidden = true;
    form.hidden = false;
    submit.innerHTML = "Submit speaker";
    updateButton();
    grow();
    $("spName").focus();
  });

  updateButton();
})();
