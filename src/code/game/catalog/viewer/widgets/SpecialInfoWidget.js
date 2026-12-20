var SpecialInfoWidget = class extends CatalogWidget {
  static {
    __name(this, "SpecialInfoWidget");
  }
  constructor(widgetWindow) {
    super(widgetWindow);
  }
  init() {
    if (!super.init()) return false;
    this.attachWidgetView(CatalogWidgetEnum.SPECIAL_INFO);
    let ctlgSpecialText = this._window?.findChildByName("ctlg_special_txt");
    if (ctlgSpecialText != null) {
      ctlgSpecialText.caption = "";
    }
    this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onPreviewProduct);
    return true;
  }
  dispose() {
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onPreviewProduct);
    super.dispose();
  }
  onPreviewProduct = __name((event) => {
    if (this._window != null) {
      this._window.visible = false;
    }
  }, "onPreviewProduct");
};
