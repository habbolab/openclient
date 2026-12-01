var VariableManagementDetailController = class extends Component {
  static {
    __name(this, "VariableManagementDetailController");
  }
  _roomEvents;
  _previewerDisposed = false;
  _messageEvents;
  _view = null;
  _data = null;
  _variablesById = Object.create(null);
  constructor(e, t, r = 0, a = null) {
    super(t, r, a);
    this._roomEvents = e;
    this._messageEvents = [
      new WiredUserPermanentVariablesEvent((s) => this.onUserPermanentVariables(s)),
      new WiredSetUserPermanentVariableResultEvent((s) => this.onGetResult(s)),
    ];
    for (let s of this._messageEvents) this.addMessageEvent(s);
  }
  get dependencies() {
    let e = __name((r) => this.roomEventHandler(r), "roomEventHandlerCallback");
    let t = __name((r) => this.roomSessionEventHandler(r), "roomSessionEventHandlerCallback");
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (r) => {
          this._communicationManager = r;
        },
        true,
      ),
      new ComponentDependency(new IIDSessionDataManager(), (r) => {
        this._sessionDataManager = r;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (r) => {
        this._windowManager = r;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (r) => {
        this._localizationManager = r;
      }),
      new ComponentDependency(
        new IIDRoomEngine(),
        (r) => {
          this._roomEngine = r;
        },
        false,
        [{ type: RoomEngineEvent.ROOM_DISPOSED, callback: e }],
      ),
      new ComponentDependency(new IIDHabboRoomSessionManager(), null, false, [
        { type: RoomSessionEvent.STARTED, callback: t },
      ]),
    ]);
  }
  get disposed() {
    return this._previewerDisposed;
  }
  get localizationManager() {
    return this._localizationManager;
  }
  get data() {
    return this._data;
  }
  get view() {
    return this._view;
  }
  get roomEvents() {
    return this._roomEvents;
  }
  get variablesById() {
    return this._variablesById;
  }
  send(e) {
    this._communicationManager.connection.send(e);
  }
  addMessageEvent(e) {
    if (this._communicationManager != null) {
      this._communicationManager.addHabboConnectionMessageEvent(e);
    }
  }
  removeMessageEvent(e) {
    if (this._communicationManager != null) {
      this._communicationManager.removeHabboConnectionMessageEvent(e);
    }
  }
  dispose() {
    if (!this._previewerDisposed) {
      this._view?.dispose();
      this._view = null;
      for (let e of this._messageEvents ?? []) this.removeMessageEvent(e);
      this._messageEvents = null;
      this._data = null;
      this._variablesById = null;
      this._communicationManager = null;
      this._localizationManager = null;
      this._sessionDataManager = null;
      this._windowManager = null;
      this._roomEngine = null;
      this._roomEvents = null;
      this._previewerDisposed = true;
      super.dispose();
    }
  }
  onUserPermanentVariables(e) {
    let t = ClassUtils.getParserAs(e, WiredUserPermanentVariablesMessageParser);
    if (t == null) return;
    let r = t.list;
    if (r != null) {
      this._roomEvents.variablesSynchronizer.getAllVariables((a) => this.initializeData(a, r));
    }
  }
  initializeData(e, t) {
    this._data = t;
    this._variablesById = Object.create(null);
    for (let r of e) this._variablesById[r.variableId] = r;
    this.dataIsReady();
  }
  dataIsReady() {
    if (this._view == null) {
      this._view = new VariableManagementDetailView(this, this._windowManager);
    }
    this._view.displayNewData();
    if (!this._view.isShowing()) {
      this._view.show();
    }
  }
  onGetResult(e) {
    let t = ClassUtils.getParserAs(e, WiredSetUserPermanentVariableResultMessageParser);
    if (t != null) {
      if (!t.success) {
        this._roomEvents.notifications.addItem(
          "${wiredmenu.variable_management_detail.notification.modification_failed}",
          NotificationType.WIRED,
        );
      }
    }
  }
  roomSessionEventHandler = __name((e) => {}, "roomSessionEventHandler");
  roomEventHandler = __name((e) => {
    if (this._roomEngine != null && e.type === RoomEngineEvent.ROOM_DISPOSED) {
      this._view?.hide();
    }
  }, "roomEventHandler");
};
