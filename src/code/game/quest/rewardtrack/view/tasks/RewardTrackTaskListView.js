var RewardTrackTaskListView = class {
  constructor(controller, window, taskTemplate, attachWindow, track, theme) {
    this._controller = controller;
    this._window = window;
    this._taskTemplate = taskTemplate;
    this.attachWindow = attachWindow;
    this._track = track;
    this._theme = theme;
    this.getPremiumButton.addEventListener(WindowMouseEvent.CLICK, this.onGetPremiumClicked);
    this.initializeFilters();
    this.initializeTasks();
  }
  static {
    __name(this, "RewardTrackTaskListView");
  }
  _filter = RewardTrackTaskFilter.ALL;
  _filterButtons = [];
  _rowViews = [];
  _selectedTask = null;
  _shouldAnimate = false;
  _disposed = false;
  initializeFilters() {
    let e = this.tabSelection.removeListItemAt(0);
    let t = this.tabSelection.removeListItemAt(0);
    let r = this.tabSelection.removeListItemAt(0);
    this._filterButtons.push(
      new RewardTrackTaskFilterButtonView(
        e,
        RewardTrackTaskFilter.ALL,
        "reward_track.tasks.tab.all_tasks",
        this,
        this._theme,
      ),
    );
    this._filterButtons.push(
      new RewardTrackTaskFilterButtonView(
        t,
        RewardTrackTaskFilter.IN_PROGRESS,
        "reward_track.tasks.tab.in_progress",
        this,
        this._theme,
      ),
    );
    this._filterButtons.push(
      new RewardTrackTaskFilterButtonView(
        r,
        RewardTrackTaskFilter.COMPLETED,
        "reward_track.tasks.tab.completed",
        this,
        this._theme,
      ),
    );
    for (let a of this._filterButtons) this.tabSelection.addListItem(a.window);
    this.refreshFilterButtons();
  }
  initializeTasks() {
    for (let e of this._track.tasks)
      this._rowViews.push(new RewardTrackTaskRowView(this._taskTemplate, this._controller, this, e, this._theme));
    this.applyFilter();
    this.refresh(false);
  }
  setFilter(filter) {
    if (this._filter !== filter) {
      this._filter = filter;
      this.refreshFilterButtons();
      this.applyFilter();
    }
  }
  selectTask(selectedTask) {
    if (this._selectedTask !== null && this._selectedTask !== selectedTask) {
      let rowView = this.getRowView(this._selectedTask);
      if (rowView !== null) {
        rowView.setSelected(false);
      }
    }
    this._selectedTask = selectedTask;
    let rowView = this.getRowView(selectedTask);
    if (rowView !== null) {
      rowView.setSelected(true);
    }
    this.attachWindow.selectTask(selectedTask, this._shouldAnimate);
  }
  refresh(shouldAnimate) {
    this._shouldAnimate = shouldAnimate;
    this.refreshTasksCompletion();
    this.refreshPremiumInfo();
    for (let t of this._rowViews) t.refresh(shouldAnimate);
    if (this._selectedTask !== null) {
      this.attachWindow.refresh(shouldAnimate);
    }
    this.applyFilter();
  }
  taskProgressUpdated(rewardTrackTask, t, r, shouldAnimate) {
    this._shouldAnimate = shouldAnimate;
    let rowView = this.getRowView(rewardTrackTask);
    if (rowView !== null) {
      rowView.refresh(shouldAnimate);
    }
    if (r !== rewardTrackTask.isComplete) {
      this.refreshTasksCompletion();
    }
    if (this.hasFilterMembershipChanged(rewardTrackTask, t, r)) {
      this.applyFilter();
    }
    if (this._selectedTask === rewardTrackTask) {
      this.attachWindow.refresh(shouldAnimate);
    }
  }
  premiumUpdated() {
    this.refreshPremiumInfo();
  }
  update(e) {
    for (let t of this._rowViews) t.update(e);
    this.attachWindow.update(e);
  }
  applyFilter() {
    this.tasksList.removeListItems();
    let e = null;
    for (let t of this._rowViews)
      if (this.matchesFilter(t.task)) {
        this.tasksList.addListItem(t.window);
        if (e === null) {
          e = t.task;
        }
      }
    if (this._selectedTask === null || !this.matchesFilter(this._selectedTask)) {
      if (e !== null) {
        this.selectTask(e);
      } else {
        this.clearSelectedTask();
        this.attachWindow.clear();
      }
    }
  }
  clearSelectedTask() {
    if (this._selectedTask !== null) {
      let rowView = this.getRowView(this._selectedTask);
      if (rowView !== null) {
        rowView.setSelected(false);
      }
    }
    this._selectedTask = null;
  }
  matchesFilter(rewardTrackTask) {
    return this._filter === RewardTrackTaskFilter.IN_PROGRESS
      ? rewardTrackTask.hasProgress && !rewardTrackTask.isComplete
      : this._filter === RewardTrackTaskFilter.COMPLETED
        ? rewardTrackTask.isComplete
        : true;
  }
  hasFilterMembershipChanged(rewardTrackTask, t, r) {
    return this._filter === RewardTrackTaskFilter.IN_PROGRESS
      ? t !== rewardTrackTask.hasProgress || r !== rewardTrackTask.isComplete
      : this._filter === RewardTrackTaskFilter.COMPLETED
        ? r !== rewardTrackTask.isComplete
        : false;
  }
  getRowView(rewardTrackTask) {
    for (let t of this._rowViews) if (t.task === rewardTrackTask) return t;
    return null;
  }
  refreshTasksCompletion() {
    this.tasksCompletionText.text = this._controller.localizationManager.getLocalizationWithParams(
      "reward_track.tasks.progress",
      "",
      "progress",
      String(this._track.completedTaskCount),
      "total",
      String(this._track.totalTaskCount),
    );
  }
  refreshPremiumInfo() {
    this.rewardInfo.visible = !this._track.hasPremiumConfig || this._track.premium;
    this.rewardInfoNotPremium.visible = this._track.hasPremiumConfig && !this._track.premium;
  }
  refreshFilterButtons() {
    for (let e of this._filterButtons) e.setActive(e.window === this._filterButtons[this._filter].window);
  }
  onGetPremiumClicked = __name(() => {
    this._controller.openPremiumPurchaseConfirmation(this._track);
  }, "onGetPremiumClicked");
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.getPremiumButton.removeEventListener(WindowMouseEvent.CLICK, this.onGetPremiumClicked);
      this.tasksList.removeListItems();
      for (let e of this._rowViews) e.dispose();
      for (let e of this._filterButtons) e.dispose();
      this._rowViews = null;
      this._filterButtons = null;
      this._controller = null;
      this._window = null;
      this._taskTemplate = null;
      this.attachWindow = null;
      this._track = null;
      this._theme = null;
      this._selectedTask = null;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get tasksCompletionText() {
    return this._window.findChildByName("tasks_completion_txt");
  }
  get tabSelection() {
    return this._window.findChildByName("tab_selection");
  }
  get tasksList() {
    return this._window.findChildByName("tasks");
  }
  get rewardInfo() {
    return this._window.findChildByName("reward_info");
  }
  get rewardInfoNotPremium() {
    return this._window.findChildByName("reward_info_not_premium");
  }
  get getPremiumButton() {
    return this._window.findChildByName("get_premium_btn");
  }
};
