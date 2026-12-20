var ConcurrentUsersInfoElementHandler = class ConcurrentUsersInfoElementHandler {
  static {
    __name(this, "ConcurrentUsersInfoElementHandler");
  }
  static STATE_DISABLED = 0;
  static STATE_ACTIVE = 1;
  static STATE_REDEEM = 2;
  static STATE_REWARDED = 3;
  static UPDATE_INTERVAL_MS = 5e3;
  _landingView = null;
  _widget = null;
  _localizationKey = "";
  _state = -1;
  _userCount = -1;
  _userCountGoal = -1;
  _window = null;
  _periodicUpdateTimer = new Timer(ConcurrentUsersInfoElementHandler.UPDATE_INTERVAL_MS);
  _disposed = false;
  constructor() {
    this._periodicUpdateTimer.addEventListener(TimerEvent.TIMER, this.onUpdateTimer);
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    this._periodicUpdateTimer.stop();
    this._periodicUpdateTimer.removeEventListener(TimerEvent.TIMER, this.onUpdateTimer);
    this._landingView = null;
    this._widget = null;
    this._window = null;
    this._disposed = true;
  }
  initialize(landingView, window, params, widget) {
    this._widget = widget;
    this._landingView = landingView;
    this._window = window;
    this._localizationKey = params[1] ?? "";
    this._window.findChildByName("users_desc").caption = "${" + this._localizationKey + "}";
    let childByName = this._window.findChildByName("badge_image");
    let badgeName = params.length > 2 ? (params[2] ?? "ConcurrentUsersReward") : "ConcurrentUsersReward";
    if (childByName != null) {
      childByName.assetUri = "${image.library.url}album1584/" + badgeName + ".png";
    }
    this.updateLocalization();
    window.procedure = this.onButton;
    landingView.communicationManager?.addHabboConnectionMessageEvent(
      new ConcurrentUsersGoalProgressMessageEvent((event) => {
        this.onConcurrentUsersGoalProgress(event);
      }),
    );
    this._periodicUpdateTimer.start();
  }
  refresh() {
    this._landingView?.send(new GetConcurrentUsersGoalProgressMessageComposer());
  }
  onUpdateTimer = __name((event) => {
    if (!(this._window == null || !this._window.visible || !(this._landingView?.isLandingViewVisible ?? false))) {
      this.refresh();
    }
  }, "onUpdateTimer");
  updateLocalization() {
    if (this._landingView == null || this._window == null) return;
    let captionKey = "landing.view.concurrentusers.caption";
    let bodyTextKey = "landing.view.concurrentusers.bodytext";
    switch (
      (this._landingView.localizationManager?.registerParameter(
        this._localizationKey,
        "userCount",
        String(this._userCount),
      ),
      this._landingView.localizationManager?.registerParameter(
        this._localizationKey,
        "userGoal",
        String(this._userCountGoal),
      ),
      this._landingView.localizationManager?.registerParameter(
        "landing.view.concurrentusers.bodytext",
        "userCount",
        String(this._userCount),
      ),
      this._landingView.localizationManager?.registerParameter(
        "landing.view.concurrentusers.bodytext",
        "userGoal",
        String(this._userCountGoal),
      ),
      this._landingView.localizationManager?.registerParameter(
        "landing.view.concurrentusers.bodytext",
        "domain",
        this._landingView.localizationManager?.getLocalization("landing.view.hotel.domain", "Habbo") ?? "Habbo",
      ),
      this._state)
    ) {
      case ConcurrentUsersInfoElementHandler.STATE_DISABLED:
      case ConcurrentUsersInfoElementHandler.STATE_ACTIVE:
        this._window.findChildByName("state.active").visible = true;
        this._window.findChildByName("state.achieved").visible = false;
        break;
      case ConcurrentUsersInfoElementHandler.STATE_REDEEM:
        this._periodicUpdateTimer.stop();
        captionKey += ".success";
        bodyTextKey += ".success";
        this._window.findChildByName("state.active").visible = false;
        this._window.findChildByName("state.active").enable();
        this._window.findChildByName("state.achieved").visible = true;
        this._window.findChildByName("action_button").visible = true;
        break;
      case ConcurrentUsersInfoElementHandler.STATE_REWARDED:
        this._periodicUpdateTimer.stop();
        captionKey += ".success";
        bodyTextKey += ".success";
        this._window.findChildByName("state.active").visible = false;
        this._window.findChildByName("state.achieved").visible = true;
        this._window.findChildByName("action_button").visible = false;
        break;
    }
    let elementByName = this._widget?.getElementByName("bodytext");
    if (elementByName != null) {
      elementByName.localizationKey = bodyTextKey;
    }
    let elementByName2 = this._widget?.getElementByName("caption");
    if (elementByName2 != null) {
      elementByName2.localizationKey = captionKey;
    }
  }
  onConcurrentUsersGoalProgress(concurrentUsersGoalProgressMessageEvent) {
    let parser = concurrentUsersGoalProgressMessageEvent.getParser();
    this._state = parser?.state ?? this._state;
    this._userCount = parser?.userCount ?? this._userCount;
    this._userCountGoal = parser?.userCountGoal ?? this._userCountGoal;
    this.updateLocalization();
  }
  onButton = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.onClick();
    }
  }, "onButton");
  onClick() {
    this._landingView?.send(new GetConcurrentUsersRewardMessageComposer());
    this._landingView?.send(new GetConcurrentUsersGoalProgressMessageComposer());
    this._window?.findChildByName("state.active")?.disable();
  }
};
