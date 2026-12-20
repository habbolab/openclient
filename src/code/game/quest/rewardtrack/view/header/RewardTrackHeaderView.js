var RewardTrackHeaderView = class {
  constructor(controller, window, track) {
    this._controller = controller;
    this._window = window;
    this._track = track;
    this.initialize();
  }
  static {
    __name(this, "RewardTrackHeaderView");
  }
  _disposed = false;
  initialize() {
    this.refreshOwnAvatar();
    this.trackTitleText.text = this.localize("reward_track." + this._track.id + ".name");
    this.trackDescText.text = this.localize("reward_track." + this._track.id + ".desc");
    this.trackInstructionsText.text = this.localize("reward_track." + this._track.id + ".info");
    this.initializeStaffActions();
    this.refresh();
  }
  initializeStaffActions() {
    this.trackTitleRegion.interactiveCursorDisabled = !this._controller.canCopyDebugIds;
    if (this._controller.canCopyDebugIds) {
      this.trackTitleRegion.addEventListener(WindowMouseEvent.CLICK, this.onTrackTitleClicked);
    }
  }
  refresh() {
    this.refreshPoints();
    this.refreshRewardsCollected();
  }
  refreshOwnAvatar() {
    this.ownAvatar.figure = this._controller.questEngine.sessionDataManager.figure;
  }
  refreshPoints() {
    this.pointsTotalCollectedText.text = String(this._track.points);
  }
  refreshRewardsCollected() {
    this.rewardsCollectedText.text = this._controller.localizationManager.getLocalizationWithParams(
      "reward_track.profile.rewards_collected",
      "",
      "progress",
      String(this._track.claimedPrizeCount),
      "total",
      String(this._track.totalPrizeCount),
    );
  }
  localize(key) {
    return this._controller.localizationManager.getLocalization(key, key);
  }
  onTrackTitleClicked = __name(() => {
    this._controller.copyTrackId(this._track.id);
  }, "onTrackTitleClicked");
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.trackTitleRegion.removeEventListener(WindowMouseEvent.CLICK, this.onTrackTitleClicked);
      this._controller = null;
      this._window = null;
      this._track = null;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get ownAvatar() {
    return this.ownAvatarWidget.widget;
  }
  get ownAvatarWidget() {
    return this._window.findChildByName("own_avatar");
  }
  get trackTitleText() {
    return this._window.findChildByName("track_title_txt");
  }
  get trackTitleRegion() {
    return this._window.findChildByName("track_title_region");
  }
  get trackDescText() {
    return this._window.findChildByName("track_desc_txt");
  }
  get trackInstructionsText() {
    return this._window.findChildByName("track_instructions_txt");
  }
  get pointsTotalCollectedText() {
    return this._window.findChildByName("points_total_collected_txt");
  }
  get rewardsCollectedText() {
    return this._window.findChildByName("rewards_collected_txt");
  }
};
