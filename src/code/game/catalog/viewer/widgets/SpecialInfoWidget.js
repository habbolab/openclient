var SpecialInfoWidget = class extends CatalogWidget {
  static {
    __name(this, "SpecialInfoWidget");
  }
  constructor(e) {
    super(e);
  }
  init() {
    if (!super.init()) return false;
    this.attachWidgetView(CatalogWidgetEnum.SPECIAL_INFO);
    let childByName = this._window?.findChildByName("ctlg_special_txt");
    if (childByName != null) {
      childByName.caption = "";
    }
    this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onPreviewProduct);
    return true;
  }
  dispose() {
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onPreviewProduct);
    super.dispose();
  }
  onPreviewProduct = __name((e) => {
    if (this._window != null) {
      this._window.visible = false;
    }
  }, "onPreviewProduct");
};
