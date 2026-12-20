var HierarchicalDropdownColumn = class {
  constructor(dropdown, t, depth) {
    this._dropdown = dropdown;
    this.depth = depth;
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
  show(e, path, r, a, s, o) {
    this.clear();
    this._path = path;
    this.window.width = a;
    let nodes = this.nodes;
    nodes.width = a - 4;
    nodes.height = Math.min(e.length * r.height, Math.max(r.height, s - 4));
    this.window.height = nodes.height + 4;
    nodes.autoArrangeItems = false;
    for (let [c, f] of e.entries()) {
      let l = HierarchicalDropdownRow.obtain(r, this, f, c, o != null && f.value === o);
      this._rows.push(l);
      nodes.addListItem(l.window);
    }
    nodes.autoArrangeItems = true;
    nodes.scrollV = 0;
    if (!nodes.isScrollBarVisible) {
      nodes.scrollableWindow.width = nodes.width;
    }
    nodes.arrangeListItems();
    for (let c of this._rows) c.resizeToWidth(nodes.scrollableWindow.width);
    this.window.visible = true;
  }
  hover(hovered) {
    if (this._hovered !== hovered) {
      if (this._hovered) {
        this._hovered.hovered = false;
      }
      this._hovered = hovered;
      hovered.hovered = true;
      this._dropdown.expand(this, hovered);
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
    let nodes = this.nodes;
    nodes.autoArrangeItems = false;
    for (let t of this._rows) {
      nodes.removeListItem(t.window);
      t.recycle();
    }
    nodes.autoArrangeItems = true;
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
