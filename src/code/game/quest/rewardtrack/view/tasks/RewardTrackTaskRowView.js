var RewardTrackTaskRowView = class {
  constructor(template, controller, owner, task, theme) {
    this._controller = controller;
    this._owner = owner;
    this._task = task;
    this._theme = theme;
    this._window = template.clone();
    this._progressBar = new RewardTrackTaskProgressBarView(this.loadingBar);
    this._defaultBorderColor = this.taskBorder.color;
    this._window.addEventListener(WindowMouseEvent.CLICK, this._onClick);
    this._window.addEventListener(WindowMouseEvent.OVER, this.onWindowMouseOver);
    this._window.addEventListener(WindowMouseEvent.OUT, this.onWindowMouseOut);
    this._lastActiveLevelIndex = this._task.activeLevelIndex;
    this.initialize();
  }
  static {
    __name(this, "RewardTrackTaskRowView");
  }
  _window;
  _progressBar;
  _defaultBorderColor;
  _lastActiveLevelIndex;
  _selected = false;
  _hovered = false;
  _disposed = false;
  initialize() {
    this.taskNameText.text = this.localize("reward_track." + this._task.track.id + ".task." + this._task.id + ".name");
    let taskDescriptionText = this.taskDescriptionText;
    taskDescriptionText.text = this.localize(
      "reward_track." + this._task.track.id + ".task." + this._task.id + ".desc",
    );
    if (taskDescriptionText.textHeight > taskDescriptionText.height) {
      let extraHeight = Math.ceil(taskDescriptionText.textHeight) + 4 - taskDescriptionText.height;
      taskDescriptionText.height += extraHeight;
      this.window.height += extraHeight;
      this.loadingBar.y += extraHeight;
      this.progressText.y += extraHeight;
      this.taskImage.y += Math.floor(extraHeight / 2);
      this.taskBorder.findChildByName("task_reward").y += Math.floor(extraHeight / 2);
    }
    this.taskImage.assetUri = this._controller.getTaskIconAssetName(this._task);
    this.refresh(false);
  }
  refresh(shouldAnimate) {
    let lastActiveLevelIndex = this._lastActiveLevelIndex;
    this._lastActiveLevelIndex = this._task.activeLevelIndex;
    this._progressBar.refreshTask(this._task, shouldAnimate, lastActiveLevelIndex);
    this.progressText.text = this._task.progressCount + " / " + this._task.activeLevel.requiredCount;
    this.rewardText.text = String(this._task.activeLevel.pointsReward);
  }
  setSelected(selected) {
    if (this._selected !== selected) {
      this._selected = selected;
      this.refreshBorder();
    }
  }
  update(deltaMs) {
    this._progressBar.update(deltaMs);
  }
  _onClick = __name(() => {
    this._owner.selectTask(this._task);
  }, "_onClick");
  onWindowMouseOver = __name(() => {
    this._hovered = true;
    this.refreshBorder();
  }, "onWindowMouseOver");
  onWindowMouseOut = __name(() => {
    this._hovered = false;
    this.refreshBorder();
  }, "onWindowMouseOut");
  refreshBorder() {
    if (this._selected) {
      this.taskBorder.color = this._theme.activeColor;
    } else {
      if (this._hovered) {
        this.taskBorder.color = this._theme.lightColor;
      } else {
        this.taskBorder.color = this._defaultBorderColor;
      }
    }
  }
  localize(key) {
    return this._controller.localizationManager.getLocalization(key, key);
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._window.removeEventListener(WindowMouseEvent.CLICK, this._onClick);
      this._window.removeEventListener(WindowMouseEvent.OVER, this.onWindowMouseOver);
      this._window.removeEventListener(WindowMouseEvent.OUT, this.onWindowMouseOut);
      this._progressBar.dispose();
      this._progressBar = null;
      this._window.dispose();
      this._window = null;
      this._controller = null;
      this._owner = null;
      this._task = null;
      this._theme = null;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get task() {
    return this._task;
  }
  get window() {
    return this._window;
  }
  get taskNameText() {
    return this._window.findChildByName("task_name");
  }
  get taskDescriptionText() {
    return this._window.findChildByName("task_description");
  }
  get taskBorder() {
    return this._window.findChildByName("task_border");
  }
  get progressText() {
    return this._window.findChildByName("task_progress_txt");
  }
  get rewardText() {
    return this._window.findChildByName("track_reward_txt");
  }
  get taskImage() {
    return this._window.findChildByName("task_image");
  }
  get loadingBar() {
    return this._window.findChildByName("loading_bar");
  }
};
