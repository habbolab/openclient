(() => {
  const LINE = 17;
  const GAP = 8;
  const PAD = 14;
  const FRAME = 40;
  const CONTROL = 28;
  const FIELD = 26;
  let windowManager = null;
  let uid = 0;

  for (const method of ["initComponent", "buildFromXML"])
    oc.sdk.global.wrap("HabboWindowManagerComponent", method, function (original, ...args) {
      windowManager ??= this;
      return original(...args);
    });

  const RED = "0x0e33934";
  const attribute = (value) => String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const node = (tag, attributes, children = "", variables = "") => {
    const list = Object.entries(attributes).map(([key, value]) => ` ${key}="${key === "caption" ? escape(String(value)) : attribute(value)}"`).join("");
    const inner = `${variables ? `<variables>${variables}</variables>` : ""}${children ? `<children>${children}</children>` : ""}`;
    return inner ? `<${tag}${list}>${inner}</${tag}>` : `<${tag}${list}/>`;
  };
  const variable = (key, value, type) => `<var key="${attribute(key)}" value="${attribute(value)}" type="${attribute(type)}"/>`;
  const box = (x, y, width, height, name, children = "", visible = true, extra = {}) =>
    node("container", { x, y, width, height, params: 16, style: 3, name, ...(visible ? {} : { visible: "false" }), ...extra }, children);
  const text = (x, y, width, height, caption, name = "", { bold = false, wrap = false, align, color, size } = {}) =>
    node("text", { x, y, width, height, params: 16, style: 3, ...(name ? { name } : {}), caption }, "",
      variable("mouse_wheel_enabled", "false", "Boolean") +
      (bold ? variable("bold", "true", "Boolean") : "") +
      (wrap ? variable("word_wrap", "true", "Boolean") + variable("multiline", "true", "Boolean") : "") +
      (align ? variable("auto_size", align, "String") : "") +
      (color ? variable("text_color", color, "hex") : "") +
      (size ? variable("font_size", size, "uint") : ""));
  const input = (x, y, width, name, caption = "", height = 22) =>
    node("border", { x, y, width, height, params: 16, style: 4, name: `${name}_border` }, node("input", { x: 5, y: Math.floor((height - 17) / 2), width: width - 9, height: 17, params: 2177, style: 3, name, caption }));
  const button = (x, y, width, name, caption, red = false, height = 25, tint = null) =>
    node("button", { x, y, width, height, params: 131089, style: red || tint ? 5 : 3, name, caption, ...(red ? { color: RED } : tint ? { color: tint } : {}), width_min: width, width_max: width }, "", variable("text_style", "button_shiny_regular", "String"));
  const checkbox = (x, y, name, caption, width = 120) =>
    box(x, y, width + 22, 20, `${name}_row`, node("checkbox", { x: 0, y: 1, width: 20, height: 20, params: 17, style: 3, name }) + node("region", { x: 22, y: 0, width, height: 19, params: 1, style: 3, name: `${name}_label` }, text(0, 0, width, 19, caption)));
  const panel = (x, y, width, height, children, name = "") =>
    node("border", { x, y, width, height, params: 144, style: 3, ...(name ? { name } : {}), color: "0x0dadada" }, children);
  const header = (width, caption, y = 32) => {
    const lines = Array.from({ length: Math.ceil(width / 70) + 1 }, (_, i) =>
      node("static_bitmap", { x: 8 + i * 70, y: i % 2 ? -20 : 20, width: 64, height: 51, params: 16, style: 3, blend: "0.3" }, "",
        variable("asset_uri", "wired_box_lines_png", "String") + variable("stretched_x", "false", "Boolean") + variable("stretched_y", "false", "Boolean") + variable("fit_size_to_contents", "true", "Boolean")),
    ).join("");
    return box(1, y, width - 2, 50, "header_container",
      node("container", { x: 0, y: 0, width: width - 2, height: 50, params: 16, style: 3, name: "header_border", color: "0xffff486f81", background: "true" },
        node("container", { x: 2, y: 2, width: width - 6, height: 46, params: 16, style: 3, name: "header_inner", color: "0xffff235061", background: "true" })) +
      box(0, 0, width, 50, "header_detail", lines) +
      node("text", { x: 0, y: 14, width, height: 21, params: 16, style: 3, name: "header_title", caption }, "",
        variable("auto_size", "center", "String") + variable("font_size", "16", "uint") + variable("text_color", "0xffffff", "hex") + variable("mouse_wheel_enabled", "false", "Boolean") + variable("bold", "true", "Boolean")));
  };
  const tabStrip = (width, list, y = 2) => {
    let at = 0;
    return node("tab_context", { x: 0, y, width, height: 30, params: 16, style: 3, name: "tab_context" },
      list.map(([id, caption, size]) => {
        const x = at;
        at += size;
        return node("tab_button", { x, y: 0, width: size, height: 32, params: 17, style: 3, name: `tab_${id}`, caption });
      }).join(""));
  };
  const frame = ({ name, caption, width, height, x = 80, y = 40 }, children) =>
    `<?xml version="1.0" encoding="UTF-8"?><layout name="${name}" width="${width}" height="${height}" version="0.1"><window>${node(
      "frame", { x, y, width, height, params: 1073774593, style: 3, name: `${name}_frame`, caption, color: "0xff418db0" }, children)}</window></layout>`;

  const color = (value) => `0x${value}`;
  const background = (x, y, w, h, fill, name = "", children = "", extra = {}) =>
    node("background", { x, y, width: w, height: h, params: 16, style: 3, ...(name ? { name } : {}), color: color(fill), background: "true", ...extra }, children);
  const holder = (x, y, w, h, name, children = "", extra = {}) => box(x, y, w, h, name, children, true, extra);
  const label = (x, y, w, h, caption, name = "", { tint = "333333", style = "", size = 0, wrap = false, align = "left", etch = "" } = {}) =>
    node("text", { x, y, width: w, height: h, params: 16, style: 3, ...(name ? { name } : {}), caption }, "",
      (wrap ? variable("multiline", "true", "Boolean") + variable("word_wrap", "true", "Boolean") : variable("auto_size", align, "String")) +
      variable("text_color", color(tint), "hex") +
      (style ? variable("text_style", style, "String") : "") +
      (size ? variable("font_size", String(size), "uint") : "") +
      (etch ? variable("etching_color", color(etch), "hex") + variable("etching_position", "top", "String") : "") +
      variable("mouse_wheel_enabled", "false", "Boolean"));
  const picture = (x, y, w, h, name) =>
    node("bitmap", { x, y, width: w, height: h, params: 16, style: 0, name }, "",
      variable("pivot_point", "center", "String") + variable("stretched_x", "false", "Boolean") + variable("stretched_y", "false", "Boolean"));
  const action = (x, y, w, name, caption, kind = "", h = 25) => button(x, y, w, name, caption, kind === "red", h, kind === "green" ? "0x01a101" : null);
  const field = (x, y, w, name, hint = "") =>
    node("border", { x, y, width: w, height: 24, params: 16, style: 105 },
      label(6, 3, w - 12, 17, hint, `${name}_hint`, { tint: "999999" }) +
      node("input", { x: 6, y: 3, width: w - 12, height: 18, params: 1, style: 3, name, caption: "" }, "", variable("text_color", "0x333333", "hex")));
  const card = (x, y, w, h, name, children = "") => background(x, y, w, h, "ffa1a19b", name, background(1, 1, w - 2, h - 2, "ffffffff", "", children));
  const well = (x, y, w, h, name, children = "") =>
    holder(x, y, w, h, name, node("border", { x: 0, y: 0, width: w, height: h, params: 2064, style: 6, blend: "0.5" }) + children);

  const banner = (width) =>
    background(1, 0, width - 2, 90, "ff376275", "head", background(2, 2, width - 6, 86, "ff0e3f52", "",
      picture(20, 19, 48, 48, "head_icon") +
      label(80, 14, width - 120, 30, "", "head_title", { tint: "ffffff", style: "u_headline_big" }) +
      label(80, 48, width - 110, 34, "", "head_text", { tint: "ffffff", wrap: true })));
  const sidebar = (x, y, w, h, sections, foot = "") =>
    well(x, y, w, h, "nav",
      sections.map(([id, caption], at) =>
        node("region", { x: 3, y: 6 + at * 24, width: w - 6, height: 22, params: 131089, style: 0, name: `nav_${id}`, treshold: 0 },
          background(0, 0, w - 6, 21, "ff82d1ed", `nav_${id}_on`, background(0, 2, w - 6, 16, "ff63c5e9"), { visible: "false" }) +
          picture(3, 0, 22, 22, `nav_${id}_icon`) +
          label(30, 2, w - 40, 17, caption, `nav_${id}_title`, { tint: "666666", style: "u_bold", etch: "ffb4b4ae" }))).join("") + foot);
  const build = (xml) => {
    if (!windowManager) throw new Error("the game has not started yet");
    return windowManager.buildFromXML(new (oc.class("XML"))(new DOMParser().parseFromString(xml, "text/xml").documentElement), 1);
  };
  const desktop = () => windowManager?.getDesktop(1) ?? null;
  const events = () => ({ click: oc.class("WindowMouseEvent").CLICK, ...oc.class("WindowEvent") });

  class Row {
    constructor(data, cells) {
      this._data = data;
      this._cells = cells;
    }
    get data() {
      return this._data;
    }
    get identifier() {
      return String(this._data.key);
    }
    isUpdated(other) {
      return other.data !== this._data;
    }
    isPropertyUpdated(column, other) {
      return other.data !== this._data;
    }
    getTableCell(column) {
      const TableCell = oc.class("TableCell");
      const shown = String(this._cells(column) ?? "");
      return new TableCell(TableCell.TYPE_TEXT, shown.length > 160 ? `${shown.slice(0, 160)}…` : shown, false, false, null, null, false, shown.length > 50 ? shown.slice(0, 1200) : null);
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
  const lines = (content, width) => Math.max(1, ...String(value(content) ?? "").split("\n").map((line) => Math.ceil((line.length * 6.4) / Math.max(40, width))));

  class Node {
    constructor(kind, options = {}) {
      this.kind = kind;
      this.options = options;
      this.name = `oc${++uid}_${kind}`;
      this.view = null;
    }
    get width() {
      return this.options.width;
    }
    height() {
      return 0;
    }
    xml() {
      return "";
    }
    mount() {}
    refresh() {}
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
      const scale = (this.options.size ?? 12) / 12;
      return (this.options.lines ?? (typeof this.content == "function" ? 1 : lines(this.content, width / scale))) * this.line;
    }
    xml(x, y, width) {
      const many = this.height(width) > this.line;
      const color = typeof this.options.color == "function" ? undefined : this.options.color;
      return text(x, y, width, this.height(width), String(value(this.content) ?? ""), this.name, { bold: this.options.bold, wrap: many, align: this.options.align, color, size: this.options.size });
    }
    refresh() {
      const field = this.find();
      if (!field) return;
      if (typeof this.content == "function") {
        const next = String(this.content() ?? "");
        if (field.caption !== next) field.caption = next;
      }
      if (typeof this.options.color == "function") field.textColor = Number(this.options.color());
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
    height() {
      return this.options.height ?? CONTROL;
    }
    xml(x, y, width) {
      return button(x, y, width, this.name, String(value(this.label)), this.options.red, this.height(), this.options.green ? "0x03f9b4c" : null);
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

  const labelled = (label, inner) => (label ? LINE + 2 + inner : inner);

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
      const top = this.label ? LINE + 2 : 0;
      return (this.label ? text(x, y, width, LINE, this.label, "", { bold: true }) : "") + input(x, y + top + 1, width, this.name, String(this.ref?.get() ?? this.options.value ?? ""), FIELD);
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
      const top = this.label ? LINE + 2 : 0;
      return (this.label ? text(x, y, width, LINE, this.label, "", { bold: true }) : "") +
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
      const top = this.label ? LINE + 2 : 0;
      return (this.label ? text(x, y, width, LINE, this.label, "", { bold: true }) : "") + node("dropmenu", { x, y: y + top + 2, width, height: 24, params: 177, style: 0, name: this.name });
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
      this.columns = (options.columns ?? []).map((column) =>
        typeof column == "string" ? [column, column, 0] : Array.isArray(column) ? column : [column.key, column.label ?? column.key, column.width ?? 0, column.align]);
      const fixed = this.columns.reduce((sum, column) => sum + (column[2] || 0), 0);
      const open = this.columns.filter((column) => !column[2]).length;
      this.columns = this.columns.map(([key, label, weight, align]) => [key, label, weight || (open ? Math.max(0, 1 - fixed) / open : 0), align]);
      this.last = null;
      this.selected = null;
    }
    height() {
      return this.options.height ?? 160;
    }
    xml(x, y, width) {
      return box(x, y, width, this.height(), this.name);
    }
    mount(view) {
      this.table = tableView(this.find(), this.columns, Boolean(this.options.onSelect || this.options.selectable));
      this.table.onRowSelectedCallback = (row) => {
        this.selected = row?.data?.item ?? null;
        if (row) this.options.onSelect?.(this.selected);
        view.refresh();
      };
    }
    rows() {
      return value(this.options.rows) ?? [];
    }
    refresh(force = false) {
      if (!this.table) return;
      const rows = this.rows();
      const signature = this.options.key ? rows.map(this.options.key).join("|") : null;
      if (!force && rows === this.last && rows.length === this.count && rows[0] === this.first && rows.at(-1) === this.end && signature === this.signature) return;
      this.signature = signature;
      this.last = rows;
      this.count = rows.length;
      this.first = rows[0];
      this.end = rows.at(-1);
      const keyOf = this.options.key ?? ((item, index) => index);
      const items = this.table.tableItems;
      const follow = this.options.follow && (!items || items.scrollV == null || items.scrollV >= 0.98 || this.table.rowCount === 0);
      this.table.setObjects(rows.map((item, index) => new Row({ key: keyOf(item, index), item }, (column) => {
        const cell = typeof item == "object" && item !== null ? item[column] : item;
        return this.options.format ? this.options.format(item, column) : cell;
      })));
      if (follow && this.table.tableItems) this.table.tableItems.scrollV = 1;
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
      return node("widget", { x: x - 12, y: y - 18, width: Math.max(64, width) + 24, height: this.height() + 20, params: 16, style: 0, name: this.name }, "",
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
        const out = child.xml(x + width - own, at, own);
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
        const out = child.xml(at, y + top, widths[index]);
        at += widths[index] + gap;
        return out;
      }).join("");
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
    }
    height(width) {
      return Math.max(0, ...this.pages.map((page) => page.stack.height(width)));
    }
    strip(width, y = 2) {
      return tabStrip(width, this.pages.map((page) => [page.id, page.title, Math.max(64, page.title.length * 7 + 26)]), y);
    }
    xml(x, y, width) {
      const height = this.height(width);
      return this.pages.map((page, at) => box(x, y, width, height, `${page.id}_page`, page.stack.xml(0, 0, width), at === 0)).join("");
    }
    mount(view) {
      const { WINDOW_EVENT_SELECTED: selected } = events();
      this.pages.forEach((page, at) => view.on(`tab_${page.id}`, selected, () => this.show(at)));
      this.select(0);
    }
    select(at) {
      this.view?.find("tab_context")?.selector?.setSelected(this.view.find(`tab_${this.pages[at].id}`));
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
      return node("bitmap", { x: x + Math.max(0, Math.floor((width - size) / 2)), y, width: size, height: this.height(), params: 16, style: 3, name: this.name }, "",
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
    height() {
      return 18;
    }
    colors() {
      return COLORS[value(this.options.kind) ?? "none"] ?? COLORS.none;
    }
    xml(x, y, width) {
      const [back, ink] = this.colors();
      const hex = (number) => `0x${(number >>> 0).toString(16)}`;
      return node("container", { x, y, width, height: 18, params: 16, style: 0, name: this.name, color: hex(back), background: "true" },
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
      const edge = this.options.edge ?? "0xffcfcfc5";
      const fill = this.options.fill ?? "0xffffffff";
      return node("container", { x, y, width, height, params: 16, style: 0, name: this.name, color: edge, background: "true" },
        node("container", { x: 1, y: 1, width: width - 2, height: height - 2, params: 16, style: 0, name: `${this.name}_fill`, color: fill, background: "true" }) +
        (this.options.onClick ? node("region", { x: 0, y: 0, width, height, params: 1, style: 3, name: `${this.name}_hit` }) : "") +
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
      const height = this.height(width);
      return this.pages.map((page, at) => box(x, y, width, height, `${this.name}_${at}`, page.stack.xml(0, 0, width), at === 0)).join("");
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

  class ItemView {
    constructor(parent, window) {
      this.parent = parent;
      this.window = window;
      this.context = parent.context;
      this.all = [];
    }
    find(name) {
      return this.window?.name === name ? this.window : this.window?.findChildByName(name) ?? null;
    }
    on(name, type, run) {
      this.find(name)?.addEventListener(type, this.context.guard(run, `the ${name} control`));
    }
    onClick(name, run) {
      this.on(name, events().click, run);
    }
    setHeader() {}
    refresh() {
      this.parent.refresh();
    }
    redraw() {
      for (const item of this.all) this.context.guard(() => item.refresh(), "refreshing a list item")();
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
      return node("scrollable_itemlist_vertical", { x, y, width, height: this.height(), params: 16, style: 3, name: this.name }, "", variable("spacing", String(this.options.gap ?? 6), "int"));
    }
    mount() {
      this.signature = null;
    }
    refresh() {
      const list = this.find();
      if (!list) return;
      const rows = value(this.options.rows) ?? [];
      const keyOf = this.options.key ?? ((row, index) => index);
      const signature = `${rows.map((row, index) => keyOf(row, index)).join("|")}#${value(this.options.version) ?? ""}`;
      if (signature === this.signature) {
        for (const entry of this.entries) entry.view.redraw();
        return;
      }
      const keep = this.options.keepScroll !== false && this.signature != null && this.signature.split("#")[1] === signature.split("#")[1];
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

  class View {
    constructor(context, options, make) {
      this.context = context;
      this.options = options;
      this.make = make;
      this.window = null;
      this.pending = false;
    }
    get isOpen() {
      return this.window?.parent != null;
    }
    find(name) {
      return this.window?.findChildByName(name) ?? null;
    }
    on(name, type, run) {
      this.find(name)?.addEventListener(type, this.context.guard(run, `the ${name} control`));
    }
    onClick(name, run) {
      this.on(name, events().click, run);
    }
    setHeader(title) {
      if (title == null) return;
      const field = this.find("header_title");
      if (field) field.caption = String(title);
    }
    create() {
      const { width = 320, title = this.context.info?.name ?? this.context.id, header: heading, x, y } = this.options;
      const content = this.make(this.context.ui);
      const roots = [content].flat(Infinity).filter(Boolean);
      const tabs = roots.length === 1 && roots[0] instanceof Tabs ? roots[0] : null;
      const body = tabs ?? new Stack(roots);
      let top = 0;
      let chrome = "";
      if (tabs) {
        chrome += tabs.strip(width, 2);
        top = 32;
      }
      if (heading) {
        chrome += typeof heading == "string" ? header(width, heading, top) : "";
        top += 50;
      }
      top += tabs || heading ? 12 : 6;
      const inner = width - 2 * PAD;
      const height = body.height(inner);
      const xml = frame({ name: `oc${++uid}`, caption: title, width, height: top + height + PAD + FRAME, x: x ?? 80 + ((uid * 24) % 200), y: y ?? 40 + ((uid * 16) % 120) }, chrome + body.xml(PAD, top, inner));
      this.window = build(xml);
      this.onClick("header_button_close", () => this.close());
      this.all = body.nodes();
      for (const item of this.all) item.view = this;
      for (const item of this.all) item.mount(this);
      const refs = new Set(this.all.flatMap((item) => [item.ref].filter(isRef)));
      for (const ref of refs) if (ref.watch) this.context.own(ref.watch(() => this.refresh()));
      for (const watched of [this.options.watch].flat().filter(Boolean)) this.context.own(watched.watch(() => this.refresh()));
      this.refresh();
    }
    refresh(skip) {
      if (!this.window || this.pending) return;
      this.pending = true;
      queueMicrotask(() => {
        this.pending = false;
        if (!this.window) return;
        for (const item of this.all) if (item !== skip) this.context.guard(() => item.refresh(), "refreshing the window")();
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
      this.window?.dispose?.();
      this.window = null;
    }
  }

  const commands = new Map();
  oc.sdk.global.wrap("ChatInputWidgetHandler", "processChatMessage", function (original, message, ...rest) {
    const typed = String(message?.text ?? "").trim();
    const [word, ...words] = typed.split(/\s+/);
    const entry = commands.get(word.toLowerCase());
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
    context.own(() => views.forEach((view) => view.dispose()));
    return {
      window(options, make) {
        const view = new View(context, typeof options == "string" ? { title: options } : options, make);
        views.add(view);
        return view;
      },
      text: (content, options) => new Text(content, options),
      title: (content, options) => new Text(content, { ...options, bold: true }),
      button: (label, run, options) => new Button(label, context.guard(run ?? (() => {}), `the ${typeof label == "string" ? label : ""} button`), options),
      input: (label, target, options) => new Input(label, ref(target), options),
      number: (label, target, options) => new NumberInput(label, ref(target), options),
      toggle: (label, target, options) => new Toggle(label, ref(target), options),
      select: (label, target, choices, options) => new Select(label, ref(target), choices, options),
      table: (options) => new Table({ ...options, onSelect: options.onSelect ? context.guard(options.onSelect, "a table selection") : undefined }),
      hex: (bytes, options = {}) => new Table({ height: 160, ...options, columns: [["at", "At", 0.14, "center"], ["bytes", "Bytes", 0.58], ["text", "Text", 0.28]], rows: () => hexRows(value(bytes)) }),
      code: (content, options = {}) =>
        new Table({ height: 160, ...options, columns: [["line", options.title ?? "", 1]], rows: () => {
          const out = [];
          const size = options.wrap ?? 64;
          for (const line of String(value(content) ?? "").split("\n")) for (let at = 0; at < Math.max(1, line.length); at += size) out.push({ line: line.slice(at, at + size) });
          return out;
        } }),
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
      markdown: (content, options = {}) => new List({ height: 220, gap: 8, ...options, rows: () => markdownBlocks(value(content)), key: (block, index) => `${index}:${block.kind}:${block.text.length}`, item: markdownItem }),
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
        const entry = { run: context.guard(run, `the ${[words].flat()[0]} command`) };
        const list = [words].flat().map((word) => word.toLowerCase());
        for (const word of list) commands.set(word, entry);
        return context.own(() => list.forEach((word) => commands.get(word) === entry && commands.delete(word)));
      },
      menu(caption, run) {
        const item = { name: `oc_${++uid}`, caption, owner: context.id, first: context.id === "settings", run: context.guard(run, `the ${caption} menu item`) };
        menu.push(item);
        menu.sort((a, b) => Number(b.first) - Number(a.first));
        syncMenu();
        return context.own(() => {
          menu.splice(menu.indexOf(item), 1);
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
      toast(message, { title = context.info?.name ?? context.id, duration = 4000 } = {}) {
        if (!windowManager) return console.log(`[${context.id}]`, message);
        const width = 280;
        const body = String(message);
        const height = lines(body, width - 2 * PAD) * LINE;
        const view = build(frame({ name: `oc${++uid}`, caption: title, width, height: 12 + height + PAD + FRAME, x: Math.max(0, (desktop()?.width ?? 800) - width - 16), y: 60 }, text(PAD, 12, width - 2 * PAD, height, body, "", { wrap: height > LINE })));
        view.findChildByName("header_button_close")?.addEventListener(events().click, () => view.dispose());
        desktop()?.addChild(view);
        setTimeout(() => view.dispose?.(), duration);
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
          const view = ui.window({ title, width: 300, onClose: () => answer(false) }, (u) => [u.text(message), u.row(u.button(no, () => answer(false)), u.button(yes, () => answer(true)))]);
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
    };
  };

  oc.sdk.feature("ui", (context) => api(context));
})();
