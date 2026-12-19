(() => {
  const STYLE = `
:host { all: initial; }
* { box-sizing: border-box; }
[hidden] { display: none !important; }
.oc-window {
  position: absolute; display: flex; flex-direction: column; overflow: hidden; pointer-events: auto;
  background: #e9e9e1; color: #1b1d1f; border: 1px solid #0b0b0b; border-radius: 8px;
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.45), 0 12px 32px rgba(0, 0, 0, 0.35);
  font: 12px/1.4 Ubuntu, ui-sans-serif, system-ui, sans-serif; user-select: none;
}
.oc-head {
  position: relative; flex: none; height: 30px; display: flex; align-items: center; justify-content: center;
  background: linear-gradient(#4b93b8, #377998); color: #fff; border-bottom: 1px solid #0b0b0b; cursor: move;
}
.oc-title { font-weight: 700; font-size: 13px; text-shadow: 0 1px 0 rgba(0, 0, 0, 0.35); }
.oc-close {
  position: absolute; right: 6px; top: 5px; width: 19px; height: 19px; padding: 0; cursor: pointer;
  background: #de4537; border: 1px solid #0b0b0b; border-radius: 4px; box-shadow: inset 0 -2px 0 rgba(0, 0, 0, 0.2);
}
.oc-close::before, .oc-close::after {
  content: ""; position: absolute; left: 3px; top: 7.5px; width: 11px; height: 2px; background: #fff; border-radius: 1px;
}
.oc-close::before { transform: rotate(45deg); }
.oc-close::after { transform: rotate(-45deg); }
.oc-close:hover { background: #ef5a4c; }
.oc-body { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.oc-tabs { flex: none; display: flex; gap: 2px; padding: 8px 10px 0; border-bottom: 1px solid #a7a79c; background: #e9e9e1; }
.oc-tab {
  font: inherit; font-weight: 700; color: #4f5458; padding: 6px 14px 5px; cursor: pointer;
  background: #d3d3c9; border: 1px solid #a7a79c; border-bottom: none; border-radius: 6px 6px 0 0; margin-bottom: -1px;
}
.oc-tab:hover { color: #1b1d1f; background: #dcdcd2; }
.oc-tab[aria-selected="true"] { color: #1b1d1f; background: #f4f4ee; border-color: #a7a79c; }
.oc-tab .oc-count { margin-left: 6px; }
.oc-page { flex: 1; min-height: 0; display: none; flex-direction: column; background: #f4f4ee; }
.oc-page[data-shown] { display: flex; }
.oc-bar { flex: none; display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-bottom: 1px solid #d6d6cc; }
.oc-grow { flex: 1; min-width: 0; }
.oc-scroll { flex: 1; min-height: 0; overflow: auto; }
.oc-pad { padding: 12px; }
.oc-stack { display: flex; flex-direction: column; gap: 8px; }
.oc-row { display: flex; align-items: center; gap: 8px; }
.oc-muted { color: #6b7075; }
.oc-small { font-size: 11px; }
.oc-mono { font: 11px/1.5 ui-monospace, "SF Mono", Menlo, Consolas, monospace; user-select: text; }
.oc-input {
  font: inherit; color: #1b1d1f; height: 28px; padding: 0 9px; min-width: 0; user-select: text;
  background: #fff; border: 1px solid #8a8f93; border-radius: 5px; outline: none;
}
.oc-input:focus { border-color: #0b0b0b; box-shadow: 0 0 0 2px rgba(55, 121, 152, 0.35); }
.oc-input.oc-search { padding-left: 26px; background: #fff no-repeat 8px 50% / 12px 12px url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Ccircle cx='5' cy='5' r='3.6' fill='none' stroke='%236b7075' stroke-width='1.6'/%3E%3Cpath d='M7.7 7.7 11 11' stroke='%236b7075' stroke-width='1.6' stroke-linecap='round'/%3E%3C/svg%3E"); }
textarea.oc-input { height: auto; padding: 8px 9px; resize: none; }
.oc-input.oc-mono { font: 12px/1.5 ui-monospace, "SF Mono", Menlo, Consolas, monospace; }
.oc-button {
  font: inherit; font-weight: 700; color: #1b1d1f; height: 28px; padding: 0 12px; cursor: pointer; white-space: nowrap;
  background: #f3f3f3; border: 1px solid #0b0b0b; border-radius: 5px; box-shadow: inset 0 -2px 0 rgba(0, 0, 0, 0.14);
}
.oc-button:hover { background: #fff; }
.oc-button:active { background: #dcdcd6; box-shadow: inset 0 1px 0 rgba(0, 0, 0, 0.14); }
.oc-button:disabled { opacity: 0.45; cursor: default; }
.oc-button.oc-primary { background: #3f9b4c; color: #fff; text-shadow: 0 1px 0 rgba(0, 0, 0, 0.25); }
.oc-button.oc-primary:hover { background: #48ad56; }
.oc-button.oc-danger { background: #de4537; color: #fff; text-shadow: 0 1px 0 rgba(0, 0, 0, 0.25); }
.oc-button.oc-danger:hover { background: #ef5a4c; }
.oc-button.oc-small { height: 24px; padding: 0 9px; font-size: 11px; }
.oc-button:focus-visible, .oc-tab:focus-visible, .oc-switch:focus-visible, .oc-segment button:focus-visible { outline: 2px solid #377998; outline-offset: 1px; }
.oc-pill {
  display: inline-flex; align-items: center; height: 18px; padding: 0 7px; border-radius: 9px; white-space: nowrap;
  font-size: 10px; font-weight: 700; background: #dcdcd2; color: #4f5458;
}
.oc-pill.oc-ok { background: #d8ecd5; color: #2c6e33; }
.oc-pill.oc-warn { background: #f6e3bf; color: #8a5a00; }
.oc-pill.oc-bad { background: #f5d2ce; color: #a52a1f; }
.oc-pill.oc-info { background: #d4e6ef; color: #245d78; }
.oc-pill.oc-in { background: #d4e6ef; color: #245d78; }
.oc-pill.oc-out { background: #f6dfc8; color: #8f4a10; }
.oc-count { display: inline-flex; min-width: 18px; height: 16px; padding: 0 5px; border-radius: 8px; align-items: center; justify-content: center; font-size: 10px; background: #377998; color: #fff; }
.oc-card { background: #fff; border: 1px solid #cfcfc5; border-radius: 7px; }
.oc-card:hover { border-color: #a7a79c; }
.oc-switch {
  position: relative; flex: none; width: 36px; height: 20px; padding: 0; cursor: pointer;
  background: #b9b9b0; border: 1px solid #0b0b0b; border-radius: 10px; transition: background-color 120ms ease-out;
}
.oc-switch::after {
  content: ""; position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 7px;
  background: #fff; border: 1px solid #0b0b0b; transition: transform 120ms ease-out;
}
.oc-switch[aria-checked="true"] { background: #3f9b4c; }
.oc-switch[aria-checked="true"]::after { transform: translateX(16px); }
.oc-switch:disabled { opacity: 0.5; cursor: default; }
.oc-segment { display: inline-flex; border: 1px solid #0b0b0b; border-radius: 5px; overflow: hidden; }
.oc-segment button {
  font: inherit; font-weight: 700; font-size: 11px; height: 26px; padding: 0 10px; cursor: pointer; color: #4f5458;
  background: #f3f3f3; border: none; border-left: 1px solid #0b0b0b;
}
.oc-segment button:first-child { border-left: none; }
.oc-segment button[aria-pressed="true"] { background: #377998; color: #fff; }
.oc-empty { padding: 36px 16px; text-align: center; color: #6b7075; }
.oc-empty strong { display: block; color: #1b1d1f; font-size: 13px; margin-bottom: 4px; }
.oc-field { display: flex; flex-direction: column; gap: 5px; }
.oc-label { font-weight: 700; }
.oc-help { font-size: 11px; color: #6b7075; }
.oc-section { background: #fff; border: 1px solid #cfcfc5; border-radius: 7px; padding: 12px; display: flex; flex-direction: column; gap: 10px; }
.oc-section-title { font-weight: 700; font-size: 13px; }
.oc-table { display: flex; flex-direction: column; min-height: 0; flex: 1; background: #fff; }
.oc-thead { flex: none; display: flex; height: 26px; align-items: center; background: #ecece4; border-bottom: 1px solid #cfcfc5; font-weight: 700; font-size: 11px; color: #4f5458; }
.oc-trow { display: flex; align-items: center; height: 24px; border-bottom: 1px solid #efefe9; cursor: default; }
.oc-trow:hover { background: #f2f6f8; }
.oc-trow[aria-selected="true"] { background: #377998; color: #fff; }
.oc-trow[aria-selected="true"] .oc-muted { color: #d6e6ee; }
.oc-trow[aria-selected="true"] .oc-pill { background: rgba(255, 255, 255, 0.92); }
.oc-cell { padding: 0 8px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.oc-kv { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.4fr); }
.oc-kv > div { padding: 4px 10px; border-bottom: 1px solid #efefe9; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-kv > div:nth-child(odd) { color: #4f5458; }
.oc-code { margin: 0; padding: 10px 12px; white-space: pre-wrap; word-break: break-all; }
.oc-note { padding: 8px 10px; border-radius: 6px; background: #f6e3bf; color: #6b4600; font-size: 11px; }
.oc-note.oc-bad { background: #f5d2ce; color: #8a2219; }
a { color: #245d78; }
::-webkit-scrollbar { width: 10px; height: 10px; }
::-webkit-scrollbar-thumb { background: #b9b9b0; border: 2px solid transparent; background-clip: padding-box; border-radius: 6px; }
::-webkit-scrollbar-thumb:hover { background-color: #8a8f93; }
@media (prefers-reduced-motion: reduce) { .oc-switch, .oc-switch::after { transition: none; } }

:host(.oc-skinned) .oc-window { background: transparent; border: none; border-radius: 0; box-shadow: none; padding: 36px 3px 3px; }
:host(.oc-skinned) .oc-window::before {
  content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; border-style: solid; border-width: 33px 10px 10px;
  border-image: var(--oc-frame) 33 10 10 fill / 33px 10px 10px; image-rendering: pixelated;
}
:host(.oc-skinned) .oc-head { position: absolute; left: 6px; right: 6px; top: 6px; height: 27px; background: transparent; border: none; }
:host(.oc-skinned) .oc-title { font-size: 12px; text-shadow: none; }
:host(.oc-skinned) .oc-close { top: 4px; right: 2px; width: 19px; height: 20px; border: none; border-radius: 0; box-shadow: none; background: var(--oc-close) no-repeat; image-rendering: pixelated; }
:host(.oc-skinned) .oc-close:hover { background-image: var(--oc-close-hover); }
:host(.oc-skinned) .oc-close:active { background-image: var(--oc-close-down); }
:host(.oc-skinned) .oc-close::before, :host(.oc-skinned) .oc-close::after { display: none; }
:host(.oc-skinned) .oc-body { background: #e9e9e1; }
:host(.oc-skinned) .oc-button {
  height: 22px; padding: 0 10px; border-style: solid; border-width: 5px; border-color: transparent; border-radius: 0; box-shadow: none; line-height: 12px;
  border-image: var(--oc-button) 5 fill / 5px; background: transparent; image-rendering: pixelated; color: #000; text-shadow: none;
}
:host(.oc-skinned) .oc-button:hover { border-image-source: var(--oc-button-hover); background: transparent; }
:host(.oc-skinned) .oc-button:active { border-image-source: var(--oc-button-down); background: transparent; }
:host(.oc-skinned) .oc-button:disabled { border-image-source: var(--oc-button-off); opacity: 1; color: #8a8f93; }
:host(.oc-skinned) .oc-button.oc-primary, :host(.oc-skinned) .oc-button.oc-danger { color: #000; text-shadow: none; }
:host(.oc-skinned) .oc-button.oc-small { height: 20px; padding: 0 8px; }
:host(.oc-skinned) .oc-switch, :host(.oc-skinned) input[type="checkbox"] {
  appearance: none; width: 15px; height: 15px; border: none; border-radius: 0; padding: 0; background: var(--oc-check) no-repeat; image-rendering: pixelated; transition: none;
}
:host(.oc-skinned) .oc-switch::after { display: none; }
:host(.oc-skinned) .oc-switch[aria-checked="true"], :host(.oc-skinned) input[type="checkbox"]:checked { background-image: var(--oc-check-on); }
:host(.oc-skinned) .oc-tabs { background: transparent; border-bottom: 1px solid #8a8f93; gap: 0; padding: 4px 6px 0; }
:host(.oc-skinned) .oc-tab {
  height: 32px; margin-bottom: -1px; padding: 0 12px; border-style: solid; border-width: 0 9px; border-color: transparent; border-radius: 0;
  border-image: var(--oc-tab) 0 9 fill / 0 9px; background: transparent; image-rendering: pixelated; color: #000;
}
:host(.oc-skinned) .oc-tab:hover { border-image-source: var(--oc-tab-hover); background: transparent; }
:host(.oc-skinned) .oc-tab[aria-selected="true"] { border-image-source: var(--oc-tab-on); background: transparent; }
:host(.oc-skinned) .oc-page { background: #e9e9e1; }
:host(.oc-skinned) .oc-input, :host(.oc-skinned) select.oc-input {
  height: 24px; border-style: solid; border-width: 6px; border-color: transparent; border-radius: 0; padding: 0 2px;
  border-image: var(--oc-input) 6 fill / 6px; background-color: transparent; image-rendering: pixelated; box-shadow: none;
}
:host(.oc-skinned) .oc-input.oc-search { padding-left: 18px; background-position: 2px 50%; }
:host(.oc-skinned) textarea.oc-input { height: auto; padding: 2px; }
:host(.oc-skinned) select.oc-input {
  appearance: none; height: 22px; border-width: 3px; padding: 0 22px 0 4px; border-image: var(--oc-drop) 3 / 3px;
  background: #fff var(--oc-drop-arrow) no-repeat right -1px top 50%;
}
:host(.oc-skinned) .oc-card, :host(.oc-skinned) .oc-section { border-color: #8a8f93; border-radius: 4px; }
:host(.oc-skinned) ::-webkit-scrollbar { width: 17px; }
:host(.oc-skinned) ::-webkit-scrollbar-track { background: var(--oc-track) repeat-y; background-size: 17px 2px; }
:host(.oc-skinned) ::-webkit-scrollbar-thumb { background: var(--oc-lift) no-repeat center / 17px 100%; border: none; border-radius: 0; }
:host(.oc-skinned) ::-webkit-scrollbar-thumb:hover { background-image: var(--oc-lift-hover); }
`;

  const PARTS = {
    frame: ["ubuntu", 10, 10, 26, 55, 0x418db0, 33],
    close: ["ubuntu", 140, 10, 19, 20],
    "close-hover": ["ubuntu", 170, 10, 19, 20],
    "close-down": ["ubuntu", 200, 10, 19, 20],
    button: ["blue", 32, 75, 11, 22],
    "button-hover": ["blue", 44, 75, 12, 22],
    "button-down": ["blue", 57, 75, 11, 22],
    "button-off": ["blue", 69, 75, 11, 22],
    check: ["blue", 410, 0, 15, 15],
    "check-on": ["blue", 410, 16, 15, 15],
    tab: ["ubuntu", 70, 100, 20, 32],
    "tab-hover": ["ubuntu", 40, 100, 22, 32],
    "tab-on": ["ubuntu", 10, 100, 22, 32],
    input: ["blue", 0, 73, 18, 18],
    drop: ["blue", 164, 0, 24, 22],
    "drop-arrow": ["blue", 168, 1, 18, 19],
    track: ["ubuntu", 160, 130, 17, 2],
    lift: ["ubuntu", 160, 90, 17, 34],
    "lift-hover": ["ubuntu", 200, 90, 17, 34],
  };
  const sprites = new Map();
  const sprite = (key) => {
    if (!sprites.has(key))
      sprites.set(key, new Promise((done, failed) => {
        const picture = new Image();
        picture.onload = () => done(picture);
        picture.onerror = failed;
        picture.src = oc.sdk.skin[key];
      }));
    return sprites.get(key);
  };
  const crop = async ([key, x, y, width, height, tint, rows = height]) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const paint = canvas.getContext("2d");
    paint.drawImage(await sprite(key), x, y, width, height, 0, 0, width, height);
    if (tint != null) {
      const pixels = paint.getImageData(0, 0, width, rows);
      const [r, g, b] = [(tint >> 16) & 255, (tint >> 8) & 255, tint & 255];
      for (let at = 0; at < pixels.data.length; at += 4) {
        pixels.data[at] = (pixels.data[at] * r) / 255;
        pixels.data[at + 1] = (pixels.data[at + 1] * g) / 255;
        pixels.data[at + 2] = (pixels.data[at + 2] * b) / 255;
      }
      paint.putImageData(pixels, 0, 0);
    }
    return canvas.toDataURL();
  };
  const dress = async (host) => {
    if (!oc.sdk.skin) return;
    try {
      const entries = await Promise.all(Object.entries(PARTS).map(async ([name, part]) => [name, await crop(part)]));
      for (const [name, address] of entries) host.style.setProperty(`--oc-${name}`, `url("${address}")`);
      host.classList.add("oc-skinned");
    } catch (error) {
      console.error("oc: the window skin did not load", error);
    }
  };

  let layer = null;
  let cascade = 10;
  let z = 1;
  const root = () => {
    if (layer) return layer;
    const host = document.createElement("div");
    host.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:300";
    document.body.append(host);
    dress(host);
    layer = host.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = STYLE;
    layer.append(style);
    return layer;
  };

  const h = (tag, props, ...children) => {
    const element = document.createElement(tag);
    for (const [key, value] of Object.entries(props ?? {})) {
      if (value == null || value === false) continue;
      if (key.startsWith("on") && typeof value == "function") element.addEventListener(key.slice(2).toLowerCase(), value);
      else if (key === "class") element.className = value;
      else if (key === "style" && typeof value == "object") Object.assign(element.style, value);
      else if (key === "value" || key === "checked" || key === "disabled") element[key] = value;
      else element.setAttribute(key, value === true ? "" : String(value));
    }
    element.append(...children.flat(Infinity).filter((child) => child != null && child !== false).map((child) => (child instanceof Node ? child : document.createTextNode(String(child)))));
    return element;
  };

  class View {
    constructor(context, options, build) {
      this.context = context;
      this.options = options;
      this.build = build;
      this.effects = [];
      this.stops = [];
      this.element = null;
      this.pending = false;
    }
    get isOpen() {
      return Boolean(this.element?.isConnected);
    }
    effect(run) {
      const guarded = this.context.guard(run, "updating a window");
      this.effects.push(guarded);
      if (this.element) guarded();
      return guarded;
    }
    text(fn, tag = "span", props) {
      const element = h(tag, props);
      this.effect(() => {
        const next = String(fn() ?? "");
        if (element.textContent !== next) element.textContent = next;
      });
      return element;
    }
    show(element, fn) {
      this.effect(() => {
        element.hidden = !fn();
      });
      return element;
    }
    list(container, items, key, render, update) {
      const known = new Map();
      this.effect(() => {
        const next = items() ?? [];
        const seen = new Set();
        let at = 0;
        for (const item of next) {
          const id = key(item);
          seen.add(id);
          let entry = known.get(id);
          if (!entry) {
            entry = { element: render(item), item };
            known.set(id, entry);
          } else if (entry.item !== item || update) {
            entry.item = item;
            update?.(entry.element, item);
          }
          if (container.children[at] !== entry.element) container.insertBefore(entry.element, container.children[at] ?? null);
          at++;
        }
        for (const [id, entry] of known) if (!seen.has(id)) {
          entry.element.remove();
          known.delete(id);
        }
      });
      return container;
    }
    rows(container, items, { height = 24, render, update, follow = false }) {
      const spacer = h("div", { style: { position: "relative" } });
      container.append(spacer);
      const pool = new Map();
      let stuck = follow;
      let last = 0;
      const draw = () => {
        const list = items() ?? [];
        spacer.style.height = `${list.length * height}px`;
        if (stuck && list.length !== last) container.scrollTop = container.scrollHeight;
        last = list.length;
        const first = Math.max(0, Math.floor(container.scrollTop / height) - 4);
        const end = Math.min(list.length, first + Math.ceil((container.clientHeight || 400) / height) + 8);
        const wanted = new Set();
        for (let at = first; at < end; at++) {
          const item = list[at];
          const id = typeof item == "object" && item !== null ? item : `${at}:${String(item)}`;
          wanted.add(id);
          let element = pool.get(id);
          if (!element) {
            element = render(item);
            element.style.position = "absolute";
            element.style.left = "0";
            element.style.right = "0";
            pool.set(id, element);
            spacer.append(element);
          }
          element.style.top = `${at * height}px`;
          update?.(element, item);
        }
        for (const [id, element] of pool) if (!wanted.has(id)) {
          element.remove();
          pool.delete(id);
        }
      };
      container.addEventListener("scroll", () => {
        stuck = follow && container.scrollTop + container.clientHeight >= container.scrollHeight - height;
        draw();
      });
      this.effect(draw);
      return container;
    }
    tabs(pages, { selected = 0, onChange } = {}) {
      const strip = h("div", { class: "oc-tabs", role: "tablist" });
      const holder = h("div", { class: "oc-body" });
      const entries = pages.map((page, index) => {
        const count = page.count ? h("span", { class: "oc-count" }) : null;
        if (count)
          this.effect(() => {
            const value = page.count();
            count.textContent = value || "";
            count.hidden = !value;
          });
        const tab = h("button", { class: "oc-tab", role: "tab", onclick: () => select(index) }, page.title, count);
        const body = h("div", { class: "oc-page", role: "tabpanel" }, page.content);
        strip.append(tab);
        holder.append(body);
        return { tab, body, page };
      });
      const select = (index) => {
        entries.forEach((entry, at) => {
          entry.tab.setAttribute("aria-selected", String(at === index));
          entry.body.toggleAttribute("data-shown", at === index);
        });
        onChange?.(pages[index].title);
        this.refresh();
      };
      select(selected);
      const wrap = h("div", { class: "oc-body" }, strip, holder);
      wrap.select = (target) => select(typeof target == "number" ? target : Math.max(0, pages.findIndex((page) => page.title === target)));
      return wrap;
    }
    create() {
      const { width = 520, height = 420, title = this.context.info?.name ?? this.context.id, id = title } = this.options;
      const key = `window.${id}`;
      const saved = this.context.storage.get(key, null);
      const close = h("button", { class: "oc-close", "aria-label": "Close", onclick: () => this.close() });
      const head = h("div", { class: "oc-head" }, h("span", { class: "oc-title" }, title), close);
      this.title = head.firstChild;
      const content = this.build(h, this);
      this.element = h("div", { class: "oc-window", role: "dialog", "aria-label": title, style: { width: `${width}px`, height: `${height}px` } }, head, h("div", { class: "oc-body" }, content));
      const place = (x, y) => {
        this.element.style.left = `${Math.min(Math.max(0, x), Math.max(0, innerWidth - 80))}px`;
        this.element.style.top = `${Math.min(Math.max(0, y), Math.max(0, innerHeight - 40))}px`;
      };
      place(saved?.[0] ?? Math.max(16, (innerWidth - width) / 2 + cascade), saved?.[1] ?? Math.max(16, (innerHeight - height) / 2 - 40 + cascade));
      cascade = (cascade + 24) % 120;
      head.addEventListener("pointerdown", (event) => {
        if (event.target === close) return;
        const start = [event.clientX - this.element.offsetLeft, event.clientY - this.element.offsetTop];
        head.setPointerCapture(event.pointerId);
        const move = (next) => place(next.clientX - start[0], next.clientY - start[1]);
        const up = () => {
          head.removeEventListener("pointermove", move);
          this.context.storage.set(key, [this.element.offsetLeft, this.element.offsetTop]);
        };
        head.addEventListener("pointermove", move);
        head.addEventListener("pointerup", up, { once: true });
      });
      for (const type of ["keydown", "keyup", "keypress", "wheel", "pointerdown", "mousedown", "click", "dblclick", "contextmenu"]) {
        this.element.addEventListener(type, (event) => {
          if (type === "pointerdown" || type === "mousedown") this.raise();
          if (type === "keydown" && event.key === "Escape" && !/^(INPUT|TEXTAREA)$/.test(event.target.tagName)) this.close();
          event.stopPropagation();
        });
      }
      for (const watched of [this.options.watch].flat().filter((item) => item && typeof item.watch == "function")) {
        const stop = watched.watch(() => this.refresh());
        if (typeof stop == "function") this.stops.push(this.context.own(stop));
      }
      for (const run of this.effects) run();
    }
    raise() {
      if (this.element) this.element.style.zIndex = String(++z);
    }
    refresh() {
      if (!this.element || this.pending) return;
      this.pending = true;
      requestAnimationFrame(() => {
        this.pending = false;
        if (this.isOpen) for (const run of this.effects) run();
      });
    }
    setTitle(text) {
      if (this.title) this.title.textContent = String(text);
    }
    open() {
      if (!this.element) this.create();
      if (!this.isOpen) root().append(this.element);
      this.raise();
      this.refresh();
      this.options.onOpen?.();
      return this;
    }
    close() {
      if (!this.isOpen) return this;
      this.element.remove();
      this.options.onClose?.();
      return this;
    }
    toggle() {
      return this.isOpen ? this.close() : this.open();
    }
    dispose() {
      this.close();
      for (const stop of this.stops.splice(0)) stop();
      this.effects = [];
      this.element = null;
    }
  }

  oc.sdk.html = (context, options, build) => {
    const view = new View(context, typeof options == "string" ? { title: options } : options, build);
    context.own(() => view.dispose());
    return view;
  };
  oc.sdk.html.h = h;
})();
