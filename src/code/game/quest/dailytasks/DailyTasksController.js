var DailyTasksController = class DailyTasksController extends Component {
  constructor(questEngine, context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this._questEngine = questEngine;
    this._tasks = [];
    this._messageEvents = [
      new DailyTasksActiveListMessageEvent(this.onActiveDailyTasks),
      new DailyTasksTasksAddedMessageEvent(this.onTasksAdded),
      new DailyTasksTaskUpdateMessageEvent(this.onTaskUpdated),
    ];
    for (let messageEvent of this._messageEvents) this.addMessageEvent(messageEvent);
  }
  static {
    __name(this, "DailyTasksController");
  }
  static REQUEST_TASKS_TIMEOUT_MS = 1e4;
  _view = null;
  _messageEvents = [];
  _tasks = [];
  _expiredTasks = [];
  _lastRequestTime = 0;
  _previewerDisposed = false;
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (communicationManager) => {
          this._communicationManager = communicationManager;
        },
        true,
      ),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localizationManager) => {
        this._localizationManager = localizationManager;
      }),
    ]);
  }
  initComponent() {
    this.context.addLinkEventTracker?.(this);
  }
  get linkPattern() {
    return "dailytasks/";
  }
  linkReceived(link) {
    if (!this.isEnabled) return;
    let parts = link.split("/");
    if (parts.length >= 2 && parts[1] === "open") {
      this.showView();
    }
  }
  toggleView() {
    if (this.isShowing()) {
      this.hideView();
    } else {
      this.showView();
    }
  }
  get isEnabled() {
    return this.getBoolean("dailytasks.enabled");
  }
  getTaskById(taskId) {
    return this._tasks.find((task) => task.taskId === taskId) ?? null;
  }
  get tasks() {
    return this._tasks;
  }
  requestTasks() {
    if (!(getTimer() <= this._lastRequestTime + DailyTasksController.REQUEST_TASKS_TIMEOUT_MS)) {
      this._lastRequestTime = getTimer();
      this.send(new GetDailyTasksComposer());
    }
  }
  claimTask(taskId) {
    this.send(new ClaimDailyTaskComposer(taskId));
  }
  update(delta) {
    this._view?.update(delta);
  }
  send(messageComposer) {
    this._communicationManager?.connection.send(messageComposer);
  }
  addMessageEvent(messageEvent) {
    return this._communicationManager?.addHabboConnectionMessageEvent(messageEvent) ?? messageEvent;
  }
  removeMessageEvent(messageEvent) {
    this._communicationManager?.removeHabboConnectionMessageEvent(messageEvent);
  }
  get localizationManager() {
    return this._localizationManager;
  }
  get windowManager() {
    return this._windowManager;
  }
  get questEngine() {
    return this._questEngine;
  }
  get view() {
    return this._view;
  }
  dispose() {
    if (!this._previewerDisposed) {
      this._previewerDisposed = true;
      this._view?.dispose();
      this._view = null;
      for (let messageEvent of this._messageEvents) this.removeMessageEvent(messageEvent);
      this._messageEvents = [];
      this._communicationManager = null;
      this._windowManager = null;
      this._localizationManager = null;
      super.dispose();
    }
  }
  get disposed() {
    return this._previewerDisposed;
  }
  showView() {
    if (this.isEnabled) {
      if (!this.viewExists() && this._windowManager != null) {
        this._view = new DailyTasksView(this, this._windowManager);
        this._view.initialize();
      }
      this._view?.show();
    }
  }
  hideView() {
    this._view?.hide();
  }
  isShowing() {
    return this.viewExists() && (this._view?.isShowing() ?? false);
  }
  viewExists() {
    return this._view != null && !this._view.disposed;
  }
  clearTasks() {
    this._tasks = [];
    this._expiredTasks = [];
    this._view?.tasksCleared();
  }
  addTask(dailyTaskInfo) {
    if (this.getTaskById(dailyTaskInfo.taskId) == null) {
      if (dailyTaskInfo.secondsLeft < 0 && dailyTaskInfo.status === DailyTaskInfo.STATUS_COMPLETED) {
        this._expiredTasks.push(dailyTaskInfo);
      }
      this._tasks.push(dailyTaskInfo);
      this._view?.taskAdded(dailyTaskInfo);
    }
  }
  updateUnseenTasks() {
    let count = 0;
    for (let task of this._tasks)
      if (task.status === DailyTaskInfo.STATUS_COMPLETED) {
        count += 1;
      }
    this._questEngine.events.dispatchEvent?.(new UnseenDailyTasksCountUpdateEvent(count));
  }
  updateWindowDimensions() {
    this._view?.taskAmountChanged();
  }
  onActiveDailyTasks = __name((event) => {
    let parser = ClassUtils.getParserAs(event, DailyTasksActiveListMessageParser);
    if (parser != null) {
      this.clearTasks();
      for (let task of parser.tasks ?? [])
        if (!task.isBonus) {
          this.addTask(task);
        }
      for (let bonusTask of parser.tasks ?? [])
        if (bonusTask.isBonus) {
          this.addTask(bonusTask);
        }
      this.updateWindowDimensions();
      this.updateUnseenTasks();
    }
  }, "onActiveDailyTasks");
  onTasksAdded = __name((event) => {
    let parser = ClassUtils.getParserAs(event, DailyTasksTasksAddedMessageParser);
    if (parser != null) {
      for (let task of parser.tasks ?? []) this.addTask(task);
      if ((parser.tasks?.length ?? 0) > 0 && parser.tasks?.[0]?.isBonus) {
        this._questEngine.notifications?.addItem(
          this._localizationManager?.getLocalization("dailytasks.bonus_available") ?? "dailytasks.bonus_available",
          NotificationType.INFO,
          "icon_daily_tasks_png",
          "dailytasks/open",
        );
      }
      this.updateWindowDimensions();
      this.updateUnseenTasks();
    }
  }, "onTasksAdded");
  onTaskUpdated = __name((event) => {
    let parser = ClassUtils.getParserAs(event, DailyTasksTaskUpdateMessageParser);
    if (parser == null) return;
    let taskById = this.getTaskById(parser.taskId);
    if (taskById == null) this.requestTasks();
    else {
      let status = taskById.status;
      taskById.repeats = parser.repeats;
      taskById.status = parser.status;
      this._view?.taskUpdated(taskById.taskId);
      if (status !== taskById.status) {
        if (taskById.status === DailyTaskInfo.STATUS_COMPLETED) {
          this._questEngine.notifications?.addItem(
            this._localizationManager?.getLocalization("dailytasks.completed.caption") ??
              "dailytasks.completed.caption",
            NotificationType.INFO,
            "icon_daily_tasks_png",
            "dailytasks/open",
          );
        } else {
          if (taskById.status === DailyTaskInfo.STATUS_CLAIMED) {
            this._questEngine.notifications?.addItem(
              this._localizationManager?.getLocalization("dailytasks.claimed.caption") ?? "dailytasks.claimed.caption",
              NotificationType.INFO,
              "icon_daily_tasks_png",
              "dailytasks/open",
            );
          }
        }
      }
    }
    this.updateUnseenTasks();
  }, "onTaskUpdated");
};
