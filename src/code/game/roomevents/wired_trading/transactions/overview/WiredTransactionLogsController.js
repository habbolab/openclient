var WiredTransactionLogsController = class WiredTransactionLogsController extends Component {
  static {
    __name(this, "WiredTransactionLogsController");
  }
  static TRANSACTIONS_PREVIEW_AMOUNT = 10;
  _roomEvents;
  _previewerDisposed = false;
  _messageEvents;
  _view = null;
  _logs = null;
  constructor(roomEvents, t, r = 0, assetLibraryCollection = null) {
    super(t, r, assetLibraryCollection);
    this._roomEvents = roomEvents;
    this._messageEvents = [new WiredTransactionLogListMessageEvent((event) => this.onLogList(event))];
    for (let s of this._messageEvents) this.addMessageEvent(s);
  }
  get dependencies() {
    let e = __name((t) => this.roomEventHandler(t), "roomEventHandlerCallback");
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
    ]);
  }
  get disposed() {
    return this._previewerDisposed;
  }
  get localizationManager() {
    return this._localizationManager;
  }
  get logs() {
    return this._logs;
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
      for (let e of this._messageEvents ?? []) this.removeMessageEvent(e);
      this._messageEvents = null;
      this._logs = null;
      this._communicationManager = null;
      this._localizationManager = null;
      this._windowManager = null;
      this._roomEngine = null;
      this._roomEvents = null;
      this._previewerDisposed = true;
      super.dispose();
    }
  }
  onLogList(wiredTransactionLogListMessageEvent) {
    let logs = wiredTransactionLogListMessageEvent.getParser().logs;
    if (
      logs != null &&
      logs.amount !== WiredTransactionLogsController.TRANSACTIONS_PREVIEW_AMOUNT &&
      logs.amount === TransactionConfig.PAGE_SIZE
    ) {
      this._logs = logs;
      if (this._view == null) {
        this._view = new WiredTransactionLogsView(this, this._windowManager);
      }
      this._view.displayNewPage();
      if (!this._view.isShowing()) {
        this._view.show();
      }
    }
  }
  roomEventHandler = __name((e) => {
    if (this._roomEngine != null && e.type === RoomEngineEvent.ROOM_DISPOSED) {
      this._view?.hide();
    }
  }, "roomEventHandler");
};
