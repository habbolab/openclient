var WiredRoomLogListController = class extends Component {
  static {
    __name(this, "WiredRoomLogListController");
  }
  _roomEvents;
  _previewerDisposed = false;
  _messageEvents;
  _view = null;
  _page = null;
  _userRequestPending = false;
  constructor(roomEvents, t, r = 0, assetLibraryCollection = null) {
    super(t, r, assetLibraryCollection);
    this._roomEvents = roomEvents;
    this._messageEvents = [new WiredRoomLogsEvent((event) => this.onGetPage(event))];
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
  get view() {
    return this._view;
  }
  get roomEvents() {
    return this._roomEvents;
  }
  send(wiredGetRoomLogsComposer, t = false) {
    if (!t) {
      this._userRequestPending = true;
    }
    this._communicationManager?.connection.send(wiredGetRoomLogsComposer);
  }
  addMessageEvent(messageEvent) {
    this._communicationManager?.addHabboConnectionMessageEvent(messageEvent);
  }
  removeMessageEvent(messageEvent) {
    this._communicationManager?.removeHabboConnectionMessageEvent(messageEvent);
  }
  dispose() {
    if (!this._previewerDisposed) {
      this._view?.dispose();
      this._view = null;
      for (let e of this._messageEvents ?? []) this.removeMessageEvent(e);
      this._messageEvents = null;
      this._page = null;
      this._communicationManager = null;
      this._localizationManager = null;
      this._windowManager = null;
      this._roomEngine = null;
      this._roomEvents = null;
      this._previewerDisposed = true;
      super.dispose();
    }
  }
  onGetPage(wiredRoomLogsEvent) {
    let parser = wiredRoomLogsEvent.getParser();
    if (parser.page?.amount === WiredRoomLogsConfig.PAGE_SIZE) {
      if (!((this._view == null || !this._view.isShowing()) && !this._userRequestPending)) {
        this._page = parser.page;
        if (this._view == null) {
          this._view = new WiredRoomLogListView(this, this._windowManager);
        }
        this._view.displayNewPage(!this._userRequestPending);
        if (!this._view.isShowing()) {
          this._view.show();
        }
        this._userRequestPending = false;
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
