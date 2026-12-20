var UnclaimedTasksView = class {
  constructor(controller, windowManager) {
    this._controller = controller;
    this._windowManager = windowManager;
    this._window = this._windowManager.buildFromXML(
      this._controller.assets.getAssetByName("dailytasks_unclaimed_xml")?.content,
    );
    this.closeButton?.addEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
    this.show();
    this.hide();
    if (this.tasksList != null) {
      this.tasksList.autoHideScrollBar = false;
    }
  }
  static {
    __name(this, "UnclaimedTasksView");
  }
  _window;
  _taskViews = [];
  _disposed = false;
  tasksCleared() {
    this.tasksList?.removeListItems();
    for (let taskView of this._taskViews) taskView.dispose();
    this._taskViews = [];
  }
  taskAdded(dailyTaskInfo) {
    let dailyTaskView = new DailyTaskView(dailyTaskInfo, this._controller);
    this._taskViews.push(dailyTaskView);
    this.tasksList?.addListItem(dailyTaskView.window);
  }
  taskUpdated(taskId) {
    this.getTaskViewById(taskId)?.updateStatusAndRepeatsUI();
  }
  getTaskViewById(taskId) {
    return this._taskViews.find((taskView) => taskView.dailyTask.taskId === taskId) ?? null;
  }
  show() {
    if (this._window != null) {
      this._window.x = Math.max(this._window.x, 0);
      this._window.y = Math.max(this._window.y, 0);
      if (this._window.parent == null) {
        this._windowManager.getDesktop(DailyTasksView.DESKTOP_WINDOW_LAYER)?.addChild(this._window);
      }
      this._window.activate();
    }
  }
  hide() {
    if (!(this._window == null || this._window.parent == null)) {
      this._windowManager.getDesktop(DailyTasksView.DESKTOP_WINDOW_LAYER)?.removeChild(this._window);
    }
  }
  get taskViews() {
    return this._taskViews;
  }
  dispose() {
    if (!this._disposed) {
      for (let taskView of this._taskViews) taskView.dispose();
      this._taskViews = [];
      this.hide();
      this.closeButton?.removeEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
      this._window?.dispose();
      this._window = null;
      this._windowManager = null;
      this._controller = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  onWindowClose = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.hide();
    }
  }, "onWindowClose");
  get closeButton() {
    return this._window?.findChildByName("header_button_close") ?? null;
  }
  get tasksList() {
    return this._window?.findChildByName("tasks_list");
  }
};
