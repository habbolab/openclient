var DailyTasksController = class DailyTasksController extends Component {
  constructor(t, r, a = 0, s = null) {
    super(r, a, s);
    this._questEngine = t;
    this._tasks = [];
    this._messageEvents = [
      new DailyTasksActiveListMessageEvent(this.onActiveDailyTasks),
      new DailyTasksTasksAddedMessageEvent(this.onTasksAdded),
      new DailyTasksTaskUpdateMessageEvent(this.onTaskUpdated),
    ];
    for (let o of this._messageEvents) this.addMessageEvent(o);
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
        (t) => {
          this._communicationManager = t;
        },
        true,
      ),
      new ComponentDependency(new IIDHabboWindowManager(), (t) => {
        this._windowManager = t;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (t) => {
        this._localizationManager = t;
      }),
    ]);
  }
  initComponent() {
    this.context.addLinkEventTracker?.(this);
  }
  get linkPattern() {
    return "dailytasks/";
  }
  linkReceived(t) {
    if (!this.isEnabled) return;
    let r = t.split("/");
    if (r.length >= 2 && r[1] === "open") {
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
  getTaskById(t) {
    return this._tasks.find((r) => r.taskId === t) ?? null;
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
  claimTask(t) {
    this.send(new ClaimDailyTaskComposer(t));
  }
  update(t) {
    this._view?.update(t);
  }
  send(t) {
    this._communicationManager?.connection.send(t);
  }
  addMessageEvent(t) {
    return this._communicationManager?.addHabboConnectionMessageEvent(t) ?? t;
  }
  removeMessageEvent(t) {
    this._communicationManager?.removeHabboConnectionMessageEvent(t);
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
      for (let t of this._messageEvents) this.removeMessageEvent(t);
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
  addTask(t) {
    if (this.getTaskById(t.taskId) == null) {
      if (t.secondsLeft < 0 && t.status === DailyTaskInfo.STATUS_COMPLETED) {
        this._expiredTasks.push(t);
      }
      this._tasks.push(t);
      this._view?.taskAdded(t);
    }
  }
  updateUnseenTasks() {
    let t = 0;
    for (let r of this._tasks)
      if (r.status === DailyTaskInfo.STATUS_COMPLETED) {
        t += 1;
      }
    this._questEngine.events.dispatchEvent?.(new UnseenDailyTasksCountUpdateEvent(t));
  }
  updateWindowDimensions() {
    this._view?.taskAmountChanged();
  }
  onActiveDailyTasks = __name((t) => {
    let r = ClassUtils.getParserAs(t, DailyTasksActiveListMessageParser);
    if (r != null) {
      this.clearTasks();
      for (let a of r.tasks ?? [])
        if (!a.isBonus) {
          this.addTask(a);
        }
      for (let a of r.tasks ?? [])
        if (a.isBonus) {
          this.addTask(a);
        }
      this.updateWindowDimensions();
      this.updateUnseenTasks();
    }
  }, "onActiveDailyTasks");
  onTasksAdded = __name((t) => {
    let r = ClassUtils.getParserAs(t, DailyTasksTasksAddedMessageParser);
    if (r != null) {
      for (let a of r.tasks ?? []) this.addTask(a);
      if ((r.tasks?.length ?? 0) > 0 && r.tasks?.[0]?.isBonus) {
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
  onTaskUpdated = __name((t) => {
    let r = ClassUtils.getParserAs(t, DailyTasksTaskUpdateMessageParser);
    if (r == null) return;
    let a = this.getTaskById(r.taskId);
    if (a == null) this.requestTasks();
    else {
      let s = a.status;
      a.repeats = r.repeats;
      a.status = r.status;
      this._view?.taskUpdated(a.taskId);
      if (s !== a.status) {
        if (a.status === DailyTaskInfo.STATUS_COMPLETED) {
          this._questEngine.notifications?.addItem(
            this._localizationManager?.getLocalization("dailytasks.completed.caption") ??
              "dailytasks.completed.caption",
            NotificationType.INFO,
            "icon_daily_tasks_png",
            "dailytasks/open",
          );
        } else {
          if (a.status === DailyTaskInfo.STATUS_CLAIMED) {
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
