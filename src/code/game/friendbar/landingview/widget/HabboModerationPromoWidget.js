var HabboModerationPromoWidget = class {
  constructor(landingView) {
    this._landingView = landingView;
  }
  static {
    __name(this, "HabboModerationPromoWidget");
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
    this._container = this._landingView?.getXmlWindow("habbo_moderation_promo");
    if (this._container != null) {
      HabboLandingView.positionAfterAndStretch(this._container, "title_txt", "hdr_line");
    }
  }
  refresh() {}
};
