var WiredTransactionDetailsController = class extends Component {
  static {
    __name(this, "WiredTransactionDetailsController");
  }
  _roomEvents;
  _previewerDisposed = false;
  _messageEvents;
  _view = null;
  _details = null;
  constructor(e, t, r = 0, a = null) {
    super(t, r, a);
    this._roomEvents = e;
    this._messageEvents = [new WiredTransactionLogDetailsMessageEvent((s) => this.onTransactionDetails(s))];
    for (let s of this._messageEvents) this.addMessageEvent(s);
  }
  get dependencies() {
    let e = __name((t) => this.roomEventHandler(t), "roomEventHandlerCallback");
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (t) => {
          this._communicationManager = t;
        },
        true,
      ),
      new ComponentDependency(new IIDSessionDataManager(), (t) => {
        this._sessionDataManager = t;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (t) => {
        this._windowManager = t;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (t) => {
        this._localizationManager = t;
      }),
      new ComponentDependency(
        new IIDRoomEngine(),
        (t) => {
          this._roomEngine = t;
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
  get sessionDataManager() {
    return this._sessionDataManager;
  }
  get details() {
    return this._details;
  }
  get view() {
    return this._view;
  }
  send(e) {
    this._communicationManager?.connection.send(e);
  }
  addMessageEvent(e) {
    this._communicationManager?.addHabboConnectionMessageEvent(e);
  }
  removeMessageEvent(e) {
    this._communicationManager?.removeHabboConnectionMessageEvent(e);
  }
  dispose() {
    if (!this._previewerDisposed) {
      this._view?.dispose();
      this._view = null;
      for (let e of this._messageEvents ?? []) this.removeMessageEvent(e);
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
  onTransactionDetails(e) {
    let t = e.getParser();
    this._details = t.details;
    if (this._view == null) {
      this._view = new WiredTransactionDetailsView(this, this._windowManager);
    }
    this._view.updateUI();
    if (!this._view.isShowing()) {
      this._view.show();
    }
  }
  roomEventHandler = __name((e) => {
    if (this._roomEngine != null && e.type === RoomEngineEvent.ROOM_DISPOSED) {
      this._view?.hide();
    }
  }, "roomEventHandler");
};
