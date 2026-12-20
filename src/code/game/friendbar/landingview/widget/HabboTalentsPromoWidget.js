var HabboTalentsPromoWidget = class {
  constructor(landingView) {
    this._landingView = landingView;
  }
  static {
    __name(this, "HabboTalentsPromoWidget");
  }
  _container = null;
  get container() {
    return this._container;
  }
  get disposed() {
    return this._landingView == null;
  }
  dispose() {
    this._landingView = null;
    this._container = null;
  }
  initialize() {
    this._container = this._landingView?.getXmlWindow("habbo_talents_promo");
    this._container?.findChildByName("go_button")?.addEventListener(WindowMouseEvent.CLICK, this.onGoButton);
    if (this._container != null) {
      HabboLandingView.positionAfterAndStretch(this._container, "title_txt", "hdr_line");
    }
  }
  refresh() {}
  onGoButton = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      let currentTalentTrack = this._landingView?.sessionDataManager?.currentTalentTrack ?? "";
      this._landingView?.tracking?.trackTalentTrackOpen(currentTalentTrack, "landingpagepromo");
      this._landingView?.send(new GetTalentTrackMessageComposer(currentTalentTrack));
    }
  }, "onGoButton");
};
