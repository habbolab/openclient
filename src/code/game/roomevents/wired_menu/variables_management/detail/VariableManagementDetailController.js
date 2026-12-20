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
  constructor(roomEvents, context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this._roomEvents = roomEvents;
    this._messageEvents = [
      new WiredUserPermanentVariablesEvent((event) => this.onUserPermanentVariables(event)),
      new WiredSetUserPermanentVariableResultEvent((event) => this.onGetResult(event)),
    ];
    for (let messageEvent of this._messageEvents) this.addMessageEvent(messageEvent);
  }
  get dependencies() {
    let roomDisposedCallback = __name((event) => this.roomEventHandler(event), "roomEventHandlerCallback");
    let sessionStartedCallback = __name(
      (event) => this.roomSessionEventHandler(event),
      "roomSessionEventHandlerCallback",
    );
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
        [{ type: RoomEngineEvent.ROOM_DISPOSED, callback: roomDisposedCallback }],
      ),
      new ComponentDependency(new IIDHabboRoomSessionManager(), null, false, [
        { type: RoomSessionEvent.STARTED, callback: sessionStartedCallback },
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
      for (let messageEvent of this._messageEvents ?? []) this.removeMessageEvent(messageEvent);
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
    let parser = ClassUtils.getParserAs(event, WiredUserPermanentVariablesMessageParser);
    if (parser == null) return;
    let list = parser.list;
    if (list != null) {
      this._roomEvents.variablesSynchronizer.getAllVariables((variables) => this.initializeData(variables, list));
    }
  }
  initializeData(variables, data) {
    this._data = data;
    this._variablesById = Object.create(null);
    for (let variable of variables) this._variablesById[variable.variableId] = variable;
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
    let parser = ClassUtils.getParserAs(
      wiredSetUserPermanentVariableResultEvent,
      WiredSetUserPermanentVariableResultMessageParser,
    );
    if (parser != null) {
      if (!parser.success) {
        this._roomEvents.notifications.addItem(
          "${wiredmenu.variable_management_detail.notification.modification_failed}",
          NotificationType.WIRED,
        );
      }
    }
  }
  roomSessionEventHandler = __name((event) => {}, "roomSessionEventHandler");
  roomEventHandler = __name((event) => {
    if (this._roomEngine != null && event.type === RoomEngineEvent.ROOM_DISPOSED) {
      this._view?.hide();
    }
  }, "roomEventHandler");
};
