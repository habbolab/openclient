var HabboWayPromoWidget = class {
  constructor(landingView) {
    this._landingView = landingView;
  }
  static {
    __name(this, "HabboWayPromoWidget");
  }
  _container = null;
  _promoCommunityTotalScore = 0;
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
    this._container = this._landingView?.getXmlWindow("habbo_way_promo");
    this._container?.findChildByName("go_button")?.addEventListener(WindowMouseEvent.CLICK, this.onGoButton);
    this._landingView?.communicationManager?.addHabboConnectionMessageEvent(
      new CommunityGoalProgressMessageEvent((e) => {
        this.onCommunityGoalProgress(e);
      }),
    );
  }
  refresh() {
    this._landingView?.send(new GetCommunityGoalProgressMessageComposer());
    this.refreshContent();
  }
  onGoButton = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._landingView?.habboHelp?.showHabboWay();
    }
  }, "onGoButton");
  onCommunityGoalProgress(communityGoalProgressMessageEvent) {
    let t = ClassUtils.getParserAs(communityGoalProgressMessageEvent, CommunityGoalProgressMessageParser);
    if (t != null) {
      this._promoCommunityTotalScore = t?.data?.communityTotalScore ?? 0;
      this.refreshContent();
    }
  }
  refreshContent() {
    let e = String(this._promoCommunityTotalScore);
    for (; e.length < 8;) e = "0" + e;
    let childByName = this._container?.findChildByName("counter_txt");
    if (childByName != null) {
      childByName.caption = e;
    }
  }
};
