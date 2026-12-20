var DailyTasksView = class DailyTasksView {
  constructor(controller, windowManager) {
    this._controller = controller;
    this._windowManager = windowManager;
    this._window = this._windowManager.buildFromXML(
      this._controller.assets.getAssetByName("daily_tasks_xml")?.content,
      DailyTasksView.DESKTOP_WINDOW_LAYER,
    );
    this.closeButton?.addEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
    this.unclaimedButton?.addEventListener(WindowMouseEvent.CLICK, this.onUnclaimedTasksOpen);
    this.getHCButton?.addEventListener(WindowMouseEvent.CLICK, this.onGetHcClicked);
    this._taskTemplate = this.tasksList?.removeListItemAt(0);
    this._rewardTemplate =
      this._taskTemplate?.findChildByName("rewards_list") != null
        ? this._taskTemplate.findChildByName("rewards_list").removeListItemAt(0)
        : null;
    this._unclaimedTasksView = new UnclaimedTasksView(this._controller, this._windowManager);
  }
  static {
    __name(this, "DailyTasksView");
  }
  static TITLE_UPDATE_INTERVAL_MS = 500;
  static DESKTOP_WINDOW_LAYER = 1;
  _window;
  _taskTemplate = null;
  _rewardTemplate = null;
  _taskViews = [];
  _lastTitleUpdateTime = 0;
  _unclaimedTasksView;
  _previewerDisposed = false;
  initialize() {
    for (let dailyTaskInfo of this._controller.tasks) this.taskAdded(dailyTaskInfo);
    this.taskAmountChanged();
  }
  show() {
    if (!(this._window == null || this._window.parent != null)) {
      this._windowManager.getDesktop(DailyTasksView.DESKTOP_WINDOW_LAYER)?.addChild(this._window);
    }
  }
  isShowing() {
    return this._window != null && this._window.parent != null;
  }
  hide() {
    if (!(this._window == null || this._window.parent == null)) {
      this._windowManager.getDesktop(DailyTasksView.DESKTOP_WINDOW_LAYER)?.removeChild(this._window);
    }
  }
  taskAmountChanged() {
    let hasUnclaimedTasks = (this._unclaimedTasksView?.taskViews.length ?? 0) > 0;
    if (this.extraCont != null) {
      this.extraCont.visible = hasUnclaimedTasks;
    }
    let listTop = hasUnclaimedTasks ? (this.extraCont?.height ?? 0) + (this.mainContainer?.spacing ?? 0) : 0;
    if (this.tasksList != null) {
      this.tasksList.y = listTop;
      this.tasksList.height =
        Math.min(Math.max(this._taskViews.length, 1), 4) * ((this.taskTemplate?.height ?? 0) + this.tasksList.spacing) -
        this.tasksList.spacing;
    }
    if (this.hcInfoBar != null) {
      this.hcInfoBar.y = listTop + (this.tasksList?.height ?? 0) + (this.mainContainer?.spacing ?? 0);
    }
    if (this._window != null) {
      this._window.height =
        33 +
        listTop +
        (this.tasksList?.height ?? 0) +
        (this.mainContainer?.spacing ?? 0) +
        (this.hcInfoBar?.height ?? 0) +
        (this.mainContainer?.spacing ?? 0);
      this._window.width = this.tasksList?.isScrollBarVisible
        ? this._window.limits.maxWidth
        : this._window.limits.minWidth;
    }
    if (this.extraCont != null && this._window != null) {
      this.extraCont.width = this._window.width;
    }
    if (this.hcInfoBar != null && this._window != null) {
      this.hcInfoBar.width = this._window.width;
    }
    this.setHcDoubleDuckets();
  }
  tasksCleared() {
    this.tasksList?.removeListItems();
    for (let taskView of this._taskViews) taskView.dispose();
    this._taskViews = [];
    this._unclaimedTasksView?.tasksCleared();
  }
  taskAdded(dailyTaskInfo) {
    if (dailyTaskInfo.isExpired) {
      this._unclaimedTasksView?.taskAdded(dailyTaskInfo);
      return;
    }
    let dailyTaskView = new DailyTaskView(dailyTaskInfo, this._controller);
    this._taskViews.push(dailyTaskView);
    this.tasksList?.addListItem(dailyTaskView.window);
  }
  taskUpdated(taskId) {
    let taskViewById = this.getTaskViewById(taskId);
    if (taskViewById == null) {
      this._unclaimedTasksView?.taskUpdated(taskId);
      return;
    }
    taskViewById.updateStatusAndRepeatsUI();
  }
  getTaskViewById(taskId) {
    return this._taskViews.find((taskView) => taskView.dailyTask.taskId === taskId) ?? null;
  }
  update(delta) {
    for (let taskView of this._taskViews) taskView.update(delta);
    let maxSecondsLeft = 0;
    for (let task of this._controller.tasks)
      if (task.secondsLeft > maxSecondsLeft) {
        maxSecondsLeft = task.secondsLeft;
      }
    let titleDue = getTimer() > this._lastTitleUpdateTime + DailyTasksView.TITLE_UPDATE_INTERVAL_MS;
    if (this.isShowing() && titleDue && this._window != null) {
      if (maxSecondsLeft > 0) {
        this._window.caption = `${this._controller.localizationManager.getLocalization("dailytasks.title")} - ${this._controller.localizationManager.getLocalizationWithParams("dailytasks.refreshes", "Refresh in %time", "time", FriendlyTime.getFriendlyTime(this._controller.localizationManager, maxSecondsLeft))}`;
      } else {
        this._window.caption = this._controller.localizationManager.getLocalization("dailytasks.title");
      }
      this._lastTitleUpdateTime = getTimer();
    }
    if (this._controller.tasks.length === 0 || maxSecondsLeft < -5) {
      this._controller.requestTasks();
    }
  }
  dispose() {
    if (!this._previewerDisposed) {
      this._unclaimedTasksView?.dispose();
      this._unclaimedTasksView = null;
      for (let taskView of this._taskViews) taskView.dispose();
      this._taskViews = [];
      this._taskTemplate = null;
      this._rewardTemplate = null;
      this.hide();
      this.closeButton?.removeEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
      this.unclaimedButton?.removeEventListener(WindowMouseEvent.CLICK, this.onUnclaimedTasksOpen);
      this.getHCButton?.removeEventListener(WindowMouseEvent.CLICK, this.onGetHcClicked);
      this._window?.dispose();
      this._window = null;
      this._previewerDisposed = true;
    }
  }
  get disposed() {
    return this._previewerDisposed;
  }
  get taskTemplate() {
    return this._taskTemplate;
  }
  get rewardTemplate() {
    return this._rewardTemplate;
  }
  onWindowClose = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.hide();
    }
  }, "onWindowClose");
  onUnclaimedTasksOpen = __name(() => {
    this._unclaimedTasksView?.show();
  }, "onUnclaimedTasksOpen");
  onGetHcClicked = __name(() => {
    this._controller.questEngine.catalog?.openCatalogPage(CatalogPageName.CATALOG_PAGE_CLUB, CatalogType.NORMAL);
  }, "onGetHcClicked");
  setHcDoubleDuckets() {
    let hasClub = this._controller.questEngine.sessionDataManager?.hasClub ?? false;
    if (this.hcDoubleDucketsInfoText != null) {
      this.hcDoubleDucketsInfoText.text = hasClub
        ? this._controller.localizationManager.getLocalization(
            "hc.has.double_duckets.info",
            "You get double duckets as you are an HC member!",
          )
        : this._controller.localizationManager.getLocalization(
            "hc.get.double_duckets.info",
            "Get HC membership to gain double duckets!",
          );
    }
    if (this.getHCButton != null) {
      this.getHCButton.visible = !hasClub;
    }
  }
  get closeButton() {
    return this._window?.findChildByName("header_button_close") ?? null;
  }
  get unclaimedButton() {
    return this._window?.findChildByName("unclaimed_btn");
  }
  get tasksList() {
    return this._window?.findChildByName("tasks_list");
  }
  get mainContainer() {
    return this._window?.findChildByName("main_cont");
  }
  get extraCont() {
    return this._window?.findChildByName("extra_cont");
  }
  get hcInfoBar() {
    return this._window?.findChildByName("hc_info_cont");
  }
  get hcDoubleDucketsInfoText() {
    return this._window?.findChildByName("hc_info_text");
  }
  get getHCButton() {
    return this._window?.findChildByName("get_hc_btn");
  }
};
