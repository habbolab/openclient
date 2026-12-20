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
  initialize(landingView, window, params, genericWidget) {
    this._landingView = landingView;
    this._window = window;
    let digits = Number.parseInt(params[1] ?? "0");
    let updateFrequency = Number.parseInt(params[2] ?? "50");
    let pollIntervalMs = Number.parseInt(params[3] ?? "1000");
    this._isFloating = params[4] === "true";
    let widget = this._window.findChildByName("running_number_widget")?.widget;
    if (widget != null) {
      widget.digits = digits;
      widget.updateFrequency = updateFrequency;
    }
    if (this._isFloating) {
      this._window.x = Number.parseInt(params[5] ?? "0");
      this._window.y = Number.parseInt(params[6] ?? "0");
    }
    landingView.communicationManager?.addHabboConnectionMessageEvent(
      new CommunityGoalProgressMessageEvent((event) => {
        this.onCommunityGoalProgress(event);
      }),
    );
    this._pollTimer = new Timer(pollIntervalMs);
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
  isFloating(isWideSlot) {
    return this._isFloating;
  }
  onCommunityGoalProgress(communityGoalProgressMessageEvent) {
    let data = communityGoalProgressMessageEvent.getParser()?.data;
    let widget = this._window?.findChildByName("running_number_widget")?.widget;
    if (!(data == null || widget == null)) {
      if (this._initialNumberSet) {
        widget.number = data.communityTotalScore;
      } else {
        widget.initialNumber = data.communityTotalScore;
        this._initialNumberSet = true;
      }
    }
  }
  onPollTimer = __name((event) => {
    this._landingView?.send(new GetCommunityGoalProgressMessageComposer());
  }, "onPollTimer");
};
