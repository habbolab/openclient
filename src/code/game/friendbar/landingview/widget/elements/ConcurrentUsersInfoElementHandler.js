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
  initialize(e, t, r, a) {
    this._widget = a;
    this._landingView = e;
    this._window = t;
    this._localizationKey = r[1] ?? "";
    this._window.findChildByName("users_desc").caption = "${" + this._localizationKey + "}";
    let s = this._window.findChildByName("badge_image");
    let o = r.length > 2 ? (r[2] ?? "ConcurrentUsersReward") : "ConcurrentUsersReward";
    if (s != null) {
      s.assetUri = "${image.library.url}album1584/" + o + ".png";
    }
    this.updateLocalization();
    t.procedure = this.onButton;
    e.communicationManager?.addHabboConnectionMessageEvent(
      new ConcurrentUsersGoalProgressMessageEvent((d) => {
        this.onConcurrentUsersGoalProgress(d);
      }),
    );
    this._periodicUpdateTimer.start();
  }
  refresh() {
    this._landingView?.send(new GetConcurrentUsersGoalProgressMessageComposer());
  }
  onUpdateTimer = __name((e) => {
    if (!(this._window == null || !this._window.visible || !(this._landingView?.isLandingViewVisible ?? false))) {
      this.refresh();
    }
  }, "onUpdateTimer");
  updateLocalization() {
    if (this._landingView == null || this._window == null) return;
    let e = "landing.view.concurrentusers.caption";
    let t = "landing.view.concurrentusers.bodytext";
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
        e += ".success";
        t += ".success";
        this._window.findChildByName("state.active").visible = false;
        this._window.findChildByName("state.active").enable();
        this._window.findChildByName("state.achieved").visible = true;
        this._window.findChildByName("action_button").visible = true;
        break;
      case ConcurrentUsersInfoElementHandler.STATE_REWARDED:
        this._periodicUpdateTimer.stop();
        e += ".success";
        t += ".success";
        this._window.findChildByName("state.active").visible = false;
        this._window.findChildByName("state.achieved").visible = true;
        this._window.findChildByName("action_button").visible = false;
        break;
    }
    let r = this._widget?.getElementByName("bodytext");
    if (r != null) {
      r.localizationKey = t;
    }
    let a = this._widget?.getElementByName("caption");
    if (a != null) {
      a.localizationKey = e;
    }
  }
  onConcurrentUsersGoalProgress(e) {
    let t = e.getParser();
    this._state = t?.state ?? this._state;
    this._userCount = t?.userCount ?? this._userCount;
    this._userCountGoal = t?.userCountGoal ?? this._userCountGoal;
    this.updateLocalization();
  }
  onButton = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.onClick();
    }
  }, "onButton");
  onClick() {
    this._landingView?.send(new GetConcurrentUsersRewardMessageComposer());
    this._landingView?.send(new GetConcurrentUsersGoalProgressMessageComposer());
    this._window?.findChildByName("state.active")?.disable();
  }
};
