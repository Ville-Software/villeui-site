/**
 * Progressive Docs Workbench Chrome (`assets/docs-chrome.js`).
 * Zero `.innerHTML =`, works identically over `http://` (alongside `hydrate-docs.mjs`)
 * and when opened directly via `file://` across all 5 docs pages.
 */
(() => {
  const root = document.documentElement;
  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  const schemeBtn = document.getElementById("docsSchemeToggle");
  const themeSelect = document.getElementById("docsThemeSelect");
  const themeLink = document.getElementById("ville-theme-css");
  const menuBtn = document.getElementById("docsMenuBtn");
  const sidebar = document.getElementById("docsSidebar");
  const mql = window.matchMedia("(prefers-color-scheme: dark)");

  // 1. Light / Dark Scheme Sync (activates dark tokens across all 8 core + compat themes)
  function readScheme() {
    try {
      const v = localStorage.getItem("color-scheme");
      return v === "light" || v === "dark" ? v : null;
    } catch (_) {
      return null;
    }
  }

  function applyScheme(stored) {
    const effective = stored || (mql.matches ? "dark" : "light");
    const isDark = effective === "dark";
    if (metaScheme) metaScheme.content = stored || "light dark";
    root.setAttribute("data-theme", effective);
    root.setAttribute("data-mantine-color-scheme", effective);
    root.setAttribute("data-color-scheme", effective);
    root.setAttribute("data-mui-color-scheme", effective);
    root.classList.toggle("dark", isDark);
    root.classList.toggle("theme-dark", isDark);
  }

  applyScheme(readScheme());
  mql.addEventListener("change", () => {
    if (!readScheme()) applyScheme(null);
  });

  if (schemeBtn) {
    schemeBtn.addEventListener("click", () => {
      const sys = mql.matches ? "dark" : "light";
      const cur = readScheme() || sys;
      const next = cur === "dark" ? "light" : "dark";
      try {
        if (next === sys) localStorage.removeItem("color-scheme");
        else localStorage.setItem("color-scheme", next);
      } catch (_) {}
      applyScheme(next === sys ? null : next);
    });
  }

  // 2. Live 8-Theme CSS Stylesheet + Appearance Class Sync
  const themeHrefMap = {
    ville: "./assets/themes/ville.css",
    clean: "./assets/themes/clean.css",
    fluent: "./assets/themes/compat/fluent.css",
    carbon: "./assets/themes/compat/carbon.css",
    mui: "./assets/themes/compat/mui.css",
    mantine: "./assets/themes/compat/mantine.css",
    shadcn: "./assets/themes/compat/shadcn.css",
    graphite: "./assets/themes/compat/graphite.css"
  };

  let themeClassMap = null;
  try {
    const mapNode = document.getElementById("ville-theme-class-map");
    if (mapNode && mapNode.textContent) {
      themeClassMap = JSON.parse(mapNode.textContent);
    }
  } catch (_) {}

  function syncPreviewThemeClasses(key) {
    if (!themeClassMap || !themeClassMap[key]) return;
    const classes = themeClassMap[key];
    document.querySelectorAll("[data-ville-island]").forEach((island) => {
      island.querySelectorAll('[data-btn-role="filled"]').forEach((b) => {
        if (classes.btnFilled) b.className = classes.btnFilled;
      });
      island.querySelectorAll('[data-btn-role="outline"]').forEach((b) => {
        if (classes.btnOutline) b.className = classes.btnOutline;
      });
      island.querySelectorAll('[data-btn-role="light"]').forEach((b) => {
        if (classes.btnLight) b.className = classes.btnLight;
      });
      island.querySelectorAll('input[type="text"]').forEach((inp) => {
        if (classes.input) inp.className = classes.input;
      });
    });

    // Sync inline theme lab pills & badge if present (Page 3)
    document.querySelectorAll("[data-quick-theme]").forEach((pill) => {
      pill.setAttribute("aria-pressed", pill.getAttribute("data-quick-theme") === key ? "true" : "false");
    });
    document.querySelectorAll("[data-theme-badge]").forEach((b) => {
      b.textContent = "Theme: " + key;
    });
  }

  function applyTheme(name) {
    const key = Object.prototype.hasOwnProperty.call(themeHrefMap, name) ? name : "ville";
    root.setAttribute("data-ville-theme", key === "graphite" ? "obsidian" : key);
    if (themeLink) themeLink.setAttribute("href", themeHrefMap[key]);
    if (themeSelect && themeSelect.value !== key) themeSelect.value = key;
    if (typeof window.__villeDocsSyncAppearance === "function") {
      window.__villeDocsSyncAppearance(key);
    }
    syncPreviewThemeClasses(key);
    try {
      localStorage.setItem("ville-docs-theme", key);
    } catch (_) {}
  }
  window.__villeDocsApplyTheme = applyTheme;

  try {
    const savedTheme = localStorage.getItem("ville-docs-theme");
    if (savedTheme && themeHrefMap[savedTheme]) applyTheme(savedTheme);
  } catch (_) {}

  if (themeSelect) {
    themeSelect.addEventListener("change", () => applyTheme(themeSelect.value));
  }

  // 3. Mobile Sidebar Drawer Toggle
  if (menuBtn && sidebar) {
    menuBtn.addEventListener("click", () => {
      const open = !sidebar.classList.contains("is-open");
      sidebar.classList.toggle("is-open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  // 4. Delegated Click Handlers (Tabs, Copy, Quick Theme Pills)
  document.addEventListener("click", (e) => {
    const quickThemeBtn = e.target.closest("[data-quick-theme]");
    if (quickThemeBtn) {
      applyTheme(quickThemeBtn.getAttribute("data-quick-theme"));
      return;
    }

    const tabBtn = e.target.closest("[data-tab-group]");
    if (tabBtn) {
      const group = tabBtn.getAttribute("data-tab-group");
      const targetId = tabBtn.getAttribute("data-tab-target");
      document.querySelectorAll('[data-tab-group="' + group + '"]').forEach((b) => {
        b.setAttribute("aria-selected", b === tabBtn ? "true" : "false");
      });
      document.querySelectorAll('[data-tab-panel="' + group + '"]').forEach((p) => {
        p.hidden = p.id !== targetId;
      });
      return;
    }

    const copyBtn = e.target.closest("[data-copy-group]");
    if (copyBtn) {
      const group = copyBtn.getAttribute("data-copy-group");
      const visiblePanel = Array.from(
        document.querySelectorAll('[data-tab-panel="' + group + '"]')
      ).find((p) => !p.hidden);
      let codeEl = visiblePanel ? visiblePanel.querySelector("code") : null;
      if (!codeEl) codeEl = document.querySelector('[data-copy-source="' + group + '-js"]');
      const text = codeEl ? codeEl.textContent : "";
      if (text && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(() => {
            copyBtn.textContent = "Copied";
            copyBtn.classList.add("is-copied");
            setTimeout(() => {
              copyBtn.textContent = "Copy";
              copyBtn.classList.remove("is-copied");
            }, 1500);
          })
          .catch(() => {});
      }
    }
  });

  // 5. Right Rail ScrollSpy via IntersectionObserver
  const tocLinks = Array.from(document.querySelectorAll("[data-toc-target]"));
  const observed = tocLinks
    .map((a) => document.getElementById(a.getAttribute("data-toc-target")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && observed.length) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            tocLinks.forEach((a) =>
              a.classList.toggle(
                "is-active",
                a.getAttribute("data-toc-target") === entry.target.id
              )
            );
          }
        }
      },
      { rootMargin: "-18% 0px -70% 0px", threshold: 0 }
    );
    observed.forEach((el) => io.observe(el));
  }

  // 6. file:// Progressive Fallbacks for all 5 Interactive Islands
  function setAlertFallback(alertDom, title, msg, severity) {
    if (!alertDom) return;
    if (severity) {
      alertDom.setAttribute("data-severity", severity);
      alertDom.setAttribute("role", severity === "error" || severity === "warning" ? "alert" : "status");
    }
    const t = alertDom.querySelector(".ville-alert-title");
    const m = alertDom.querySelector(".ville-alert-message");
    if (t) t.textContent = title;
    if (m) m.textContent = msg;
  }

  window.addEventListener("load", () => {
    setTimeout(() => {
      if (window.__villeDocsHydrated) return;

      // Page 1 fallback
      const p1 = document.querySelector('[data-ville-island="first-widget-playground"]');
      if (p1) {
        const inputDom = p1.querySelector('input[type="text"]');
        const switchDom = p1.querySelector('input[type="checkbox"][role="switch"]');
        const incBtn = p1.querySelector('[data-action="increment"]');
        const resetBtn = p1.querySelector('[data-action="reset"]');
        const badgeDom = p1.querySelector(".ville-badge");
        const alertDom = p1.querySelector(".ville-alert");
        let count = 1;
        const sync = () => {
          const name = (inputDom && inputDom.value.trim()) || "Untitled Workspace";
          const unit = count === 1 ? "checkpoint" : "checkpoints";
          if (badgeDom) badgeDom.textContent = count + " active";
          setAlertFallback(alertDom, name + " ready", "Interactive preview — " + count + " build " + unit + " logged.", "success");
        };
        if (inputDom) inputDom.addEventListener("input", sync);
        if (switchDom && alertDom) switchDom.addEventListener("change", () => { alertDom.hidden = !switchDom.checked; });
        if (incBtn) incBtn.addEventListener("click", () => { count += 1; sync(); });
        if (resetBtn) resetBtn.addEventListener("click", () => {
          count = 1;
          if (inputDom) inputDom.value = "Operations Portal";
          if (switchDom) switchDom.checked = true;
          if (alertDom) alertDom.hidden = false;
          sync();
        });
      }

      // Page 2 fallback
      const p2 = document.querySelector('[data-ville-island="concepts-binding-playground"]');
      if (p2) {
        const sliderDom = p2.querySelector('input[type="range"]');
        const progressDom = p2.querySelector("progress");
        const readoutDom = p2.querySelector("[data-binding-readout]");
        const badgeDom = p2.querySelector(".ville-badge");
        let val = 68;
        const setVal = (next) => {
          val = Math.max(0, Math.min(100, Math.round(Number(next) || 0)));
          if (sliderDom) sliderDom.value = String(val);
          if (progressDom) progressDom.value = val;
          if (readoutDom) readoutDom.textContent = val + " / 100";
          if (badgeDom) {
            badgeDom.textContent = val + "% complete";
            badgeDom.setAttribute("data-severity", val >= 100 ? "success" : val >= 50 ? "info" : "warning");
          }
        };
        if (sliderDom) sliderDom.addEventListener("input", () => setVal(sliderDom.value));
        const bump = p2.querySelector('[data-action="bump"]');
        const comp = p2.querySelector('[data-action="complete"]');
        const rst = p2.querySelector('[data-action="reset"]');
        if (bump) bump.addEventListener("click", () => setVal(val + 10));
        if (comp) comp.addEventListener("click", () => setVal(100));
        if (rst) rst.addEventListener("click", () => setVal(68));
      }

      // Page 4 fallback
      const p4 = document.querySelector('[data-ville-island="backend-errors-playground"]');
      if (p4) {
        const emailDom = p4.querySelector('input[type="text"]');
        const badgeDom = p4.querySelector("[data-form-badge]");
        const alertDom = p4.querySelector(".ville-alert");
        const bLar = p4.querySelector('[data-action="laravel-422"]');
        const bRfc = p4.querySelector('[data-action="rfc-9457"]');
        const bClr = p4.querySelector('[data-action="clear"]');
        if (bLar) bLar.addEventListener("click", () => {
          if (emailDom) emailDom.setAttribute("aria-invalid", "true");
          if (badgeDom) { badgeDom.textContent = "422 Invalid"; badgeDom.setAttribute("data-severity", "error"); }
          setAlertFallback(alertDom, "Laravel 422 Normalized (email)", "The email has already been taken.", "error");
        });
        if (bRfc) bRfc.addEventListener("click", () => {
          if (emailDom) emailDom.setAttribute("aria-invalid", "true");
          if (badgeDom) { badgeDom.textContent = "RFC 9457 Problem"; badgeDom.setAttribute("data-severity", "warning"); }
          setAlertFallback(alertDom, "RFC 9457 Problem Details (email)", "Account email domain is not authorized for this workspace.", "warning");
        });
        if (bClr) bClr.addEventListener("click", () => {
          if (emailDom) emailDom.removeAttribute("aria-invalid");
          if (badgeDom) { badgeDom.textContent = "Valid"; badgeDom.setAttribute("data-severity", "success"); }
          setAlertFallback(alertDom, "Ready to submit", "All field errors cleared — form is valid and ready for toPatch().", "success");
        });
      }

      // Page 5 fallback
      const p5 = document.querySelector('[data-ville-island="migration-inline-playground"]');
      if (p5) {
        const badgeDom = p5.querySelector("[data-phase-badge]");
        const alertDom = p5.querySelector(".ville-alert");
        const nextBtn = p5.querySelector('[data-action="next-stage"]');
        const resetBtn = p5.querySelector('[data-action="reset-stage"]');
        const stages = [
          { badge: "Phase 1 · Analyze", sev: "info", title: "Stage 1 of 3 — Zero-Skip Analysis", msg: "Run ville-migrate.js --analyze on your Qooxdoo v7.9 codebase to map every qx.* symbol against the 198-entry QX7_TO_VILLEUI_CLASS_MAP.json." },
          { badge: "Phase 2 · Coexist", sev: "warning", title: "Stage 2 of 3 — Mount via ville.ui.root.Inline", msg: "Mount modernized ES2025 views directly inside existing legacy containers view-by-view using InlineRoot with zero-build ESM or Vite — zero big-bang rewrite." },
          { badge: "Phase 3 · Pure ES2025", sev: "success", title: "Stage 3 of 3 — Retire Legacy Compiler", msg: "Remove @qooxdoo/framework & @qooxdoo/compiler, ship tree-shaken Vite ESM (~33–42 KB gzip), and lock CI with audit:risk, audit:baseline, and audit:budgets." }
        ];
        let idx = 0;
        const paint = () => {
          const s = stages[idx];
          if (badgeDom) { badgeDom.textContent = s.badge; badgeDom.setAttribute("data-severity", s.sev); }
          setAlertFallback(alertDom, s.title, s.msg, s.sev);
        };
        if (nextBtn) nextBtn.addEventListener("click", () => { idx = (idx + 1) % stages.length; paint(); });
        if (resetBtn) resetBtn.addEventListener("click", () => { idx = 0; paint(); });
      }

      // 7. file:// Progressive Spotlight Cmd/Ctrl+K Fallback (when ES module Hydrator cannot run over file://)
      if (!window.__villeDocsSpotlightReady) {
        let items = [];
        try {
          const idxNode = document.getElementById("ville-docs-search-index");
          if (idxNode && idxNode.textContent) items = JSON.parse(idxNode.textContent);
        } catch (_) {}

        if (Array.isArray(items) && items.length > 0) {
          const dlg = document.createElement("dialog");
          dlg.className = "ville-modal ville-spotlight";
          dlg.setAttribute("aria-label", "Ville UI documentation command palette");
          dlg.setAttribute("closedby", "any");

          const shell = document.createElement("div");
          shell.className = "ville-spotlight-shell";

          const header = document.createElement("div");
          header.className = "ville-spotlight-header";
          const icon = document.createElement("span");
          icon.className = "ville-spotlight-icon";
          icon.setAttribute("aria-hidden", "true");
          icon.textContent = "⌕";
          const input = document.createElement("input");
          input.type = "search";
          input.className = "ville-spotlight-input";
          input.setAttribute("role", "combobox");
          input.setAttribute("aria-label", "Ville UI documentation command palette");
          input.setAttribute("aria-expanded", "true");
          input.setAttribute("autocomplete", "off");
          input.placeholder = "Search docs, STRAT-* decisions, themes, or commands...";
          const closeBtn = document.createElement("button");
          closeBtn.type = "button";
          closeBtn.className = "ville-spotlight-close";
          closeBtn.setAttribute("aria-label", "Close command palette");
          closeBtn.textContent = "ESC";
          header.append(icon, input, closeBtn);

          const list = document.createElement("div");
          list.className = "ville-spotlight-list";
          list.setAttribute("role", "listbox");

          const footer = document.createElement("div");
          footer.className = "ville-spotlight-footer";
          const hints = document.createElement("div");
          hints.textContent = "↑↓ Navigate  ·  ↵ Select  ·  ESC Close";
          const countEl = document.createElement("span");
          footer.append(hints, countEl);

          shell.append(header, list, footer);
          dlg.appendChild(shell);
          document.body.appendChild(dlg);

          let filtered = [];
          let activeIdx = 0;
          let optionButtons = [];

          function runItem(item) {
            if (!item) return;
            dlg.close();
            if (item.actionType === "toggle-scheme") {
              if (schemeBtn) schemeBtn.click();
            } else if (item.actionType === "theme" && item.themeKey) {
              applyTheme(item.themeKey);
            } else if (item.href) {
              if (item.external) window.open(item.href, "_blank", "noopener");
              else window.location.href = item.href;
            }
          }

          function syncActive() {
            optionButtons.forEach((b, i) => {
              const on = i === activeIdx;
              b.setAttribute("aria-selected", String(on));
              b.setAttribute("data-active", on ? "true" : "false");
            });
            if (optionButtons[activeIdx]) {
              optionButtons[activeIdx].scrollIntoView({ block: "nearest" });
            }
          }

          function paintList() {
            const q = input.value.trim().toLowerCase();
            const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
            const matched = tokens.length === 0
              ? items.slice()
              : items.filter((it) => {
                  const hay = [
                    it.label, it.description, it.group,
                    Array.isArray(it.keywords) ? it.keywords.join(" ") : ""
                  ].join(" ").toLowerCase();
                  return tokens.every((t) => hay.includes(t));
                });

            const grouped = new Map();
            matched.forEach((it) => {
              const g = it.group || "Docs";
              if (!grouped.has(g)) grouped.set(g, []);
              grouped.get(g).push(it);
            });

            filtered = [];
            optionButtons = [];
            list.replaceChildren();
            countEl.textContent = matched.length === 1 ? "1 result" : matched.length + " results";

            if (matched.length === 0) {
              const empty = document.createElement("div");
              empty.className = "ville-spotlight-empty";
              empty.textContent = "No matching docs, STRAT-* decisions, or commands.";
              list.appendChild(empty);
              return;
            }

            grouped.forEach((bucket, gName) => {
              const gh = document.createElement("div");
              gh.className = "ville-spotlight-group";
              gh.textContent = gName;
              list.appendChild(gh);
              bucket.forEach((item) => {
                const idx = filtered.length;
                filtered.push(item);
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "ville-spotlight-action";
                btn.setAttribute("role", "option");
                const body = document.createElement("span");
                body.className = "ville-spotlight-action-body";
                const lbl = document.createElement("span");
                lbl.className = "ville-spotlight-action-label";
                lbl.textContent = item.label;
                body.appendChild(lbl);
                if (item.description) {
                  const desc = document.createElement("span");
                  desc.className = "ville-spotlight-action-desc";
                  desc.textContent = item.description;
                  body.appendChild(desc);
                }
                btn.appendChild(body);
                if (item.badge) {
                  const bd = document.createElement("span");
                  bd.className = "ville-spotlight-action-badge";
                  bd.textContent = item.badge;
                  btn.appendChild(bd);
                }
                btn.addEventListener("mouseenter", () => { activeIdx = idx; syncActive(); });
                btn.addEventListener("click", () => runItem(item));
                optionButtons.push(btn);
                list.appendChild(btn);
              });
            });
            activeIdx = 0;
            syncActive();
          }

          function openPalette() {
            input.value = "";
            paintList();
            if (!dlg.open) dlg.showModal();
            input.focus();
          }

          input.addEventListener("input", paintList);
          input.addEventListener("keydown", (e) => {
            if (e.key === "ArrowDown" && filtered.length) {
              e.preventDefault();
              activeIdx = (activeIdx + 1) % filtered.length;
              syncActive();
            } else if (e.key === "ArrowUp" && filtered.length) {
              e.preventDefault();
              activeIdx = (activeIdx - 1 + filtered.length) % filtered.length;
              syncActive();
            } else if (e.key === "Enter" && filtered.length) {
              e.preventDefault();
              if (e.isComposing || e.keyCode === 229) return;
              runItem(filtered[activeIdx]);
            } else if (e.key === "Escape" && input.value) {
              e.preventDefault();
              e.stopPropagation();
              input.value = "";
              paintList();
            }
          });
          closeBtn.addEventListener("click", () => dlg.close());
          dlg.addEventListener("click", (e) => {
            if (e.target === dlg) {
              const r = dlg.getBoundingClientRect();
              if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
                dlg.close();
              }
            }
          });

          const triggerBtn = document.getElementById("docsSpotlightTrigger");
          if (triggerBtn) triggerBtn.addEventListener("click", openPalette);
          window.addEventListener("keydown", (e) => {
            if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "k") {
              e.preventDefault();
              if (dlg.open) dlg.close();
              else openPalette();
            }
          });
        }
      }
    }, 250);
  });
})();
