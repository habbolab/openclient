var HorizontalSectionListPreset = class extends WiredUIPreset {
  static {
    __name(this, "HorizontalSectionListPreset");
  }
  _list;
  _splitters;
  _childPresets;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e) {
    this._list = this._presetManager.createLayout("horizontal_list_view");
    this._list.spacing = 0;
    this._splitters = [];
    this._childPresets = e;
    for (let t = 0; t < e.length; t += 1) {
      let r = e[t];
      if (t > 0) {
        let a = this._presetWiredStyle.createSplitterVerticalView();
        a.setParamFlag(HabboWindowParam.USE_PARENT_GRAPHIC_CONTEXT, false);
        this._splitters.push(a);
        this._list.addListItem(a);
      }
      this._list.addListItem(r.window);
    }
  }
  get window() {
    return this._list;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    let t = this._splitters.length > 0 ? this._splitters[0].width : 0;
    let r = e - this._splitters.length * t;
    let a = 0;
    for (let c of this._childPresets)
      if (c.hasStaticWidth()) {
        r -= c.staticWidth;
      } else {
        a += 1;
      }
    let s = a > 0 ? Math.max(0, Math.trunc(r / a)) : 0;
    let o = null;
    let d = 0;
    for (let c of this._childPresets) {
      if (c.hasStaticWidth()) {
        c.resizeToWidth(c.staticWidth);
      } else {
        o = c;
        c.resizeToWidth(s);
        r -= s;
      }
      if (c.window.height > d) {
        d = c.window.height;
      }
    }
    if (r > 0 && o != null) {
      o.resizeToWidth(s + r);
      if (o.window.height > d) {
        d = o.window.height;
      }
    }
    for (let c of this._splitters) c.height = d + this._presetWiredStyle.sectionSpacing;
    this._list.height = d;
    this._list.width = e;
    this._list.arrangeListItems();
  }
  get childPresets() {
    return this._childPresets;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._list.dispose();
      this._list = null;
      this._childPresets = null;
      this._splitters = null;
    }
  }
};
