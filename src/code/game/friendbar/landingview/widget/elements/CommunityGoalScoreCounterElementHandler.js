var CommunityGoalScoreCounterElementHandler = class {
  static {
    __name(this, "CommunityGoalScoreCounterElementHandler");
  }
  _landingView = null;
  _window = null;
  _isFloating = false;
  _pollTimer = null;
  _initialNumberSet = false;
  get disposed() {
    return this._landingView == null;
  }
  get layoutName() {
    return "element_community_goal_score";
  }
  dispose() {
    this._landingView = null;
    this._window = null;
    this._pollTimer?.stop();
    this._pollTimer?.removeEventListener(TimerEvent.TIMER, this.onPollTimer);
    this._pollTimer = null;
  }
  initialize(e, t, r, a) {
    this._landingView = e;
    this._window = t;
    let s = Number.parseInt(r[1] ?? "0");
    let o = Number.parseInt(r[2] ?? "50");
    let d = Number.parseInt(r[3] ?? "1000");
    this._isFloating = r[4] === "true";
    let f = this._window.findChildByName("running_number_widget")?.widget;
    if (f != null) {
      f.digits = s;
      f.updateFrequency = o;
    }
    if (this._isFloating) {
      this._window.x = Number.parseInt(r[5] ?? "0");
      this._window.y = Number.parseInt(r[6] ?? "0");
    }
    e.communicationManager?.addHabboConnectionMessageEvent(
      new CommunityGoalProgressMessageEvent((l) => {
        this.onCommunityGoalProgress(l);
      }),
    );
    this._pollTimer = new Timer(d);
    this._pollTimer.addEventListener(TimerEvent.TIMER, this.onPollTimer);
  }
  disable() {
    this._pollTimer?.stop();
  }
  refresh() {
    this._landingView?.send(new GetCommunityGoalProgressMessageComposer());
    this._initialNumberSet = false;
    this._pollTimer?.start();
  }
  isFloating(e) {
    return this._isFloating;
  }
  onCommunityGoalProgress(e) {
    let t = e.getParser()?.data;
    let a = this._window?.findChildByName("running_number_widget")?.widget;
    if (!(t == null || a == null)) {
      if (this._initialNumberSet) {
        a.number = t.communityTotalScore;
      } else {
        a.initialNumber = t.communityTotalScore;
        this._initialNumberSet = true;
      }
    }
  }
  onPollTimer = __name((e) => {
    this._landingView?.send(new GetCommunityGoalProgressMessageComposer());
  }, "onPollTimer");
};
