var RewardTrackTaskProgressBarView = class extends RewardTrackProgressBarViewBase {
  static {
    __name(this, "RewardTrackTaskProgressBarView");
  }
  _pendingRatio = -1;
  constructor(e) {
    super(e, true);
  }
  refreshRatio(pendingRatio, t, r = false) {
    if (r && t) {
      this._pendingRatio = pendingRatio;
      this.setRatio(1, true);
      return;
    }
    this._pendingRatio = -1;
    this.setRatio(pendingRatio, t);
  }
  refreshTask(rewardTrackTask, t, r = -1) {
    let a = r !== -1 && r !== rewardTrackTask.activeLevelIndex;
    this.refreshRatio(rewardTrackTask.progressRatioFor(rewardTrackTask.activeLevel), t, a);
  }
  update(e) {
    super.update(e);
    if (this._pendingRatio >= 0 && !this.isUpdating) {
      let pendingRatio = this._pendingRatio;
      this._pendingRatio = -1;
      this.setRatio(pendingRatio, false);
    }
  }
};
