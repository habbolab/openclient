var WidgetContainer = class {
  constructor(widget, placeholderName, commonWidgetSettings, slotContainer = null) {
    this._widget = widget;
    this._placeholderName = placeholderName;
    this._commonWidgetSettings = commonWidgetSettings;
    this._slotContainer = slotContainer;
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
  refresh(layoutWindow) {
    let contentBackground = layoutWindow.findChildByName("content_background");
    if (this._widget != null) {
      if (!this._initialized)
        if (((this._initialized = true), this._placeholderName != null)) {
          if (contentBackground == null) return;
          let childByName2 = contentBackground.getChildByName(this._placeholderName);
          if (childByName2 == null) return;
          this._widget.initialize();
          contentBackground.addChildAt(this._widget.container, contentBackground.getChildIndex(childByName2));
          this._widget.container.x = childByName2.x;
          this._widget.container.y = childByName2.y;
          contentBackground.removeChild(childByName2);
          childByName2.dispose();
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
