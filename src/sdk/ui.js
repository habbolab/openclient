(() => {
  const LINE = 17;
  const GAP = 8;
  const PAD = 14;
  const FRAME = 40;
  const CONTROL = 28;
  const FIELD = 26;
  const FLAG = {
    INPUT: 1,
    PARENT_GRAPHICS: 16,
    BOUND_TO_PARENT: 32,
    STRETCH_X: 128,
    STRETCH_Y: 2048,
    DRAG_TARGET: 32768,
    EXPAND_TO_CHILDREN: 1 << 17,
    FORCE_CLIPPING: 1 << 30,
  };
  const PARAMS = {
    PLAIN: FLAG.PARENT_GRAPHICS,
    INPUT: FLAG.INPUT,
    CLICKABLE: FLAG.PARENT_GRAPHICS | FLAG.INPUT,
    GROWING: FLAG.EXPAND_TO_CHILDREN | FLAG.PARENT_GRAPHICS | FLAG.INPUT,
    FRAME: FLAG.FORCE_CLIPPING | FLAG.DRAG_TARGET | FLAG.INPUT,
    STRETCHED_INPUT: FLAG.STRETCH_X | FLAG.STRETCH_Y | FLAG.INPUT,
    STRETCH_X: FLAG.STRETCH_X | FLAG.PARENT_GRAPHICS,
    STRETCH_Y: FLAG.STRETCH_Y | FLAG.PARENT_GRAPHICS,
    DROPMENU: FLAG.STRETCH_X | FLAG.BOUND_TO_PARENT | FLAG.PARENT_GRAPHICS | FLAG.INPUT,
  };
  const STYLE = { DEFAULT: 0, PLAIN: 3, INSET: 4, TINTED: 5, WELL: 6, FIELD: 105 };
  const CELL_TEXT = 160;
  const CELL_TIP_FROM = 50;
  const CELL_TIP = 1200;
  const SAVE_DELAY = 400;
  const OPEN_POLL = 250;
  const TOAST_DURATION = 4000;
  const COPIED_TOAST = 1500;
  const COPY_FAILED_TOAST = 2500;
  const FNV_OFFSET = 2166136261;
  const FNV_PRIME = 16777619;
  let windowManager = null;
  let uid = 0;

  for (const method of ["initComponent", "buildFromXML"])
    oc.sdk.global.wrap("HabboWindowManagerComponent", method, function (original, ...args) {
      windowManager ??= this;
      return original(...args);
    });

  const RED = "0x0e33934";
  const GREEN = "0x03f9b4c";
  const paint = (value, opaque = false) => {
    if (typeof value == "number") return `0x${(value >>> 0).toString(16)}`;
    const digits = String(value ?? "").trim().replace(/^(#|0x)/i, "");
    return `0x${opaque && digits.length === 6 ? "ff" : ""}${digits}`;
  };
  const toNumber = (value) => (typeof value == "number" ? value : parseInt(paint(value).slice(2), 16) || 0);
  const attribute = (value) => String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const node = (tag, attributes, children = "", variables = "") => {
    const list = Object.entries(attributes).map(([key, value]) => ` ${key}="${key === "caption" ? escape(String(value)) : attribute(value)}"`).join("");
    const inner = `${variables ? `<variables>${variables}</variables>` : ""}${children ? `<children>${children}</children>` : ""}`;
    return inner ? `<${tag}${list}>${inner}</${tag}>` : `<${tag}${list}/>`;
  };
  const variable = (key, value, type) => `<var key="${attribute(key)}" value="${attribute(value)}" type="${attribute(type)}"/>`;
  const box = (x, y, width, height, name, children = "", visible = true, extra = {}) =>
    node("container", { x, y, width, height, params: PARAMS.PLAIN, style: STYLE.PLAIN, name, ...(visible ? {} : { visible: "false" }), ...extra }, children);
  const text = (x, y, width, height, caption, name = "", { bold = false, wrap = false, align, color, size } = {}) =>
    node("text", { x, y, width, height, params: PARAMS.PLAIN, style: STYLE.PLAIN, ...(name ? { name } : {}), caption }, "",
      variable("mouse_wheel_enabled", "false", "Boolean") +
      (bold ? variable("bold", "true", "Boolean") : "") +
      (wrap ? variable("word_wrap", "true", "Boolean") + variable("multiline", "true", "Boolean") : "") +
      (align ? variable("auto_size", align, "String") : "") +
      (color ? variable("text_color", paint(color), "hex") : "") +
      (size ? variable("font_size", size, "uint") : ""));
  const input = (x, y, width, name, caption = "", height = 22) =>
    node("border", { x, y, width, height, params: PARAMS.PLAIN, style: STYLE.INSET, name: `${name}_border` }, node("input", { x: 5, y: Math.floor((height - 17) / 2), width: width - 9, height: 17, params: PARAMS.STRETCHED_INPUT, style: STYLE.PLAIN, name, caption }));
  const button = (x, y, width, name, caption, red = false, height = 25, tint = null) => {
    const color = red ? { color: RED } : tint ? { color: paint(tint) } : {};
    const style = red || tint ? STYLE.TINTED : STYLE.PLAIN;
    return node("button", { x, y, width, height, params: PARAMS.GROWING, style, name, caption, ...color, width_min: width, width_max: width }, "",
      variable("text_style", "button_shiny_regular", "String"));
  };
  const checkbox = (x, y, name, caption, width = 120) =>
    box(x, y, width + 22, 20, `${name}_row`,
      node("checkbox", { x: 0, y: 1, width: 20, height: 20, params: PARAMS.CLICKABLE, style: STYLE.PLAIN, name }) +
      node("region", { x: 22, y: 0, width, height: 19, params: PARAMS.INPUT, style: STYLE.PLAIN, name: `${name}_label` }, text(0, 0, width, 19, caption)));
  const panel = (x, y, width, height, children, name = "") =>
    node("border", { x, y, width, height, params: PARAMS.STRETCH_X, style: STYLE.PLAIN, ...(name ? { name } : {}), color: "0x0dadada" }, children);
  const header = (width, caption, y = 32) => {
    const lines = Array.from({ length: Math.ceil(width / 70) + 1 }, (_, i) =>
      node("static_bitmap", { x: 8 + i * 70, y: i % 2 ? -20 : 20, width: 64, height: 51, params: PARAMS.PLAIN, style: STYLE.PLAIN, blend: "0.3" }, "",
        variable("asset_uri", "wired_box_lines_png", "String") + variable("stretched_x", "false", "Boolean") + variable("stretched_y", "false", "Boolean") + variable("fit_size_to_contents", "true", "Boolean")),
    ).join("");
    return box(1, y, width - 2, 50, "header_container",
      node("container", { x: 0, y: 0, width: width - 2, height: 50, params: PARAMS.PLAIN, style: STYLE.PLAIN, name: "header_border", color: "0xffff486f81", background: "true" },
        node("container", { x: 2, y: 2, width: width - 6, height: 46, params: PARAMS.PLAIN, style: STYLE.PLAIN, name: "header_inner", color: "0xffff235061", background: "true" })) +
      box(0, 0, width, 50, "header_detail", lines) +
      node("text", { x: 0, y: 14, width, height: 21, params: PARAMS.PLAIN, style: STYLE.PLAIN, name: "header_title", caption }, "",
        variable("auto_size", "center", "String") + variable("font_size", "16", "uint") + variable("text_color", "0xffffff", "hex") + variable("mouse_wheel_enabled", "false", "Boolean") + variable("bold", "true", "Boolean")));
  };
  const tabStrip = (width, list, y = 2, name = "tab_context", x = 0) => {
    let at = 0;
    return node("tab_context", { x, y, width, height: 30, params: PARAMS.PLAIN, style: STYLE.PLAIN, name },
      list.map(([id, caption, size]) => {
        const x = at;
        at += size;
        return node("tab_button", { x, y: 0, width: size, height: 32, params: PARAMS.CLICKABLE, style: STYLE.PLAIN, name: `tab_${id}`, caption });
      }).join(""));
  };
  const frame = ({ name, caption, width, height, x = 80, y = 40 }, children) =>
    `<?xml version="1.0" encoding="UTF-8"?><layout name="${name}" width="${width}" height="${height}" version="0.1"><window>${node(
      "frame", { x, y, width, height, params: PARAMS.FRAME, style: STYLE.PLAIN, name: `${name}_frame`, caption, color: "0xff418db0" }, children)}</window></layout>`;

  const color = paint;
  const background = (x, y, w, h, fill, name = "", children = "", extra = {}) =>
    node("background", { x, y, width: w, height: h, params: PARAMS.PLAIN, style: STYLE.PLAIN, ...(name ? { name } : {}), color: color(fill, true), background: "true", ...extra }, children);
  const holder = (x, y, w, h, name, children = "", extra = {}) => box(x, y, w, h, name, children, true, extra);
  const label = (x, y, w, h, caption, name = "", { tint = "333333", style = "", size = 0, wrap = false, align = "left", etch = "" } = {}) =>
    node("text", { x, y, width: w, height: h, params: PARAMS.PLAIN, style: STYLE.PLAIN, ...(name ? { name } : {}), caption }, "",
      (wrap ? variable("multiline", "true", "Boolean") + variable("word_wrap", "true", "Boolean") : variable("auto_size", align, "String")) +
      variable("text_color", color(tint), "hex") +
      (style ? variable("text_style", style, "String") : "") +
      (size ? variable("font_size", String(size), "uint") : "") +
      (etch ? variable("etching_color", color(etch), "hex") + variable("etching_position", "top", "String") : "") +
      variable("mouse_wheel_enabled", "false", "Boolean"));
  const picture = (x, y, w, h, name) =>
    node("bitmap", { x, y, width: w, height: h, params: PARAMS.PLAIN, style: STYLE.DEFAULT, name }, "",
      variable("pivot_point", "center", "String") + variable("stretched_x", "false", "Boolean") + variable("stretched_y", "false", "Boolean"));
  const action = (x, y, w, name, caption, kind = "", h = 25) => button(x, y, w, name, caption, kind === "red", h, kind === "green" ? GREEN : null);
  const field = (x, y, w, name, hint = "") =>
    node("border", { x, y, width: w, height: 24, params: PARAMS.PLAIN, style: STYLE.FIELD },
      label(6, 3, w - 12, 17, hint, `${name}_hint`, { tint: "999999" }) +
      node("input", { x: 6, y: 3, width: w - 12, height: 18, params: PARAMS.INPUT, style: STYLE.PLAIN, name, caption: "" }, "", variable("text_color", "0x333333", "hex")));
  const card = (x, y, w, h, name, children = "") => background(x, y, w, h, "ffa1a19b", name, background(1, 1, w - 2, h - 2, "ffffffff", "", children));
  const well = (x, y, w, h, name, children = "") =>
    holder(x, y, w, h, name, node("border", { x: 0, y: 0, width: w, height: h, params: PARAMS.STRETCH_Y, style: STYLE.WELL, blend: "0.5" }) + children);

  const banner = (width) =>
    background(1, 0, width - 2, 90, "ff376275", "head", background(2, 2, width - 6, 86, "ff0e3f52", "",
      picture(20, 19, 48, 48, "head_icon") +
      label(80, 14, width - 120, 30, "", "head_title", { tint: "ffffff", style: "u_headline_big" }) +
      label(80, 48, width - 110, 34, "", "head_text", { tint: "ffffff", wrap: true })));
  const sidebar = (x, y, w, h, sections, foot = "") =>
    well(x, y, w, h, "nav",
      sections.map(([id, caption], at) =>
        node("region", { x: 3, y: 6 + at * 24, width: w - 6, height: 22, params: PARAMS.GROWING, style: STYLE.DEFAULT, name: `nav_${id}`, treshold: 0 },
          background(0, 0, w - 6, 21, "ff82d1ed", `nav_${id}_on`, background(0, 2, w - 6, 16, "ff63c5e9"), { visible: "false" }) +
          picture(3, 0, 22, 22, `nav_${id}_icon`) +
          label(30, 2, w - 40, 17, caption, `nav_${id}_title`, { tint: "666666", style: "u_bold", etch: "ffb4b4ae" }))).join("") + foot);
  const build = (xml) => {
    if (!windowManager) throw new Error("the game has not started yet");
    return windowManager.buildFromXML(new (oc.class("XML"))(new DOMParser().parseFromString(xml, "text/xml").documentElement), 1);
  };
  const desktop = () => windowManager?.getDesktop(1) ?? null;
  let typeCodes = null;
  const styles = (type) => {
    const skins = windowManager?._skinContainer;
    if (!skins) return null;
    if (!typeCodes) oc.class("TypeCodeTable").fillTables((typeCodes = {}));
    const code = typeCodes[type];
    if (code == null) return null;
    const themes = windowManager.getThemeManager();
    const themeOf = (style) => themes.getThemeAndIntent(code, style).theme;
    const list = [];
    for (let style = 0; style < oc.class("SkinContainer").MAX_STYLE_COUNT; style++) {
      const intent = skins.getIntentByTypeAndStyle(code, style);
      if (intent != null) list.push({ style, intent, theme: themeOf(style) });
    }
    return { list, themeOf, convert: (theme, style) => themes.getStyle(theme, code, themes.getThemeAndIntent(code, style).intent) };
  };
  const events = () => ({ click: oc.class("WindowMouseEvent").CLICK, ...oc.class("WindowEvent") });

  class Row {
    constructor(data, cells, shown = null) {
      this._data = data;
      this._cells = cells;
      this._shown = shown;
    }
    get data() {
      return this._data;
    }
    get identifier() {
      return String(this._data.key);
    }
    isUpdated(other) {
      return this._shown != null && other?._shown != null ? other._shown !== this._shown || other.data?.item !== this._data?.item : other.data !== this._data;
    }
    isPropertyUpdated(column, other) {
      return this._shown != null && other?._shown != null ? String(other._cells(column) ?? "") !== String(this._cells(column) ?? "") : other.data !== this._data;
    }
    getTableCell(column) {
      const TableCell = oc.class("TableCell");
      const shown = String(this._cells(column) ?? "");
      const cut = shown.length > CELL_TEXT ? `${shown.slice(0, CELL_TEXT)}…` : shown;
      const tip = shown.length > CELL_TIP_FROM ? shown.slice(0, CELL_TIP) : null;
      return new TableCell(TableCell.TYPE_TEXT, cut, false, false, null, null, false, tip);
    }
  }
  const tableView = (container, columns, selectable = false) => {
    const TableView = oc.class("TableView");
    const TableColumn = oc.class("TableColumn");
    const result = new TableView(windowManager, container);
    result.initialize(columns.map(([id, caption, width, align]) => new TableColumn(id, caption, width, align ?? "left")), true, selectable);
    return result;
  };

  const value = (source) => (typeof source == "function" ? source() : source);
  const isRef = (item) => item && typeof item.get == "function" && typeof item.set == "function";
  const isList = (item) => item != null && typeof item == "object" && !Array.isArray(item) && typeof item.watch == "function" && !isRef(item);
  const itemsOf = (source) => {
    const found = isList(source) ? source : value(source);
    if (Array.isArray(found)) return found;
    if (found == null) return [];
    if (typeof found.toArray == "function") return found.toArray();
    if (Array.isArray(found.items)) return found.items;
    return typeof found[Symbol.iterator] == "function" ? [...found] : [];
  };
  const versionOf = (source) => (isList(source) ? String(source.version ?? "") : "");
  let pen = null;
  const measure = (line, size, bold) => {
    if (pen === null) {
      try {
        pen = globalThis.document?.createElement("canvas").getContext("2d") ?? false;
      } catch {
        pen = false;
      }
    }
    if (!pen) return (line.length * 6.4 * size) / 12;
    pen.font = `${bold ? "bold " : ""}${size}px Ubuntu, sans-serif`;
    return pen.measureText(line).width * 1.05;
  };
  const lines = (content, width, { size = 12, bold = false } = {}) => {
    const room = Math.max(40, width);
    let count = 0;
    for (const paragraph of String(value(content) ?? "").split("\n")) {
      count++;
      let used = 0;
      for (const word of paragraph.split(/(?<= )/)) {
        const wide = measure(word, size, bold);
        if (used && used + wide > room) {
          count++;
          used = 0;
        }
        used += wide;
        while (used > room) {
          count++;
          used -= room;
        }
      }
    }
    return Math.max(1, count);
  };
  const walk = (element, run) => {
    run(element);
    for (const child of element?.children ?? []) walk(child, run);
  };
  const caption = (label, x, y, width) => (label ? text(x, y, width, LINE, String(label), "", { bold: true }) : "");
  const below = (label) => (label ? LINE + 2 : 0);
  const emit = (child, x, y, width) => (child.boxed ? box(x, y, width, child.height(width), `${child.name}_box`, child.xml(0, 0, width)) : child.xml(x, y, width));
  const stacked = (pages, x, y, width, name, shown = 0) => {
    const height = Math.max(0, ...pages.map((page) => page.stack.height(width)));
    return pages.map((page, at) => box(x, y, width, height, name(page, at), page.stack.xml(0, 0, width), at === shown)).join("");
  };

  class Node {
    constructor(kind, options = {}) {
      this.kind = kind;
      this.options = options ?? {};
      this.name = `oc${++uid}_${kind}`;
      this.view = null;
    }
    get width() {
      return this.options.width;
    }
    get boxed() {
      return this.options.hidden !== undefined || this.options.disabled !== undefined;
    }
    height() {
      return 0;
    }
    xml() {
      return "";
    }
    mount() {}
    refresh() {}
    sources() {
      return [];
    }
    state() {
      if (!this.boxed) return;
      const element = this.find("_box");
      if (!element) return;
      if (this.options.hidden !== undefined) {
        const shown = !value(this.options.hidden);
        if (element.visible !== shown) element.visible = shown;
      }
      if (this.options.disabled !== undefined) {
        const off = Boolean(value(this.options.disabled));
        if (off === this.off) return;
        this.off = off;
        walk(element, (each) => {
          if (off) each.disable?.();
          else each.enable?.();
        });
        const dim = (each) => {
          each.blend = off ? 0.5 : 1;
          if (each.testParamFlag?.(16) ?? each !== element) for (const child of each.children ?? []) dim(child);
        };
        dim(element);
        if (!off) for (const item of this.nodes()) if (item !== this) item.off = undefined;
      }
    }
    find(suffix = "") {
      return this.view?.find(`${this.name}${suffix}`) ?? null;
    }
    nodes() {
      return [this];
    }
  }

  class Text extends Node {
    constructor(content, options = {}) {
      super("text", options);
      this.content = content;
    }
    get line() {
      return Math.max(LINE, Math.round((this.options.size ?? 12) * 1.45));
    }
    height(width) {
      return (this.options.lines ?? lines(this.content, width, this.options)) * this.line;
    }
    xml(x, y, width) {
      const height = this.height(width);
      this.laid = { width, height };
      const color = typeof this.options.color == "function" ? undefined : this.options.color;
      return text(x, y, width, height, String(value(this.content) ?? ""), this.name, { bold: this.options.bold, wrap: height > this.line, align: this.options.align, color, size: this.options.size });
    }
    refresh() {
      const field = this.find();
      if (!field) return;
      if (typeof this.content == "function") {
        const next = String(this.content() ?? "");
        if (field.caption !== next) {
          field.caption = next;
          if (this.laid && !this.options.lines && lines(next, this.laid.width, this.options) * this.line > this.laid.height) this.view?.relayout?.();
        }
      }
      if (typeof this.options.color == "function") field.textColor = toNumber(this.options.color());
    }
  }

  class Button extends Node {
    constructor(label, run, options = {}) {
      super("button", options);
      this.label = label;
      this.run = run;
    }
    get width() {
      return this.options.width ?? Math.max(90, String(value(this.label)).length * 7 + 30);
    }
    get boxed() {
      return false;
    }
    height() {
      return this.options.height ?? CONTROL;
    }
    xml(x, y, width) {
      const { red, green, kind } = this.options;
      return button(x, y, width, this.name, String(value(this.label)), red || kind === "red", this.height(), green || kind === "green" ? GREEN : null);
    }
    mount(view) {
      view.onClick(this.name, () => {
        if (value(this.options.disabled)) return;
        this.run?.();
        view.refresh();
      });
    }
    refresh() {
      const element = this.find();
      if (!element) return;
      if (typeof this.label == "function") element.caption = String(this.label());
      if (this.options.hidden !== undefined) element.visible = !value(this.options.hidden);
      if (this.options.disabled !== undefined) {
        const off = Boolean(value(this.options.disabled));
        if (off !== this.off) {
          this.off = off;
          if (off) element.disable?.();
          else element.enable?.();
        }
      }
    }
  }

  const labelled = (label, inner) => below(label) + inner;

  class Input extends Node {
    constructor(label, ref, options = {}) {
      super("input", options);
      this.label = label;
      this.ref = ref;
    }
    height() {
      return labelled(this.label, CONTROL);
    }
    xml(x, y, width) {
      return caption(this.label, x, y, width) + input(x, y + below(this.label) + 1, width, this.name, String(this.ref?.get() ?? this.options.value ?? ""), FIELD);
    }
    mount(view) {
      const field = this.find();
      view.on(this.name, events().WINDOW_EVENT_CHANGE, () => {
        const text = String(field?.text ?? "");
        const next = this.options.number ? Number(text) : text;
        if (this.options.number && Number.isNaN(next)) return;
        this.ref?.set(next);
        view.refresh(this);
      });
    }
    refresh() {
      const field = this.find();
      const next = String(this.ref?.get() ?? "");
      if (field && String(field.text ?? "") !== next && (!this.options.number || Number(field.text) !== Number(next))) field.caption = next;
    }
  }

  class NumberInput extends Node {
    constructor(label, ref, options = {}) {
      super("number", options);
      this.label = label;
      this.ref = ref;
    }
    height() {
      return labelled(this.label, CONTROL);
    }
    clamp(next) {
      const { min = -Infinity, max = Infinity } = this.options;
      return Math.min(max, Math.max(min, next));
    }
    xml(x, y, width) {
      const top = below(this.label);
      return caption(this.label, x, y, width) +
        input(x, y + top + 1, width - 72, this.name, String(this.ref.get() ?? 0), FIELD) +
        button(x + width - 66, y + top, 30, `${this.name}_down`, "-", false, CONTROL) +
        button(x + width - 30, y + top, 30, `${this.name}_up`, "+", false, CONTROL);
    }
    mount(view) {
      const step = this.options.step ?? 1;
      view.onClick(`${this.name}_down`, () => {
        this.ref.set(this.clamp(Number(this.ref.get() ?? 0) - step));
        view.refresh();
      });
      view.onClick(`${this.name}_up`, () => {
        this.ref.set(this.clamp(Number(this.ref.get() ?? 0) + step));
        view.refresh();
      });
      view.on(this.name, events().WINDOW_EVENT_CHANGE, () => {
        const next = Number(this.find()?.text);
        if (!Number.isNaN(next) && next === this.clamp(next)) this.ref.set(next);
        view.refresh(this);
      });
    }
    refresh() {
      const field = this.find();
      const next = String(this.ref.get() ?? 0);
      if (field && Number(field.text) !== Number(next)) field.caption = next;
    }
  }

  class Toggle extends Node {
    constructor(label, ref, options = {}) {
      super("toggle", options);
      this.label = label;
      this.ref = ref;
    }
    height() {
      return 20;
    }
    xml(x, y, width) {
      return checkbox(x, y, this.name, String(this.label), width - 24);
    }
    mount(view) {
      const { WINDOW_EVENT_SELECTED: on, WINDOW_EVENT_UNSELECTED: off } = events();
      view.on(this.name, on, () => {
        if (this.ref.get() !== true) this.ref.set(true);
        view.refresh(this);
      });
      view.on(this.name, off, () => {
        if (this.ref.get() !== false) this.ref.set(false);
        view.refresh(this);
      });
      view.onClick(`${this.name}_label`, () => {
        this.ref.set(!this.ref.get());
        view.refresh();
      });
    }
    refresh() {
      const box = this.find();
      if (!box) return;
      const wanted = Boolean(this.ref.get());
      if (wanted && !box.isSelected) box.select();
      if (!wanted && box.isSelected) box.unselect();
    }
  }

  class Select extends Node {
    constructor(label, ref, choices, options = {}) {
      super("select", options);
      this.label = label;
      this.ref = ref;
      this.choices = choices;
    }
    list() {
      return value(this.choices).map((item) => (Array.isArray(item) ? item : [item, String(item)]));
    }
    height() {
      return labelled(this.label, CONTROL);
    }
    xml(x, y, width) {
      return caption(this.label, x, y, width) + node("dropmenu", { x, y: y + below(this.label) + 2, width, height: 24, params: PARAMS.DROPMENU, style: STYLE.PLAIN, name: this.name });
    }
    mount(view) {
      const menu = this.find();
      this.shown = null;
      view.on(this.name, events().WINDOW_EVENT_SELECTED, () => {
        const picked = this.list()[menu.selection];
        if (picked && this.ref.get() !== picked[0]) this.ref.set(picked[0]);
        view.refresh(this);
      });
    }
    refresh() {
      const menu = this.find();
      if (!menu) return;
      const list = this.list();
      const key = JSON.stringify(list.map(([, label]) => label));
      if (key !== this.shown) {
        this.shown = key;
        menu.populate(list.map(([, label]) => label));
      }
      const at = list.findIndex(([item]) => item === this.ref.get());
      if (at >= 0 && menu.selection !== at) menu.selection = at;
    }
  }

  class Table extends Node {
    constructor(options) {
      super("table", options);
      this.columns = (options.columns ?? []).map((column, at) => {
        if (typeof column == "string") return { id: column, label: column, width: 0 };
        if (Array.isArray(column)) return { id: column[0], label: column[1] ?? column[0], width: column[2] ?? 0, align: column[3] };
        const read = typeof column.value == "function" ? column.value : null;
        const id = String(column.key ?? (typeof column.value == "string" ? column.value : read ? `oc_column_${at}` : column.label ?? `oc_column_${at}`));
        return { id, label: column.label ?? id, width: column.width ?? 0, align: column.align, read };
      });
      this.shown = null;
      this.selected = null;
    }
    weights(width) {
      const share = (size) => (size > 1 ? size / Math.max(1, width) : size || 0);
      const fixed = this.columns.reduce((sum, column) => sum + share(column.width), 0);
      const open = this.columns.filter((column) => !column.width).length;
      return this.columns.map((column) => [column.id, column.label, share(column.width) || (open ? Math.max(0, 1 - fixed) / open : 0), column.align]);
    }
    height() {
      return this.options.height ?? 160;
    }
    xml(x, y, width) {
      this.laidWidth = width;
      return box(x, y, width, this.height(), this.name);
    }
    mount(view) {
      this.shown = null;
      this.table = tableView(this.find(), this.weights(this.laidWidth ?? 300), Boolean(this.options.onSelect || this.options.selectable || this.options.selected));
      this.table.onRowSelectedCallback = (row) => {
        this.selected = row?.data?.item ?? null;
        if (this.syncing) return;
        const ref = this.options.selected;
        if (isRef(ref) && ref.get() !== this.selected) ref.set(this.selected);
        if (row) this.options.onSelect?.(this.selected);
        view.refresh();
      };
    }
    sources() {
      return [this.options.selected, this.options.rows].filter((source) => isRef(source) || isList(source));
    }
    rows() {
      return itemsOf(this.options.rows);
    }
    cell(item, column) {
      if (column.read) return column.read(item);
      if (this.options.format) return this.options.format(item, column.id);
      return typeof item == "object" && item !== null ? item[column.id] : item;
    }
    refresh(force = false) {
      if (!this.table) return;
      const rows = this.rows();
      const keyOf = this.options.key ?? ((item, index) => index);
      const keys = rows.map((item, index) => String(keyOf(item, index)));
      const cells = rows.map((item) => this.columns.map((column) => String(this.cell(item, column) ?? "")));
      const shown = rows.map((item, index) => `${keys[index]}\u0001${cells[index].join("\u0001")}`);
      const version = versionOf(this.options.rows);
      const same = !force && this.shown && version === this.version && shown.length === this.shown.length && shown.every((line, index) => line === this.shown[index]);
      if (!same) {
        this.shown = shown;
        this.version = version;
        const items = this.table.tableItems;
        const follow = this.options.follow && (!items || items.scrollV == null || items.scrollV >= 0.98 || this.table.rowCount === 0);
        const ids = this.columns.map((column) => column.id);
        this.syncing = true;
        try {
          this.table.setObjects(rows.map((item, index) => new Row({ key: keys[index], item }, (column) => cells[index][ids.indexOf(column)], shown[index])));
        } finally {
          this.syncing = false;
        }
        if (follow && this.table.tableItems) this.table.tableItems.scrollV = 1;
      }
      this.sync(rows, keys);
    }
    sync(rows, keys) {
      const ref = this.options.selected;
      if (!isRef(ref)) return;
      const wanted = ref.get();
      const at = wanted == null ? -1 : this.options.key ? keys.indexOf(String(this.options.key(wanted, rows.indexOf(wanted)))) : rows.indexOf(wanted);
      const current = this.table.selected;
      if ((current ? current.identifier : null) === (at >= 0 ? keys[at] : null)) return;
      this.syncing = true;
      try {
        this.table.trySelect(at >= 0 ? new Row({ key: keys[at], item: rows[at] }, () => "") : null);
      } finally {
        this.syncing = false;
      }
      this.selected = at >= 0 ? rows[at] : null;
    }
    update() {
      this.refresh(true);
    }
    scrollToTop() {
      this.table?.scrollToTop();
    }
  }

  const hexRows = (bytes) => {
    const out = [];
    for (let at = 0; at < (bytes?.length ?? 0); at += 8) {
      const slice = bytes.subarray(at, at + 8);
      out.push({ at: at.toString(16).padStart(4, "0"), bytes: oc.Packet.hex(slice, " "), text: Array.from(slice, (b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : ".")).join("") });
    }
    return out;
  };

  class Avatar extends Node {
    constructor(figure, options = {}) {
      super("avatar", options);
      this.figure = figure;
    }
    get width() {
      return this.options.width ?? 64;
    }
    height() {
      return this.options.height ?? 110;
    }
    xml(x, y, width) {
      return node("widget", { x: x - 12, y: y - 18, width: Math.max(64, width) + 24, height: this.height() + 20, params: PARAMS.PLAIN, style: STYLE.DEFAULT, name: this.name }, "",
        variable("widget_type", "avatar_image", "String") + (this.options.head ? variable("avatar_image:only_head", "true", "Boolean") : ""));
    }
    refresh() {
      const element = this.find();
      const next = String(value(this.figure) ?? "");
      if (element) element.visible = Boolean(next);
      if (element?.widget && next && element.widget.figure !== next) element.widget.figure = next;
    }
  }

  class Space extends Node {
    constructor(size = GAP, line = false) {
      super("space", {});
      this.size = size;
      this.line = line;
    }
    height() {
      return this.size;
    }
    xml(x, y, width) {
      return this.line ? box(x, y + Math.floor(this.size / 2), width, 1, this.name, "", true, { color: "0xff9a9a9a", background: "true" }) : "";
    }
  }

  class Stack extends Node {
    constructor(children, options = {}) {
      super("stack", options);
      this.children = children.flat(Infinity).filter(Boolean);
    }
    height(width) {
      return this.children.reduce((sum, child, at) => sum + child.height(width) + (at ? this.options.gap ?? GAP : 0), 0);
    }
    xml(x, y, width) {
      let at = y;
      return this.children.map((child, index) => {
        if (index) at += this.options.gap ?? GAP;
        const own = child instanceof Button ? Math.min(width, child.width) : width;
        const out = emit(child, x + width - own, at, own);
        at += child.height(own);
        return out;
      }).join("");
    }
    nodes() {
      return [this, ...this.children.flatMap((child) => child.nodes())];
    }
  }

  class RowNode extends Stack {
    constructor(children, options = {}) {
      super(children, options);
      this.kind = "row";
    }
    widths(width) {
      const gap = this.options.gap ?? GAP;
      const fixed = this.children.reduce((sum, child) => sum + (child.width ?? 0), 0);
      const open = this.children.filter((child) => !child.width).length;
      const share = open ? Math.floor((width - fixed - gap * (this.children.length - 1)) / open) : 0;
      return this.children.map((child) => child.width ?? share);
    }
    height(width) {
      const widths = this.widths(width);
      return Math.max(0, ...this.children.map((child, at) => child.height(widths[at])));
    }
    xml(x, y, width) {
      const widths = this.widths(width);
      const gap = this.options.gap ?? GAP;
      const used = widths.reduce((sum, size) => sum + size, 0) + gap * (this.children.length - 1);
      const tall = this.height(width);
      let at = x + Math.max(0, width - used);
      return this.children.map((child, index) => {
        const size = child.height(widths[index]);
        const top = size > CONTROL + LINE + 2 ? 0 : size < CONTROL && tall >= CONTROL ? tall - CONTROL + Math.floor((CONTROL - size) / 2) : tall - size;
        const out = emit(child, at, y + top, widths[index]);
        at += widths[index] + gap;
        return out;
      }).join("");
    }
  }

  class Field extends Node {
    constructor(label, content, options = {}) {
      super("field", options);
      this.label = label;
      this.content = content instanceof Node ? content : new Text(content);
    }
    get labelWidth() {
      return this.options.labelWidth ?? 110;
    }
    room(width) {
      const room = Math.max(1, width - this.labelWidth - GAP);
      return this.content instanceof Button ? Math.min(room, this.content.width) : room;
    }
    height(width) {
      return Math.max(LINE, this.content.height(this.room(width)));
    }
    xml(x, y, width) {
      const room = this.room(width);
      const tall = this.height(width);
      const inner = this.content.height(room);
      const top = (size) => y + Math.max(0, Math.floor((Math.min(tall, CONTROL) - size) / 2));
      return text(x, top(LINE), this.labelWidth, LINE, String(value(this.label) ?? ""), `${this.name}_label`, { bold: true }) +
        emit(this.content, x + this.labelWidth + GAP, inner < CONTROL ? top(inner) : y, room);
    }
    refresh() {
      const field = this.find("_label");
      if (field && typeof this.label == "function") {
        const next = String(this.label() ?? "");
        if (field.caption !== next) field.caption = next;
      }
    }
    nodes() {
      return [this, ...this.content.nodes()];
    }
  }

  class Section extends Stack {
    constructor(title, children, options = {}) {
      super(children, options);
      this.kind = "section";
      this.title = title;
    }
    height(width) {
      return (this.title ? LINE + 4 : 0) + super.height(width - 20) + 20;
    }
    xml(x, y, width) {
      const top = this.title ? LINE + 4 : 0;
      const inner = super.height(width - 20);
      return (this.title ? text(x, y, width, LINE, String(this.title), "", { bold: true }) : "") + panel(x, y + top, width, inner + 20, super.xml(10, 10, width - 20));
    }
  }

  class Tabs extends Node {
    constructor(pages, options = {}) {
      super("tabs", options);
      this.pages = Object.entries(pages).map(([title, children], at) => ({ id: `${this.name}_${at}`, title, stack: new Stack([children]) }));
      this.current = 0;
      this.root = false;
    }
    get top() {
      return this.root ? 0 : 36;
    }
    height(width) {
      return this.top + Math.max(0, ...this.pages.map((page) => page.stack.height(width)));
    }
    strip(width, y = 2, x = 0) {
      return tabStrip(width, this.pages.map((page) => [page.id, page.title, Math.max(64, page.title.length * 7 + 26)]), y, `${this.name}_context`, x);
    }
    xml(x, y, width) {
      const start = Math.min(this.start ?? 0, this.pages.length - 1);
      return (this.root ? "" : this.strip(width, y, x)) + stacked(this.pages, x, y + this.top, width, (page) => `${page.id}_page`, start);
    }
    mount(view) {
      const { WINDOW_EVENT_SELECTED: selected } = events();
      this.pages.forEach((page, at) => view.on(`tab_${page.id}`, selected, () => this.show(at)));
      this.select(Math.max(0, Math.min(this.start ?? 0, this.pages.length - 1)));
    }
    select(at) {
      this.view?.find(`${this.name}_context`)?.selector?.setSelected(this.view.find(`tab_${this.pages[at].id}`));
      this.show(at);
    }
    show(at) {
      this.current = at;
      this.pages.forEach((page, index) => {
        const element = this.view?.find(`${page.id}_page`);
        if (element) element.visible = index === at;
      });
      this.options.onChange?.(this.pages[at].title);
      this.view?.setHeader(this.options.headers?.[this.pages[at].title]);
      this.view?.refresh();
    }
    nodes() {
      return [this, ...this.pages.flatMap((page) => page.stack.nodes())];
    }
  }

  const bitmaps = new Map();
  const toBitmap = (source) => {
    const canvas = document.createElement("canvas");
    canvas.width = source.width;
    canvas.height = source.height;
    const paint = canvas.getContext("2d");
    paint.drawImage(source, 0, 0);
    return oc.class("BitmapData").fromRgbaBytes(canvas.width, canvas.height, paint.getImageData(0, 0, canvas.width, canvas.height).data);
  };
  const loadBitmap = (address) => {
    if (!bitmaps.has(address))
      bitmaps.set(address, new Promise((done, failed) => {
        const picture = new globalThis.Image();
        if (!address.startsWith("data:")) picture.crossOrigin = "anonymous";
        picture.onload = () => {
          try {
            done(toBitmap(picture));
          } catch (error) {
            failed(error);
          }
        };
        picture.onerror = () => failed(new Error(`${address.slice(0, 80)} did not load`));
        picture.src = address;
      }).catch((error) => {
        bitmaps.delete(address);
        throw error;
      }));
    return bitmaps.get(address);
  };
  const letterTile = (letter, color, size) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const paint = canvas.getContext("2d");
    const radius = Math.round(size / 5);
    paint.beginPath();
    paint.roundRect(1, 1, size - 2, size - 2, radius);
    paint.fillStyle = color;
    paint.fill();
    paint.lineWidth = 2;
    paint.strokeStyle = "#0b0b0b";
    paint.stroke();
    paint.fillStyle = "rgba(0,0,0,0.18)";
    paint.fillRect(3, size - Math.round(size / 6), size - 6, Math.round(size / 6) - 3);
    paint.fillStyle = "#ffffff";
    paint.font = `bold ${Math.round(size * 0.45)}px Ubuntu, sans-serif`;
    paint.textAlign = "center";
    paint.textBaseline = "middle";
    paint.fillText(String(letter).charAt(0).toUpperCase(), size / 2, size / 2 + 1);
    return toBitmap(canvas);
  };
  const hue = (word) => {
    let sum = 0;
    for (const char of String(word)) sum = (sum * 31 + char.charCodeAt(0)) >>> 0;
    return `hsl(${sum % 360} 42% 42%)`;
  };

  class Picture extends Node {
    constructor(source, options = {}) {
      super("image", options);
      this.source = source;
    }
    get width() {
      return this.options.width ?? this.options.size ?? 40;
    }
    height() {
      return this.options.height ?? this.options.size ?? 40;
    }
    xml(x, y, width) {
      const size = this.width;
      return node("bitmap", { x: x + Math.max(0, Math.floor((width - size) / 2)), y, width: size, height: this.height(), params: PARAMS.PLAIN, style: STYLE.PLAIN, name: this.name }, "",
        variable("stretched_x", "true", "Boolean") + variable("stretched_y", "true", "Boolean") + variable("pivot_point", "center", "String"));
    }
    refresh() {
      const element = this.find();
      if (!element) return;
      const source = value(this.source);
      const address = typeof source == "string" ? source : source?.icon ?? "";
      const key = address || `letter:${source?.name ?? ""}:${source?.color ?? ""}`;
      if (key === this.shown) return;
      this.shown = key;
      const fallback = () => letterTile(source?.name ?? "?", source?.color || hue(source?.name ?? "?"), 64);
      if (!address) return void (element.bitmap = fallback());
      loadBitmap(address).then((bitmap) => this.shown === key && (element.bitmap = bitmap), () => this.shown === key && (element.bitmap = fallback()));
    }
  }

  const COLORS = { ok: [0xffd8ecd5, 0x2c6e33], warn: [0xfff6e3bf, 0x8a5a00], bad: [0xfff5d2ce, 0xa52a1f], info: [0xffd4e6ef, 0x245d78], none: [0xffdcdcd2, 0x4f5458], in: [0xffd4e6ef, 0x245d78], out: [0xfff6dfc8, 0x8f4a10] };
  class Pill extends Node {
    constructor(content, options = {}) {
      super("pill", options);
      this.content = content;
    }
    get width() {
      return this.options.width ?? Math.max(30, String(value(this.content) ?? "").length * 6 + 16);
    }
    get boxed() {
      return false;
    }
    height() {
      return 18;
    }
    colors() {
      return COLORS[value(this.options.kind) ?? "none"] ?? COLORS.none;
    }
    xml(x, y, width) {
      const [back, ink] = this.colors();
      const hex = (number) => `0x${(number >>> 0).toString(16)}`;
      return node("container", { x, y, width, height: 18, params: PARAMS.PLAIN, style: STYLE.DEFAULT, name: this.name, color: hex(back), background: "true" },
        text(0, 1, width, 16, String(value(this.content) ?? ""), `${this.name}_text`, { bold: true, align: "center", color: hex(ink), size: 10 }));
    }
    refresh() {
      const box = this.find();
      const field = this.find("_text");
      if (!box || !field) return;
      const label = String(value(this.content) ?? "");
      const [back, ink] = this.colors();
      if (field.caption !== label) field.caption = label;
      box.color = back;
      field.textColor = ink;
      if (this.options.hidden !== undefined) box.visible = !value(this.options.hidden) && label !== "";
      else box.visible = label !== "";
    }
  }

  class Card extends Stack {
    constructor(children, options = {}) {
      super(children, options);
      this.kind = "card";
    }
    get padding() {
      return this.options.padding ?? 10;
    }
    height(width) {
      return super.height(width - 2 * this.padding) + 2 * this.padding;
    }
    xml(x, y, width) {
      const height = this.height(width);
      const inner = super.xml(this.padding, this.padding, width - 2 * this.padding);
      const edge = paint(this.options.edge ?? "0xffcfcfc5", true);
      const fill = paint(this.options.fill ?? "0xffffffff", true);
      return node("container", { x, y, width, height, params: PARAMS.PLAIN, style: STYLE.DEFAULT, name: this.name, color: edge, background: "true" },
        node("container", { x: 1, y: 1, width: width - 2, height: height - 2, params: PARAMS.PLAIN, style: STYLE.DEFAULT, name: `${this.name}_fill`, color: fill, background: "true" }) +
        (this.options.onClick ? node("region", { x: 0, y: 0, width, height, params: PARAMS.INPUT, style: STYLE.PLAIN, name: `${this.name}_hit` }) : "") +
        inner);
    }
    mount(view) {
      if (this.options.onClick) view.onClick(`${this.name}_hit`, () => {
        this.options.onClick();
        view.refresh();
      });
    }
  }

  class Pages extends Node {
    constructor(target, pages, options = {}) {
      super("pages", options);
      this.target = target;
      this.pages = Object.entries(pages).map(([key, children]) => ({ key, stack: new Stack([children]) }));
    }
    height(width) {
      return Math.max(0, ...this.pages.map((page) => page.stack.height(width)));
    }
    xml(x, y, width) {
      return stacked(this.pages, x, y, width, (page, at) => `${this.name}_${at}`);
    }
    refresh() {
      const shown = String(value(this.target) ?? this.pages[0]?.key);
      this.pages.forEach((page, at) => {
        const element = this.find(`_${at}`);
        if (element && element.visible !== (page.key === shown)) element.visible = page.key === shown;
      });
    }
    nodes() {
      return [this, ...this.pages.flatMap((page) => page.stack.nodes())];
    }
  }

  class Surface {
    constructor(context) {
      this.context = context;
      this.window = null;
      this.all = [];
    }
    find(name) {
      return this.window?.name === name ? this.window : this.window?.findChildByName(name) ?? null;
    }
    on(name, type, run) {
      const element = this.find(name);
      if (!element) return () => {};
      const handler = this.context.guard((...args) => (element.isEnabled?.() === false ? undefined : run(...args)), `the ${name} control`);
      element.addEventListener(type, handler);
      return () => element.removeEventListener?.(type, handler);
    }
    onClick(name, run) {
      return this.on(name, events().click, run);
    }
    setHeader() {}
    redraw(skip) {
      for (const item of this.all)
        if (item !== skip)
          this.context.guard(() => {
            item.refresh();
            item.state();
          }, "refreshing the window")();
    }
  }

  class ItemView extends Surface {
    constructor(parent, window) {
      super(parent.context);
      this.parent = parent;
      this.window = window;
    }
    refresh() {
      this.parent.refresh();
    }
  }

  class List extends Node {
    constructor(options) {
      super("list", options);
      this.entries = [];
    }
    height() {
      return this.options.height ?? 200;
    }
    xml(x, y, width) {
      this.layoutWidth = width;
      return node("scrollable_itemlist_vertical", { x, y, width, height: this.height(), params: PARAMS.PLAIN, style: STYLE.PLAIN, name: this.name }, "", variable("spacing", String(this.options.gap ?? 6), "int"));
    }
    mount() {
      this.signature = null;
    }
    sources() {
      return isList(this.options.rows) ? [this.options.rows] : [];
    }
    refresh() {
      const list = this.find();
      if (!list) return;
      const rows = itemsOf(this.options.rows);
      const keyOf = this.options.key ?? ((row, index) => index);
      const signature = `${rows.map((row, index) => keyOf(row, index)).join("|")}#${value(this.options.version) ?? versionOf(this.options.rows)}`;
      if (signature === this.signature) {
        for (const entry of this.entries) entry.view.redraw();
        return;
      }
      const keep = this.options.keepScroll !== false && this.signature != null && this.signature.split("#").at(-1) === signature.split("#").at(-1);
      const scroll = list.scrollV;
      this.signature = signature;
      list.destroyListItems();
      this.entries = [];
      const width = Math.max(40, (list.visibleRegion?.width || this.layoutWidth - 18) - 2);
      rows.forEach((row, index) => {
        const stack = new Stack([this.options.item(this.view.context.ui, row, index)], { gap: this.options.itemGap ?? GAP });
        const height = Math.max(1, stack.height(width));
        const root = `oc${++uid}_row`;
        const window = build(`<layout name="${root}" width="${width}" height="${height}"><window>${box(0, 0, width, height, root, stack.xml(0, 0, width))}</window></layout>`);
        const view = new ItemView(this.view, window);
        view.all = stack.nodes();
        for (const item of view.all) item.view = view;
        for (const item of view.all) item.mount(view);
        view.redraw();
        list.addListItem(window);
        this.entries.push({ view, window });
      });
      list.arrangeListItems?.();
      list.scrollV = keep ? scroll : 0;
    }
  }

  const inline = (text) => String(text).replace(/\*\*(.+?)\*\*/g, "$1").replace(/`([^`]+)`/g, "$1").replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, "$1").replace(/[*_]{1,2}([^*_]+)[*_]{1,2}/g, "$1");
  const markdownBlocks = (source) => {
    const blocks = [];
    let paragraph = [];
    let code = null;
    let item = null;
    const flush = () => {
      if (paragraph.length) blocks.push({ kind: "p", text: inline(paragraph.join(" ")) });
      paragraph = [];
      item = null;
    };
    for (const raw of String(source ?? "").replace(/\r/g, "").split("\n")) {
      if (code) {
        if (/^```/.test(raw.trim())) {
          blocks.push({ kind: "code", text: code.join("\n") });
          code = null;
        } else code.push(raw);
        continue;
      }
      const line = raw.trim();
      if (/^```/.test(line)) {
        flush();
        code = [];
      } else if (!line) flush();
      else if (/^#{1,6}\s/.test(line)) {
        flush();
        const level = line.match(/^#+/)[0].length;
        blocks.push({ kind: level === 1 ? "h1" : "h2", text: inline(line.replace(/^#+\s*/, "")) });
      } else if (/^([-*+]|\d+\.)\s/.test(line)) {
        flush();
        item = { kind: "li", text: inline(line.replace(/^([-*+]|\d+\.)\s+/, "")) };
        blocks.push(item);
      } else if (/^<\/?[a-z]/i.test(line)) continue;
      else if (item) item.text += ` ${inline(line)}`;
      else paragraph.push(line);
    }
    if (code) blocks.push({ kind: "code", text: code.join("\n") });
    flush();
    return blocks;
  };
  const markdownItem = (ui, block) => {
    if (block.kind === "h1") return ui.text(block.text, { bold: true, size: 15 });
    if (block.kind === "h2") return ui.text(block.text, { bold: true, size: 13 });
    if (block.kind === "li") return ui.row(ui.text("-", { width: 12, bold: true }), ui.text(block.text));
    if (block.kind === "code") return ui.card([ui.text(block.text, { color: "0x34383c" })], { fill: "0xfff2f2ec", padding: 6 });
    return ui.text(block.text);
  };

  class View extends Surface {
    constructor(context, options, make, views) {
      super(context);
      this.options = options;
      this.make = make;
      this.views = views;
      this.pending = false;
      this.stops = [];
      this.extras = [];
    }
    get isOpen() {
      return this.window?.parent != null;
    }
    get title() {
      return this.options.title ?? this.context.info?.name ?? this.context.id;
    }
    get key() {
      const { id = this.title } = this.options;
      return id === false || id == null ? null : `ui.window.${id}`;
    }
    setHeader(title) {
      if (title == null) return;
      const field = this.find("header_title");
      if (field) field.caption = String(title);
    }
    saved() {
      const found = this.key ? this.context.storage.get(this.key, null) : null;
      if (!Array.isArray(found) || !found.every(Number.isFinite)) return null;
      const room = desktop();
      return { x: Math.min(Math.max(0, found[0]), Math.max(0, (room?.width ?? 800) - 80)), y: Math.min(Math.max(0, found[1]), Math.max(0, (room?.height ?? 600) - 40)) };
    }
    save() {
      clearTimeout(this.saving);
      this.saving = null;
      if (this.key && this.window) this.context.storage.set(this.key, [this.window.x, this.window.y]);
    }
    create(where, tabs = []) {
      const { width = 320, header: heading, x, y } = this.options;
      const content = this.make(this.context.ui);
      const roots = [content].flat(Infinity).filter(Boolean);
      const root = roots.length === 1 && roots[0] instanceof Tabs ? roots[0] : null;
      if (root) root.root = true;
      const body = root ?? new Stack(roots);
      let top = 0;
      let chrome = "";
      if (root) {
        chrome += root.strip(width, 2);
        top = 32;
      }
      if (heading) {
        chrome += typeof heading == "string" ? header(width, heading, top) : "";
        top += 50;
      }
      top += root || heading ? 12 : 6;
      const inner = width - 2 * PAD;
      const height = body.height(inner);
      const all = body.nodes();
      all.filter((item) => item instanceof Tabs).forEach((item, at) => (item.start = tabs[at] ?? 0));
      const place = where ?? this.saved() ?? { x: x ?? 80 + ((uid * 24) % 200), y: y ?? 40 + ((uid * 16) % 120) };
      const xml = frame({ name: `oc${++uid}`, caption: this.title, width, height: top + height + PAD + FRAME, x: place.x, y: place.y }, chrome + body.xml(PAD, top, inner));
      this.window = build(xml);
      this.views?.add(this);
      this.onClick("header_button_close", () => this.close());
      const moved = events().WINDOW_EVENT_RELOCATED;
      if (moved && this.key) {
        const remember = this.context.guard(() => {
          clearTimeout(this.saving);
          this.saving = setTimeout(() => this.context.active && this.save(), SAVE_DELAY);
        }, "saving the window position");
        this.window.addEventListener?.(moved, remember);
      }
      this.all = all;
      for (const item of this.all) item.view = this;
      for (const item of this.all) item.mount(this);
      const refs = this.all.flatMap((item) => [item.ref, ...item.sources()].filter((source) => isRef(source) || isList(source)));
      const watched = [this.options.watch].flat().filter((item) => item && typeof item.watch == "function");
      for (const source of new Set([...refs, ...watched])) {
        if (typeof source.watch != "function") continue;
        const stop = source.watch(() => this.refresh());
        if (typeof stop == "function") this.stops.push(this.context.own(stop));
      }
      this.refresh();
    }
    teardown() {
      clearTimeout(this.saving);
      this.saving = null;
      for (const stop of this.stops.splice(0)) stop();
      this.window?.parent?.removeChild(this.window);
      this.window?.dispose?.();
      this.window = null;
      for (const item of this.all) item.view = null;
      this.all = [];
    }
    refresh(skip) {
      if (!this.window || this.pending) return;
      this.pending = true;
      queueMicrotask(() => {
        this.pending = false;
        if (this.window) this.redraw(skip);
      });
    }
    relayout() {
      if (!this.window || this.moving) return;
      this.moving = true;
      queueMicrotask(() => {
        this.moving = false;
        if (!this.window || !this.context.active) return;
        const open = this.isOpen;
        const where = { x: this.window.x, y: this.window.y };
        const tabs = this.all.filter((item) => item instanceof Tabs).map((item) => item.current);
        this.teardown();
        this.create(where, tabs);
        if (open) {
          desktop()?.addChild(this.window);
          this.window.activate?.();
        }
      });
    }
    open() {
      if (!this.window) this.create();
      if (!this.isOpen) desktop()?.addChild(this.window);
      this.window.activate?.();
      if (this.options.refresh && !this.timer) this.timer = setInterval(() => this.isOpen && this.refresh(), this.options.refresh);
      this.refresh();
      this.options.onOpen?.();
      return this;
    }
    close() {
      const open = this.isOpen;
      if (open) this.save();
      this.window?.parent?.removeChild(this.window);
      clearInterval(this.timer);
      this.timer = null;
      if (open) this.options.onClose?.();
      return this;
    }
    toggle() {
      return this.isOpen ? this.close() : this.open();
    }
    dispose() {
      this.close();
      this.teardown();
      for (const stop of this.extras.splice(0)) stop();
      this.views?.delete(this);
    }
  }

  const commands = new Map();
  oc.sdk.global.wrap("ChatInputWidgetHandler", "processChatMessage", function (original, message, ...rest) {
    const typed = String(message?.text ?? "").trim();
    const [word, ...words] = typed.split(/\s+/);
    const entry = commands.get(word.toLowerCase())?.at(-1);
    if (!entry) return original(message, ...rest);
    entry.run(words.join(" "), words);
    return null;
  });

  const menu = [];
  oc.sdk.menu = {
    has: (id) => menu.some((item) => item.owner === id),
    open: (id) => menu.find((item) => item.owner === id)?.run(),
  };
  let settingsMenu = null;
  let separator = null;
  const SPACING = 3;
  const PADDING = 7;
  const isOurs = (button) => String(button?.name ?? "").startsWith("oc_");
  const relayout = (owner) => {
    if (!owner?._window) return;
    const theirs = owner._buttons.filter((button) => !isOurs(button));
    const mine = menu.map((item) => owner._buttons.find((button) => button.name === item.name)).filter(Boolean);
    owner._buttons.splice(0, owner._buttons.length, ...theirs, ...mine);
    let y = PADDING;
    for (const button of theirs) {
      button.y = y;
      y = button.bottom + SPACING;
    }
    if (mine.length) {
      if (!separator) {
        separator = build(`<layout name="oc_separator" width="10" height="1"><window>${box(0, 0, 10, 1, "oc_separator", "", true, { color: "0xff9a9a90", background: "true" })}</window></layout>`);
        owner._window.addChild(separator);
      }
      separator.visible = true;
      separator.x = PADDING + 2;
      separator.width = Math.max(10, owner._window.width - 2 * PADDING - 4);
      separator.y = y + 2;
      y += 2 + 1 + 2 + SPACING;
    } else if (separator) separator.visible = false;
    for (const button of mine) {
      button.y = y;
      y = button.bottom + SPACING;
    }
    owner._window.height = y - SPACING + PADDING;
  };
  const addMenuButton = (owner, item) => {
    owner.addButton.call(owner, item.name, item.caption, true);
    const added = owner._buttons.at(-1);
    added.procedure = (event) => {
      if (event.type !== events().click) return;
      owner._toolbar?.toggleSettingVisibility();
      item.run();
    };
  };
  const syncMenu = () => {
    const owner = settingsMenu;
    if (!owner?._window) return;
    for (const item of menu) if (!owner._buttons.some((button) => button.name === item.name)) addMenuButton(owner, item);
    relayout(owner);
  };
  oc.sdk.global.wrap("SettingsExtension", "addButton", function (original, name, caption, ours) {
    const result = original(name, caption);
    if (settingsMenu !== this) {
      settingsMenu = this;
      separator = null;
    }
    if (!ours) queueMicrotask(syncMenu);
    return result;
  });

  const keys = (combo) => {
    const parts = combo.toLowerCase().split("+").map((part) => part.trim());
    return (event) =>
      event.key.toLowerCase() === parts.at(-1) &&
      event.ctrlKey === parts.includes("ctrl") &&
      event.shiftKey === parts.includes("shift") &&
      event.altKey === parts.includes("alt") &&
      event.metaKey === parts.includes("meta");
  };

  const ready = () => Boolean(windowManager && desktop());
  const layoutXml = (source) => {
    let xml = String(source ?? "").trim().replace(/^<\?xml[^>]*\?>\s*/, "").replace(/^(<!--[\s\S]*?-->\s*)+/, "");
    if (/^<layout[\s>/]/.test(xml)) return xml;
    if (!/^<window[\s>/]/.test(xml)) xml = `<window>${xml}</window>`;
    return `<layout name="oc${++uid}_layout">${xml}</layout>`;
  };
  const rootTag = (xml) => /<window(?:\s[^>]*)?>\s*(?:<!--[\s\S]*?-->\s*)*<([\w:-]+)/.exec(xml)?.[1] ?? "";
  const eventType = (type) => {
    const all = events();
    return { click: all.click, change: all.WINDOW_EVENT_CHANGE, select: all.WINDOW_EVENT_SELECTED }[type] ?? all[type] ?? type;
  };
  const isCheck = (element) => typeof element?.unselect == "function" && typeof element?.select == "function";

  class LayoutWindow {
    constructor(context, source, options, ref) {
      this.context = context;
      this.source = layoutXml(source);
      this.root = rootTag(this.source);
      this.options = options;
      this.ref = ref;
      this.element = null;
      this.listeners = [];
      this.binds = [];
      this.stops = [];
      this.extras = [];
      this.waiting = null;
      this.disposed = false;
    }
    get isOpen() {
      return this.element?.parent != null;
    }
    find(name) {
      const element = this.element;
      if (!element) return null;
      return element.name === name ? element : element.findChildByName?.(name) ?? null;
    }
    create() {
      const parsed = new DOMParser().parseFromString(this.source, "text/xml");
      if (parsed.getElementsByTagName?.("parsererror")?.length) throw new Error("the layout is not valid XML");
      const element = windowManager.buildFromXML(new (oc.class("XML"))(parsed.documentElement), 1);
      if (!element) throw new Error("the layout built nothing");
      this.element = element;
      const { title, center, x, y } = this.options;
      if (title != null && this.root === "frame") element.caption = String(title);
      const room = desktop();
      if (center && room) {
        element.x = Math.max(0, Math.floor((room.width - element.width) / 2));
        element.y = Math.max(0, Math.floor((room.height - element.height) / 2));
      } else {
        if (x != null) element.x = x;
        if (y != null) element.y = y;
      }
      this.find("header_button_close")?.addEventListener(events().click, this.context.guard(() => this.close(), "the close button"));
      for (const entry of this.listeners) this.attach(entry);
      for (const entry of this.binds) this.connect(entry);
    }
    wait() {
      if (this.waiting) return;
      const check = () => {
        this.waiting = null;
        if (this.disposed) return;
        if (ready()) this.open();
        else this.waiting = this.context.setTimeout(check, OPEN_POLL);
      };
      this.waiting = this.context.setTimeout(check, OPEN_POLL);
    }
    open() {
      if (this.disposed || !this.context.active) return this;
      if (!ready()) {
        this.wait();
        return this;
      }
      if (!this.element) this.create();
      if (!this.isOpen) desktop().addChild(this.element);
      this.element.activate?.();
      return this;
    }
    close() {
      this.waiting?.();
      this.waiting = null;
      this.element?.parent?.removeChild(this.element);
      return this;
    }
    toggle() {
      return this.isOpen || this.waiting ? this.close() : this.open();
    }
    dispose() {
      if (this.disposed) return;
      this.close();
      this.disposed = true;
      for (const stop of [...this.stops.splice(0), ...this.extras.splice(0)]) stop();
      for (const entry of this.listeners) entry.off?.();
      this.listeners = [];
      this.binds = [];
      this.element?.dispose?.();
      this.element = null;
      this.release?.();
    }
    text(name, next) {
      const element = this.find(name);
      if (next === undefined) return element ? String(element.caption ?? "") : null;
      if (element) element.caption = String(next ?? "");
      return this;
    }
    value(name, next) {
      const element = this.find(name);
      if (next === undefined) return element ? String(element.text ?? element.caption ?? "") : null;
      if (element) element.caption = String(next ?? "");
      this.sync(name);
      return this;
    }
    checked(name, next) {
      const element = this.find(name);
      if (next === undefined) return Boolean(element?.isSelected);
      if (next && element && !element.isSelected) element.select();
      if (!next && element?.isSelected) element.unselect();
      this.sync(name);
      return this;
    }
    sync(name) {
      const element = this.find(name);
      if (element) for (const entry of this.binds) if (entry.name === name) this.pull(entry, element);
    }
    pull(entry, element) {
      if (isCheck(element)) {
        if (entry.ref.get() !== element.isSelected) entry.ref.set(Boolean(element.isSelected));
        return;
      }
      const typed = String(element.text ?? element.caption ?? "");
      const next = typeof entry.ref.get() == "number" ? Number(typed) : typed;
      if (typeof next == "number" && Number.isNaN(next)) return;
      if (entry.ref.get() !== next) entry.ref.set(next);
    }
    show(name, visible = true) {
      const element = this.find(name);
      if (element) element.visible = Boolean(visible);
      return this;
    }
    enable(name, enabled = true) {
      const element = this.find(name);
      if (enabled) element?.enable?.();
      else element?.disable?.();
      return this;
    }
    color(name, rgb) {
      const element = this.find(name);
      if (!element) return this;
      if ("textColor" in element) element.textColor = toNumber(rgb);
      else element.color = toNumber(paint(rgb, true)) >>> 0;
      return this;
    }
    on(name, type, fn) {
      const entry = { name, type: eventType(type), run: this.context.guard(fn, `the ${name} control`), off: null };
      this.listeners.push(entry);
      if (this.element) this.attach(entry);
      return () => {
        const at = this.listeners.indexOf(entry);
        if (at >= 0) this.listeners.splice(at, 1);
        entry.off?.();
        entry.off = null;
      };
    }
    click(name, fn) {
      return this.on(name, "click", fn);
    }
    attach(entry) {
      const element = this.find(entry.name);
      if (!element) return;
      const handler = (event) => entry.run(event, element);
      element.addEventListener(entry.type, handler);
      entry.off = () => element.removeEventListener?.(entry.type, handler);
    }
    bind(name, target) {
      const ref = this.ref(target);
      if (!isRef(ref)) throw new Error(`bind ${name} needs a ref`);
      const entry = { name, ref };
      this.binds.push(entry);
      const stop = ref.watch?.(() => this.push(entry));
      if (typeof stop == "function") this.stops.push(this.context.own(stop));
      if (this.element) this.connect(entry);
      return this;
    }
    connect(entry) {
      const element = this.find(entry.name);
      if (!element) return;
      const { WINDOW_EVENT_SELECTED: on, WINDOW_EVENT_UNSELECTED: off, WINDOW_EVENT_CHANGE: change } = events();
      const guard = (run) => this.context.guard(run, `the ${entry.name} control`);
      if (isCheck(element)) {
        element.addEventListener(on, guard(() => entry.ref.get() !== true && entry.ref.set(true)));
        element.addEventListener(off, guard(() => entry.ref.get() !== false && entry.ref.set(false)));
      } else
        element.addEventListener(change, guard(() => this.pull(entry, element)));
      this.push(entry);
    }
    push(entry) {
      const element = this.find(entry.name);
      if (!element) return;
      const current = entry.ref.get();
      if (isCheck(element)) {
        if (current && !element.isSelected) element.select();
        if (!current && element.isSelected) element.unselect();
        return;
      }
      const next = String(current ?? "");
      const shown = String(element.text ?? element.caption ?? "");
      if (shown !== next && !(typeof current == "number" && shown.trim() !== "" && Number(shown) === current)) element.caption = next;
    }
  }

  const toasts = [];
  const writeClipboard = async (content) => {
    if (globalThis.navigator?.clipboard?.writeText) return navigator.clipboard.writeText(content);
    const area = document.createElement("textarea");
    area.value = content;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    const done = document.execCommand("copy");
    area.remove();
    if (!done) throw new Error("copy failed");
  };

  const api = (context) => {
    const ref = (target, key) => {
      if (isRef(target)) return target;
      if (Array.isArray(target)) {
        const [owner, field] = target;
        return {
          get: () => owner[field],
          set: (next) => (owner[field] = next),
          watch: owner.watch ? (run) => owner.watch((changed) => changed === field && run()) : undefined,
        };
      }
      return target?.ref && key ? target.ref(key) : target;
    };
    const views = new Set();
    context.own(() => [...views].forEach((view) => view.dispose()));
    const entrypoints = (target, { menu: entry, command: words, shortcut: combo, title }) => {
      const label = entry === true ? title ?? context.info?.name ?? context.id : entry;
      return [
        label ? ui.menu(String(label), () => target.open()) : null,
        words && [words].flat().length ? ui.command(words, () => target.open()) : null,
        combo ? ui.shortcut(String(combo), () => target.toggle()) : null,
      ].filter(Boolean);
    };
    const ui = {
      window(options, make) {
        const view = new View(context, typeof options == "string" ? { title: options } : options ?? {}, make, views);
        views.add(view);
        view.extras = entrypoints(view, { ...view.options, title: view.title });
        return view;
      },
      layout(source, options = {}) {
        const named = typeof source == "string" && !source.trim().startsWith("<") ? context.layouts?.[source.trim()] : null;
        if (typeof source == "string" && !source.trim().startsWith("<") && named == null) throw new Error(`no layout ${source.trim()}`);
        const win = new LayoutWindow(context, named ?? source, options, ref);
        win.extras = entrypoints(win, options);
        win.release = context.own(() => win.dispose());
        return win;
      },
      text: (content, options) => new Text(content, options),
      title: (content, options) => new Text(content, { ...options, bold: true }),
      button: (label, run, options) => new Button(label, context.guard(run ?? (() => {}), `the ${typeof label == "string" ? label : ""} button`), options),
      copy: (label, source, options) =>
        new Button(label, context.guard(async () => {
          try {
            await writeClipboard(String(value(source) ?? ""));
            ui.toast("Copied", { duration: COPIED_TOAST });
          } catch {
            ui.toast("Copy failed", { duration: COPY_FAILED_TOAST });
          }
        }, "the copy button"), options),
      field: (label, content, options) => new Field(label, content, options),
      input: (label, target, options) => new Input(label, ref(target), options),
      number: (label, target, options) => new NumberInput(label, ref(target), options),
      toggle: (label, target, options) => new Toggle(label, ref(target), options),
      select: (label, target, choices, options) => new Select(label, ref(target), choices, options),
      table: (options) => new Table({ ...options, selected: options.selected ? ref(options.selected) : undefined, onSelect: options.onSelect ? context.guard(options.onSelect, "a table selection") : undefined }),
      hex: (bytes, options = {}) => {
        let seen = null;
        let rows = [];
        const sum = (data) => {
          let hash = FNV_OFFSET;
          for (let at = 0; at < (data?.length ?? 0); at++) hash = Math.imul(hash ^ data[at], FNV_PRIME);
          return `${data?.length ?? 0}:${hash >>> 0}`;
        };
        return new Table({ height: 160, ...options, columns: [["at", "At", 0.14, "center"], ["bytes", "Bytes", 0.58], ["text", "Text", 0.28]], rows: () => {
          const data = value(bytes);
          const mark = sum(data);
          if (data !== seen?.data || mark !== seen.mark) {
            seen = { data, mark };
            rows = hexRows(data);
          }
          return rows;
        } });
      },
      code: (content, options = {}) => {
        let seen = null;
        let rows = [];
        return new Table({ height: 160, ...options, columns: [["line", options.title ?? "", 1]], rows: () => {
          const source = String(value(content) ?? "");
          const size = options.wrap ?? 64;
          if (seen && seen.source === source && seen.size === size) return rows;
          seen = { source, size };
          rows = [];
          for (const line of source.split("\n")) for (let at = 0; at < Math.max(1, line.length); at += size) rows.push({ line: line.slice(at, at + size) });
          return rows;
        } });
      },
      avatar: (figure, options) => new Avatar(figure, options),
      row: (...children) => new RowNode(children),
      column: (...children) => new Stack(children),
      section: (title, ...children) => new Section(title, children),
      tabs: (pages, options) => new Tabs(pages, options),
      space: (size) => new Space(size),
      separator: () => new Space(GAP * 2, true),
      image: (source, options) => new Picture(source, options),
      pill: (content, options) => new Pill(content, options),
      card: (children, options = {}) => new Card([children].flat(), { ...options, onClick: options.onClick ? context.guard(options.onClick, "a card") : undefined }),
      pages: (target, pages, options) => new Pages(target, pages, options),
      list: (options) => new List(options),
      markdown: (content, options = {}) => new List({ height: 220, gap: 8, ...options, rows: () => markdownBlocks(value(content)), key: (block, index) => `${index}:${block.kind}:${block.text}`, item: markdownItem }),
      ref,
      markdownBlocks,
      controls(root) {
        const find = (name) => (typeof root == "function" ? root() : root)?.findChildByName(name) ?? null;
        const show = (name, visible) => {
          const element = find(name);
          if (element) element.visible = visible;
        };
        const listen = (name, type, run, what) => find(name)?.addEventListener(type, context.guard(run, `the ${name} ${what}`));
        return {
          find,
          show,
          setText(name, value) {
            const element = find(name);
            if (element) element.caption = String(value ?? "");
          },
          tint(name, value) {
            const element = find(name);
            if (element) element.textColor = parseInt(value, 16);
          },
          valueOf: (name) => String(find(name)?.text ?? ""),
          fill(name, value) {
            const element = find(name);
            if (element) element.caption = String(value ?? "");
            show(`${name}_hint`, !value);
          },
          check(name, value) {
            const box = find(name);
            if (value && !box?.isSelected) box?.select();
            if (!value && box?.isSelected) box.unselect();
          },
          onClick: (name, run) => listen(name, events().click, run, "button"),
          onChange: (name, run) => listen(name, events().WINDOW_EVENT_CHANGE, run, "field"),
          on: (name, type, run) => listen(name, events()[type], run, "control"),
        };
      },
      command(words, run) {
        const entry = { owner: context.id, run: context.guard(run, `the ${[words].flat()[0]} command`) };
        const list = [...new Set([words].flat().map((word) => String(word).toLowerCase()))];
        for (const word of list) {
          const stack = commands.get(word) ?? [];
          const before = stack.at(-1);
          if (before && before.owner !== context.id) console.warn(`oc: ${word} belonged to ${before.owner} and now runs ${context.id}`);
          stack.push(entry);
          commands.set(word, stack);
        }
        return context.own(() =>
          list.forEach((word) => {
            const stack = commands.get(word) ?? [];
            const at = stack.indexOf(entry);
            if (at >= 0) stack.splice(at, 1);
            if (!stack.length) commands.delete(word);
          }));
      },
      menu(caption, run) {
        const item = { name: `oc_${++uid}`, caption, owner: context.id, first: context.id === "settings", run: context.guard(run, `the ${caption} menu item`) };
        menu.push(item);
        menu.sort((a, b) => Number(b.first) - Number(a.first));
        syncMenu();
        return context.own(() => {
          const at = menu.indexOf(item);
          if (at < 0) return;
          menu.splice(at, 1);
          const owner = settingsMenu;
          const found = owner?._buttons.find((entry) => entry.name === item.name);
          if (!found) return;
          owner._buttons.splice(owner._buttons.indexOf(found), 1);
          found.parent?.removeChild(found);
          found.dispose?.();
          relayout(owner);
        });
      },
      shortcut(combo, run) {
        const match = keys(combo);
        return context.listen(globalThis, "keydown", (event) => {
          if (!match(event) || /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName ?? "")) return;
          event.preventDefault();
          run(event);
        });
      },
      toast(message, { title = context.info?.name ?? context.id, duration = TOAST_DURATION } = {}) {
        if (!ready() || !context.active) return console.log(`[${context.id}]`, message);
        const width = 280;
        const body = String(message);
        const height = lines(body, width - 2 * PAD) * LINE;
        const entry = { height: 12 + height + PAD + FRAME };
        const y = 60 + toasts.reduce((sum, other) => sum + other.height + 8, 0);
        const view = build(frame({ name: `oc${++uid}`, caption: title, width, height: entry.height, x: Math.max(0, (desktop()?.width ?? 800) - width - 16), y }, text(PAD, 12, width - 2 * PAD, height, body, "", { wrap: height > LINE })));
        toasts.push(entry);
        let gone = false;
        let stop = null;
        const remove = () => {
          if (gone) return;
          gone = true;
          toasts.splice(toasts.indexOf(entry), 1);
          stop?.();
          view.parent?.removeChild(view);
          view.dispose?.();
        };
        const release = context.own(remove);
        stop = context.setTimeout(release, duration);
        view.findChildByName("header_button_close")?.addEventListener(events().click, release);
        desktop()?.addChild(view);
      },
      confirm(message, { title = context.info?.name ?? context.id, yes = "Yes", no = "Cancel" } = {}) {
        return new Promise((done) => {
          const ui = context.ui;
          let answered = false;
          const answer = (result) => {
            if (answered) return;
            answered = true;
            view.dispose();
            done(result);
          };
          const view = ui.window({ title, id: false, width: 300, onClose: () => answer(false) }, (u) => [u.text(message), u.row(u.button(no, () => answer(false)), u.button(yes, () => answer(true)))]);
          view.open();
        });
      },
      build,
      bitmap: loadBitmap,
      html: (options, make) => oc.sdk.html(context, options, make),
      h: (...args) => oc.sdk.html.h(...args),
      xml: { node, variable, box, text, input, button, checkbox, panel, header, tabs: tabStrip, frame, background, container: holder, label, picture, action, field, card, well, banner, sidebar },
      Row,
      tableView,
      get windowManager() {
        return windowManager;
      },
      desktop,
      styles,
    };
    return ui;
  };

  oc.sdk.feature("ui", (context) => api(context));
})();
