// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

const source = readFileSync(resolve(process.cwd(), "assets/ui.js"), "utf8");

function mount(html) {
  document.body.innerHTML = html;
  window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {} }));
  // Run the library as the browser would.
  new Function("window", source.replace(/\(window\);\s*$/, "(window);"))(window);
}

const key = (el, k) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));

beforeEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
});

describe("tabs", () => {
  const html = `<div data-ui="tabs"><div class="ui-tabs__list">
    <button class="ui-tabs__tab">A</button><button class="ui-tabs__tab">B</button><button class="ui-tabs__tab">C</button></div>
    <div class="ui-tabs__panel">a</div><div class="ui-tabs__panel">b</div><div class="ui-tabs__panel">c</div></div>`;

  it("selects the first tab and hides the other panels", () => {
    mount(html);
    const tabs = document.querySelectorAll(".ui-tabs__tab");
    const panels = document.querySelectorAll(".ui-tabs__panel");
    expect(tabs[0].getAttribute("aria-selected")).toBe("true");
    expect(panels[1].hidden).toBe(true);
    expect(tabs[0].getAttribute("aria-controls")).toBe(panels[0].id);
  });

  it("moves with arrow keys and wraps around", () => {
    mount(html);
    const tabs = document.querySelectorAll(".ui-tabs__tab");
    key(tabs[0], "ArrowLeft");
    expect(tabs[2].getAttribute("aria-selected")).toBe("true");
    key(tabs[2], "ArrowRight");
    expect(tabs[0].getAttribute("aria-selected")).toBe("true");
  });
});

describe("accordion", () => {
  it("keeps only one item open with data-single", () => {
    mount(`<div data-ui="accordion" data-single>
      <button class="ui-accordion__head" aria-expanded="true">1</button><div class="ui-accordion__body"><div>1</div></div>
      <button class="ui-accordion__head">2</button><div class="ui-accordion__body"><div>2</div></div></div>`);
    const heads = document.querySelectorAll(".ui-accordion__head");
    heads[1].click();
    expect(heads[0].getAttribute("aria-expanded")).toBe("false");
    expect(heads[1].getAttribute("aria-expanded")).toBe("true");
  });
});

describe("dropdown", () => {
  it("opens with ArrowDown, selects an item and closes", () => {
    mount(`<div data-ui="dropdown" id="d"><button>Menu</button><ul class="ui-dropdown__menu">
      <li><button class="ui-dropdown__item" data-value="edit">Edit</button></li>
      <li><button class="ui-dropdown__item" data-value="copy">Copy</button></li></ul></div>`);
    const btn = document.querySelector("#d > button");
    const menu = document.querySelector(".ui-dropdown__menu");
    const onSelect = vi.fn();
    document.getElementById("d").addEventListener("ui:select", (e) => onSelect(e.detail.value));

    expect(menu.hidden).toBe(true);
    key(btn, "ArrowDown");
    expect(menu.hidden).toBe(false);
    expect(btn.getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement.dataset.value).toBe("edit");

    document.querySelectorAll(".ui-dropdown__item")[1].click();
    expect(onSelect).toHaveBeenCalledWith("copy");
    expect(menu.hidden).toBe(true);
  });

  it("closes on Escape", () => {
    mount(`<div data-ui="dropdown"><button>Menu</button><ul class="ui-dropdown__menu">
      <li><button class="ui-dropdown__item">One</button></li></ul></div>`);
    const btn = document.querySelector("button");
    btn.click();
    key(document.querySelector(".ui-dropdown__item"), "Escape");
    expect(document.querySelector(".ui-dropdown__menu").hidden).toBe(true);
  });
});

describe("pricing", () => {
  it("switches between monthly and yearly prices", () => {
    mount(`<div data-ui="pricing"><input type="checkbox">
      <div data-monthly="9 ₼" data-yearly="90 ₼">9 ₼<small data-period data-monthly-label=" / month" data-yearly-label=" / year"> / month</small></div></div>`);
    const toggle = document.querySelector("input");
    const price = document.querySelector("[data-monthly]");
    toggle.checked = true;
    toggle.dispatchEvent(new Event("change"));
    expect(price.textContent).toBe("90 ₼ / year");
  });
});

describe("toast", () => {
  it("adds an accessible toast and removes it after the timeout", () => {
    vi.useFakeTimers();
    mount("");
    window.UI.toast("Saved", { type: "success", timeout: 1000 });
    const toast = document.querySelector(".ui-toast--success");
    expect(toast.textContent).toContain("Saved");
    expect(toast.getAttribute("role")).toBe("status");
    vi.advanceTimersByTime(1300);
    expect(document.querySelector(".ui-toast")).toBeNull();
  });

  it("waits while the pointer is on the toast", () => {
    vi.useFakeTimers();
    mount("");
    window.UI.toast("Read me", { timeout: 1000 });
    const el = document.querySelector(".ui-toast");
    vi.advanceTimersByTime(600);
    el.dispatchEvent(new MouseEvent("mouseenter"));
    vi.advanceTimersByTime(5000);
    expect(document.querySelector(".ui-toast")).toBe(el);
    el.dispatchEvent(new MouseEvent("mouseleave"));
    vi.advanceTimersByTime(300);
    expect(el.classList.contains("is-leaving")).toBe(false);
    vi.advanceTimersByTime(400);
    expect(document.querySelector(".ui-toast")).toBeNull();
    vi.useRealTimers();
  });

  it("uses role=alert for errors and escapes HTML", () => {
    mount("");
    window.UI.toast("<img src=x onerror=alert(1)>", { type: "error", timeout: 0 });
    const toast = document.querySelector(".ui-toast--error");
    expect(toast.getAttribute("role")).toBe("alert");
    expect(toast.querySelector("img")).toBeNull();
  });
});
