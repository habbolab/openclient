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
  constructor(roomEvents, t, r = 0, assetLibraryCollection = null) {
    super(t, r, assetLibraryCollection);
    this._roomEvents = roomEvents;
    this._messageEvents = [new WiredUserVariablesListEvent((event) => this.onGetPage(event))];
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
      for (let e of this._messageEvents ?? []) this.removeMessageEvent(e);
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
    let t = ClassUtils.getParserAs(wiredUserVariablesListEvent, WiredUserVariablesListMessageParser);
    if (t == null) return;
    let page = t.page;
    if (!(page == null || page.amount !== VariableManagementConfig.PAGE_SIZE)) {
      this._roomEvents.variablesSynchronizer.getAllVariables((a) => this.initializeData(a, page));
    }
  }
  initializeData(e, page) {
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
  roomSessionEventHandler = __name((e) => {}, "roomSessionEventHandler");
  roomEventHandler = __name((e) => {
    if (this._roomEngine != null && e.type === RoomEngineEvent.ROOM_DISPOSED) {
      this._view?.hide();
    }
  }, "roomEventHandler");
};
