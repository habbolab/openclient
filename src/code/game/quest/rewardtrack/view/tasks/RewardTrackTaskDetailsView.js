var RewardTrackTaskDetailsView = class {
  constructor(controller, window, taskLevelTemplate, theme) {
    this._controller = controller;
    this._window = window;
    this._taskLevelTemplate = taskLevelTemplate;
    this._theme = theme;
    this.hintButton.addEventListener(WindowMouseEvent.CLICK, this.onHintClicked);
    this.initializeStaffActions();
  }
  static {
    __name(this, "RewardTrackTaskDetailsView");
  }
  _task = null;
  _levelViews = [];
  _hintInternalLink = null;
  _disposed = false;
  initializeStaffActions() {
    this.taskNameRegion.interactiveCursorDisabled = !this._controller.canCopyDebugIds;
    if (this._controller.canCopyDebugIds) {
      this.taskNameRegion.addEventListener(WindowMouseEvent.CLICK, this.onTaskNameClicked);
    }
  }
  selectTask(task, shouldAnimate) {
    this._task = task;
    this._window.visible = true;
    this.taskNameText.text = this.localize("reward_track." + task.track.id + ".task." + task.id + ".name");
    this.taskDescriptionText.text = this.localize("reward_track." + task.track.id + ".task." + task.id + ".desc");
    this.taskImage.assetUri = this._controller.getTaskIconAssetName(task);
    this.taskHintText.text = this.localize("reward_track." + task.track.id + ".task." + task.id + ".hint.desc");
    let hintKey = "reward_track." + task.track.id + ".task." + task.id + ".hint";
    this._hintInternalLink = this._controller.getProperty(hintKey + ".internal_link");
    this.hintButton.visible = this._hintInternalLink !== "";
    this.hintButton.caption = "${" + hintKey + ".button_text}";
    this.rebuildLevels(shouldAnimate);
    this.scrollActiveLevelIntoView();
  }
  clear() {
    this._task = null;
    this._window.visible = false;
    this.levelsList.removeListItems();
    for (let levelView of this._levelViews) levelView.recycle();
    this._levelViews = [];
  }
  refresh(shouldAnimate) {
    for (let levelView of this._levelViews) levelView.refresh(shouldAnimate);
  }
  update(deltaMs) {
    for (let levelView of this._levelViews) levelView.update(deltaMs);
  }
  rebuildLevels(shouldAnimate) {
    this.levelsList.removeListItems();
    for (let oldLevelView of this._levelViews) oldLevelView.recycle();
    this._levelViews = [];
    for (let i = 0; i < this._task.levels.length; i++) {
      let level = this._task.levels[i];
      let levelView = RewardTrackTaskLevelView.create(
        this._taskLevelTemplate,
        this._controller,
        this._task,
        level,
        i,
        this._theme,
      );
      this._levelViews.push(levelView);
      this.levelsList.addListItem(levelView.window);
      levelView.refresh(shouldAnimate);
    }
  }
  scrollActiveLevelIntoView() {
    if (this.levelsList.maxScrollV <= 0) {
      this.levelsList.scrollV = 0;
      return;
    }
    let activeLevelView = this._levelViews[this._task.activeLevelIndex];
    let visibleRegion = this.levelsList.visibleRegion;
    let levelTop = Math.trunc(activeLevelView.window.y);
    let levelBottom = Math.trunc(levelTop + activeLevelView.window.height);
    let scrollTop = Math.trunc(visibleRegion.y);
    if (levelTop < visibleRegion.y) {
      scrollTop = levelTop;
    } else {
      if (levelBottom > visibleRegion.bottom) {
        scrollTop = Math.trunc(levelBottom - visibleRegion.height);
      }
    }
    if (scrollTop !== visibleRegion.y) {
      this.levelsList.scrollV = scrollTop / this.levelsList.maxScrollV;
    }
  }
  onHintClicked = __name(() => {
    if (this._hintInternalLink !== "") {
      this._controller.context.createLinkEvent(this._hintInternalLink);
    }
  }, "onHintClicked");
  onTaskNameClicked = __name(() => {
    this._controller.copyTaskId(this._task.id);
  }, "onTaskNameClicked");
  localize(key) {
    return this._controller.localizationManager.getLocalization(key, key);
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.hintButton.removeEventListener(WindowMouseEvent.CLICK, this.onHintClicked);
      this.taskNameRegion.removeEventListener(WindowMouseEvent.CLICK, this.onTaskNameClicked);
      this.levelsList.removeListItems();
      for (let levelView of this._levelViews) levelView.recycle();
      this._levelViews = null;
      this._controller = null;
      this._window = null;
      this._taskLevelTemplate = null;
      this._theme = null;
      this._task = null;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get taskNameText() {
    return this._window.findChildByName("task_info_name");
  }
  get taskNameRegion() {
    return this._window.findChildByName("task_info_name_region");
  }
  get taskDescriptionText() {
    return this._window.findChildByName("task_info_description");
  }
  get taskImage() {
    return this._window.findChildByName("task_info_img");
  }
  get levelsList() {
    return this._window.findChildByName("levels");
  }
  get taskHintText() {
    return this._window.findChildByName("task_hint_text");
  }
  get hintButton() {
    return this._window.findChildByName("hint_redirect_btn");
  }
};
