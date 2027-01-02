/**
 * Verifizierte Original-Artefakte aus kludtmann-source/axds (v0.4.0).
 * Das Modell referenziert sie im Baustein `spec-preview` ausschließlich per `artifactId`,
 * sodass niemals halluzinierte Feldnamen oder falsche Schema-Regeln gerendert werden.
 */
export const ARTIFACTS = new Map([
  [
    "axds-tone-role-binding",
    {
      origin: "axds · registry/patterns/alert.json",
      code: `{
  "pattern": "alert",
  "maps": {
    "toneRole": {
      "info": "status",
      "success": "status",
      "warning": "alert",
      "danger": "alert"
    }
  },
  "expansion": {
    "el": "div",
    "attrs": {
      "ds-alert": "{attrs.tone}",
      "role": { "map": "toneRole", "key": "attrs.tone" }
    }
  }
}`
    }
  ],
  [
    "axds-href-xss-gate",
    {
      origin: "axds · registry/patterns/link.json",
      code: `{
  "id": "link.href.scheme",
  "rule": "pattern",
  "target": "attrs.href",
  "value": "^(https://[A-Za-z0-9.-]+(/[^\\\\s]*)?|#[A-Za-z0-9_-]+|\\\\./[^\\\\s]*)$",
  "message": "href muss https://, ein In-Page-Anker (#...) oder ein relativer Pfad (./...) sein. javascript:, data: und http: sind strukturell ausgeschlossen."
}`
    }
  ],
  [
    "axds-text-field-wiring",
    {
      origin: "axds · registry/patterns/text-field.json",
      code: `{
  "el": "input",
  "attrs": {
    "id": "@id:input",
    "name": "{attrs.name}",
    "aria-invalid": { "value": "true", "if": "slots.error" },
    "aria-describedby": {
      "joinIds": [
        { "key": "desc", "if": "slots.description" },
        { "key": "err",  "if": "slots.error" }
      ]
    }
  }
}`
    }
  ],
  [
    "axds-contrast-pairs",
    {
      origin: "axds · registry/tokens.json",
      code: `"contrast": [
  {
    "fg": "semantic.color.text.default",
    "bg": "semantic.color.surface.page",
    "min": 4.5,
    "context": "Fliesstext auf Seitenhintergrund"
  },
  {
    "fg": "semantic.color.dark.text.default",
    "bg": "semantic.color.dark.surface.raised",
    "min": 4.5,
    "context": "Fliesstext auf dunklen Karten"
  }
]`
    }
  ]
]);
