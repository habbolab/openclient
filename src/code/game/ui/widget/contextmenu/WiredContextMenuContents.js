var WiredContextMenuContents = class {
  static {
    __name(this, "WiredContextMenuContents");
  }
  window;
  _template;
  _items;
  _rows = [];
  constructor(e) {
    let content = e.assets?.getAssetByName("wired_context_menu")?.content;
    this.window = e.windowManager.buildFromXML(content);
    this._template = this.window.findChildByName("item_template");
    this._template.parent = null;
    this._items = this.window.findChildByName("items");
    this._items.autoHideScrollBar = true;
  }
  initialize(e, t, r, a, s) {
    this.clear();
    let childByName = this.window.findChildByName("title");
    let childByName2 = this.window.findChildByName("border");
    let items = this._items;
    childByName.autoSize = TextFieldAutoSize.NONE;
    childByName.wordWrap = false;
    childByName.text = e;
    let f = Math.ceil(childByName.textWidth) + 4 + childByName.x * 2;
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
    let _ = __name((u) => Math.max(107, Math.min(198, Math.max(f, b + items.x * 2 + u))), "_i5006ec67e9a732");
    childByName2.width = _(0);
    items.width = childByName2.width - items.x * 2;
    items.height = Math.min(360, this._rf4732f05d2968d(items.width));
    if (items.isScrollBarVisible) {
      childByName2.width = _(items.width - items.visibleRegion.width);
      items.width = childByName2.width - items.x * 2;
    }
    items.height = Math.min(360, this._rf4732f05d2968d(items.visibleRegion.width));
    childByName.wordWrap = true;
    childByName.autoSize = TextFieldAutoSize.CENTER;
    childByName.text = e;
    items.y = Math.max(28, childByName.y + childByName.height + 5);
    this.window.findChildByName("title_separator").y = items.y - 1;
    childByName2.height = items.y + items.height + 22;
    items.scrollV = 0;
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
