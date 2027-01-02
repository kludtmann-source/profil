/**
 * Zweisprachige A2UI-Preset-Specs für Stufe 1 (Build-Time-Expansion durch den echten AXDS-Expander).
 *
 * - Die ersten 4 Einträge je Sprache (`featured: true`) bilden die Zero-Search-Einstiegskarten.
 * - Die weiteren 4 Einträge fangen alle `nextQueries` lückenlos ab (0 tote Chips) und decken
 *   sämtliche 5 Beweis-Bausteine inkl. `scope-boundary` ab.
 */
export const PRESETS = {
  de: [
    {
      id: "wildwuchs",
      featured: true,
      tag: "Agentic SDLC · Harness",
      query: "Wie verhindert Dein Harness-Ansatz Wildwuchs bei KI-generiertem UI-Code?",
      meta: {
        lang: "de",
        mode: "architecture_sparring",
        screenreaderSummary: "Antwort geladen: Vierstufiger Harness-Ablauf und zwei verifizierte Beleg-Stationen gegen KI-Code-Wildwuchs."
      },
      verdict: {
        eyebrow: "Agentic SDLC · Deterministisches Feedback",
        headline: "Sprachmodelle wählen das fachliche Was – deterministischer Code erzwingt das strukturelle Wie.",
        rationale: "Coding-Agenten driften nicht aus Bosheit, sondern weil Prompts weiche Wahrscheinlichkeiten sind. Erst wenn Komponenten-Wahl, Token-Schichten und ARIA-Beziehungen als maschinenlesbare Schemata und harte CI-Gates vor dem Merge greifen, verschwinden manuelle Review-Schleifen."
      },
      blocks: [
        {
          type: "harness-flow",
          steps: [
            {
              step: "1. Fachlichen Einsatzvertrag schneiden",
              gate: "Komponenten-Spec verlangt purpose, useWhen/avoidWhen und endliche Zustände vor der Implementierung",
              onFail: "Agent darf kein freies Layout-Markup ohne Spec-Bindung emittieren",
              icon: "spec"
            },
            {
              step: "2. Constrained Decoding gegen JSON Schema",
              gate: "Exportiertes Draft-2020-12-Schema lässt nur registrierte Patterns, Slots und sichere href-Muster zu",
              onFail: "Ungültige Strukturen sind schon bei der Token-Generierung ausgeschlossen",
              icon: "lock"
            },
            {
              step: "3. Deterministische Expansion & Reparatur",
              gate: "Expander verdrahtet label[for], aria-describedby und Rollen oder meldet code · path · message",
              onFail: "Strukturierter Fehlerbefund an den Repair-Loop statt kaputtem DOM",
              icon: "code"
            },
            {
              step: "4. Automatisierte Verifikations-Pipeline",
              gate: "Mathematischer Token-Kontrast, axe-core, Soundness-Sweep und Chromium-Tastaturprotokolle",
              onFail: "Roter Build blockiert das Deployment deterministisch",
              icon: "shield"
            }
          ]
        },
        {
          type: "station-evidence",
          items: [
            {
              stationId: "signal-iduna",
              relevance: "6 auf 0 manuelle Korrekturschleifen je Screen über 94 Komponenten durch Spec- und WCAG-Gates."
            },
            {
              stationId: "axds",
              relevance: "Öffentlicher MIT-Referenzbeweis: Registry + Expander mit Constrained Decoding und 5 Build-Gates."
            }
          ]
        }
      ],
      nextQueries: [
        {
          label: "Wie funktioniert Barrierefreiheit als harter Build-Befund statt als manuelles Audit?",
          targetId: "a11y-gate"
        },
        {
          label: "Trägt der Spec-Ansatz über gewachsene Multi-Stack-Landschaften hinweg?",
          targetId: "multi-stack"
        }
      ]
    },
    {
      id: "a11y-gate",
      featured: true,
      tag: "BFSG / WCAG 2.2 AA · Gates",
      query: "Wie funktioniert Barrierefreiheit als harter Build-Befund statt als manuelles Audit?",
      meta: {
        lang: "de",
        mode: "architecture_sparring",
        screenreaderSummary: "Antwort geladen: Verifiziertes AXDS-Artefakt zur automatischen ARIA-Verdrahtung und zwei Projektbelege."
      },
      verdict: {
        eyebrow: "BFSG / EAA · Strukturelle Invarianten",
        headline: "Barrierefreiheit wird stabil, wenn der Konsument ARIA-Beziehungen gar nicht erst von Hand vergessen kann.",
        rationale: "Nachgelagerte Audits finden immer dieselben Flüchtigkeitsfehler: fehlende IDs, abgerissene Fehlermeldungen oder schwache Kontraste im Dark-Mode. In AXDS liegen diese Regeln als Daten in der Registry – der Expander erzeugt sie garantiert oder bricht den Build vor dem Deploy ab."
      },
      blocks: [
        {
          type: "spec-preview",
          source: "artifact",
          artifactId: "axds-text-field-wiring",
          caption: "label[for], aria-invalid und kombinierte Hint-/Error-IDs entstehen automatisch im Expander"
        },
        {
          type: "station-evidence",
          items: [
            {
              stationId: "axds",
              relevance: "170 kontrastgeprüfte DTCG-Tokens, axe-core je Pattern und WAI-ARIA-APG-Tests in Chromium."
            },
            {
              stationId: "signal-iduna",
              relevance: "Verpflichtende BFSG-/WCAG-2.1-AA-Prüfgates und spezialisierter Audit-Agent in der CI-Pipeline."
            }
          ]
        }
      ],
      nextQueries: [
        {
          label: "Wie greifen DTCG-Tokens und mathematische Kontrast-Gates über Light- und Dark-Mode ineinander?",
          targetId: "dtcg-tokens"
        },
        {
          label: "Wo liegt die Grenze von 0 KB JS bei komplexen Formularen und Composite-Widgets?",
          targetId: "form-states"
        }
      ]
    },
    {
      id: "multi-stack",
      featured: true,
      tag: "Enterprise · Multi-Stack",
      query: "Trägt der Spec-Ansatz über gewachsene Multi-Stack-Landschaften hinweg?",
      meta: {
        lang: "de",
        mode: "architecture_sparring",
        screenreaderSummary: "Antwort geladen: Architektur-Vergleich Framework-Monopol gegen Spec-Vertrag mit drei Beleg-Stationen."
      },
      verdict: {
        eyebrow: "Plattform-Architektur · Heterogene Kanäle",
        headline: "In gewachsenen Landschaften gehört die Wahrheit in sprachneutrale Specs und CSS-Tokens, nicht in ein einzelnes JS-Framework.",
        rationale: "Wenn serverseitig gerenderte CMS- und CRM-Strecken parallel zu Bestandsportalen und Web-Apps laufen, erzeugt ein erzwungenes Framework-Monopol jahrelangen Migrationsstau. Ein gemeinsamer DOM-, ARIA- und DTCG-Token-Vertrag entkoppelt die Ziel-Stacks über dünne Adapter."
      },
      blocks: [
        {
          type: "comparison",
          caption: "Gegenüberstellung: Framework-zentrierte UI-Library vs. sprachneutraler Spec- & Token-Vertrag",
          criterionHeader: "Architektur-Achse",
          baselineHeader: "Framework-Monokultur",
          targetHeader: "Spec- & Token-Vertrag",
          rows: [
            {
              criterion: "Kanalparität",
              baseline: "SSR-CMS und Legacy-Strecken bauen Komponenten manuell nach, weil die Client-Runtime fehlt.",
              target: "Kanonisches HTML, ds-Attribute und DTCG-Tokens laufen identisch in SSR-Templates, Portalen und Web-Apps."
            },
            {
              criterion: "Team-Adoption",
              baseline: "Produktteams umgehen Vorgaben, sobald zentrale Framework-Upgrades ihre Roadmap blockieren.",
              target: "Dreistufige Konformität (prinzipien-, token-, voll systemkonform) macht den sauberen Weg zum einfachsten."
            }
          ]
        },
        {
          type: "station-evidence",
          items: [
            {
              stationId: "signal-iduna",
              relevance: "Konsolidierung getrennter Produkt-Silos über CMS, CRM und Web-Apps mit 94 Komponenten im Monorepo."
            },
            {
              stationId: "cronos",
              relevance: "Mandantenfähige UI-Bibliothek über mehrere SAP- und Individualsoftware-Teams hinweg."
            },
            {
              stationId: "gates",
              relevance: "White-Label-Theming vieler Stadtwerke auf einer gemeinsamen Code-Basis statt kopierter Forks."
            }
          ]
        }
      ],
      nextQueries: [
        {
          label: "Was unterscheidet AXDS (0 KB JS) von klassischen Component Libraries?",
          targetId: "axds-zero-js"
        },
        {
          label: "Für welche Architektur-Mandate, Vorträge oder Sparrings ist Knut Ludtmann ansprechbar?",
          targetId: "mandat-grenze"
        }
      ]
    },
    {
      id: "axds-zero-js",
      featured: true,
      tag: "AXDS · 0 KB Runtime",
      query: "Was unterscheidet AXDS (0 KB JS) von klassischen Component Libraries?",
      meta: {
        lang: "de",
        mode: "verified_profile",
        screenreaderSummary: "Antwort geladen: Vergleich klassischer Component Libraries mit AXDS inklusive verifiziertem Registry-Artefakt."
      },
      verdict: {
        eyebrow: "AXDS · Registry + Expander",
        headline: "Das Produkt von AXDS ist kein Client-Bundle, sondern ein deterministischer Compiler von JSON-Specs nach semantischem HTML.",
        rationale: "Klassische Libraries liefern dutzende Laufzeit-Wrapper in den Browser aus, um Props in DOM zu übersetzen. AXDS verlagert diese Übersetzung komplett vor das Rendering: Heraus kommt reines, barrierefreies HTML mit ds-Attributen und null Kilobyte Pflicht-JavaScript."
      },
      blocks: [
        {
          type: "comparison",
          caption: "Architekturschnitt: Laufzeit-Komponentenbibliothek vs. AXDS Registry + Expander",
          criterionHeader: "Kriterium",
          baselineHeader: "Klassische UI-Library",
          targetHeader: "AXDS Registry + Expander",
          rows: [
            {
              criterion: "Laufzeit-Gewicht",
              baseline: "Hydration, Framework-Runtime und tiefer npm-Abhängigkeitsbaum landen bei jedem Aufruf im Browser.",
              target: "Abhängigkeitsfreier Expander für Build/SSR; native Elemente wie dialog und details tragen mit 0 KB JS."
            },
            {
              criterion: "Struktur-Governance",
              baseline: "Konsumenten und Agenten können Rollen, Labels oder unsichere Links jederzeit falsch verschachteln.",
              target: "Eltern-Kind-Regeln, Tone-zu-Role-Mapping und sichere URL-Schemata sind fest im JSON Schema verankert."
            }
          ]
        },
        {
          type: "spec-preview",
          source: "artifact",
          artifactId: "axds-tone-role-binding",
          caption: "Das Modell wählt nur den semantischen Ton – die korrekte ARIA-Live-Rolle erzwingt die Registry"
        }
      ],
      nextQueries: [
        {
          label: "Wie senken plattformnative Specs und 0 KB Runtime-JS das Supply-Chain-Risiko am Netzrand?",
          targetId: "supply-chain"
        },
        {
          label: "Wo liegt die Grenze von 0 KB JS bei komplexen Formularen und Composite-Widgets?",
          targetId: "form-states"
        }
      ]
    },
    {
      id: "supply-chain",
      featured: false,
      tag: "Security · Supply-Chain",
      query: "Wie senken plattformnative Specs und 0 KB Runtime-JS das Supply-Chain-Risiko am Netzrand?",
      meta: {
        lang: "de",
        mode: "architecture_sparring",
        screenreaderSummary: "Antwort geladen: Verifiziertes XSS-Schutz-Artefakt aus AXDS und Beleg-Stationen zur Abhängigkeits-Diät."
      },
      verdict: {
        eyebrow: "Netzrand-Sicherheit · Abhängigkeits-Diät",
        headline: "Jedes eingesparte Laufzeit-Paket im Browser und jedes strukturell verbotene URL-Schema schließt reale Angriffsfläche.",
        rationale: "Exponierte Kundenportale leiden unter zwei Risiken: aufgeblähten transitiven npm-Bäumen im Client und ungeprüften Ausgaben aus CMS- oder KI-Strecken. Plattformnatives HTML ohne Client-Bundle plus striktes Escaping und URL-Whitelisting im Schema beseitigen beide Vektoren an der Wurzel."
      },
      blocks: [
        {
          type: "spec-preview",
          source: "artifact",
          artifactId: "axds-href-xss-gate",
          caption: "XSS-Prophylaxe als Schema-Daten: Ausführbare Skript- und Data-Schemata in Links sind selbst im Constrained Decoding ausgeschlossen"
        },
        {
          type: "station-evidence",
          items: [
            {
              stationId: "axds",
              relevance: "Abhängigkeitsfreier Expander und striktes Text-Escaping aller Slots, selbst in Code-Beispielen."
            },
            {
              stationId: "signal-iduna",
              relevance: "Minimale Laufzeit-Abhängigkeiten am Netzrand unter regulatorischen Anforderungen (DORA, BFSG)."
            }
          ]
        }
      ],
      nextQueries: [
        {
          label: "Wie verhindert Dein Harness-Ansatz Wildwuchs bei KI-generiertem UI-Code?",
          targetId: "wildwuchs"
        },
        {
          label: "Trägt der Spec-Ansatz über gewachsene Multi-Stack-Landschaften hinweg?",
          targetId: "multi-stack"
        }
      ]
    },
    {
      id: "dtcg-tokens",
      featured: false,
      tag: "DTCG · Token-Verträge",
      query: "Wie greifen DTCG-Tokens und mathematische Kontrast-Gates über Light- und Dark-Mode ineinander?",
      meta: {
        lang: "de",
        mode: "architecture_sparring",
        screenreaderSummary: "Antwort geladen: DTCG-Kontrast-Artefakt aus AXDS und zwei Projektbelege zur Token-Schichtung."
      },
      verdict: {
        eyebrow: "Design Tokens (DTCG) · Mathematische Gates",
        headline: "Komponenten konsumieren ausschließlich semantische Tokens – und jedes Farbpaar beweist seinen WCAG-Kontrast rechnerisch im Build.",
        rationale: "Wenn Komponenten direkt auf Rohfarben zugreifen, zerbricht entweder der Dark-Mode oder die Mandantenfähigkeit. Über eine strikte Trennung in Primitives und Semantik (per Linter erzwungen) lassen sich sämtliche Text- und Rahmenkontraste als reine Mathematik vor jedem Deploy prüfen."
      },
      blocks: [
        {
          type: "spec-preview",
          source: "artifact",
          artifactId: "axds-contrast-pairs",
          caption: "Kontrast-Paare liegen als deklarative Prüfdaten direkt neben den DTCG-Tokens in der Registry"
        },
        {
          type: "station-evidence",
          items: [
            {
              stationId: "axds",
              relevance: "Zwei DTCG-Schichten mit Pflicht-Begründung ($description), Semantic-Only-Linter und 41 geprüften Kontrastpaaren."
            },
            {
              stationId: "signal-iduna",
              relevance: "Code-First-Drei-Schichten-Token-Architektur samt Figma-Migrations-Plugin für 94 Komponenten."
            }
          ]
        }
      ],
      nextQueries: [
        {
          label: "Trägt der Spec-Ansatz über gewachsene Multi-Stack-Landschaften hinweg?",
          targetId: "multi-stack"
        },
        {
          label: "Wie funktioniert Barrierefreiheit als harter Build-Befund statt als manuelles Audit?",
          targetId: "a11y-gate"
        }
      ]
    },
    {
      id: "form-states",
      featured: false,
      tag: "Interaktion · Carve-outs",
      query: "Wo liegt die Grenze von 0 KB JS bei komplexen Formularen und Composite-Widgets?",
      meta: {
        lang: "de",
        mode: "architecture_sparring",
        screenreaderSummary: "Antwort geladen: Abgrenzung zwischen nativen HTML-Mechanismen und kontrollierten ARIA-Carve-outs wie Combobox."
      },
      verdict: {
        eyebrow: "Progressive Enhancement · Bewusste Carve-outs",
        headline: "0 KB JS ist der Standard für Struktur und Grundverhalten – Custom Elements sind die eng eingezäunte Ausnahme für echte ARIA-Lücken.",
        rationale: "Dialoge, Akkordeons, Formular-Validierungshinweise und Fokusringe löst die Web-Plattform heute nativ. Erst bei zusammengesetzten Widgets ohne HTML-Äquivalent (wie einer filterbaren ARIA-1.2-Combobox) greift ein minimaler, abhängigkeitsfreier Runner – inklusive bedienbarem No-JS-Fallback."
      },
      blocks: [
        {
          type: "comparison",
          caption: "Entscheidungsgrenze: Natives Plattform-HTML/CSS vs. expliziter ARIA-Carve-out",
          criterionHeader: "Interaktionsfall",
          baselineHeader: "Plattformnativ (0 KB JS)",
          targetHeader: "ARIA-Carve-out (Runner)",
          rows: [
            {
              criterion: "Einsatzbereich",
              baseline: "dialog, details, fieldset/radio-group und CSS-Kopplung an aria-invalid decken 85 Prozent der Fälle ab.",
              target: "ds-combobox kapselt Pfeiltasten, aria-activedescendant und Filterung ohne Framework-Abhängigkeit."
            },
            {
              criterion: "Verhalten ohne JS",
              baseline: "Volle Funktion direkt durch die Browser-Engine ohne Skript-Abhängigkeit.",
              target: "Degradiert zu einem voll beschrifteten Textfeld; mit JS sichert ein Chromium-Protokoll alle Tastenpfade ab."
            }
          ]
        },
        {
          type: "station-evidence",
          items: [
            {
              stationId: "axds",
              relevance: "ds-combobox als einziger explizit dokumentierter Custom-Element-Carve-out mit Playwright-APG-Gate."
            },
            {
              stationId: "cronos",
              relevance: "Komplexe Kunden-Self-Services mit vorgelagerter Browser-Prüfung und Dunkelverarbeitung für die GEMA."
            }
          ]
        }
      ],
      nextQueries: [
        {
          label: "Was unterscheidet AXDS (0 KB JS) von klassischen Component Libraries?",
          targetId: "axds-zero-js"
        },
        {
          label: "Wie senken plattformnative Specs und 0 KB Runtime-JS das Supply-Chain-Risiko am Netzrand?",
          targetId: "supply-chain"
        }
      ]
    },
    {
      id: "mandat-grenze",
      featured: false,
      tag: "Austausch & Wissensgrenze",
      query: "Für welche Architektur-Mandate, Vorträge oder Sparrings ist Knut Ludtmann ansprechbar?",
      meta: {
        lang: "de",
        mode: "out_of_scope",
        screenreaderSummary: "Hinweis geladen: Verifizierte Themenfelder für Fachvorträge und Austausch sowie transparente Grenze zu Konditionen und Verfügbarkeit."
      },
      verdict: {
        eyebrow: "Epistemische Grenze · Direktkontakt",
        headline: "Fachlicher Austausch, Vorträge und ausgewählte Plattform-Themen sind offen – Verfügbarkeit, Konditionen und NDA-Interna klärt Knut direkt.",
        rationale: "Laut verifiziertem Profil steht Knut Ludtmann (aktuell Frontend & UI Platform Architect bei SIGNAL IDUNA im Raum Dortmund/Münster) für Austausch auf Architektur-Ebene zu Agentic SDLC, deterministischen Design-Systemen, Fachvorträgen und ausgewählten Plattform-Mandaten zur Verfügung."
      },
      blocks: [
        {
          type: "scope-boundary",
          boundaryKind: "availability",
          reason: "Dieser öffentliche Architektur-Skill spekuliert nicht über aktuelle Kapazitäten, vertragliche Rahmenbedingungen, Tagessätze oder vertrauliche Konzerndetails. Für konkrete Anfragen bitte direkt über den Kontaktbereich per E-Mail schreiben."
        }
      ],
      nextQueries: [
        {
          label: "Wie verhindert Dein Harness-Ansatz Wildwuchs bei KI-generiertem UI-Code?",
          targetId: "wildwuchs"
        },
        {
          label: "Trägt der Spec-Ansatz über gewachsene Multi-Stack-Landschaften hinweg?",
          targetId: "multi-stack"
        }
      ]
    }
  ],

  en: [
    {
      id: "wildwuchs",
      featured: true,
      tag: "Agentic SDLC · Harness",
      query: "How does your harness approach stop drift in AI-generated UI code?",
      meta: {
        lang: "en",
        mode: "architecture_sparring",
        screenreaderSummary: "Answer loaded: Four-stage harness verification pipeline and two verified project references against AI UI drift."
      },
      verdict: {
        eyebrow: "Agentic SDLC · Deterministic Feedback",
        headline: "Language models select the domain What – deterministic code enforces the structural How.",
        rationale: "Coding agents drift because prompt instructions are probabilistic wishes, not invariants. Once component selection, token layering, and ARIA wiring live in machine-readable schemas and hard pre-merge gates, manual pixel and markup nitpicking disappears."
      },
      blocks: [
        {
          type: "harness-flow",
          steps: [
            {
              step: "1. Cut a behavioral component contract",
              gate: "Component specs define purpose, useWhen/avoidWhen, and finite states before implementation starts",
              onFail: "Agents cannot emit ad-hoc layout markup outside registered contracts",
              icon: "spec"
            },
            {
              step: "2. Constrained decoding via JSON Schema",
              gate: "Exported Draft 2020-12 schema permits only registered patterns, slots, and safe href schemes",
              onFail: "Structurally invalid trees cannot be decoded at generation time",
              icon: "lock"
            },
            {
              step: "3. Deterministic expansion & repair loop",
              gate: "Expander wires label[for], aria-describedby, and live roles or emits code · path · message",
              onFail: "Structured diagnostic feeds the repair loop instead of shipping broken DOM",
              icon: "code"
            },
            {
              step: "4. Pre-deploy verification gates",
              gate: "Mathematical token contrast, axe-core per pattern, soundness sweep, and Chromium keyboard protocols",
              onFail: "Red gate fails the CI build deterministically before deployment",
              icon: "shield"
            }
          ]
        },
        {
          type: "station-evidence",
          items: [
            {
              stationId: "signal-iduna",
              relevance: "6 down to 0 manual correction loops per screen across 94 components through spec and WCAG gates."
            },
            {
              stationId: "axds",
              relevance: "Open MIT reference proof: Registry + Expander with constrained decoding and five hard CI gates."
            }
          ]
        }
      ],
      nextQueries: [
        {
          label: "How does accessibility work as a hard build check instead of a manual audit?",
          targetId: "a11y-gate"
        },
        {
          label: "Does the spec-driven approach hold across heterogeneous multi-stack landscapes?",
          targetId: "multi-stack"
        }
      ]
    },
    {
      id: "a11y-gate",
      featured: true,
      tag: "EAA / WCAG 2.2 AA · Gates",
      query: "How does accessibility work as a hard build check instead of a manual audit?",
      meta: {
        lang: "en",
        mode: "architecture_sparring",
        screenreaderSummary: "Answer loaded: Verified AXDS expander artifact for automatic ARIA wiring plus two project references."
      },
      verdict: {
        eyebrow: "EAA / WCAG · Structural Invariants",
        headline: "Accessibility becomes reliable when consumers and AI agents never author fragile ARIA wiring by hand.",
        rationale: "Post-hoc audits repeatedly catch the same regressions: dangling label IDs, unlinked error hints, or broken dark-mode contrast. In AXDS those invariants live as data in the registry – the expander generates them deterministically or fails the build hard."
      },
      blocks: [
        {
          type: "spec-preview",
          source: "artifact",
          artifactId: "axds-text-field-wiring",
          caption: "label[for], aria-invalid, and joined hint + error IDs are generated deterministically by the expander"
        },
        {
          type: "station-evidence",
          items: [
            {
              stationId: "axds",
              relevance: "170 contrast-gated DTCG tokens, axe-core per pattern, and WAI-ARIA APG keyboard tests in Chromium."
            },
            {
              stationId: "signal-iduna",
              relevance: "Mandatory EAA / WCAG 2.1 AA pipeline gates and a dedicated accessibility audit agent."
            }
          ]
        }
      ],
      nextQueries: [
        {
          label: "How do DTCG token layers and mathematical contrast gates work across light and dark mode?",
          targetId: "dtcg-tokens"
        },
        {
          label: "Where is the boundary of 0 KB JS for complex forms and composite ARIA widgets?",
          targetId: "form-states"
        }
      ]
    },
    {
      id: "multi-stack",
      featured: true,
      tag: "Enterprise · Multi-Stack",
      query: "Does the spec-driven approach hold across heterogeneous multi-stack landscapes?",
      meta: {
        lang: "en",
        mode: "architecture_sparring",
        screenreaderSummary: "Answer loaded: Architecture comparison between single-framework bundles and language-neutral spec contracts with three project proofs."
      },
      verdict: {
        eyebrow: "Platform Architecture · Heterogeneous Channels",
        headline: "Across grown enterprise stacks, truth belongs in language-neutral specs and CSS tokens, not inside one JS framework.",
        rationale: "When server-rendered CMS and CRM journeys run alongside legacy portals and standalone web apps, enforcing a single JS framework creates years of migration gridlock. Shared DOM, ARIA, and DTCG token contracts decouple delivery channels via thin template adapters."
      },
      blocks: [
        {
          type: "comparison",
          caption: "Comparison: Single-framework component bundle vs. language-neutral spec & token contract",
          criterionHeader: "Architecture axis",
          baselineHeader: "Framework monoculture",
          targetHeader: "Spec & token contract",
          rows: [
            {
              criterion: "Channel parity",
              baseline: "SSR CMS and legacy portals fork markup manually because they cannot embed the client runtime.",
              target: "Canonical HTML, ds-attributes, and DTCG tokens render identically across SSR templates, portals, and apps."
            },
            {
              criterion: "Squad adoption",
              baseline: "Product squads bypass central UI libraries whenever framework upgrades block feature delivery.",
              target: "Three-tier conformance (principle, token, full system) makes the compliant path the easiest path."
            }
          ]
        },
        {
          type: "station-evidence",
          items: [
            {
              stationId: "signal-iduna",
              relevance: "Consolidating separated product silos across CMS, CRM, and web apps with 94 components in one monorepo."
            },
            {
              stationId: "cronos",
              relevance: "Multi-tenant UI component library shared across parallel SAP and custom software engineering teams."
            },
            {
              stationId: "gates",
              relevance: "White-label multi-brand theming for municipal utilities on one shared codebase without forks."
            }
          ]
        }
      ],
      nextQueries: [
        {
          label: "What distinguishes AXDS (0 KB JS) from conventional component libraries?",
          targetId: "axds-zero-js"
        },
        {
          label: "What architecture engagements, talks, or sparring topics is Knut Ludtmann available for?",
          targetId: "mandat-grenze"
        }
      ]
    },
    {
      id: "axds-zero-js",
      featured: true,
      tag: "AXDS · 0 KB Runtime",
      query: "What distinguishes AXDS (0 KB JS) from conventional component libraries?",
      meta: {
        lang: "en",
        mode: "verified_profile",
        screenreaderSummary: "Answer loaded: Architectural comparison of runtime UI libraries versus AXDS Registry and Expander plus verified alert contract."
      },
      verdict: {
        eyebrow: "AXDS · Registry + Expander",
        headline: "The product of AXDS is not a client JS bundle – it is a deterministic compiler from JSON specs to semantic HTML.",
        rationale: "Conventional UI libraries ship runtime wrappers to the browser just to turn props into DOM nodes. AXDS resolves structure and ARIA invariants before render: delivering clean HTML with ds-attributes and zero kilobytes of mandatory client JavaScript."
      },
      blocks: [
        {
          type: "comparison",
          caption: "Architectural cut: Client runtime component library vs. AXDS Registry + Expander",
          criterionHeader: "Criterion",
          baselineHeader: "Runtime UI library",
          targetHeader: "AXDS Registry + Expander",
          rows: [
            {
              criterion: "Runtime weight",
              baseline: "Hydration code, framework runtime, and transitive npm dependencies ship to every visitor on load.",
              target: "Zero-dependency expander runs at build or SSR edge; native dialog and details work with 0 KB JS."
            },
            {
              criterion: "Structural governance",
              baseline: "Consumers and coding agents can still miswire ARIA roles, omit labels, or pass unsafe link targets.",
              target: "Parent-child rules, tone-to-role bindings, and safe href schemes are compiled straight into JSON Schema."
            }
          ]
        },
        {
          type: "spec-preview",
          source: "artifact",
          artifactId: "axds-tone-role-binding",
          caption: "The model only picks the semantic tone – the registry binds the polite or assertive ARIA role as data"
        }
      ],
      nextQueries: [
        {
          label: "How do platform-native specs and 0 KB runtime JS reduce supply-chain risk at the network edge?",
          targetId: "supply-chain"
        },
        {
          label: "Where is the boundary of 0 KB JS for complex forms and composite ARIA widgets?",
          targetId: "form-states"
        }
      ]
    },
    {
      id: "supply-chain",
      featured: false,
      tag: "Security · Supply-Chain",
      query: "How do platform-native specs and 0 KB runtime JS reduce supply-chain risk at the network edge?",
      meta: {
        lang: "en",
        mode: "architecture_sparring",
        screenreaderSummary: "Answer loaded: Verified AXDS href security constraint and two project proofs on edge dependency reduction."
      },
      verdict: {
        eyebrow: "Edge Security · Dependency Diet",
        headline: "Every eliminated client runtime dependency and structurally blocked URL scheme removes real attack surface.",
        rationale: "Public-facing portals face two compounding risks: deep transitive npm trees shipped to browsers and untrusted strings coming from CMS or LLM pipelines. Zero-bundle semantic HTML combined with strict schema-level URL whitelisting eliminates both vectors by construction."
      },
      blocks: [
        {
          type: "spec-preview",
          source: "artifact",
          artifactId: "axds-href-xss-gate",
          caption: "XSS prevention as registry data: Executable script and data URI schemes cannot be emitted even under constrained decoding"
        },
        {
          type: "station-evidence",
          items: [
            {
              stationId: "axds",
              relevance: "Zero-dependency expander and strict HTML escaping across all text slots, including code samples."
            },
            {
              stationId: "signal-iduna",
              relevance: "Minimal runtime dependencies at the network edge under regulated enterprise constraints (DORA, EAA)."
            }
          ]
        }
      ],
      nextQueries: [
        {
          label: "How does your harness approach stop drift in AI-generated UI code?",
          targetId: "wildwuchs"
        },
        {
          label: "Does the spec-driven approach hold across heterogeneous multi-stack landscapes?",
          targetId: "multi-stack"
        }
      ]
    },
    {
      id: "dtcg-tokens",
      featured: false,
      tag: "DTCG · Token Contracts",
      query: "How do DTCG token layers and mathematical contrast gates work across light and dark mode?",
      meta: {
        lang: "en",
        mode: "architecture_sparring",
        screenreaderSummary: "Answer loaded: Verified DTCG contrast pair declaration from AXDS and two project references."
      },
      verdict: {
        eyebrow: "Design Tokens (DTCG) · Mathematical Gates",
        headline: "Components consume semantic tokens exclusively – and every foreground/background pair proves WCAG contrast as build math.",
        rationale: "When component CSS touches raw hex values or primitive scales directly, dark mode and multi-brand theming inevitably fracture. Enforcing a semantic consumption layer via linter allows all WCAG AA contrast ratios to be verified mathematically before deploy."
      },
      blocks: [
        {
          type: "spec-preview",
          source: "artifact",
          artifactId: "axds-contrast-pairs",
          caption: "WCAG contrast pairs live as declarative verification data right alongside DTCG tokens in the registry"
        },
        {
          type: "station-evidence",
          items: [
            {
              stationId: "axds",
              relevance: "Two DTCG layers with mandatory rationale ($description), semantic-only linter, and 41 gated contrast pairs."
            },
            {
              stationId: "signal-iduna",
              relevance: "Code-first three-tier token architecture and Figma migration plugin across 94 components."
            }
          ]
        }
      ],
      nextQueries: [
        {
          label: "Does the spec-driven approach hold across heterogeneous multi-stack landscapes?",
          targetId: "multi-stack"
        },
        {
          label: "How does accessibility work as a hard build check instead of a manual audit?",
          targetId: "a11y-gate"
        }
      ]
    },
    {
      id: "form-states",
      featured: false,
      tag: "Interaction · Carve-outs",
      query: "Where is the boundary of 0 KB JS for complex forms and composite ARIA widgets?",
      meta: {
        lang: "en",
        mode: "architecture_sparring",
        screenreaderSummary: "Answer loaded: Boundary between 0 KB native HTML form mechanics and explicit ARIA carve-outs like combobox."
      },
      verdict: {
        eyebrow: "Progressive Enhancement · Explicit Carve-outs",
        headline: "0 KB JS covers baseline structure and state – Custom Elements remain a tightly bounded exception for true ARIA gaps.",
        rationale: "Dialogs, disclosures, grouped radios, and error styling tied to aria-invalid are solved natively by modern HTML and CSS. Only composite widgets without a native HTML equivalent (such as an editable ARIA 1.2 combobox) load a tiny, dependency-free runner with a clean no-JS fallback."
      },
      blocks: [
        {
          type: "comparison",
          caption: "Decision boundary: Platform-native HTML/CSS vs. explicit ARIA composite carve-out",
          criterionHeader: "Interaction scope",
          baselineHeader: "Platform-native (0 KB JS)",
          targetHeader: "ARIA carve-out (runner)",
          rows: [
            {
              criterion: "Primary coverage",
              baseline: "dialog, details, fieldset/radio-group, and CSS wired to aria-invalid cover 85 percent of flows natively.",
              target: "ds-combobox encapsulates arrow navigation, aria-activedescendant, and filtering without frameworks."
            },
            {
              criterion: "No-JS resilience",
              baseline: "Full native browser behavior with zero script dependency.",
              target: "Degrades to a labeled text input; with JS a Chromium protocol verifies every APG keystroke."
            }
          ]
        },
        {
          type: "station-evidence",
          items: [
            {
              stationId: "axds",
              relevance: "ds-combobox as the single explicitly documented Custom Element carve-out with Playwright APG gate."
            },
            {
              stationId: "cronos",
              relevance: "Customer self-service journeys with upfront browser validation and straight-through processing for GEMA."
            }
          ]
        }
      ],
      nextQueries: [
        {
          label: "What distinguishes AXDS (0 KB JS) from conventional component libraries?",
          targetId: "axds-zero-js"
        },
        {
          label: "How do platform-native specs and 0 KB runtime JS reduce supply-chain risk at the network edge?",
          targetId: "supply-chain"
        }
      ]
    },
    {
      id: "mandat-grenze",
      featured: false,
      tag: "Contact & Scope Boundary",
      query: "What architecture engagements, talks, or sparring topics is Knut Ludtmann available for?",
      meta: {
        lang: "en",
        mode: "out_of_scope",
        screenreaderSummary: "Notice loaded: Verified architecture exchange topics plus transparent scope boundary on availability, rates, and NDA details."
      },
      verdict: {
        eyebrow: "Epistemic Boundary · Direct Contact",
        headline: "Architecture-level exchange, technical talks, and selected platform mandates are open – availability and terms are clarified directly.",
        rationale: "Based on the verified profile, Knut Ludtmann (currently Frontend & UI Platform Architect at SIGNAL IDUNA in the Dortmund/Münster area) welcomes architecture-level conversations on agentic SDLC, deterministic design systems, talks, and selected platform engagements."
      },
      blocks: [
        {
          type: "scope-boundary",
          boundaryKind: "availability",
          reason: "This public architecture skill never speculates on current scheduling availability, commercial rates, contractual terms, or confidential enterprise internals. Please reach out directly by email via the contact section."
        }
      ],
      nextQueries: [
        {
          label: "How does your harness approach stop drift in AI-generated UI code?",
          targetId: "wildwuchs"
        },
        {
          label: "Does the spec-driven approach hold across heterogeneous multi-stack landscapes?",
          targetId: "multi-stack"
        }
      ]
    }
  ]
};
