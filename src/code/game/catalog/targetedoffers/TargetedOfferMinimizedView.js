var TargetedOfferMinimizedView = class TargetedOfferMinimizedView extends OfferView {
  static {
    __name(this, "TargetedOfferMinimizedView");
  }
  static IMAGE_DEFAULT_URL = "targetedoffers/offer_default_icon.png";
  constructor(e, t) {
    super(e, t);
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
    let d = t.iconImageUrl.length > 0 ? t.iconImageUrl : TargetedOfferMinimizedView.IMAGE_DEFAULT_URL;
    if (a != null) {
      a.text = this.getLocalization(t.title);
    }
    if (s != null) {
      s.assetUri = `${o}${d}`;
    }
    this._timeLeftText = this.getLocalization("targeted.offer.minimized.timeleft", "");
    if (this._offer?.expirationTime === 0) {
      let c = this._window.findChildByName("itemlist");
      let f = this._window.findChildByName("cnt_time_left");
      if (c != null && f != null) {
        c.removeListItem(f);
      }
    } else this.startUpdateTimer();
    this._window.procedure = this.onInput;
    this._controller.attachExtension(this._window);
  }
  get window() {
    return this._window;
  }
  onInput = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.DOWN || this._controller == null || this._offer == null)) {
      this._controller.maximizeOffer(this._offer);
    }
  }, "onInput");
};
