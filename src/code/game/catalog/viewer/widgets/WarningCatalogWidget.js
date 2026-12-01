var WarningCatalogWidget = class extends CatalogWidget {
  static {
    __name(this, "WarningCatalogWidget");
  }
  constructor(e) {
    super(e);
  }
  init() {
    if (!super.init()) return false;
    let e = this._window?.findChildByName("warning_text");
    if (e != null) {
      e.caption = "";
    }
    this.events?.addEventListener?.(CatalogWidgetEventEnum.SHOW_WARNING_TEXT, this.onWarningText);
    return true;
  }
  dispose() {
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.SHOW_WARNING_TEXT, this.onWarningText);
    super.dispose();
  }
  onWarningText = __name((e) => {
    let t = this._window?.findChildByName("warning_text");
    if (t != null) {
      t.caption = e.text;
    }
  }, "onWarningText");
};
