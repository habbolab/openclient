var MallOfferDialogView = class {
  constructor(e, t) {
    this._controller = e;
    this._offer = t;
    let r = this._controller?.catalog.assets.getAssetByName("targeted_offer_habbomall_xml")?.content;
    if (
      r == null ||
      this._controller == null ||
      this._offer == null ||
      ((this._window = this._controller.catalog.windowManager.buildFromXML(r)), this._window == null)
    )
      return;
    let a = this.getLocalization(this._offer.title);
    let s = this._window;
    let o = this._window.findChildByName("txt_title");
    let d = this._window.findChildByName("txt_description");
    let c = this._window.findChildByName("bmp_illustration");
    if (s?.title != null) {
      s.title.text = a;
    }
    if (o != null) {
      o.text = a;
    }
    if (d != null) {
      d.text = this.getLocalization(this._offer.description, this._offer.description);
    }
    if (c != null && this._offer.imageUrl.length > 0) {
      let f = this._controller.catalog.getProperty("image.library.url");
      c.assetUri = `${f}${this._offer.imageUrl}`;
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
  onInput = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.DOWN || this._controller == null || this._offer == null))
      switch (t.name) {
        case "header_button_close":
          this._controller.onHabboMallOfferClosed(this._offer);
          break;
        case "btn_buy":
          this._controller.onHabboMallOfferOpened(this._offer);
          break;
      }
  }, "onInput");
  getLocalization(e, t = null) {
    return this._controller?.catalog.localization?.getLocalization(e, t ?? e) ?? t ?? e;
  }
};
