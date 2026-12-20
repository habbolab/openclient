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
      new CommunityGoalProgressMessageEvent((event) => {
        this.onCommunityGoalProgress(event);
      }),
    );
  }
  refresh() {
    this._landingView?.send(new GetCommunityGoalProgressMessageComposer());
    this.refreshContent();
  }
  onGoButton = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._landingView?.habboHelp?.showHabboWay();
    }
  }, "onGoButton");
  onCommunityGoalProgress(communityGoalProgressMessageEvent) {
    let parser = ClassUtils.getParserAs(communityGoalProgressMessageEvent, CommunityGoalProgressMessageParser);
    if (parser != null) {
      this._promoCommunityTotalScore = parser?.data?.communityTotalScore ?? 0;
      this.refreshContent();
    }
  }
  refreshContent() {
    let scoreText = String(this._promoCommunityTotalScore);
    for (; scoreText.length < 8;) scoreText = "0" + scoreText;
    let childByName = this._container?.findChildByName("counter_txt");
    if (childByName != null) {
      childByName.caption = scoreText;
    }
  }
};
