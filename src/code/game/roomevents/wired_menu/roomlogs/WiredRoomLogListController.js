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
  constructor(roomEvents, context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this._roomEvents = roomEvents;
    this._messageEvents = [new WiredRoomLogsEvent((event) => this.onGetPage(event))];
    for (let messageEvent of this._messageEvents) this.addMessageEvent(messageEvent);
  }
  get dependencies() {
    let roomEventCallback = __name((event) => this.roomEventHandler(event), "roomEventHandlerCallback");
    let roomSessionEventCallback = __name(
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
        [{ type: RoomEngineEvent.ROOM_DISPOSED, callback: roomEventCallback }],
      ),
      new ComponentDependency(new IIDHabboRoomSessionManager(), null, false, [
        { type: RoomSessionEvent.STARTED, callback: roomSessionEventCallback },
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
  send(wiredGetRoomLogsComposer, isAutomatic = false) {
    if (!isAutomatic) {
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
      for (let messageEvent of this._messageEvents ?? []) this.removeMessageEvent(messageEvent);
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
  roomSessionEventHandler = __name((event) => {}, "roomSessionEventHandler");
  roomEventHandler = __name((event) => {
    if (this._roomEngine != null && event.type === RoomEngineEvent.ROOM_DISPOSED) {
      this._view?.hide();
    }
  }, "roomEventHandler");
};
