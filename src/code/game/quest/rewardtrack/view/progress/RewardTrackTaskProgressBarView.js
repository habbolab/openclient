var RewardTrackTaskProgressBarView = class extends RewardTrackProgressBarViewBase {
  static {
    __name(this, "RewardTrackTaskProgressBarView");
  }
  _pendingRatio = -1;
  constructor(e) {
    super(e, true);
  }
  refreshRatio(e, t, r = false) {
    if (r && t) {
      this._pendingRatio = e;
      this.setRatio(1, true);
      return;
    }
    this._pendingRatio = -1;
    this.setRatio(e, t);
  }
  refreshTask(e, t, r = -1) {
    let a = r !== -1 && r !== e.activeLevelIndex;
    this.refreshRatio(e.progressRatioFor(e.activeLevel), t, a);
  }
  update(e) {
    super.update(e);
    if (this._pendingRatio >= 0 && !this.isUpdating) {
      let t = this._pendingRatio;
      this._pendingRatio = -1;
      this.setRatio(t, false);
    }
  }
};
