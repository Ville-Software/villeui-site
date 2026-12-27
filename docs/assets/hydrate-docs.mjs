/**
 * Progressive Multi-Island Hydrator for all 5 Ville UI Docs Pages (`assets/hydrate-docs.mjs`).
 *
 * Loads `@villeui/core/full` (`./villeui-core.min.mjs`) and hydrates every static SSG
 * `[data-ville-island]` node in place via `ville.html.Hydrator.hydrateAll()` with zero
 * DOM duplication, zero `.innerHTML =`, and live 8-theme Appearance syncing.
 */
import * as Core from "./villeui-core.min.mjs";

const {
  ville,
  qx,
  Hydrator,
  DataAdapter,
  TextField,
  Switch,
  Slider,
  ProgressBar,
  Button,
  Badge,
  Alert,
  Spotlight
} = Core;

const THEME_KEY_MAP = {
  ville: "ville",
  clean: "clean",
  fluent: "fluent",
  carbon: "carbon",
  mui: "mui",
  mantine: "mantine",
  shadcn: "shadcn",
  graphite: "obsidian"
};

const hydratedWidgets = [];

function registerWidgets(...widgets) {
  for (const w of widgets) {
    if (w) hydratedWidgets.push(w);
  }
}

function updateAlertDom(alertDom, title, message, severity) {
  if (!alertDom) return;
  if (severity) {
    alertDom.setAttribute("data-severity", severity);
    alertDom.setAttribute("role", severity === "error" || severity === "warning" ? "alert" : "status");
  }
  const t = alertDom.querySelector(".ville-alert-title");
  const m = alertDom.querySelector(".ville-alert-message");
  if (t && title != null) t.textContent = title;
  if (m && message != null) m.textContent = message;
}

function updateBadgeDom(badgeDom, text, severity) {
  if (!badgeDom) return;
  if (text != null) badgeDom.textContent = text;
  if (severity) badgeDom.setAttribute("data-severity", severity);
}

/* --------------------------------------------------------------------------
   Island 1 (Page 1 — Get Started): Workspace Status Preview
   -------------------------------------------------------------------------- */
function hydrateFirstWidgetIsland(existingDomId, staticNode, props) {
  const initialName = (props && props.initialName) || "Operations Portal";
  const initialCount = Number((props && props.initialCount) || 1);

  const rootEl = new ville.html.Element("div");
  rootEl.useElement(staticNode);

  const inputDom = staticNode.querySelector("input[type='text']");
  const switchDom = staticNode.querySelector("input[type='checkbox'][role='switch']");
  const incBtnDom = staticNode.querySelector("[data-action='increment']");
  const resetBtnDom = staticNode.querySelector("[data-action='reset']");
  const badgeDom = staticNode.querySelector(".ville-badge");
  const alertDom = staticNode.querySelector(".ville-alert");

  const nameField = new TextField(initialName, "Enter workspace name...");
  if (inputDom) Hydrator.hydrateIsland(inputDom, () => nameField, { syncAppearance: false });

  const bannerSwitch = new Switch("Show live status banner");
  if (switchDom && switchDom.parentElement) {
    Hydrator.hydrateIsland(switchDom.parentElement, () => bannerSwitch, { syncAppearance: false });
  }
  bannerSwitch.setValue(true);

  const incButton = new Button("Increment Counter", null, "filled");
  if (incBtnDom) Hydrator.hydrateIsland(incBtnDom, () => incButton, { syncAppearance: false });

  const resetButton = new Button("Reset", null, "outline");
  if (resetBtnDom) Hydrator.hydrateIsland(resetBtnDom, () => resetButton, { syncAppearance: false });

  const countBadge = new Badge(`${initialCount} active`, "success");
  if (badgeDom) Hydrator.hydrateIsland(badgeDom, () => countBadge, { syncAppearance: false });

  const statusAlert = new Alert(
    `${initialName} ready`,
    `Hydrated live via ville.html.Hydrator — ${initialCount} build checkpoint logged.`,
    "success"
  );
  if (alertDom) Hydrator.hydrateIsland(alertDom, () => statusAlert, { syncAppearance: false });

  registerWidgets(nameField, bannerSwitch, incButton, resetButton, countBadge, statusAlert);

  let currentCount = initialCount;
  let currentName = initialName;

  function sync() {
    const cleanName = (currentName || "").trim() || "Untitled Workspace";
    const unit = currentCount === 1 ? "checkpoint" : "checkpoints";
    countBadge.setLabel(`${currentCount} active`);
    updateBadgeDom(badgeDom, `${currentCount} active`, "success");
    statusAlert.setTitle(`${cleanName} ready`);
    statusAlert.setMessage(`Hydrated live via ville.html.Hydrator — ${currentCount} build ${unit} logged.`);
    updateAlertDom(
      alertDom,
      `${cleanName} ready`,
      `Hydrated live via ville.html.Hydrator — ${currentCount} build ${unit} logged.`,
      "success"
    );
  }

  if (inputDom) {
    inputDom.addEventListener("input", () => {
      currentName = inputDom.value;
      nameField.setValue(currentName);
      sync();
    });
  }
  if (switchDom) {
    switchDom.addEventListener("change", () => {
      const show = Boolean(switchDom.checked);
      bannerSwitch.setValue(show);
      if (alertDom) alertDom.hidden = !show;
    });
  }
  incButton.addListener("execute", () => {
    currentCount += 1;
    sync();
  });
  resetButton.addListener("execute", () => {
    currentCount = 1;
    currentName = initialName;
    if (inputDom) inputDom.value = initialName;
    if (switchDom) switchDom.checked = true;
    if (alertDom) alertDom.hidden = false;
    nameField.setValue(initialName);
    bannerSwitch.setValue(true);
    sync();
  });

  return rootEl;
}

/* --------------------------------------------------------------------------
   Island 2 (Page 2 — Core Concepts): Reactive Property Binding (.bind())
   -------------------------------------------------------------------------- */
function hydrateConceptsBindingIsland(existingDomId, staticNode, props) {
  const initialVal = Number((props && props.initialValue) ?? 68);
  const rootEl = new ville.html.Element("div");
  rootEl.useElement(staticNode);

  const sliderDom = staticNode.querySelector("input[type='range']");
  const progressDom = staticNode.querySelector("progress");
  const readoutDom = staticNode.querySelector("[data-binding-readout]");
  const badgeDom = staticNode.querySelector(".ville-badge");
  const bumpDom = staticNode.querySelector("[data-action='bump']");
  const completeDom = staticNode.querySelector("[data-action='complete']");
  const resetDom = staticNode.querySelector("[data-action='reset']");

  const slider = new Slider(0, initialVal, 100);
  if (sliderDom) Hydrator.hydrateIsland(sliderDom, () => slider, { syncAppearance: false });

  const progress = new ProgressBar(initialVal, 100);
  if (progressDom) Hydrator.hydrateIsland(progressDom, () => progress, { syncAppearance: false });

  const pctBadge = new Badge(`${initialVal}% complete`, "info");
  if (badgeDom) Hydrator.hydrateIsland(badgeDom, () => pctBadge, { syncAppearance: false });

  const bumpBtn = new Button("+10%", null, "filled");
  if (bumpDom) Hydrator.hydrateIsland(bumpDom, () => bumpBtn, { syncAppearance: false });

  const completeBtn = new Button("Set 100%", null, "outline");
  if (completeDom) Hydrator.hydrateIsland(completeDom, () => completeBtn, { syncAppearance: false });

  const resetBtn = new Button("Reset (68%)", null, "light");
  if (resetDom) Hydrator.hydrateIsland(resetDom, () => resetBtn, { syncAppearance: false });

  registerWidgets(slider, progress, pctBadge, bumpBtn, completeBtn, resetBtn);

  // Real reactive `.bind()` from Slider -> ProgressBar
  slider.bind("value", progress, "value");

  function setLevel(val) {
    const clamped = Math.max(0, Math.min(100, Math.round(Number(val) || 0)));
    slider.setValue(clamped);
    if (sliderDom) sliderDom.value = String(clamped);
    if (progressDom) progressDom.value = clamped;
    if (readoutDom) readoutDom.textContent = `${clamped} / 100`;
    const sev = clamped >= 100 ? "success" : clamped >= 50 ? "info" : "warning";
    pctBadge.setLabel(`${clamped}% complete`);
    updateBadgeDom(badgeDom, `${clamped}% complete`, sev);
  }

  if (sliderDom) {
    sliderDom.addEventListener("input", () => setLevel(sliderDom.value));
  }
  bumpBtn.addListener("execute", () => setLevel(slider.getValue() + 10));
  completeBtn.addListener("execute", () => setLevel(100));
  resetBtn.addListener("execute", () => setLevel(initialVal));

  return rootEl;
}

/* --------------------------------------------------------------------------
   Island 3 (Page 3 — Themes & Styling): Multi-Theme Live Workbench
   -------------------------------------------------------------------------- */
function hydrateThemesWorkbenchIsland(existingDomId, staticNode) {
  const rootEl = new ville.html.Element("div");
  rootEl.useElement(staticNode);

  const inputDom = staticNode.querySelector("input[type='text']");
  const switchDom = staticNode.querySelector("input[type='checkbox'][role='switch']");
  const filledDom = staticNode.querySelector("[data-btn-role='filled']");
  const outlineDom = staticNode.querySelector("[data-btn-role='outline']");
  const lightDom = staticNode.querySelector("[data-btn-role='light']");
  const alertDom = staticNode.querySelector(".ville-alert");

  const input = new TextField("Design System Chameleon", "Type to test focus ring...");
  if (inputDom) Hydrator.hydrateIsland(inputDom, () => input, { syncAppearance: false });

  const sw = new Switch("Follow native CSS custom properties");
  if (switchDom && switchDom.parentElement) {
    Hydrator.hydrateIsland(switchDom.parentElement, () => sw, { syncAppearance: false });
  }

  const bFilled = new Button("Primary Action", null, "filled");
  if (filledDom) Hydrator.hydrateIsland(filledDom, () => bFilled, { syncAppearance: false });

  const bOutline = new Button("Secondary", null, "outline");
  if (outlineDom) Hydrator.hydrateIsland(outlineDom, () => bOutline, { syncAppearance: false });

  const bLight = new Button("Subtle", null, "light");
  if (lightDom) Hydrator.hydrateIsland(lightDom, () => bLight, { syncAppearance: false });

  const alert = new Alert("Zero Widget Code Changes", "Live theme synced via Appearance manager.", "info");
  if (alertDom) Hydrator.hydrateIsland(alertDom, () => alert, { syncAppearance: false });

  registerWidgets(input, sw, bFilled, bOutline, bLight, alert);
  return rootEl;
}

/* --------------------------------------------------------------------------
   Island 4 (Page 4 — Ecosystem & Backends): Server Error Normalization
   -------------------------------------------------------------------------- */
function hydrateBackendErrorsIsland(existingDomId, staticNode) {
  const rootEl = new ville.html.Element("div");
  rootEl.useElement(staticNode);

  const emailDom = staticNode.querySelector("input[type='text']");
  const badgeDom = staticNode.querySelector("[data-form-badge]");
  const alertDom = staticNode.querySelector(".ville-alert");
  const laravelDom = staticNode.querySelector("[data-action='laravel-422']");
  const rfcDom = staticNode.querySelector("[data-action='rfc-9457']");
  const clearDom = staticNode.querySelector("[data-action='clear']");

  const emailField = new TextField("alex@example.org", "name@company.com");
  if (emailDom) Hydrator.hydrateIsland(emailDom, () => emailField, { syncAppearance: false });

  const laravelBtn = new Button("Simulate Laravel 422", null, "filled");
  if (laravelDom) Hydrator.hydrateIsland(laravelDom, () => laravelBtn, { syncAppearance: false });

  const rfcBtn = new Button("Simulate RFC 9457", null, "outline");
  if (rfcDom) Hydrator.hydrateIsland(rfcDom, () => rfcBtn, { syncAppearance: false });

  const clearBtn = new Button("Clear Errors", null, "light");
  if (clearDom) Hydrator.hydrateIsland(clearDom, () => clearBtn, { syncAppearance: false });

  registerWidgets(emailField, laravelBtn, rfcBtn, clearBtn);

  function normalizeSample(kind) {
    if (kind === "laravel") {
      const payload = {
        message: "The email has already been taken.",
        errors: { email: ["The email has already been taken."] }
      };
      const norm =
        DataAdapter && typeof DataAdapter.normalizeErrors === "function"
          ? DataAdapter.normalizeErrors(payload, "laravel")
          : { fieldErrors: { email: ["The email has already been taken."] } };
      const msg = (norm.fieldErrors && norm.fieldErrors.email && norm.fieldErrors.email[0]) || payload.message;
      if (emailDom) emailDom.setAttribute("aria-invalid", "true");
      updateBadgeDom(badgeDom, "422 Invalid", "error");
      updateAlertDom(alertDom, "Laravel 422 Normalized (email)", msg, "error");
    } else if (kind === "rfc9457") {
      const payload = {
        type: "https://api.example.org/problems/validation",
        title: "Unprocessable Entity",
        status: 422,
        detail: "Account email domain is not authorized for this workspace.",
        errors: [{ field: "email", detail: "Account email domain is not authorized for this workspace." }]
      };
      const norm =
        DataAdapter && typeof DataAdapter.normalizeErrors === "function"
          ? DataAdapter.normalizeErrors(payload, "rfc9457")
          : { detail: payload.detail };
      const msg =
        (norm.fieldErrors && norm.fieldErrors.email && norm.fieldErrors.email[0]) ||
        norm.detail ||
        payload.detail;
      if (emailDom) emailDom.setAttribute("aria-invalid", "true");
      updateBadgeDom(badgeDom, "RFC 9457 Problem", "warning");
      updateAlertDom(alertDom, "RFC 9457 Problem Details (email)", msg, "warning");
    } else {
      if (emailDom) emailDom.removeAttribute("aria-invalid");
      updateBadgeDom(badgeDom, "Valid", "success");
      updateAlertDom(
        alertDom,
        "Ready to submit",
        "All field errors cleared — form is valid and ready for toPatch().",
        "success"
      );
    }
  }

  laravelBtn.addListener("execute", () => normalizeSample("laravel"));
  rfcBtn.addListener("execute", () => normalizeSample("rfc9457"));
  clearBtn.addListener("execute", () => normalizeSample("clear"));

  return rootEl;
}

/* --------------------------------------------------------------------------
   Island 5 (Page 5 — Qooxdoo Migration): Incremental Coexistence Stepper
   -------------------------------------------------------------------------- */
function hydrateMigrationInlineIsland(existingDomId, staticNode) {
  const rootEl = new ville.html.Element("div");
  rootEl.useElement(staticNode);

  const badgeDom = staticNode.querySelector("[data-phase-badge]");
  const alertDom = staticNode.querySelector(".ville-alert");
  const nextDom = staticNode.querySelector("[data-action='next-stage']");
  const resetDom = staticNode.querySelector("[data-action='reset-stage']");

  const nextBtn = new Button("Advance Migration Stage", null, "filled");
  if (nextDom) Hydrator.hydrateIsland(nextDom, () => nextBtn, { syncAppearance: false });

  const resetBtn = new Button("Restart", null, "outline");
  if (resetDom) Hydrator.hydrateIsland(resetDom, () => resetBtn, { syncAppearance: false });

  registerWidgets(nextBtn, resetBtn);

  const stages = [
    {
      badge: "Phase 1 · Analyze",
      severity: "info",
      title: "Stage 1 of 3 — Zero-Skip Analysis",
      msg: "Run ville-migrate.js --analyze on your Qooxdoo v7.9 codebase to map every qx.* symbol against the 198-entry QX7_TO_VILLEUI_CLASS_MAP.json."
    },
    {
      badge: "Phase 2 · Coexist",
      severity: "warning",
      title: "Stage 2 of 3 — Mount via ville.ui.root.Inline",
      msg: "Mount modernized ES2025 views directly inside existing legacy containers view-by-view using InlineRoot with zero-build ESM or Vite — zero big-bang rewrite."
    },
    {
      badge: "Phase 3 · Pure ES2025",
      severity: "success",
      title: "Stage 3 of 3 — Retire Legacy Compiler",
      msg: "Remove @qooxdoo/framework & @qooxdoo/compiler, ship tree-shaken Vite ESM (~33–42 KB gzip), and lock CI with audit:risk, audit:baseline, and audit:budgets."
    }
  ];

  let idx = 0;
  function renderStage() {
    const s = stages[idx];
    updateBadgeDom(badgeDom, s.badge, s.severity);
    updateAlertDom(alertDom, s.title, s.msg, s.severity);
  }

  nextBtn.addListener("execute", () => {
    idx = (idx + 1) % stages.length;
    renderStage();
  });
  resetBtn.addListener("execute", () => {
    idx = 0;
    renderStage();
  });

  return rootEl;
}

/* --------------------------------------------------------------------------
   Global Docs Command Palette (`ville.ui.overlay.Spotlight` — Cmd/Ctrl+K)
   -------------------------------------------------------------------------- */
function mountDocsSpotlight() {
  if (typeof Spotlight !== "function") return null;
  let rawItems = [];
  try {
    const idxNode = document.getElementById("ville-docs-search-index");
    if (idxNode && idxNode.textContent) {
      rawItems = JSON.parse(idxNode.textContent);
    }
  } catch (_) {}
  if (!Array.isArray(rawItems) || rawItems.length === 0) return null;

  const actions = rawItems.map((item) => ({
    id: item.id,
    label: item.label,
    description: item.description || "",
    group: item.group || "Docs",
    keywords: item.keywords || [],
    badge: item.badge || null,
    shortcut: item.shortcut || null,
    onClick() {
      if (item.actionType === "toggle-scheme") {
        const schemeBtn = document.getElementById("docsSchemeToggle");
        if (schemeBtn) schemeBtn.click();
      } else if (item.actionType === "theme" && item.themeKey) {
        if (typeof window.__villeDocsApplyTheme === "function") {
          window.__villeDocsApplyTheme(item.themeKey);
        }
      } else if (item.href) {
        if (item.external) {
          window.open(item.href, "_blank", "noopener");
        } else {
          window.location.href = item.href;
        }
      }
    }
  }));

  const spotlight = new Spotlight(actions, {
    placeholder: "Search docs, STRAT-* decisions, themes, or commands...",
    nothingFound: "No matching docs, STRAT-* decisions, or commands.",
    shortcut: "mod+k",
    searchLabel: "Ville UI documentation command palette"
  });
  registerWidgets(spotlight);

  const triggerBtn = document.getElementById("docsSpotlightTrigger");
  if (triggerBtn) {
    triggerBtn.addEventListener("click", () => spotlight.open());
  }

  window.__villeDocsSpotlightReady = true;
  return spotlight;
}

if (typeof document !== "undefined") {
  const boot = () => {
    const result = Hydrator.hydrateAll({
      "first-widget-playground": hydrateFirstWidgetIsland,
      "concepts-binding-playground": hydrateConceptsBindingIsland,
      "themes-workbench-playground": hydrateThemesWorkbenchIsland,
      "backend-errors-playground": hydrateBackendErrorsIsland,
      "migration-inline-playground": hydrateMigrationInlineIsland
    });

    mountDocsSpotlight();

    window.__villeDocsSyncAppearance = (themeName) => {
      const key = THEME_KEY_MAP[themeName] || "ville";
      const appMgr = ville?.theme?.manager?.Appearance?.getInstance?.();
      if (appMgr && ville?.theme?.[key]?.Appearance) {
        appMgr.setTheme(ville.theme[key].Appearance);
        hydratedWidgets.forEach((w) => {
          if (w && typeof w.syncAppearance === "function") w.syncAppearance();
        });
        if (ville?.html?.Element?.flush) {
          ville.html.Element.flush();
        }
      }
    };

    if (result && result.size > 0) {
      document.querySelectorAll(".hydrate-status-text").forEach((el) => {
        el.textContent = "Hydrated via ville.html.Hydrator";
      });
      window.__villeDocsHydrated = true;
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
}
