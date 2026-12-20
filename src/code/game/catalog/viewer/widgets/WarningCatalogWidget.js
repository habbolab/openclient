var WarningCatalogWidget = class extends CatalogWidget {
  static {
    __name(this, "WarningCatalogWidget");
  }
  constructor(widgetWindow) {
    super(widgetWindow);
  }
  init() {
    if (!super.init()) return false;
    let warningText = this._window?.findChildByName("warning_text");
    if (warningText != null) {
      warningText.caption = "";
    }
    this.events?.addEventListener?.(CatalogWidgetEventEnum.SHOW_WARNING_TEXT, this.onWarningText);
    return true;
  }
  dispose() {
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.SHOW_WARNING_TEXT, this.onWarningText);
    super.dispose();
  }
  onWarningText = __name((event) => {
    let warningText = this._window?.findChildByName("warning_text");
    if (warningText != null) {
      warningText.caption = event.text;
    }
  }, "onWarningText");
};
