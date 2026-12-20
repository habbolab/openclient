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
  constructor(roomEvents, context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this._roomEvents = roomEvents;
    this._status = WiredChestController.STATUS_CLOSED;
    this._messageEvents = [new OpenChestMessageEvent((event) => this.onOpenChest(event))];
    for (let messageEvent of this._messageEvents) this.addMessageEvent(messageEvent);
    this._subControllers = [new FurniChestSubController(this), new CoinChestSubController(this)];
  }
  get dependencies() {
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
        this.setWindowManager(windowManager);
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localizationManager) => {
        this._localizationManager = localizationManager;
      }),
      new ComponentDependency(new IIDHabboCatalog(), (catalog) => {
        this._catalog = catalog;
      }),
      new ComponentDependency(
        new IIDRoomEngine(),
        (roomEngine) => {
          this._roomEngine = roomEngine;
        },
        false,
        [
          {
            type: RoomEngineEvent.ROOM_DISPOSED,
            callback: __name((event) => this.roomEventHandler(event), "callback"),
          },
          {
            type: RoomEngineObjectEvent.REMOVED,
            callback: __name((event) => this.roomObjectRemovedHandler(event), "callback"),
          },
          {
            type: RoomEngineObjectEvent.UPDATED,
            callback: __name((event) => this.roomObjectUpdatedHandler(event), "callback"),
          },
        ],
      ),
      new ComponentDependency(new IIDHabboRoomSessionManager(), null, false, [
        {
          type: RoomSessionEvent.STARTED,
          callback: __name((event) => this.roomSessionEventHandler(event), "callback"),
        },
      ]),
    ]);
  }
  setWindowManager(windowManager) {
    this._windowManager = windowManager;
    if (windowManager != null) {
      this._chestWrapperView = new WiredChestWrapperView(this, windowManager);
    }
  }
  onOpenChest(openChestMessageEvent) {
    let parser = ClassUtils.getParserAs(openChestMessageEvent, OpenChestMessageParser);
    if (parser != null) {
      this.open(parser.chestId);
    }
  }
  open(requestedChestId) {
    this._requestedChestId = requestedChestId;
    this._communicationManager.connection?.send(new OpenChestAndGetContentsMessageComposer(requestedChestId));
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
  setOpeningStatus(activeChestId) {
    this._requestedChestId = 0;
    this._activeChestId = activeChestId;
    this._status = WiredChestController.STATUS_OPENING;
  }
  setOpenStatus(activeChestId, coinChestSubController) {
    this._requestedChestId = 0;
    this._activeChestId = activeChestId;
    this._status = WiredChestController.STATUS_OPEN;
    let roomObject = this._roomEngine.getRoomObject(
      this._roomEngine.activeRoomId,
      this._activeChestId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    if (roomObject == null || roomObject.getModel() == null) {
      this._chestWrapperView.hide();
      return;
    }
    let isChestOwner =
      roomObject.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_OWNER_ID) ===
      this._roomEvents.sessionDataManager.userId;
    let isRoomOwner = this._roomEvents.roomSession.isRoomOwner;
    this._chestWrapperView.show(coinChestSubController, roomObject, this._activeChestId, isChestOwner, isRoomOwner);
  }
  get status() {
    return this._status;
  }
  get chestWrapperView() {
    return this._chestWrapperView;
  }
  roomObjectRemovedHandler = __name((event) => {
    let objectId = Number(event.objectId);
    let category = Number(event.category);
    if (
      objectId === this._chestWrapperView.viewingChestId &&
      this._status === WiredChestController.STATUS_OPEN &&
      category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
    ) {
      this._chestWrapperView.hide();
    }
  }, "roomObjectRemovedHandler");
  roomObjectUpdatedHandler = __name((event) => {
    let objectId = Number(event.objectId);
    let category = Number(event.category);
    if (
      objectId === this._chestWrapperView.viewingChestId &&
      this._status === WiredChestController.STATUS_OPEN &&
      category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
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
  addMessageEvent(messageEvent) {
    this._communicationManager?.addHabboConnectionMessageEvent(messageEvent);
  }
  removeMessageEvent(messageEvent) {
    this._communicationManager?.removeHabboConnectionMessageEvent(messageEvent);
  }
  roomEventHandler = __name((event) => {
    if (event.type === RoomEngineEvent.ROOM_DISPOSED) {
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
  roomSessionEventHandler = __name((event) => {}, "roomSessionEventHandler");
  subControllerByType(type) {
    for (let subController of this._subControllers) if (subController.type === type) return subController;
    return null;
  }
  send(messageComposer) {
    this._communicationManager.connection?.send(messageComposer);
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
  getInteger(key, defaultValue) {
    let value = Number.parseInt(this.getProperty(key), 10);
    return Number.isNaN(value) ? defaultValue : value;
  }
  getProperty(key, defaultValue = null) {
    return this._roomEvents.getProperty(key, defaultValue);
  }
  get disposed() {
    return this._previewerDisposed;
  }
  dispose() {
    if (!this._previewerDisposed) {
      this._previewerDisposed = true;
      for (let subController of this._subControllers ?? []) subController.dispose();
      this._subControllers = null;
      for (let messageEvent of this._messageEvents ?? []) this.removeMessageEvent(messageEvent);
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
