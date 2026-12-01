var MallOfferMinimizedView = class MallOfferMinimizedView extends OfferView {
  static {
    __name(this, "MallOfferMinimizedView");
  }
  static IMAGE_DEFAULT_URL = "targetedoffers/offer_default_icon.png";
  _mallOffer;
  constructor(e, t) {
    super(e, null);
    this._mallOffer = t;
    let r = this._controller?.catalog.assets.getAssetByName("targeted_offer_minimized_xml")?.content;
    if (
      r == null ||
      this._controller == null ||
      ((this._window = this._controller.catalog.windowManager.buildFromXML(r)), this._window == null)
    )
      return;
    let a = this._window.findChildByName("txt_title");
    let s = this._window.findChildByName("bmp_icon");
    let o = this._controller.catalog.getProperty("image.library.url");
    if (a != null) {
      a.text = this.getLocalization(t.title);
    }
    if (s != null) {
      s.assetUri = `${o}${MallOfferMinimizedView.IMAGE_DEFAULT_URL}`;
    }
    this._window.procedure = this.onInput;
    this._controller.attachExtension(this._window);
  }
  get window() {
    return this._window;
  }
  onInput = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.DOWN || this._controller == null || this._mallOffer == null)) {
      this._controller.maximizeMallOffer(this._mallOffer);
    }
  }, "onInput");
};
