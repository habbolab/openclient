var RewardTrackTaskProgressBarView = class extends RewardTrackProgressBarViewBase {
  static {
    __name(this, "RewardTrackTaskProgressBarView");
  }
  _pendingRatio = -1;
  constructor(container) {
    super(container, true);
  }
  refreshRatio(pendingRatio, animate, levelChanged = false) {
    if (levelChanged && animate) {
      this._pendingRatio = pendingRatio;
      this.setRatio(1, true);
      return;
    }
    this._pendingRatio = -1;
    this.setRatio(pendingRatio, animate);
  }
  refreshTask(rewardTrackTask, animate, previousLevelIndex = -1) {
    let levelChanged = previousLevelIndex !== -1 && previousLevelIndex !== rewardTrackTask.activeLevelIndex;
    this.refreshRatio(rewardTrackTask.progressRatioFor(rewardTrackTask.activeLevel), animate, levelChanged);
  }
  update(deltaMs) {
    super.update(deltaMs);
    if (this._pendingRatio >= 0 && !this.isUpdating) {
      let pendingRatio = this._pendingRatio;
      this._pendingRatio = -1;
      this.setRatio(pendingRatio, false);
    }
  }
};
