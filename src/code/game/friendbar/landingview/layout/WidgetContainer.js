var WidgetContainer = class {
  constructor(e, t, r, a = null) {
    this._widget = e;
    this._placeholderName = t;
    this._commonWidgetSettings = r;
    this._slotContainer = a;
  }
  static {
    __name(this, "WidgetContainer");
  }
  _initialized = false;
  get disposed() {
    return this._widget == null && this._commonWidgetSettings == null;
  }
  get container() {
    return this._widget?.container ?? null;
  }
  dispose() {
    this._widget?.dispose();
    this._widget = null;
    this._commonWidgetSettings = null;
  }
  refresh(e) {
    let t = e.findChildByName("content_background");
    if (this._widget != null) {
      if (!this._initialized)
        if (((this._initialized = true), this._placeholderName != null)) {
          if (t == null) return;
          let r = t.getChildByName(this._placeholderName);
          if (r == null) return;
          this._widget.initialize();
          t.addChildAt(this._widget.container, t.getChildIndex(r));
          this._widget.container.x = r.x;
          this._widget.container.y = r.y;
          t.removeChild(r);
          r.dispose();
        } else if (this._slotContainer != null) {
          this._widget.initialize();
          this._slotContainer.addChild(this._widget.container);
        } else return;
      if (this._widget.container != null) {
        if (this._commonWidgetSettings != null && "settings" in this._widget) {
          this._widget.settings = this._commonWidgetSettings;
        }
        this._widget.refresh();
      }
    }
  }
  windowResized() {
    if (this._widget != null && this._widget.container != null && "windowResized" in this._widget) {
      this._widget.windowResized();
    }
  }
  disable() {
    if (this._widget != null && this._widget.container != null && "disable" in this._widget) {
      this._widget.disable();
    }
  }
};
