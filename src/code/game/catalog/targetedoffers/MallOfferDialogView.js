var MallOfferDialogView = class {
  constructor(controller, offer) {
    this._controller = controller;
    this._offer = offer;
    let content = this._controller?.catalog.assets.getAssetByName("targeted_offer_habbomall_xml")?.content;
    if (
      content == null ||
      this._controller == null ||
      this._offer == null ||
      ((this._window = this._controller.catalog.windowManager.buildFromXML(content)), this._window == null)
    )
      return;
    let localization = this.getLocalization(this._offer.title);
    let window = this._window;
    let textTitle = this._window.findChildByName("txt_title");
    let textDescription = this._window.findChildByName("txt_description");
    let bitmapIllustration = this._window.findChildByName("bmp_illustration");
    if (window?.title != null) {
      window.title.text = localization;
    }
    if (textTitle != null) {
      textTitle.text = localization;
    }
    if (textDescription != null) {
      textDescription.text = this.getLocalization(this._offer.description, this._offer.description);
    }
    if (bitmapIllustration != null && this._offer.imageUrl.length > 0) {
      let property = this._controller.catalog.getProperty("image.library.url");
      bitmapIllustration.assetUri = `${property}${this._offer.imageUrl}`;
    }
    this._window.procedure = this.onInput;
    this._window.center();
  }
  static {
    __name(this, "MallOfferDialogView");
  }
  _window = null;
  dispose() {
    this._window?.dispose();
    this._window = null;
  }
  onInput = __name((event, target) => {
    if (!(event.type !== WindowMouseEvent.DOWN || this._controller == null || this._offer == null))
      switch (target.name) {
        case "header_button_close":
          this._controller.onHabboMallOfferClosed(this._offer);
          break;
        case "btn_buy":
          this._controller.onHabboMallOfferOpened(this._offer);
          break;
      }
  }, "onInput");
  getLocalization(key, fallback = null) {
    return this._controller?.catalog.localization?.getLocalization(key, fallback ?? key) ?? fallback ?? key;
  }
};
