(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var form = $("form"), success = $("success"), submit = $("submit"), errorEl = $("error");
  var speakerFields = ["spName", "spOrg", "spCity", "spPhone", "spLink", "spWhy"];
  var fields = speakerFields.concat(["who", "whoPhone"]);
  var why = $("spWhy");

  if (!IBC.API_URL) {
    $("notice").textContent = "Preview mode: suggestions are not saved yet.";
    $("notice").hidden = false;
  }

  function val(id) { return $(id).value.trim(); }
  function allFilled() { return fields.every(function (id) { return val(id); }); }
  function updateButton() { submit.disabled = !allFilled(); }
  fields.forEach(function (id) { $(id).addEventListener("input", updateButton); });

  function grow() {
    why.style.height = "auto";
    why.style.height = Math.max(120, why.scrollHeight) + "px";
  }
  why.addEventListener("input", grow);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!allFilled()) return;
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
      name: name,
      namePhone: val("whoPhone")
    })
      .then(function () {
        form.hidden = true;
        success.hidden = false;
        $("thanks").textContent = "Thank you, " + name + "!";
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
    speakerFields.forEach(function (id) { $(id).value = ""; });
    success.hidden = true;
    form.hidden = false;
    submit.innerHTML = "Submit speaker";
    updateButton();
    grow();
    $("spName").focus();
  });

  updateButton();
})();
