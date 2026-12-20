var VariableManagementOverviewController = class extends Component {
  static {
    __name(this, "VariableManagementOverviewController");
  }
  _roomEvents;
  _previewerDisposed = false;
  _messageEvents;
  _view = null;
  _page = null;
  _variable = null;
  constructor(roomEvents, context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this._roomEvents = roomEvents;
    this._messageEvents = [new WiredUserVariablesListEvent((event) => this.onGetPage(event))];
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
  get page() {
    return this._page;
  }
  get variable() {
    return this._variable;
  }
  get view() {
    return this._view;
  }
  get roomEvents() {
    return this._roomEvents;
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
      this._page = null;
      this._variable = null;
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
  onGetPage(wiredUserVariablesListEvent) {
    let parser = ClassUtils.getParserAs(wiredUserVariablesListEvent, WiredUserVariablesListMessageParser);
    if (parser == null) return;
    let page = parser.page;
    if (!(page == null || page.amount !== VariableManagementConfig.PAGE_SIZE)) {
      this._roomEvents.variablesSynchronizer.getAllVariables((variables) => this.initializeData(variables, page));
    }
  }
  initializeData(variables, page) {
    let cachedVariableById = this._roomEvents.variablesSynchronizer.getCachedVariableById(page.variableId);
    if (cachedVariableById != null) {
      this._page = page;
      this._variable = cachedVariableById;
      this.dataIsReady();
    }
  }
  dataIsReady() {
    if (this._view == null) {
      this._view = new VariableManagementOverviewView(this, this._windowManager);
    }
    this._view.displayNewPage();
    if (!this._view.isShowing()) {
      this._view.show();
    }
  }
  roomSessionEventHandler = __name((event) => {}, "roomSessionEventHandler");
  roomEventHandler = __name((event) => {
    if (this._roomEngine != null && event.type === RoomEngineEvent.ROOM_DISPOSED) {
      this._view?.hide();
    }
  }, "roomEventHandler");
};
