/**
 * admin_preview.js
 * Injected into the Django admin change_form page.
 * Sends live preview updates to the iframe via postMessage.
 */
(function () {
  "use strict";

  var iframe = document.getElementById("site-preview");
  if (!iframe) return;

  // --- Field mapping per model ---
  // Django admin sets <body class="model-MODELNAME ...">
  var body = document.body;
  var modelName = "";
  body.className.split(/\s+/).forEach(function (c) {
    if (c.startsWith("model-")) modelName = c.replace("model-", "");
  });

  // Extract object PK from the URL: /admin/content/service/3/change/
  var urlParts = window.location.pathname.split("/").filter(Boolean);
  var pk = "";
  for (var i = 0; i < urlParts.length; i++) {
    if (urlParts[i] === "change" && i > 0) {
      pk = urlParts[i - 1];
      break;
    }
  }

  /**
   * Build the data-preview key from model name, field name, and PK.
   * Convention matches the data-preview attributes in the template.
   */
  function previewKey(fieldName) {
    switch (modelName) {
      case "sitesettings":
        // SiteSettings fields map directly: hero_name, pre_title, etc.
        return fieldName;
      case "sectionheading":
        // Need the section slug; read from #id_name field
        var slugEl = document.getElementById("id_name");
        var slug = slugEl ? slugEl.value : "";
        return "section-" + slug + "-" + fieldName;
      case "service":
        return "service-" + pk + "-" + fieldName;
      case "portfolio":
        return "portfolio-" + pk + "-" + fieldName;
      case "education":
        return "education-" + pk + "-" + fieldName;
      case "skill":
        return "skill-" + pk + "-" + fieldName;
      case "contactinfo":
        return "contactinfo-" + pk + "-" + fieldName;
      case "sociallink":
        return "sociallink-" + pk + "-" + fieldName;
      default:
        return modelName + "-" + pk + "-" + fieldName;
    }
  }

  function fieldKind(fieldName) {
    if (fieldName === "hero_image" || fieldName === "image") return "image";
    if (fieldName === "icon_svg") return "html";
    if (fieldName === "tags") return "tags";
    return "text";
  }

  function sendUpdate(key, value, kind) {
    if (!iframe.contentWindow) return;
    iframe.contentWindow.postMessage(
      { type: "preview-update", key: key, value: value, kind: kind },
      "*"
    );
  }

  /**
   * Attach listeners to all form fields inside #content-main.
   */
  var form = document.getElementById("content-main") || document.querySelector("form");
  if (!form) return;

  var fields = form.querySelectorAll("input, textarea, select");
  fields.forEach(function (field) {
    // Django admin names fields like "id_hero_name" → strip "id_"
    var rawName = field.name || field.id || "";
    var fieldName = rawName.replace(/^id_/, "");
    if (!fieldName) return;

    var kind = fieldKind(fieldName);

    if (kind === "image" && field.type === "file") {
      field.addEventListener("change", function () {
        if (field.files && field.files[0]) {
          var blobUrl = URL.createObjectURL(field.files[0]);
          sendUpdate(previewKey(fieldName), blobUrl, "image");
        }
      });
    } else {
      field.addEventListener("input", function () {
        sendUpdate(previewKey(fieldName), field.value, kind);
      });
      // Also fire on change (for selects / dropdowns)
      field.addEventListener("change", function () {
        sendUpdate(previewKey(fieldName), field.value, kind);
      });
    }
  });
})();
