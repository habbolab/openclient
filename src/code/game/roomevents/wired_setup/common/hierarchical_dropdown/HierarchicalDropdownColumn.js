var HierarchicalDropdownColumn = class {
  constructor(e, t, r) {
    this._dropdown = e;
    this.depth = r;
    this.window = t.clone();
    this.nodes.scrollableWindow.addEventListener(WindowEvent.WINDOW_EVENT_SCROLL, this.onScroll);
  }
  static {
    __name(this, "HierarchicalDropdownColumn");
  }
  window;
  _rows = [];
  _path = [];
  _hovered = null;
  _disposed = false;
  show(e, t, r, a, s, o) {
    this.clear();
    this._path = t;
    this.window.width = a;
    let d = this.nodes;
    d.width = a - 4;
    d.height = Math.min(e.length * r.height, Math.max(r.height, s - 4));
    this.window.height = d.height + 4;
    d.autoArrangeItems = false;
    for (let [c, f] of e.entries()) {
      let l = HierarchicalDropdownRow.obtain(r, this, f, c, o != null && f.value === o);
      this._rows.push(l);
      d.addListItem(l.window);
    }
    d.autoArrangeItems = true;
    d.scrollV = 0;
    if (!d.isScrollBarVisible) {
      d.scrollableWindow.width = d.width;
    }
    d.arrangeListItems();
    for (let c of this._rows) c.resizeToWidth(d.scrollableWindow.width);
    this.window.visible = true;
  }
  hover(e) {
    if (this._hovered !== e) {
      if (this._hovered) {
        this._hovered.hovered = false;
      }
      this._hovered = e;
      e.hovered = true;
      this._dropdown.expand(this, e);
    }
  }
  choose(e) {
    if (e.option.isBranch) {
      this.hover(e);
    } else {
      if (e.option.value != null) {
        this._dropdown.choose(e.option, [...this._path, e.option]);
      }
    }
  }
  onScroll = __name(() => {
    if (this._hovered) {
      this._hovered.hovered = false;
      this._hovered = null;
      this._dropdown.clearColumnsFrom(this.depth + 1);
    }
  }, "onScroll");
  clear() {
    let e = this.nodes;
    e.autoArrangeItems = false;
    for (let t of this._rows) {
      e.removeListItem(t.window);
      t.recycle();
    }
    e.autoArrangeItems = true;
    this._rows.length = 0;
    this._hovered = null;
    this._path = [];
    this.window.visible = false;
  }
  dispose() {
    if (!this._disposed) {
      this.clear();
      this.nodes.scrollableWindow.removeEventListener(WindowEvent.WINDOW_EVENT_SCROLL, this.onScroll);
      this.window.dispose();
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get path() {
    return this._path;
  }
  get nodes() {
    return this.window.findChildByName("nodes");
  }
};
