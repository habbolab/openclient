var WiredContextMenuContents = class {
  static {
    __name(this, "WiredContextMenuContents");
  }
  window;
  _template;
  _items;
  _rows = [];
  constructor(e) {
    let t = e.assets?.getAssetByName("wired_context_menu")?.content;
    this.window = e.windowManager.buildFromXML(t);
    this._template = this.window.findChildByName("item_template");
    this._template.parent = null;
    this._items = this.window.findChildByName("items");
    this._items.autoHideScrollBar = true;
  }
  initialize(e, t, r, a, s) {
    this.clear();
    let o = this.window.findChildByName("title");
    let d = this.window.findChildByName("border");
    let c = this._items;
    o.autoSize = TextFieldAutoSize.NONE;
    o.wordWrap = false;
    o.text = e;
    let f = Math.ceil(o.textWidth) + 4 + o.x * 2;
    let l = __name((u) => {
      if (u === 0) {
        a?.();
      } else {
        r(u);
      }
    }, "click");
    for (let u of t) this.addRow(u.id, u.name, u.enabled, l);
    if (a != null) {
      this.addRow(0, s, true, l);
    }
    let b = this._rows.reduce((u, p) => Math.max(u, p._r5ea3087cf3bbf5), 0);
    let _ = __name((u) => Math.max(107, Math.min(198, Math.max(f, b + c.x * 2 + u))), "_i5006ec67e9a732");
    d.width = _(0);
    c.width = d.width - c.x * 2;
    c.height = Math.min(360, this._rf4732f05d2968d(c.width));
    if (c.isScrollBarVisible) {
      d.width = _(c.width - c.visibleRegion.width);
      c.width = d.width - c.x * 2;
    }
    c.height = Math.min(360, this._rf4732f05d2968d(c.visibleRegion.width));
    o.wordWrap = true;
    o.autoSize = TextFieldAutoSize.CENTER;
    o.text = e;
    c.y = Math.max(28, o.y + o.height + 5);
    this.window.findChildByName("title_separator").y = c.y - 1;
    d.height = c.y + c.height + 22;
    c.scrollV = 0;
  }
  _rf4732f05d2968d(e) {
    let t = Math.max(0, this._rows.length - 1) * this._items.spacing;
    for (let r of this._rows) {
      r.resizeToWidth(e);
      t += r.window.height;
    }
    return t;
  }
  addRow(e, t, r, a) {
    let s = WiredContextMenuButton._r75a476729c5627(this._template);
    s.initialize(e, t, r, a);
    this._rows.push(s);
    this._items.addListItem(s.window);
  }
  clear() {
    for (let e of this._rows) {
      this._items.removeListItem(e.window);
      e.recycle();
    }
    this._rows.length = 0;
  }
  dispose() {
    if (!this.window.disposed) {
      this.clear();
      this._template.dispose();
      this.window.dispose();
    }
  }
};
