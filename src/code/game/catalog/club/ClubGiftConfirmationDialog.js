var ClubGiftConfirmationDialog = class {
  constructor(controller, offer) {
    this._controller = controller;
    this._offer = offer;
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
    let childByName = this._view.findChildByName("item_name");
    if (childByName != null) {
      childByName.text = this.getProductName();
    }
    let childByName2 = this._view.findChildByName("image_border");
    if (!(childByName2 == null || this._offer.productContainer == null)) {
      this._offer.productContainer.view = childByName2;
      this._offer.productContainer.initProductIcon(this._controller.roomEngine);
    }
  }
  getProductName() {
    return this._offer?.product?.productData?.name ?? "";
  }
  windowEventHandler = __name((windowEvent, windowElement) => {
    let mouseEvent = windowEvent;
    let target = windowElement;
    if (!(
      mouseEvent?.type !== WindowMouseEvent.CLICK ||
      target == null ||
      this._controller == null ||
      this._offer == null
    ))
      switch (target.name) {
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
  createWindow(assetName) {
    let content = this._controller?.assets?.getAssetByName(assetName)?.content ?? null;
    return this._controller?.windowManager == null || content == null
      ? null
      : this._controller.windowManager.buildFromXML(content);
  }
};
