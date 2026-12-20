var WiredTransactionDetailsController = class extends Component {
  static {
    __name(this, "WiredTransactionDetailsController");
  }
  _roomEvents;
  _previewerDisposed = false;
  _messageEvents;
  _view = null;
  _details = null;
  constructor(roomEvents, context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this._roomEvents = roomEvents;
    this._messageEvents = [new WiredTransactionLogDetailsMessageEvent((event) => this.onTransactionDetails(event))];
    for (let messageEvent of this._messageEvents) this.addMessageEvent(messageEvent);
  }
  get dependencies() {
    let roomEventCallback = __name(
      (roomEngineEvent) => this.roomEventHandler(roomEngineEvent),
      "roomEventHandlerCallback",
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
        [{ type: RoomEngineEvent.ROOM_DISPOSED, callback: roomEventCallback }],
      ),
    ]);
  }
  get disposed() {
    return this._previewerDisposed;
  }
  get localizationManager() {
    return this._localizationManager;
  }
  get sessionDataManager() {
    return this._sessionDataManager;
  }
  get details() {
    return this._details;
  }
  get view() {
    return this._view;
  }
  send(messageComposer) {
    this._communicationManager?.connection.send(messageComposer);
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
      this._details = null;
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
  onTransactionDetails(wiredTransactionLogDetailsMessageEvent) {
    let parser = wiredTransactionLogDetailsMessageEvent.getParser();
    this._details = parser.details;
    if (this._view == null) {
      this._view = new WiredTransactionDetailsView(this, this._windowManager);
    }
    this._view.updateUI();
    if (!this._view.isShowing()) {
      this._view.show();
    }
  }
  roomEventHandler = __name((roomEngineEvent) => {
    if (this._roomEngine != null && roomEngineEvent.type === RoomEngineEvent.ROOM_DISPOSED) {
      this._view?.hide();
    }
  }, "roomEventHandler");
};
