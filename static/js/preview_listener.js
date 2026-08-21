/**
 * preview_listener.js
 * Runs inside the portfolio page (loaded in an iframe by the admin).
 * Listens for postMessage events from the parent admin window and
 * updates the DOM elements that carry matching data-preview attributes.
 */
(function () {
  "use strict";

  window.addEventListener("message", function (e) {
    // Only accept messages that look like our preview updates
    if (!e.data || e.data.type !== "preview-update") return;

    var key = e.data.key;   // e.g. "hero_name", "service-3-title"
    var value = e.data.value;
    var kind = e.data.kind;  // "text", "html", "image", "tags"

    var targets = document.querySelectorAll('[data-preview="' + key + '"]');
    if (!targets.length) return;

    targets.forEach(function (el) {
      if (kind === "image") {
        // For <img> elements, update src
        if (el.tagName === "IMG") {
          el.src = value;
        }
      } else if (kind === "html") {
        el.innerHTML = value;
      } else if (kind === "tags") {
        // value is comma-separated string → render as <div> per tag
        var tags = value.split(",").map(function (t) { return t.trim(); }).filter(Boolean);
        el.innerHTML = tags.map(function (t) { return "<div>" + t + "</div>"; }).join("");
      } else {
        // Default: plain text
        el.textContent = value;
      }
    });
  });
})();
