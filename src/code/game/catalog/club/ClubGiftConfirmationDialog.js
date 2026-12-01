var ClubGiftConfirmationDialog = class {
  constructor(e, t) {
    this._controller = e;
    this._offer = t;
    this.showConfirmation();
  }
  static {
    __name(this, "ClubGiftConfirmationDialog");
  }
  _view = null;
  dispose() {
    this._controller = null;
    this._offer = null;
    this._view?.dispose();
    this._view = null;
  }
  showConfirmation() {
    if (
      this._offer == null ||
      this._controller == null ||
      ((this._view = this.createWindow("club_gift_confirmation")), this._view == null)
    )
      return;
    this._view.procedure = this.windowEventHandler;
    this._view.center();
    let e = this._view.findChildByName("item_name");
    if (e != null) {
      e.text = this.getProductName();
    }
    let t = this._view.findChildByName("image_border");
    if (!(t == null || this._offer.productContainer == null)) {
      this._offer.productContainer.view = t;
      this._offer.productContainer.initProductIcon(this._controller.roomEngine);
    }
  }
  getProductName() {
    return this._offer?.product?.productData?.name ?? "";
  }
  windowEventHandler = __name((e, t) => {
    let r = e;
    let a = t;
    if (!(r?.type !== WindowMouseEvent.CLICK || a == null || this._controller == null || this._offer == null))
      switch (a.name) {
        case "select_button":
          this._controller.confirmSelection(this._offer.localizationId);
          break;
        case "header_button_close":
        case "cancel_button":
          this._controller.closeConfirmation();
          break;
        default:
          break;
      }
  }, "windowEventHandler");
  createWindow(e) {
    let r = this._controller?.assets?.getAssetByName(e)?.content ?? null;
    return this._controller?.windowManager == null || r == null ? null : this._controller.windowManager.buildFromXML(r);
  }
};
