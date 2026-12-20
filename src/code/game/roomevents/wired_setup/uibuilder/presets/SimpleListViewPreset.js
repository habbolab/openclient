var SimpleListViewPreset = class extends WiredUIPreset {
  static {
    __name(this, "SimpleListViewPreset");
  }
  _container;
  _elements;
  _vertical = false;
  _center = false;
  _allChildrenStaticWidth = false;
  _staticWidth = -1;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(vertical, t, center) {
    this._container = vertical
      ? this._presetManager.createLayout("vertical_list_view")
      : this._presetManager.createLayout("horizontal_list_view");
    this._vertical = vertical;
    this._center = center;
    this._container.spacing = vertical
      ? this._presetWiredStyle.genericHorizontalSpacing
      : this._presetWiredStyle.genericVerticalSpacing;
    this._elements = [];
    for (let a of t) {
      this._elements.push(a);
      this._container.addListItem(a.window);
      a.invisibilityListener = this;
    }
    if (!vertical) {
      this._allChildrenStaticWidth = true;
      this._staticWidth = 0;
      for (let a of this._elements) {
        if (!a.hasStaticWidth()) {
          this._allChildrenStaticWidth = false;
          break;
        }
        this._staticWidth += a.staticWidth;
      }
      if (this._allChildrenStaticWidth && this._elements.length > 1) {
        this._staticWidth += this._container.spacing * (this._elements.length - 1);
      }
      if (this._allChildrenStaticWidth) {
        this._container.width = this._staticWidth;
      }
    }
  }
  onInvisibilityChanged(wiredUIPreset, t) {
    this._container.arrangeListItems();
    this.resize();
  }
  get window() {
    return this._container;
  }
  set spacing(e) {
    this._container.spacing = e;
  }
  get spacing() {
    return this._container.spacing;
  }
  set minHeight(e) {
    this._container.limits.minHeight = e;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    let t = 0;
    for (let f of this._elements)
      if (f.visible) {
        t += 1;
      }
    if (this._vertical) {
      this._container.width = e;
      for (let f of this._elements) f.resizeToWidth(e);
      if (this._center) throw new Error("Centering vertical lists not implemented yet");
      return;
    }
    let r = this._allChildrenStaticWidth ? this._staticWidth : e;
    let a = r - (t - 1) * this._container.spacing;
    let s = 0;
    for (let f of this._elements)
      if (f.visible) {
        if (f.hasStaticWidth()) {
          a -= f.staticWidth;
        } else {
          s += 1;
        }
      }
    let o = s > 0 ? Math.max(0, Math.trunc(a / s)) : 0;
    let d = this._container.limits.minHeight;
    let c = null;
    for (let f of this._elements)
      if (f.visible) {
        if (f.hasStaticWidth()) {
          f.resizeToWidth(f.staticWidth);
        } else {
          c = f;
          f.resizeToWidth(o);
          a -= o;
        }
        if (f.window.height > d) {
          d = f.window.height;
        }
      }
    if (a > 0 && c != null) {
      c.resizeToWidth(o + a);
      if (c.window.height > d) {
        d = c.window.height;
      }
    }
    if (this._center) for (let f of this._elements) f.window.y = d / 2 - f.window.height / 2;
    this._container.width = r;
    this._container.height = d;
  }
  set backgroundColor(e) {
    this._container.background = true;
    this._container.color = 4278190080 | e;
  }
  get childPresets() {
    return this._elements.slice();
  }
  hasStaticWidth() {
    return this._allChildrenStaticWidth;
  }
  get staticWidth() {
    return this._allChildrenStaticWidth ? this._staticWidth : -1;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._elements = null;
    }
  }
};
