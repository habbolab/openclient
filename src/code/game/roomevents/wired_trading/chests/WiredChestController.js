var WiredChestController = class WiredChestController extends Component {
  static {
    __name(this, "WiredChestController");
  }
  static STATUS_CLOSED = 0;
  static STATUS_OPENING = 1;
  static STATUS_OPEN = 2;
  _roomEvents;
  _previewerDisposed = false;
  _status = WiredChestController.STATUS_CLOSED;
  _subControllers;
  _requestedChestId = 0;
  _activeChestId = 0;
  _messageEvents;
  constructor(e, r, t = 0, i = null) {
    super(r, t, i);
    this._roomEvents = e;
    this._status = WiredChestController.STATUS_CLOSED;
    this._messageEvents = [new OpenChestMessageEvent((s) => this.onOpenChest(s))];
    for (let s of this._messageEvents) this.addMessageEvent(s);
    this._subControllers = [new FurniChestSubController(this), new CoinChestSubController(this)];
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (e) => {
          this._communicationManager = e;
        },
        true,
      ),
      new ComponentDependency(new IIDSessionDataManager(), (e) => {
        this._sessionDataManager = e;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (e) => {
        this.setWindowManager(e);
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (e) => {
        this._localizationManager = e;
      }),
      new ComponentDependency(new IIDHabboCatalog(), (e) => {
        this._catalog = e;
      }),
      new ComponentDependency(
        new IIDRoomEngine(),
        (e) => {
          this._roomEngine = e;
        },
        false,
        [
          { type: RoomEngineEvent.ROOM_DISPOSED, callback: __name((e) => this.roomEventHandler(e), "callback") },
          {
            type: RoomEngineObjectEvent.REMOVED,
            callback: __name((e) => this.roomObjectRemovedHandler(e), "callback"),
          },
          {
            type: RoomEngineObjectEvent.UPDATED,
            callback: __name((e) => this.roomObjectUpdatedHandler(e), "callback"),
          },
        ],
      ),
      new ComponentDependency(new IIDHabboRoomSessionManager(), null, false, [
        { type: RoomSessionEvent.STARTED, callback: __name((e) => this.roomSessionEventHandler(e), "callback") },
      ]),
    ]);
  }
  setWindowManager(e) {
    this._windowManager = e;
    if (e != null) {
      this._chestWrapperView = new WiredChestWrapperView(this, e);
    }
  }
  onOpenChest(e) {
    let r = ClassUtils.getParserAs(e, OpenChestMessageParser);
    if (r != null) {
      this.open(r.chestId);
    }
  }
  open(e) {
    this._requestedChestId = e;
    this._communicationManager.connection?.send(new OpenChestAndGetContentsMessageComposer(e));
  }
  close() {
    this._chestWrapperView.hide();
    this.setClosedStatus();
  }
  setClosedStatus() {
    // patch 062-close-only-an-open-chest
    if (this._activeChestId) {
      // end patch 062-close-only-an-open-chest
      this._communicationManager.connection?.send(new CloseChestMessageComposer(this._activeChestId));
    }
    this._activeChestId = 0;
    this._status = WiredChestController.STATUS_CLOSED;
  }
  setOpeningStatus(e) {
    this._requestedChestId = 0;
    this._activeChestId = e;
    this._status = WiredChestController.STATUS_OPENING;
  }
  setOpenStatus(e, r) {
    this._requestedChestId = 0;
    this._activeChestId = e;
    this._status = WiredChestController.STATUS_OPEN;
    let t = this._roomEngine.getRoomObject(
      this._roomEngine.activeRoomId,
      this._activeChestId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    if (t == null || t.getModel() == null) {
      this._chestWrapperView.hide();
      return;
    }
    let s =
      t.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_OWNER_ID) === this._roomEvents.sessionDataManager.userId;
    let o = this._roomEvents.roomSession.isRoomOwner;
    this._chestWrapperView.show(r, t, this._activeChestId, s, o);
  }
  get status() {
    return this._status;
  }
  get chestWrapperView() {
    return this._chestWrapperView;
  }
  roomObjectRemovedHandler = __name((e) => {
    let r = Number(e.objectId);
    let t = Number(e.category);
    if (
      r === this._chestWrapperView.viewingChestId &&
      this._status === WiredChestController.STATUS_OPEN &&
      t === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
    ) {
      this._chestWrapperView.hide();
    }
  }, "roomObjectRemovedHandler");
  roomObjectUpdatedHandler = __name((e) => {
    let r = Number(e.objectId);
    let t = Number(e.category);
    if (
      r === this._chestWrapperView.viewingChestId &&
      this._status === WiredChestController.STATUS_OPEN &&
      t === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
    ) {
      this._chestWrapperView.viewingChestUpdated();
    }
  }, "roomObjectUpdatedHandler");
  get activeChestId() {
    return this._activeChestId;
  }
  get requestedChestId() {
    return this._requestedChestId;
  }
  addMessageEvent(e) {
    this._communicationManager?.addHabboConnectionMessageEvent(e);
  }
  removeMessageEvent(e) {
    this._communicationManager?.removeHabboConnectionMessageEvent(e);
  }
  roomEventHandler = __name((e) => {
    if (e.type === RoomEngineEvent.ROOM_DISPOSED) {
      this._chestWrapperView?.hide();
    }
  }, "roomEventHandler");
  onPermissionsChanged() {
    if (
      this._chestWrapperView.isShowing() &&
      !this._chestWrapperView.canRead &&
      !this._chestWrapperView.isVisibleForEveryone
    ) {
      this._chestWrapperView.hide();
    }
    if (this._chestWrapperView != null && this._chestWrapperView.isShowing()) {
      this._chestWrapperView.updateLayout();
      this._chestWrapperView.updateUI();
    }
  }
  roomSessionEventHandler = __name((e) => {}, "roomSessionEventHandler");
  subControllerByType(e) {
    for (let r of this._subControllers) if (r.type === e) return r;
    return null;
  }
  send(e) {
    this._communicationManager.connection?.send(e);
  }
  get communicationManager() {
    return this._communicationManager;
  }
  get localization() {
    return this._localizationManager;
  }
  get sessionDataManager() {
    return this._sessionDataManager;
  }
  get windowManager() {
    return this._windowManager;
  }
  get roomEvents() {
    return this._roomEvents;
  }
  get catalog() {
    return this._catalog;
  }
  getInteger(e, r) {
    let t = Number.parseInt(this.getProperty(e), 10);
    return Number.isNaN(t) ? r : t;
  }
  getProperty(e, r = null) {
    return this._roomEvents.getProperty(e, r);
  }
  get disposed() {
    return this._previewerDisposed;
  }
  dispose() {
    if (!this._previewerDisposed) {
      this._previewerDisposed = true;
      for (let e of this._subControllers ?? []) e.dispose();
      this._subControllers = null;
      for (let e of this._messageEvents ?? []) this.removeMessageEvent(e);
      this._messageEvents = null;
      this._requestedChestId = 0;
      this._activeChestId = 0;
      this._status = WiredChestController.STATUS_CLOSED;
      this._chestWrapperView?.dispose();
      this._chestWrapperView = null;
      this._communicationManager = null;
      this._localizationManager = null;
      this._sessionDataManager = null;
      this._windowManager = null;
      this._roomEngine = null;
      this._roomEvents = null;
      this._catalog = null;
      super.dispose();
    }
  }
};
