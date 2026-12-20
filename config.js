// Site settings. Edit this file, commit, and Vercel redeploys automatically.
window.IBC_CONFIG = {
  // Paste the Google Apps Script web app URL here (ends in /exec).
  // While it's empty, the site runs in preview mode: suggestions are NOT saved.
  API_URL: "https://script.google.com/macros/s/AKfycbwdjRYNxq1IW5HUQx92eoecOPbeVZXwtLWZPJ_bx44gS_7m0GknH_lSY7eX8awA9gQ/exec",

  // Photos in the speakers/ folder (file names without .jpg). A speaker with
  // no Photo URL in the sheet gets the photo whose name contains all the
  // words of their name. Add a line here when you add a photo.
  SPEAKER_PHOTOS: [
    "bhante-senajayo",
    "ayya-santini",
    "ajahn-visalo",
    "bhante-atthadhiro",
    "metta-surya-wijaya",
    "bhante-sucirano",
    "bhante-santacitto",
    "bhante-adhiratano"
  ],

  // Used only if the Google Sheet can't be reached (or API_URL is empty).
  // The live list comes from the "Speakers" tab of the Google Sheet.
  FALLBACK_SPEAKERS: [
    { name: "Bhante Senajayo" },
    { name: "Ayya Santini" },
    { name: "Ajahn Visalo" },
    { name: "Bhante Atthadhiro" },
    { name: "Metta Surya Wijaya" },
    { name: "Bhante Sucirano" },
    { name: "Bhante Santacitto" },
    { name: "Bhante Adhiratano" }
  ]
};
