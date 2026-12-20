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
  constructor(roomEvents, t, r = 0, assetLibraryCollection = null) {
    super(t, r, assetLibraryCollection);
    this._roomEvents = roomEvents;
    this._messageEvents = [
      new WiredUserPermanentVariablesEvent((event) => this.onUserPermanentVariables(event)),
      new WiredSetUserPermanentVariableResultEvent((event) => this.onGetResult(event)),
    ];
    for (let s of this._messageEvents) this.addMessageEvent(s);
  }
  get dependencies() {
    let e = __name((r) => this.roomEventHandler(r), "roomEventHandlerCallback");
    let t = __name((r) => this.roomSessionEventHandler(r), "roomSessionEventHandlerCallback");
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (communicationManager) => {
          this._communicationManager = communicationManager;
        },
        true,
      ),
      new ComponentDependency(new IIDSessionDataManager(), (sessionDataManager) => {
        this._sessionDataManager = sessionDataManager;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localizationManager) => {
        this._localizationManager = localizationManager;
      }),
      new ComponentDependency(
        new IIDRoomEngine(),
        (roomEngine) => {
          this._roomEngine = roomEngine;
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
  send(messageComposer) {
    this._communicationManager.connection.send(messageComposer);
  }
  addMessageEvent(messageEvent) {
    if (this._communicationManager != null) {
      this._communicationManager.addHabboConnectionMessageEvent(messageEvent);
    }
  }
  removeMessageEvent(messageEvent) {
    if (this._communicationManager != null) {
      this._communicationManager.removeHabboConnectionMessageEvent(messageEvent);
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
  onUserPermanentVariables(event) {
    let t = ClassUtils.getParserAs(event, WiredUserPermanentVariablesMessageParser);
    if (t == null) return;
    let list = t.list;
    if (list != null) {
      this._roomEvents.variablesSynchronizer.getAllVariables((a) => this.initializeData(a, list));
    }
  }
  initializeData(e, data) {
    this._data = data;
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
  onGetResult(wiredSetUserPermanentVariableResultEvent) {
    let t = ClassUtils.getParserAs(
      wiredSetUserPermanentVariableResultEvent,
      WiredSetUserPermanentVariableResultMessageParser,
    );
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
