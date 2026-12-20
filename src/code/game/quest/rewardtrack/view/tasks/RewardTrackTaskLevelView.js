var RewardTrackTaskLevelView = class RewardTrackTaskLevelView {
  static {
    __name(this, "RewardTrackTaskLevelView");
  }
  static _recycledLevelViews = [];
  _controller = null;
  _task = null;
  _level = null;
  _theme = null;
  _index = 0;
  _window;
  _progressBar;
  _defaultBorderColor;
  _disposed = false;
  constructor(template) {
    this._window = template.clone();
    this._progressBar = new RewardTrackTaskProgressBarView(this.loadingBar);
    this._defaultBorderColor = this.levelBorder.color;
  }
  static create(template, rewardTrackController, rewardTrackTask, rewardTrackTaskLevel, index, rewardTrackTheme) {
    let levelView =
      this._recycledLevelViews.length > 0 ? this._recycledLevelViews.pop() : new RewardTrackTaskLevelView(template);
    levelView.initialize(rewardTrackController, rewardTrackTask, rewardTrackTaskLevel, index, rewardTrackTheme);
    return levelView;
  }
  initialize(controller, task, level, index, theme) {
    this._controller = controller;
    this._task = task;
    this._level = level;
    this._index = index;
    this._theme = theme;
    this.levelNameText.text = controller.localizationManager.getLocalizationWithParams(
      "reward_track.levels.level",
      "",
      "level",
      String(index + 1),
    );
    this.rewardText.text = String(level.pointsReward);
    this.refresh(false);
  }
  refresh(shouldAnimate) {
    let progressRatio = this._task.progressRatioFor(this._level);
    this._progressBar.refreshRatio(progressRatio, shouldAnimate);
    this.progressText.text = this._task.progressCount + " / " + this._level.requiredCount;
    this.completedIcon.visible = progressRatio >= 1;
    this.lockedIcon.visible = false;
    this.levelBorder.color =
      this._index === this._task.activeLevelIndex ? this._theme.activeColor : this._defaultBorderColor;
  }
  update(deltaMs) {
    this._progressBar.update(deltaMs);
  }
  recycle() {
    this._controller = null;
    this._task = null;
    this._level = null;
    this._theme = null;
    this._index = 0;
    RewardTrackTaskLevelView._recycledLevelViews.push(this);
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._progressBar.dispose();
      this._progressBar = null;
      this._window.dispose();
      this._window = null;
      this._controller = null;
      this._task = null;
      this._level = null;
      this._theme = null;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get window() {
    return this._window;
  }
  get levelNameText() {
    return this._window.findChildByName("level_name");
  }
  get levelBorder() {
    return this._window.findChildByName("level_border");
  }
  get progressText() {
    return this._window.findChildByName("level_progress_txt");
  }
  get rewardText() {
    return this._window.findChildByName("level_reward_txt");
  }
  get completedIcon() {
    return this._window.findChildByName("completed_icon");
  }
  get lockedIcon() {
    return this._window.findChildByName("locked_icon");
  }
  get loadingBar() {
    return this._window.findChildByName("loading_bar");
  }
};
