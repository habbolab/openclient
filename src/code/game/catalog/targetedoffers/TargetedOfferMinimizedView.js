var TargetedOfferMinimizedView = class TargetedOfferMinimizedView extends OfferView {
  static {
    __name(this, "TargetedOfferMinimizedView");
  }
  static IMAGE_DEFAULT_URL = "targetedoffers/offer_default_icon.png";
  constructor(offerController, targetedOffer) {
    super(offerController, targetedOffer);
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
    let iconImageUrl =
      targetedOffer.iconImageUrl.length > 0 ? targetedOffer.iconImageUrl : TargetedOfferMinimizedView.IMAGE_DEFAULT_URL;
    if (childByName != null) {
      childByName.text = this.getLocalization(targetedOffer.title);
    }
    if (childByName2 != null) {
      childByName2.assetUri = `${property}${iconImageUrl}`;
    }
    this._timeLeftText = this.getLocalization("targeted.offer.minimized.timeleft", "");
    if (this._offer?.expirationTime === 0) {
      let childByName = this._window.findChildByName("itemlist");
      let childByName2 = this._window.findChildByName("cnt_time_left");
      if (childByName != null && childByName2 != null) {
        childByName.removeListItem(childByName2);
      }
    } else this.startUpdateTimer();
    this._window.procedure = this.onInput;
    this._controller.attachExtension(this._window);
  }
  get window() {
    return this._window;
  }
  onInput = __name((event, target) => {
    if (!(event.type !== WindowMouseEvent.DOWN || this._controller == null || this._offer == null)) {
      this._controller.maximizeOffer(this._offer);
    }
  }, "onInput");
};
