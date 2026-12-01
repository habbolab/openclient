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
  constructor(e, t, r = 0, a = null) {
    super(t, r, a);
    this._roomEvents = e;
    this._messageEvents = [new WiredUserVariablesListEvent((s) => this.onGetPage(s))];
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
  onGetPage(e) {
    let t = ClassUtils.getParserAs(e, WiredUserVariablesListMessageParser);
    if (t == null) return;
    let r = t.page;
    if (!(r == null || r.amount !== VariableManagementConfig.PAGE_SIZE)) {
      this._roomEvents.variablesSynchronizer.getAllVariables((a) => this.initializeData(a, r));
    }
  }
  initializeData(e, t) {
    let r = this._roomEvents.variablesSynchronizer.getCachedVariableById(t.variableId);
    if (r != null) {
      this._page = t;
      this._variable = r;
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
