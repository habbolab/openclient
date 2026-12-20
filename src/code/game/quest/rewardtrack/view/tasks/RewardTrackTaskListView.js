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
    let allTab = this.tabSelection.removeListItemAt(0);
    let inProgressTab = this.tabSelection.removeListItemAt(0);
    let completedTab = this.tabSelection.removeListItemAt(0);
    this._filterButtons.push(
      new RewardTrackTaskFilterButtonView(
        allTab,
        RewardTrackTaskFilter.ALL,
        "reward_track.tasks.tab.all_tasks",
        this,
        this._theme,
      ),
    );
    this._filterButtons.push(
      new RewardTrackTaskFilterButtonView(
        inProgressTab,
        RewardTrackTaskFilter.IN_PROGRESS,
        "reward_track.tasks.tab.in_progress",
        this,
        this._theme,
      ),
    );
    this._filterButtons.push(
      new RewardTrackTaskFilterButtonView(
        completedTab,
        RewardTrackTaskFilter.COMPLETED,
        "reward_track.tasks.tab.completed",
        this,
        this._theme,
      ),
    );
    for (let filterButton of this._filterButtons) this.tabSelection.addListItem(filterButton.window);
    this.refreshFilterButtons();
  }
  initializeTasks() {
    for (let task of this._track.tasks)
      this._rowViews.push(new RewardTrackTaskRowView(this._taskTemplate, this._controller, this, task, this._theme));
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
    for (let rowView of this._rowViews) rowView.refresh(shouldAnimate);
    if (this._selectedTask !== null) {
      this.attachWindow.refresh(shouldAnimate);
    }
    this.applyFilter();
  }
  taskProgressUpdated(rewardTrackTask, hadProgress, wasComplete, shouldAnimate) {
    this._shouldAnimate = shouldAnimate;
    let rowView = this.getRowView(rewardTrackTask);
    if (rowView !== null) {
      rowView.refresh(shouldAnimate);
    }
    if (wasComplete !== rewardTrackTask.isComplete) {
      this.refreshTasksCompletion();
    }
    if (this.hasFilterMembershipChanged(rewardTrackTask, hadProgress, wasComplete)) {
      this.applyFilter();
    }
    if (this._selectedTask === rewardTrackTask) {
      this.attachWindow.refresh(shouldAnimate);
    }
  }
  premiumUpdated() {
    this.refreshPremiumInfo();
  }
  update(deltaMs) {
    for (let rowView of this._rowViews) rowView.update(deltaMs);
    this.attachWindow.update(deltaMs);
  }
  applyFilter() {
    this.tasksList.removeListItems();
    let firstTask = null;
    for (let rowView of this._rowViews)
      if (this.matchesFilter(rowView.task)) {
        this.tasksList.addListItem(rowView.window);
        if (firstTask === null) {
          firstTask = rowView.task;
        }
      }
    if (this._selectedTask === null || !this.matchesFilter(this._selectedTask)) {
      if (firstTask !== null) {
        this.selectTask(firstTask);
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
  hasFilterMembershipChanged(rewardTrackTask, hadProgress, wasComplete) {
    return this._filter === RewardTrackTaskFilter.IN_PROGRESS
      ? hadProgress !== rewardTrackTask.hasProgress || wasComplete !== rewardTrackTask.isComplete
      : this._filter === RewardTrackTaskFilter.COMPLETED
        ? wasComplete !== rewardTrackTask.isComplete
        : false;
  }
  getRowView(rewardTrackTask) {
    for (let rowView of this._rowViews) if (rowView.task === rewardTrackTask) return rowView;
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
    for (let filterButton of this._filterButtons)
      filterButton.setActive(filterButton.window === this._filterButtons[this._filter].window);
  }
  onGetPremiumClicked = __name(() => {
    this._controller.openPremiumPurchaseConfirmation(this._track);
  }, "onGetPremiumClicked");
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.getPremiumButton.removeEventListener(WindowMouseEvent.CLICK, this.onGetPremiumClicked);
      this.tasksList.removeListItems();
      for (let rowView of this._rowViews) rowView.dispose();
      for (let filterButton of this._filterButtons) filterButton.dispose();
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
