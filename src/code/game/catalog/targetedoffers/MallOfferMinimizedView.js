var MallOfferMinimizedView = class MallOfferMinimizedView extends OfferView {
  static {
    __name(this, "MallOfferMinimizedView");
  }
  static IMAGE_DEFAULT_URL = "targetedoffers/offer_default_icon.png";
  _mallOffer;
  constructor(offerController, mallOffer) {
    super(offerController, null);
    this._mallOffer = mallOffer;
    let content = this._controller?.catalog.assets.getAssetByName("targeted_offer_minimized_xml")?.content;
    if (
      content == null ||
      this._controller == null ||
      ((this._window = this._controller.catalog.windowManager.buildFromXML(content)), this._window == null)
    )
      return;
    let childByName = this._window.findChildByName("txt_title");
    let childByName2 = this._window.findChildByName("bmp_icon");
    let property = this._controller.catalog.getProperty("image.library.url");
    if (childByName != null) {
      childByName.text = this.getLocalization(mallOffer.title);
    }
    if (childByName2 != null) {
      childByName2.assetUri = `${property}${MallOfferMinimizedView.IMAGE_DEFAULT_URL}`;
    }
    this._window.procedure = this.onInput;
    this._controller.attachExtension(this._window);
  }
  get window() {
    return this._window;
  }
  onInput = __name((event, target) => {
    if (!(event.type !== WindowMouseEvent.DOWN || this._controller == null || this._mallOffer == null)) {
      this._controller.maximizeMallOffer(this._mallOffer);
    }
  }, "onInput");
};
