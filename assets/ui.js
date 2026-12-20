/*!
 * ui-components — framework-free, accessible UI kit.
 * Components start automatically from data-ui attributes; call UI.init(root) after adding new HTML.
 * MIT License.
 */
(function (global) {
  "use strict";

  const $$ = (root, sel) => Array.from(root.querySelectorAll(sel));
  let uid = 0;
  const id = (prefix) => `${prefix}-${++uid}`;

  /* ---------- Tabs: [data-ui="tabs"] > .ui-tabs__list > .ui-tabs__tab + .ui-tabs__panel ---------- */
  function tabs(el) {
    const list = el.querySelector(".ui-tabs__list");
    const tabsEls = $$(el, ".ui-tabs__tab");
    const panels = $$(el, ".ui-tabs__panel");
    list.setAttribute("role", "tablist");
    tabsEls.forEach((tab, i) => {
      const panel = panels[i];
      tab.id = tab.id || id("tab");
      panel.id = panel.id || id("panel");
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", panel.id);
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
      panel.tabIndex = 0;
      tab.addEventListener("click", () => select(i));
      tab.addEventListener("keydown", (e) => {
        const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabsEls.length - 1 };
        if (e.key in keys) {
          e.preventDefault();
          const next = (keys[e.key] + tabsEls.length) % tabsEls.length;
          select(next);
          tabsEls[next].focus();
        }
      });
    });
    function select(index) {
      tabsEls.forEach((t, i) => {
        const on = i === index;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        panels[i].hidden = !on;
      });
      el.dispatchEvent(new CustomEvent("ui:tab", { detail: { index } }));
    }
    const start = Math.max(0, tabsEls.findIndex((t) => t.getAttribute("aria-selected") === "true"));
    select(start);
  }

  /* ---------- Accordion: [data-ui="accordion"] (add data-single for one-open-at-a-time) ---------- */
  function accordion(el) {
    const heads = $$(el, ".ui-accordion__head");
    heads.forEach((head) => {
      const body = head.nextElementSibling;
      body.id = body.id || id("acc");
      head.setAttribute("aria-controls", body.id);
      if (!head.hasAttribute("aria-expanded")) head.setAttribute("aria-expanded", "false");
      head.addEventListener("click", () => {
        const open = head.getAttribute("aria-expanded") !== "true";
        if (open && el.hasAttribute("data-single")) heads.forEach((h) => h.setAttribute("aria-expanded", "false"));
        head.setAttribute("aria-expanded", String(open));
      });
    });
  }

  /* ---------- Modal: <dialog class="ui-modal" id="x"> + any [data-ui-open="x"] button ---------- */
  function modalTriggers(root) {
    $$(root, "[data-ui-open]").forEach((btn) => {
      if (btn.dataset.uiReady) return;
      btn.dataset.uiReady = "1";
      btn.addEventListener("click", () => {
        const dlg = document.getElementById(btn.dataset.uiOpen);
        if (dlg && typeof dlg.showModal === "function") dlg.showModal();
      });
    });
    $$(root, "dialog.ui-modal").forEach((dlg) => {
      if (dlg.dataset.uiReady) return;
      dlg.dataset.uiReady = "1";
      // Close when the backdrop is clicked.
      dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close("backdrop"); });
      $$(dlg, "[data-ui-close]").forEach((b) => b.addEventListener("click", () => dlg.close(b.value || "close")));
    });
  }

  /* ---------- Toast: UI.toast("Saved", { type: "success", timeout: 4000 }) ---------- */
  function toast(message, options = {}) {
    const { type = "info", timeout = 4000 } = options;
    let box = document.querySelector(".ui-toasts");
    if (!box) {
      box = document.createElement("div");
      box.className = "ui-toasts";
      box.setAttribute("aria-live", "polite");
      document.body.append(box);
    }
    const el = document.createElement("div");
    el.className = `ui-toast ui-toast--${type}`;
    el.setAttribute("role", type === "error" ? "alert" : "status");
    const msg = document.createElement("div");
    msg.className = "ui-toast__msg";
    msg.textContent = message;
    const close = document.createElement("button");
    close.className = "ui-close";
    close.setAttribute("aria-label", "Close");
    close.textContent = "×";
    el.append(msg, close);
    box.append(el);
    let timer = 0;
    let left = timeout;
    let startedAt = 0;
    const remove = () => {
      clearTimeout(timer);
      el.classList.add("is-leaving");
      setTimeout(() => el.remove(), 220);
    };
    close.addEventListener("click", remove);
    if (timeout > 0) {
      // Wait while the pointer or keyboard focus is on the toast, so there is time to read it.
      const resume = () => {
        clearTimeout(timer);
        startedAt = Date.now();
        timer = setTimeout(remove, left);
      };
      const pause = () => {
        clearTimeout(timer);
        left = Math.max(0, left - (Date.now() - startedAt));
        startedAt = Date.now();
      };
      el.addEventListener("mouseenter", pause);
      el.addEventListener("mouseleave", resume);
      el.addEventListener("focusin", pause);
      el.addEventListener("focusout", resume);
      resume();
    }
    return remove;
  }

  /* ---------- Dropdown: [data-ui="dropdown"] > button + .ui-dropdown__menu ---------- */
  function dropdown(el) {
    const btn = el.querySelector("button");
    const menu = el.querySelector(".ui-dropdown__menu");
    const items = () => $$(menu, ".ui-dropdown__item");
    menu.id = menu.id || id("menu");
    menu.setAttribute("role", "menu");
    menu.hidden = true;
    items().forEach((i) => { i.setAttribute("role", "menuitem"); i.tabIndex = -1; });
    btn.setAttribute("aria-haspopup", "menu");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", menu.id);

    const open = (focusIndex = 0) => {
      menu.hidden = false;
      btn.setAttribute("aria-expanded", "true");
      items()[focusIndex]?.focus();
    };
    const close = (focusButton = true) => {
      menu.hidden = true;
      btn.setAttribute("aria-expanded", "false");
      if (focusButton) btn.focus();
    };
    btn.addEventListener("click", () => (menu.hidden ? open() : close()));
    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); open(0); }
      if (e.key === "ArrowUp") { e.preventDefault(); open(items().length - 1); }
    });
    menu.addEventListener("keydown", (e) => {
      const list = items();
      const i = list.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); list[(i + 1) % list.length].focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); list[(i - 1 + list.length) % list.length].focus(); }
      if (e.key === "Escape") close();
      if (e.key === "Tab") close(false);
    });
    menu.addEventListener("click", (e) => {
      const item = e.target.closest(".ui-dropdown__item");
      if (!item) return;
      el.dispatchEvent(new CustomEvent("ui:select", { detail: { value: item.dataset.value ?? item.textContent.trim() } }));
      close();
    });
    document.addEventListener("click", (e) => { if (!el.contains(e.target) && !menu.hidden) close(false); });
  }

  /* ---------- Lightbox: [data-ui="lightbox"] containing <a href="big.jpg"><img alt="caption"></a> ---------- */
  let lightboxEl = null;
  function lightboxDom() {
    if (lightboxEl) return lightboxEl;
    lightboxEl = document.createElement("div");
    lightboxEl.className = "ui-lightbox";
    lightboxEl.hidden = true;
    lightboxEl.setAttribute("role", "dialog");
    lightboxEl.setAttribute("aria-modal", "true");
    lightboxEl.setAttribute("aria-label", "Image viewer");
    lightboxEl.innerHTML =
      '<figure style="margin:0"><img alt=""><figcaption class="ui-lightbox__caption"></figcaption></figure>' +
      '<button class="ui-lightbox__prev" aria-label="Previous">‹</button>' +
      '<button class="ui-lightbox__next" aria-label="Next">›</button>' +
      '<button class="ui-lightbox__close" aria-label="Close">×</button>';
    document.body.append(lightboxEl);
    return lightboxEl;
  }
  function lightbox(gallery) {
    const links = $$(gallery, "a");
    let index = 0;
    let lastFocus = null;
    const box = lightboxDom();
    const img = box.querySelector("img");
    const caption = box.querySelector("figcaption");
    const show = (i) => {
      index = (i + links.length) % links.length;
      const a = links[index];
      img.src = a.href;
      img.alt = a.querySelector("img")?.alt || "";
      caption.textContent = `${img.alt} (${index + 1} / ${links.length})`;
    };
    const onKey = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") show(index + 1);
      if (e.key === "ArrowLeft") show(index - 1);
    };
    const close = () => {
      box.hidden = true;
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      lastFocus?.focus();
    };
    links.forEach((a, i) => a.addEventListener("click", (e) => {
      e.preventDefault();
      lastFocus = a;
      show(i);
      box.hidden = false;
      document.body.style.overflow = "hidden";
      document.addEventListener("keydown", onKey);
      box.onclick = (ev) => {
        if (ev.target === box) close();
        if (ev.target.matches(".ui-lightbox__prev")) show(index - 1);
        if (ev.target.matches(".ui-lightbox__next")) show(index + 1);
        if (ev.target.matches(".ui-lightbox__close")) close();
      };
      box.querySelector(".ui-lightbox__close").focus();
    }));
  }

  /* ---------- Pricing: [data-ui="pricing"] with a checkbox and [data-monthly][data-yearly] prices ---------- */
  function pricing(el) {
    const toggle = el.querySelector("input[type=checkbox]");
    const update = () => {
      const yearly = toggle.checked;
      $$(el, "[data-monthly]").forEach((p) => {
        p.firstChild.nodeValue = yearly ? p.dataset.yearly : p.dataset.monthly;
      });
      $$(el, "[data-period]").forEach((s) => { s.textContent = yearly ? s.dataset.yearlyLabel : s.dataset.monthlyLabel; });
    };
    toggle.addEventListener("change", update);
    update();
  }

  /* ---------- Theme: [data-ui="theme"] checkbox; remembers the choice ---------- */
  const THEME_KEY = "ui-theme";
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    $$(document, '[data-ui="theme"]').forEach((t) => { t.checked = theme === "dark"; });
  }
  function themeSwitch(el) {
    el.checked = document.documentElement.dataset.theme === "dark";
    el.addEventListener("change", () => {
      const theme = el.checked ? "dark" : "light";
      try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* private mode */ }
      applyTheme(theme);
    });
  }
  function initialTheme() {
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) { /* ignore */ }
    applyTheme(saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  }

  /* ---------- Copy: [data-copy="text"] or [data-copy-target="#id"] ---------- */
  function copyButton(btn) {
    btn.addEventListener("click", async () => {
      const target = btn.dataset.copyTarget && document.querySelector(btn.dataset.copyTarget);
      const text = btn.dataset.copy ?? target?.textContent ?? "";
      const label = btn.textContent;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = btn.dataset.copiedLabel || "Copied";
      } catch (e) {
        btn.textContent = "Failed";
      }
      setTimeout(() => { btn.textContent = label; }, 1500);
    });
  }

  /* ---------- Counter: [data-ui="counter"] data-to="420" counts up when visible ---------- */
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  function counter(el) {
    const to = Number(el.dataset.to || el.textContent);
    const suffix = el.dataset.suffix || "";
    const fmt = new Intl.NumberFormat(el.dataset.locale || undefined);
    const run = () => {
      if (reduceMotion()) { el.textContent = fmt.format(to) + suffix; return; }
      const start = performance.now();
      const dur = Number(el.dataset.duration || 1400);
      const step = (now) => {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt.format(Math.round(to * eased)) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    el.textContent = "0" + suffix;
    if (!("IntersectionObserver" in global)) return run();
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); run(); }
    }, { threshold: 0.4 });
    io.observe(el);
  }

  /* ---------- Scroll progress bar and back-to-top button ---------- */
  function scrollHelpers() {
    const bar = document.querySelector(".ui-progress");
    const top = document.querySelector(".ui-totop");
    if (!bar && !top) return;
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? scrollY / max : 0;
      if (bar) bar.style.transform = `scaleX(${p})`;
      if (top) top.classList.toggle("is-visible", scrollY > 400);
    };
    addEventListener("scroll", onScroll, { passive: true });
    top?.addEventListener("click", () => scrollTo({ top: 0, behavior: reduceMotion() ? "auto" : "smooth" }));
    onScroll();
  }

  const REGISTRY = { tabs, accordion, dropdown, lightbox, pricing, counter };

  function init(root = document) {
    Object.entries(REGISTRY).forEach(([name, fn]) => {
      $$(root, `[data-ui="${name}"]`).forEach((el) => {
        if (el.dataset.uiReady) return;
        el.dataset.uiReady = "1";
        fn(el);
      });
    });
    $$(root, '[data-ui="theme"]').forEach((el) => { if (!el.dataset.uiReady) { el.dataset.uiReady = "1"; themeSwitch(el); } });
    $$(root, "[data-copy], [data-copy-target]").forEach((el) => { if (!el.dataset.uiReady) { el.dataset.uiReady = "1"; copyButton(el); } });
    modalTriggers(root);
  }

  initialTheme();
  global.UI = { init, toast, version: "1.0.0" };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { init(); scrollHelpers(); });
  } else {
    init();
    scrollHelpers();
  }
})(window);
