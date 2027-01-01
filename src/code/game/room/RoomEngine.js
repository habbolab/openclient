var RoomEngine = class RoomEngine extends Component {
  static {
    __name(this, "RoomEngine");
  }
  static SETUP_WITHOUT_TOOLBAR = 1;
  static SETUP_WITHOUT_CATALOG = 2;
  static SETUP_WITHOUT_GAME_MANAGER = 4;
  static SETUP_WITHOUT_COMMUNICATION = 5;
  static OBJECT_ID_ROOM = -1;
  static OBJECT_TYPE_ROOM = "room";
  static OBJECT_ID_ROOM_HIGHLIGHTER = -2;
  static OBJECT_TYPE_ROOM_HIGHLIGHTER = "tile_cursor";
  static OBJECT_ID_SELECTION_ARROW = -3;
  static OBJECT_TYPE_SELECTION_ARROW = "selection_arrow";
  static ROOM_TEMP_ID = "temporary_room";
  static OVERLAY_CHILD_NAME = "overlay";
  static OBJECT_ICON_SPRITE = "object_icon_sprite";
  static ROOM_DRAG_THRESHOLD = 15;
  static OBJECT_ADD_TIME_LIMIT_MS = 5;
  static LABEL_UPDATE_RESULT_NONE = 0;
  static LABEL_UPDATE_RESULT_APPLIED = 1;
  static LABEL_UPDATE_RESULT_LABEL_CHANGED = 2;
  _roomContentLoader = null;
  _badgeImageListeners = null;
  _furniIconImageListeners = null;
  _contentLoaderReady = false;
  _roomEngineInitialized = false;
  _activeRoomId = 0;
  _activeRoomActiveCanvas = -1;
  _lastCanvasMouseX = 0;
  _lastCanvasMouseY = 0;
  _isRoomDragging = false;
  _roomDragStarted = false;
  _roomDragStartX = 0;
  _roomDragStartY = 0;
  _roomDraggingAlwaysCenters = false;
  _isGameMode = false;
  _isMoveBlocked = false;
  _cinematicRoomId = -1;
  _isMovementAllowedInCinematic = false;
  _isZoomAllowedInCinematic = false;
  _cameraOffsetRoomId = -1;
  _cameraOffsetCanvasId = -1;
  _cameraOffset = new FlashPoint();
  _disableUpdate = false;
  _skipFurnitureCreationForNextFrame = false;
  _objectMoverIconSpriteVisible = false;
  _mouseCursorUpdate = false;
  _playerUnderCursor = -1;
  _mouseEventsDisabledAboveY = 0;
  _mouseEventsDisabledLeftToX = 0;
  _whereYouClickIsWhereYouGo = true;
  contentLoaderReadyListener = __name((event) => this.onContentLoaderReady(), "contentLoaderReadyListener");
  roomObjectEventListener = __name((event) => this.roomObjectEventHandler(event), "roomObjectEventListener");
  constructor(context, flags = 0) {
    super(context, flags);
  }
  get dependencies() {
    let showRoomAdCallback = __name((event) => this.showRoomAd(event), "showRoomAdCallback");
    let onRoomAdImageLoadedCallback = __name((event) => this.onRoomAdImageLoaded(event), "onRoomAdImageLoadedCallback");
    let onRoomSessionEventCallback = __name((event) => this.onRoomSessionEvent(event), "onRoomSessionEventCallback");
    let onToolbarClickedCallback = __name((event) => this.onToolbarClicked(event), "onToolbarClickedCallback");
    let onConfigurationCompleteCallback = __name(
      (event) => this.onConfigurationComplete(),
      "onConfigurationCompleteCallback",
    );
    return super.dependencies.concat([
      new ComponentDependency(new IIDRoomObjectFactory(), (roomObjectFactory) => {
        this._roomObjectFactory = roomObjectFactory;
      }),
      new ComponentDependency(new IIDRoomObjectVisualizationFactory(), (visualizationFactory) => {
        this._visualizationFactory = visualizationFactory;
      }),
      new ComponentDependency(new IIDRoomManager(), (roomManager) => {
        this._roomManager = roomManager;
      }),
      new ComponentDependency(new IIDRoomRendererFactory(), (roomRendererFactory) => {
        this._roomRendererFactory = roomRendererFactory;
      }),
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (communication) => {
          this._communication = communication;
        },
        (this.flags & RoomEngine.SETUP_WITHOUT_COMMUNICATION) === 0,
      ),
      new ComponentDependency(new IIDHabboConfigurationManager(), null, true, [
        { type: FlashEvent.COMPLETE, callback: onConfigurationCompleteCallback },
      ]),
      new ComponentDependency(
        new IIDHabboAdManager(),
        (adManager) => {
          this._adManager = adManager;
        },
        false,
        [
          { type: AdEvent.ROOM_AD_SHOW, callback: showRoomAdCallback },
          { type: AdEvent.ROOM_AD_IMAGE_LOADED, callback: onRoomAdImageLoadedCallback },
          { type: AdEvent.ROOM_AD_IMAGE_LOADING_FAILED, callback: onRoomAdImageLoadedCallback },
        ],
      ),
      new ComponentDependency(new IIDSessionDataManager(), (sessionDataManager) => {
        this._sessionDataManager = sessionDataManager;
      }),
      new ComponentDependency(
        new IIDHabboRoomSessionManager(),
        (roomSessionManager) => {
          this._roomSessionManager = roomSessionManager;
        },
        false,
        [
          { type: RoomSessionEvent.STARTED, callback: onRoomSessionEventCallback },
          { type: RoomSessionEvent.ENDED, callback: onRoomSessionEventCallback },
        ],
      ),
      new ComponentDependency(
        new IIDHabboToolbar(),
        (toolbar) => {
          this._toolbar = toolbar;
        },
        false,
        [{ type: HabboToolbarEvent.TOOLBAR_CLICK, callback: onToolbarClickedCallback }],
      ),
      new ComponentDependency(
        new IIDHabboTracking(),
        (habboTracking) => {
          this._habboTracking = habboTracking;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboCatalog(),
        (catalog) => {
          this._catalog = catalog;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboUserDefinedRoomEvents(),
        (roomEvents) => {
          this._roomEvents = roomEvents;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboGameManager(),
        (gameManager) => {
          this._gameManager = gameManager;
        },
        (this.flags & RoomEngine.SETUP_WITHOUT_GAME_MANAGER) === 0,
      ),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
    ]);
  }
  get configuration() {
    return this;
  }
  get isInitialized() {
    return this._roomEngineInitialized;
  }
  get connection() {
    return this._communication?.connection ?? null;
  }
  get activeRoomId() {
    return this._activeRoomId;
  }
  get gameEngine() {
    return this._gameManager;
  }
  get roomSessionManager() {
    return this._roomSessionManager;
  }
  get sessionDataManager() {
    return this._sessionDataManager;
  }
  get toolbar() {
    return this._toolbar;
  }
  get catalog() {
    return this._catalog;
  }
  get roomEvents() {
    return this._roomEvents;
  }
  get windowManager() {
    return this._windowManager;
  }
  get roomContentLoader() {
    return this._roomContentLoader;
  }
  get mouseEventsDisabledAboveY() {
    return this._mouseEventsDisabledAboveY;
  }
  set mouseEventsDisabledAboveY(mouseEventsDisabledAboveY) {
    this._mouseEventsDisabledAboveY = mouseEventsDisabledAboveY;
  }
  get mouseEventsDisabledLeftToX() {
    return this._mouseEventsDisabledLeftToX;
  }
  set mouseEventsDisabledLeftToX(mouseEventsDisabledLeftToX) {
    this._mouseEventsDisabledLeftToX = mouseEventsDisabledLeftToX;
  }
  get isDecorateMode() {
    return this._roomSessionManager?.getSession(this._activeRoomId)?.isUserDecorating ?? false;
  }
  get isGameMode() {
    return this._isGameMode;
  }
  set isGameMode(isGameMode) {
    this._isGameMode = isGameMode;
  }
  get disableUpdate() {
    return this._disableUpdate;
  }
  set disableUpdate(disableUpdate) {
    this._disableUpdate = disableUpdate;
    if (disableUpdate) {
      this.removeUpdateReceiver(this);
    } else {
      this.registerUpdateReceiver(this, 1);
    }
  }
  get playerUnderCursor() {
    return this._playerUnderCursor;
  }
  get activeRoomHasHanditemControlBlocked() {
    return this.isRoomVariableActive(this._activeRoomId, RoomVariableEnum.HANDITEM_CONTROL_BLOCKED);
  }
  get activeRoomHasChooserDisabled() {
    return this.isRoomVariableActive(this._activeRoomId, RoomVariableEnum.CHOOSER_DISABLED);
  }
  get activeRoomHasFreeFurniMovementsMode() {
    return this.isRoomVariableActive(this._activeRoomId, RoomVariableEnum.FREE_FURNI_MOVEMENTS_MODE);
  }
  get areaSelectionManager() {
    return this._areaSelectionManager;
  }
  get clickThroughUsers() {
    return (this._clickThroughUserSources?.size ?? 0) > 0;
  }
  get clickThroughFurni() {
    return (this._clickThroughFurniIds?.size ?? 0) > 0;
  }
  get useOffsetScrolling() {
    return true;
  }
  transformPoint(matrix, point) {
    return new FlashPoint(
      matrix.a * point.x + matrix.c * point.y + matrix.tx,
      matrix.b * point.x + matrix.d * point.y + matrix.ty,
    );
  }
  invertMatrix(matrix) {
    let determinant = matrix.a * matrix.d - matrix.b * matrix.c;
    if (determinant === 0) return new FlashMatrix();
    let inverseDeterminant = 1 / determinant;
    return new FlashMatrix(
      matrix.d * inverseDeterminant,
      -matrix.b * inverseDeterminant,
      -matrix.c * inverseDeterminant,
      matrix.a * inverseDeterminant,
      (matrix.c * matrix.ty - matrix.d * matrix.tx) * inverseDeterminant,
      (matrix.b * matrix.tx - matrix.a * matrix.ty) * inverseDeterminant,
    );
  }
  initComponent() {
    let eventListener = __name((event) => this.roomObjectEventListener(event), "roomObjectEventListenerCallback");
    this._roomInstanceDataMap = new HabboMap();
    this.initializeBufferedRoomObjectModelDataManager();
    this._imageObjectIdBank = new NumberBank(1e3);
    this._thumbnailObjectIdBank = new NumberBank(1e3);
    this._imageCallbacks = new HabboMap();
    this._thumbnailCallbacks = new HabboMap();
    this._pendingRoomDatas = new HabboMap();
    this._mouseEventsDisabledRects = new HabboMap();
    this._clickThroughUserSources = new Set();
    this._clickThroughFurniIds = new Set();
    this._roomObjectEventHandler = this.createRoomObjectEventHandlerInstance();
    this._roomMessageHandler = new RoomMessageHandler(this);
    this.registerUpdateReceiver(this, 1);
    this._roomObjectFactory?.addObjectEventListener(eventListener);
    this._areaSelectionManager = new RoomAreaSelectionManager(this);
  }
  createRoomObjectEventHandlerInstance() {
    return new RoomObjectEventHandler(this);
  }
  initializeBufferedRoomObjectModelDataManager() {
    this._bufferedRoomObjectModelDataManager = new BufferedRoomObjectModelDataManager();
    let CAPTURE = BufferedRoomObjectModelDataEvent.CAPTURE;
    let RESTORE = BufferedRoomObjectModelDataEvent.RESTORE;
    this._bufferedModelDataListeners = [
      { type: CAPTURE, callback: __name((event) => this.captureFurnitureLabelData(event), "callback") },
      { type: CAPTURE, callback: __name((event) => this.captureFurnitureRegionData(event), "callback") },
      { type: CAPTURE, callback: __name((event) => this.captureWiredFurnitureTransparencyData(event), "callback") },
      { type: CAPTURE, callback: __name((event) => this.captureWiredFurnitureHighlightData(event), "callback") },
      { type: CAPTURE, callback: __name((event) => this.captureVariableFxStatusData(event), "callback") },
      { type: RESTORE, callback: __name((event) => this.restoreFurnitureLabelData(event), "callback") },
      { type: RESTORE, callback: __name((event) => this.restoreFurnitureRegionData(event), "callback") },
      { type: RESTORE, callback: __name((event) => this.restoreWiredFurnitureTransparencyData(event), "callback") },
      { type: RESTORE, callback: __name((event) => this.restoreWiredFurnitureHighlightData(event), "callback") },
      { type: RESTORE, callback: __name((event) => this.restoreVariableFxStatusData(event), "callback") },
    ];
    for (let listener of this._bufferedModelDataListeners)
      this._bufferedRoomObjectModelDataManager.events.addEventListener(listener.type, listener.callback);
  }
  disposeBufferedRoomObjectModelDataManager() {
    if (this._bufferedRoomObjectModelDataManager != null) {
      for (let listener of this._bufferedModelDataListeners)
        this._bufferedRoomObjectModelDataManager.events.removeEventListener(listener.type, listener.callback);
      this._bufferedRoomObjectModelDataManager.dispose();
      this._bufferedRoomObjectModelDataManager = null;
    }
  }
  dispose() {
    if (!this.disposed) {
      this._roomEngineInitialized = false;
      this.removeUpdateReceiver(this);
      this.disposeBufferedRoomObjectModelDataManager();
      this._areaSelectionManager?.dispose?.();
      this._imageObjectIdBank?.dispose();
      this._thumbnailObjectIdBank?.dispose();
      this._imageCallbacks?.dispose();
      this._thumbnailCallbacks?.dispose();
      this._roomObjectEventHandler?.dispose();
      this._roomMessageHandler?.dispose();
      this._roomContentLoader?.dispose();
      this._pendingRoomDatas?.dispose();
      this._pendingRoomDatas = null;
      this._mouseEventsDisabledRects?.dispose();
      this._mouseEventsDisabledRects = null;
      this._clickThroughUserSources = null;
      this._clickThroughFurniIds = null;
      if (this._roomInstanceDataMap != null) {
        for (let roomInstanceData of this._roomInstanceDataMap.getValues()) roomInstanceData.dispose();
        this._roomInstanceDataMap.dispose();
        this._roomInstanceDataMap = null;
      }
      super.dispose();
    }
  }
  runUpdate_() {
    this.update(1);
  }
  update(delta) {
    RoomEnterEffect.turnVisualizationOn();
    let activeRoomActiveCanvas = this.getActiveRoomActiveCanvas();
    if (activeRoomActiveCanvas != null) {
      activeRoomActiveCanvas.pingMs = this._habboTracking?.latencyPingMs ?? -1;
    }
    if (this._skipFurnitureCreationForNextFrame) {
      this._skipFurnitureCreationForNextFrame = false;
    } else {
      this.createRoomFurniture();
    }
    if (this._roomManager != null && !this._disableUpdate) {
      this._roomManager.update(delta);
      for (let i = 0; i < this._roomManager.getRoomCount(); i++)
        this._roomManager.getRoomWithIndex(i)?.getRenderer()?.update(delta);
    }
    this.updateRoomCameras(-1);
    this.followRoomCameraTargets(delta);
    this.updateRoomCameras(1);
    if (this._mouseCursorUpdate) {
      this.updateMouseCursor();
    }
    RoomEnterEffect.turnVisualizationOff();
  }
  iconLoaded(id, assetName, success) {
    if (this._roomContentLoader == null || id === -1) return;
    let value = this._thumbnailCallbacks?.getValue(assetName) ?? null;
    if (value == null || value.id !== id) return;
    this._thumbnailCallbacks?.remove(assetName);
    let asset = success ? this.assets.getAssetByName(assetName) : null;
    let content = asset != null && !asset.disposed ? asset.content : null;
    try {
      for (let listener of value.listeners)
        try {
          if (content instanceof BitmapData && content.width > 0 && content.height > 0) {
            listener.imageReady(id, content.clone());
          } else {
            listener.imageFailed(id);
          }
        } catch {}
    } finally {
      this._thumbnailObjectIdBank?.freeNumber(id - 1);
    }
  }
  onConfigurationComplete() {
    this._roomContentLoader?.dispose();
    this.events.removeEventListener?.(RoomContentLoader.CONTENT_LOADER_READY, this.contentLoaderReadyListener);
    this._contentLoaderReady = false;
    let href = typeof window < "u" ? window.location.href : "";
    this._roomContentLoader = new RoomContentLoader(href);
    this._roomContentLoader.initialize(this.events, this);
    this._roomContentLoader.iconAssets = this.assets;
    this._roomContentLoader.iconListener = this;
    this._roomContentLoader.visualizationFactory = this._visualizationFactory;
    this._roomContentLoader.sessionDataManager = this._sessionDataManager;
    this._roomDraggingAlwaysCenters = this.getBoolean("room.dragging.always_center");
    this._roomManager?.addObjectUpdateCategory(RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
    this._roomManager?.addObjectUpdateCategory(RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
    this._roomManager?.addObjectUpdateCategory(RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
    this._roomManager?.addObjectUpdateCategory(RoomObjectCategoryEnum.OBJECT_CATEGORY_CURSOR);
    this._roomManager?.addObjectUpdateCategory(RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM);
    this._roomManager?.setContentLoader(this._roomContentLoader);
    if (this._roomMessageHandler != null && this._communication != null) {
      this._roomMessageHandler.connection = this._communication.connection;
    }
    this.events.addEventListener?.(RoomContentLoader.CONTENT_LOADER_READY, this.contentLoaderReadyListener);
    if (this._roomContentLoader.isReady) {
      this.onContentLoaderReady();
    }
  }
  onContentLoaderReady() {
    if (!this._contentLoaderReady) {
      this._contentLoaderReady = true;
      this._roomManager?.initialize(xmlFactory("<nothing/>"), this);
    }
  }
  onRoomSessionEvent(roomSessionEvent) {
    switch (roomSessionEvent.type) {
      case RoomSessionEvent.STARTED:
        this._roomMessageHandler?.setCurrentRoom(roomSessionEvent.session.roomId);
        this._roomObjectEventHandler?.enterNewRoom();
        break;
      case RoomSessionEvent.ENDED:
        this._roomMessageHandler?.resetCurrentRoom();
        this.disposeRoom(roomSessionEvent.session.roomId);
        break;
    }
  }
  onToolbarClicked(toolbarEvent) {
    if (toolbarEvent.iconId === HabboToolbarIconEnum.MEMENU) {
      let activeRoomCamera = this.getActiveRoomCamera();
      if (activeRoomCamera != null) {
        activeRoomCamera.activateFollowing(this.cameraFollowDuration);
        activeRoomCamera.reset();
      }
    }
  }
  roomManagerInitialized(initialized) {
    if (
      initialized &&
      ((this._roomEngineInitialized = true),
      this.events.dispatchEvent?.(new RoomEngineEvent(RoomEngineEvent.ROOM_ENGINE_INITIALIZED, 0)),
      this._pendingRoomDatas != null)
    )
      for (let roomData of this._pendingRoomDatas.getValues())
        if (roomData.data != null) {
          this.initializeRoom(roomData.roomId, roomData.data, roomData.cameraInitPosition);
        }
  }
  setActiveRoom(activeRoomId) {
    this._activeRoomId = activeRoomId;
  }
  getRoomIdentifier(roomId) {
    return String(roomId);
  }
  getRoomId(roomIdentifier) {
    let separatorIndex = roomIdentifier.indexOf("_");
    let id = Number(separatorIndex < 0 ? roomIdentifier : roomIdentifier.slice(0, separatorIndex));
    return Number.isFinite(id) ? Math.trunc(id) : 0;
  }
  getRoomNumberValue(roomId, key) {
    let room = this.getRoom(roomId);
    return room != null && room.hasNumberValue(key) ? room.getNumber(key) : Number.NaN;
  }
  getRoomStringValue(roomId, key) {
    return this.getRoom(roomId)?.getString(key) ?? "";
  }
  setIsPlayingGame(roomId, isPlaying) {
    let room = this.getRoom(roomId);
    if (room == null) return;
    let value = isPlaying ? 1 : 0;
    room.setNumber(RoomVariableEnum.IS_PLAYING_GAME, value);
    this.events.dispatchEvent?.(
      new RoomEngineEvent(
        value === 0 ? RoomEngineEvent.ROOM_ENGINE_NORMAL_MODE : RoomEngineEvent.ROOM_ENGINE_GAME_MODE,
        roomId,
      ),
    );
  }
  leaveSpectate() {
    this.events.dispatchEvent?.(new RoomEngineEvent(RoomEngineEvent.ROOM_ENTRANCE_AFTER_SPECTATE, this._activeRoomId));
  }
  setHanditemControlBlocked(roomId, blocked) {
    this.getRoom(roomId)?.setNumber(RoomVariableEnum.HANDITEM_CONTROL_BLOCKED, blocked ? 1 : 0);
  }
  setChooserDisabled(roomId, disabled) {
    this.getRoom(roomId)?.setNumber(RoomVariableEnum.CHOOSER_DISABLED, disabled ? 1 : 0);
  }
  setFreeFurniMovementsMode(roomId, enabled) {
    this.getRoom(roomId)?.setNumber(RoomVariableEnum.FREE_FURNI_MOVEMENTS_MODE, enabled ? 1 : 0);
  }
  setInvisibleFurni(roomId, visible) {
    let room = this.getRoom(roomId);
    if (room != null) {
      room.setNumber(RoomVariableEnum.INVISIBLE_FURNI, visible ? 1 : 0);
      this.updateInvisibleFurniForRoom(roomId, visible);
    }
  }
  getIsPlayingGame(roomId) {
    return this.isRoomVariableActive(roomId, RoomVariableEnum.IS_PLAYING_GAME);
  }
  getActiveRoomIsPlayingGame() {
    return this.getIsPlayingGame(this._activeRoomId);
  }
  isRoomVariableActive(roomId, key) {
    return this.getRoomNumberValue(roomId, key) > 0;
  }
  getRoom(roomId) {
    return this._roomEngineInitialized ? (this._roomManager?.getRoom(this.getRoomIdentifier(roomId)) ?? null) : null;
  }
  initializeRoom(roomId, xml, vector3d = null, areaHideData = null) {
    let roomIdentifier = this.getRoomIdentifier(roomId);
    let pendingRoomData = this._pendingRoomDatas?.remove(roomIdentifier) ?? null;
    let floorType = pendingRoomData?.floorType ?? "111";
    let wallType = pendingRoomData?.wallType ?? "201";
    let landscapeType = pendingRoomData?.landscapeType ?? "1";
    if (pendingRoomData?.cameraInitPosition != null && vector3d == null) {
      vector3d = pendingRoomData.cameraInitPosition;
    }
    if (!this._roomEngineInitialized) {
      pendingRoomData = new RoomEngineRoomData(roomId, xml);
      pendingRoomData.floorType = floorType;
      pendingRoomData.wallType = wallType;
      pendingRoomData.landscapeType = landscapeType;
      pendingRoomData.cameraInitPosition = vector3d;
      this._pendingRoomDatas?.add(roomIdentifier, pendingRoomData);
      return;
    }
    if (xml == null) return;
    if (pendingRoomData != null) {
      floorType = pendingRoomData.floorType?.length ? pendingRoomData.floorType : floorType;
      wallType = pendingRoomData.wallType?.length ? pendingRoomData.wallType : wallType;
      landscapeType = pendingRoomData.landscapeType?.length ? pendingRoomData.landscapeType : landscapeType;
      vector3d = pendingRoomData.cameraInitPosition ?? vector3d;
    }
    let room = this.createRoom(roomIdentifier, xml, floorType, wallType, landscapeType, vector3d);
    if (room != null) {
      if (areaHideData != null)
        for (let areaHide of areaHideData)
          this.updateAreaHide(
            roomId,
            areaHide.furniId,
            areaHide.on,
            areaHide.rootX,
            areaHide.rootY,
            areaHide.width,
            areaHide.length,
            areaHide.invert,
          );
      this.events.dispatchEvent?.(new RoomEngineEvent(RoomEngineEvent.ROOM_INITIALIZED, roomId));
      this._roomMessageHandler?.flushPendingUsers(roomId, room);
    }
  }
  createRoom(roomId, xml, floorType, wallType, landscapeType, vector3d) {
    if (!this._roomEngineInitialized) return null;
    let room = this._roomManager?.createRoom(roomId, xml) ?? null;
    if (room == null) return null;
    let roomObject = room.createRoomObject(
      RoomEngine.OBJECT_ID_ROOM,
      RoomEngine.OBJECT_TYPE_ROOM,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM,
    );
    room.setNumber(RoomVariableEnum.ROOM_IS_PUBLIC, 0, true);
    room.setNumber(RoomVariableEnum.ROOM_Z_SCALE, 1, true);
    let dimensions = xml.child("dimensions").toArray();
    if (dimensions.length === 1) {
      let dimensionsElement = dimensions[0];
      let minX = Number.parseFloat(String(dimensionsElement.attribute("minX")));
      let maxX = Number.parseFloat(String(dimensionsElement.attribute("maxX")));
      let minY = Number.parseFloat(String(dimensionsElement.attribute("minY")));
      let maxY = Number.parseFloat(String(dimensionsElement.attribute("maxY")));
      room.setNumber(RoomVariableEnum.ROOM_MIN_X, minX);
      room.setNumber(RoomVariableEnum.ROOM_MAX_X, maxX);
      room.setNumber(RoomVariableEnum.ROOM_MIN_Y, minY);
      room.setNumber(RoomVariableEnum.ROOM_MAX_Y, maxY);
      roomObject
        ?.getModelController()
        ?.setNumber(RoomObjectVariableEnum.ROOM_RANDOM_SEED, minX * 423 + maxX * 671 + minY * 913 + maxY * 7509, true);
    }
    if (vector3d != null) {
      room.setNumber(RoomVariableEnum.CAMERA_INIT_X, vector3d.x);
      room.setNumber(RoomVariableEnum.CAMERA_INIT_Y, vector3d.y);
      room.setNumber(RoomVariableEnum.CAMERA_INIT_Z, vector3d.z);
    }
    roomObject?.getEventHandler()?.initialize(xml);
    if (floorType.length > 0) {
      roomObject
        ?.getEventHandler()
        ?.processUpdateMessage(
          new RoomObjectRoomUpdateMessage(RoomObjectRoomUpdateMessage.ROOM_FLOOR_UPDATE, floorType),
        );
      room.setString(RoomObjectVariableEnum.ROOM_FLOOR_TYPE, floorType);
    }
    if (wallType.length > 0) {
      roomObject
        ?.getEventHandler()
        ?.processUpdateMessage(new RoomObjectRoomUpdateMessage(RoomObjectRoomUpdateMessage.ROOM_WALL_UPDATE, wallType));
      room.setString(RoomObjectVariableEnum.ROOM_WALL_TYPE, wallType);
    }
    if (landscapeType.length > 0) {
      roomObject
        ?.getEventHandler()
        ?.processUpdateMessage(
          new RoomObjectRoomUpdateMessage(RoomObjectRoomUpdateMessage.ROOM_LANDSCAPE_UPDATE, landscapeType),
        );
      room.setString(RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE, landscapeType);
    }
    if (xml != null) {
      let doorsElements = xml.child("doors").toArray();
      if (doorsElements.length > 0) {
        let doorsElement = doorsElements[0];
        if (doorsElement != null && typeof doorsElement != "string") {
          let doorElements = doorsElement.child("door").toArray();
          let requiredDoorAttributes = ["x", "y", "z", "dir"];
          for (let i = 0; i < doorElements.length; i++) {
            let door = doorElements[i];
            if (
              door == null ||
              typeof door == "string" ||
              !XMLValidator.checkRequiredAttributes(door, requiredDoorAttributes)
            )
              continue;
            let x = Number(String(door.attribute("x")));
            let y = Number(String(door.attribute("y")));
            let z = Number(String(door.attribute("z")));
            let direction = Number(String(door.attribute("dir")));
            let MASK_TYPE_DOOR = RoomObjectRoomMaskUpdateMessage.MASK_TYPE_DOOR;
            let maskId = `door_${i}`;
            let vector3d = new Vector3d(x, y, z);
            roomObject
              ?.getEventHandler()
              ?.processUpdateMessage(
                new RoomObjectRoomMaskUpdateMessage(
                  RoomObjectRoomMaskUpdateMessage.ADD_MASK,
                  maskId,
                  MASK_TYPE_DOOR,
                  vector3d,
                  RoomObjectRoomMaskUpdateMessage.MASK_CATEGORY_HOLE,
                ),
              );
            if (direction === 90 || direction === 180) {
              if (direction === 90) {
                room.setNumber(RoomObjectVariableEnum.ROOM_DOOR_X, x - 0.5, true);
                room.setNumber(RoomObjectVariableEnum.ROOM_DOOR_Y, y, true);
              }
              if (direction === 180) {
                room.setNumber(RoomObjectVariableEnum.ROOM_DOOR_X, x, true);
                room.setNumber(RoomObjectVariableEnum.ROOM_DOOR_Y, y - 0.5, true);
              }
              room.setNumber(RoomObjectVariableEnum.ROOM_DOOR_Z, z, true);
              room.setNumber(RoomObjectVariableEnum.ROOM_DOOR_DIR, direction, true);
            }
          }
        }
      }
    }
    room.createRoomObject(
      RoomEngine.OBJECT_ID_ROOM_HIGHLIGHTER,
      RoomEngine.OBJECT_TYPE_ROOM_HIGHLIGHTER,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_CURSOR,
    );
    if (!this.getBoolean("avatar.widget.enabled")) {
      room.createRoomObject(
        RoomEngine.OBJECT_ID_SELECTION_ARROW,
        RoomEngine.OBJECT_TYPE_SELECTION_ARROW,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_CURSOR,
      );
    }
    return room;
  }
  getObjectRoom(roomId) {
    return this.getObject(
      this.getRoomIdentifier(roomId),
      RoomEngine.OBJECT_ID_ROOM,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM,
    );
  }
  updateObjectRoom(roomId, floorType = null, wallType = null, landscapeType = null, skipRoomVariables = false) {
    let objectRoom = this.getObjectRoom(roomId);
    let room = this.getRoom(roomId);
    if (objectRoom == null) {
      let pendingRoomData = this._pendingRoomDatas?.getValue(this.getRoomIdentifier(roomId)) ?? null;
      if (pendingRoomData == null) {
        pendingRoomData = new RoomEngineRoomData(roomId, null);
        this._pendingRoomDatas?.add(this.getRoomIdentifier(roomId), pendingRoomData);
      }
      if (floorType != null) {
        pendingRoomData.floorType = floorType;
      }
      if (wallType != null) {
        pendingRoomData.wallType = wallType;
      }
      if (landscapeType != null) {
        pendingRoomData.landscapeType = landscapeType;
      }
      return true;
    }
    let eventHandler = objectRoom.getEventHandler();
    return eventHandler == null
      ? false
      : (floorType != null &&
          (room != null && !skipRoomVariables && room.setString(RoomObjectVariableEnum.ROOM_FLOOR_TYPE, floorType),
          eventHandler.processUpdateMessage(
            new RoomObjectRoomUpdateMessage(RoomObjectRoomUpdateMessage.ROOM_FLOOR_UPDATE, floorType),
          )),
        wallType != null &&
          (room != null && !skipRoomVariables && room.setString(RoomObjectVariableEnum.ROOM_WALL_TYPE, wallType),
          eventHandler.processUpdateMessage(
            new RoomObjectRoomUpdateMessage(RoomObjectRoomUpdateMessage.ROOM_WALL_UPDATE, wallType),
          )),
        landscapeType != null &&
          (room != null &&
            !skipRoomVariables &&
            room.setString(RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE, landscapeType),
          eventHandler.processUpdateMessage(
            new RoomObjectRoomUpdateMessage(RoomObjectRoomUpdateMessage.ROOM_LANDSCAPE_UPDATE, landscapeType),
          )),
        true);
  }
  updateObjectRoomColor(roomId, color, brightness, bgOnly, dimmerLighting = false) {
    let objectRoom = this.getObjectRoom(roomId);
    return objectRoom?.getEventHandler() == null
      ? false
      : (objectRoom
          .getEventHandler()
          ?.processUpdateMessage(
            new RoomObjectRoomColorUpdateMessage(
              RoomObjectRoomColorUpdateMessage.BACKGROUND_COLOR,
              color,
              brightness,
              bgOnly,
            ),
          ),
        this.events.dispatchEvent?.(new RoomEngineRoomColorEvent(roomId, color, brightness, bgOnly, dimmerLighting)),
        true);
  }
  updateObjectRoomBackgroundColor(roomId, enable, hue, saturation, lightness) {
    return this.getObjectRoom(roomId)?.getEventHandler() == null
      ? false
      : (this.events.dispatchEvent?.(
          new RoomEngineHSLColorEnableEvent(
            RoomEngineHSLColorEnableEvent.ROOM_BACKGROUND_COLOR,
            roomId,
            enable,
            hue,
            saturation,
            lightness,
          ),
        ),
        true);
  }
  updateObjectRoomVisibilities(roomId, wallsVisible, floorVisible = true) {
    let objectRoom = this.getObjectRoom(roomId);
    return objectRoom?.getEventHandler() == null
      ? false
      : (objectRoom
          .getEventHandler()
          ?.processUpdateMessage(
            new RoomObjectRoomPlaneVisibilityUpdateMessage(
              RoomObjectRoomPlaneVisibilityUpdateMessage.WALL_VISIBILITY,
              wallsVisible,
            ),
          ),
        objectRoom
          .getEventHandler()
          ?.processUpdateMessage(
            new RoomObjectRoomPlaneVisibilityUpdateMessage(
              RoomObjectRoomPlaneVisibilityUpdateMessage.FLOOR_VISIBILITY,
              floorVisible,
            ),
          ),
        true);
  }
  updateObjectRoomPlaneThicknesses(roomId, wallThickness, floorThickness) {
    let objectRoom = this.getObjectRoom(roomId);
    return objectRoom?.getEventHandler() == null
      ? false
      : (objectRoom
          .getEventHandler()
          ?.processUpdateMessage(
            new RoomObjectRoomPlanePropertyUpdateMessage(
              RoomObjectRoomPlanePropertyUpdateMessage.WALL_THICKNESS,
              wallThickness,
            ),
          ),
        objectRoom
          .getEventHandler()
          ?.processUpdateMessage(
            new RoomObjectRoomPlanePropertyUpdateMessage(
              RoomObjectRoomPlanePropertyUpdateMessage.FLOOR_THICKNESS,
              floorThickness,
            ),
          ),
        true);
  }
  updateAreaHide(roomId, furniId, isOn, rootX, rootY, width, length, invert) {
    this.events.dispatchEvent?.(
      new RoomEngineAreaHideStateWidgetEvent(roomId, furniId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE, isOn),
    );
    let objectRoom = this.getObjectRoom(roomId);
    if (objectRoom?.getEventHandler() == null) return false;
    let message = isOn
      ? new RoomObjectRoomFloorHoleUpdateMessage(
          RoomObjectRoomFloorHoleUpdateMessage.ADD_HOLE,
          furniId,
          rootX,
          rootY,
          width,
          length,
          invert,
        )
      : new RoomObjectRoomFloorHoleUpdateMessage(RoomObjectRoomFloorHoleUpdateMessage.REMOVE_HOLE, furniId);
    objectRoom.getEventHandler()?.processUpdateMessage(message);
    return true;
  }
  disposeRoom(roomId) {
    if (this.disposed) return;
    this._pendingRoomDatas?.remove(this.getRoomIdentifier(roomId));
    this._bufferedRoomObjectModelDataManager?.clearRoom(roomId);
    this._roomManager?.disposeRoom(this.getRoomIdentifier(roomId));
    FurnitureRoomBrandingVisualization.releaseRoomAssets(roomId);
    (this._roomInstanceDataMap?.remove(this.getRoomIdentifier(roomId)) ?? null)?.dispose();
    if (!RoomId.isRoomPreviewerId(roomId)) {
      this.events.dispatchEvent?.(new RoomEngineEvent(RoomEngineEvent.ROOM_DISPOSED, roomId));
    }
  }
  setOwnUserId(roomId, userId) {
    let session = this._roomSessionManager?.getSession(roomId) ?? null;
    if (session != null) {
      session.ownUserRoomId = userId;
    }
    let roomCamera = this.getRoomCamera(roomId);
    if (roomCamera != null) {
      roomCamera.targetId = userId;
      roomCamera.targetCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_USER;
      roomCamera.activateFollowing(this.cameraFollowDuration);
    }
  }
  createRoomCanvas(roomId, activeRoomActiveCanvas, width, height, scale) {
    let room = this._roomManager?.getRoom(this.getRoomIdentifier(roomId)) ?? null;
    if (room == null) return null;
    let renderer = room.getRenderer();
    if (renderer == null) {
      renderer = this._roomRendererFactory?.createRenderer() ?? null;
    }
    if (renderer == null) return null;
    renderer.roomObjectVariableAccurateZ = RoomObjectVariableEnum.OBJECT_ACCURATE_Z_VALUE;
    room.setRenderer(renderer);
    let canvas = renderer.createCanvas(activeRoomActiveCanvas, width, height, scale);
    if (canvas == null) return null;
    canvas.mouseListener = this._roomObjectEventHandler;
    this._activeRoomActiveCanvas = activeRoomActiveCanvas;
    if (canvas.geometry instanceof RoomGeometry) {
      canvas.geometry.z_scale = room.getNumber(RoomVariableEnum.ROOM_Z_SCALE);
    }
    if (canvas.geometry != null) {
      let number = room.getNumber(RoomObjectVariableEnum.ROOM_DOOR_X);
      let doorY = room.getNumber(RoomObjectVariableEnum.ROOM_DOOR_Y);
      let doorZ = room.getNumber(RoomObjectVariableEnum.ROOM_DOOR_Z);
      let doorDirection = room.getNumber(RoomObjectVariableEnum.ROOM_DOOR_DIR);
      let vector3d = new Vector3d(number, doorY, doorZ);
      let displacement = null;
      if (doorDirection === 90) {
        displacement = new Vector3d(-2e3, 0, 0);
      }
      if (doorDirection === 180) {
        displacement = new Vector3d(0, -2e3, 0);
      }
      canvas.geometry?.setDisplacement(vector3d, displacement);
    }
    let displayObject = canvas.displayObject;
    let flashSprite = new FlashSprite();
    flashSprite.name = RoomEngine.OVERLAY_CHILD_NAME;
    flashSprite.mouseEnabled = false;
    displayObject.addChild(flashSprite);
    return displayObject;
  }
  setRoomCanvasScale(roomId, canvasId, scale, x = null, y = null, flip = false, isCinematic = false, unused = false) {
    if (!this.getBoolean("zoom.enabled") && !(isCinematic && roomId === this._cinematicRoomId)) return;
    if (!isCinematic && !flip) {
      scale = scale < 1 ? 0.5 : Math.floor(scale);
    }
    let roomCanvas = this.getRoomCanvas(roomId, canvasId);
    if (roomCanvas != null) {
      this.updateRoomCameras(-1);
      if (flip) {
        roomCanvas.setFlip(!roomCanvas.isFlipped, x, y);
      } else {
        roomCanvas.setScale(scale, x, y, unused);
      }
      this.syncRoomCameraLocationToCanvasOffset(roomId, roomCanvas);
      this.updateRoomCameras(1);
      this.events.dispatchEvent?.(new RoomEngineEvent(RoomEngineEvent.ROOM_ZOOMED, roomId));
    }
  }
  getRoomCanvasScale(roomId = -1e3, canvasId = -1) {
    if (roomId === -1e3) {
      roomId = this._activeRoomId;
    }
    if (canvasId === -1) {
      canvasId = this._activeRoomActiveCanvas;
    }
    return this.getRoomCanvas(roomId, canvasId)?.scale ?? 1;
  }
  getRoomCanvasIsFlipped(roomId = -1e3, canvasId = -1) {
    if (roomId === -1e3) {
      roomId = this._activeRoomId;
    }
    if (canvasId === -1) {
      canvasId = this._activeRoomActiveCanvas;
    }
    return this.getRoomCanvas(roomId, canvasId)?.isFlipped ?? false;
  }
  getRoomCanvas(roomId, canvasId) {
    return (
      (this._roomManager?.getRoom(this.getRoomIdentifier(roomId)) ?? null)?.getRenderer()?.getCanvas(canvasId) ?? null
    );
  }
  modifyRoomCanvas(roomId, canvasId, width, height) {
    let roomCanvas = this.getRoomCanvas(roomId, canvasId);
    return roomCanvas == null ? false : (roomCanvas.initialize(width, height), true);
  }
  setRoomCanvasMask(roomId, canvasId, useMask) {
    let roomCanvas = this.getRoomCanvas(roomId, canvasId);
    if (roomCanvas != null) {
      roomCanvas.useMask = useMask;
    }
  }
  getRoomCanvasGeometry(roomId, canvasId = -1) {
    if (canvasId === -1) {
      canvasId = this._activeRoomActiveCanvas;
    }
    return this.getRoomCanvas(roomId, canvasId)?.geometry ?? null;
  }
  followRoomCameraTargets(delta) {
    for (let instanceData of this._roomInstanceDataMap?.getValues() ?? []) {
      let roomCamera = instanceData.roomCamera;
      if (roomCamera == null || instanceData.roomId === this._cinematicRoomId) continue;
      let roomObject = this.getRoomObject(instanceData.roomId, roomCamera.targetId, roomCamera.targetCategory);
      if (roomObject != null && (instanceData.roomId !== this._activeRoomId || !this._isRoomDragging)) {
        this.updateRoomCamera(instanceData.roomId, 1, roomObject.getLocation() ?? new Vector3d(), delta);
      }
    }
  }
  updateRoomCamera(roomId, canvasId, vector3d, delta) {
    if (roomId === this._cinematicRoomId) return;
    let roomCanvas = this.getRoomCanvas(roomId, canvasId);
    let roomInstanceData = this.getRoomInstanceData(roomId);
    if (roomCanvas == null || roomInstanceData == null || roomCanvas.scale !== 1 || roomCanvas.isFlipped) return;
    let geometry = roomCanvas.geometry;
    let roomCamera = roomInstanceData.roomCamera;
    let room = this.getRoom(roomId);
    if (geometry == null || roomCamera == null || room == null) return;
    let targetZ = Math.floor(vector3d.z) + 1;
    let roomCanvasRectangle = this.getRoomCanvasRectangle(roomId, canvasId);
    if (roomCanvasRectangle == null) return;
    let canvasWidth = Math.round(roomCanvasRectangle.width);
    let canvasHeight = Math.round(roomCanvasRectangle.height);
    let activeRoomBoundingRectangle = this.getActiveRoomBoundingRectangle(canvasId);
    if (
      activeRoomBoundingRectangle != null &&
      (activeRoomBoundingRectangle.right < 0 ||
        activeRoomBoundingRectangle.bottom < 0 ||
        activeRoomBoundingRectangle.left >= canvasWidth ||
        activeRoomBoundingRectangle.top >= canvasHeight)
    ) {
      roomCamera.reset();
    }
    if (
      roomCamera.screenWd === canvasWidth &&
      roomCamera.screenHt === canvasHeight &&
      roomCamera.scale === geometry.scale &&
      roomCamera.geometryUpdateId === geometry.updateId &&
      Vector3d.isEqual(vector3d, roomCamera.targetObjectLoc) &&
      !roomCamera.isMoving
    ) {
      roomCamera.limitedLocationX = false;
      roomCamera.limitedLocationY = false;
      roomCamera.centeredLocX = false;
      roomCamera.centeredLocY = false;
      return;
    }
    roomCamera.targetObjectLoc = vector3d;
    let vector3d2 = new Vector3d();
    vector3d2.assign(vector3d);
    vector3d2.x = Math.round(vector3d2.x);
    vector3d2.y = Math.round(vector3d2.y);
    let minX = room.getNumber(RoomVariableEnum.ROOM_MIN_X) - 0.5;
    let minY = room.getNumber(RoomVariableEnum.ROOM_MIN_Y) - 0.5;
    let maxX = room.getNumber(RoomVariableEnum.ROOM_MAX_X) + 0.5;
    let maxY = room.getNumber(RoomVariableEnum.ROOM_MAX_Y) + 0.5;
    let centerX = Math.round((minX + maxX) / 2);
    let centerY = Math.round((minY + maxY) / 2);
    let cameraOffset = new FlashPoint(vector3d2.x - centerX, vector3d2.y - centerY);
    let tileScaleX = geometry.scale / Math.sqrt(2);
    let tileScaleY = tileScaleX / 2;
    let flashMatrix = new FlashMatrix();
    flashMatrix.rotate((-(geometry.direction.x + 90) / 180) * Math.PI);
    cameraOffset = this.transformPoint(flashMatrix, cameraOffset);
    cameraOffset.y *= tileScaleY / tileScaleX;
    let halfWidthTiles = roomCanvasRectangle.width / 2 / tileScaleX - 1;
    let halfHeightTiles = roomCanvasRectangle.height / 2 / tileScaleY - 1;
    let boundLeft = 0;
    let boundTop = 0;
    let boundRight = 0;
    let boundBottom = 0;
    let screenPoint = geometry.getScreenPoint(new Vector3d(centerX, centerY, 2));
    if (screenPoint == null) return;
    screenPoint.x += Math.round(roomCanvasRectangle.width / 2);
    screenPoint.y += Math.round(roomCanvasRectangle.height / 2);
    if (activeRoomBoundingRectangle == null) {
      geometry.adjustLocation(new Vector3d(0, 0), 25);
      return;
    }
    activeRoomBoundingRectangle.offset(-roomCanvas.screenOffsetX, -roomCanvas.screenOffsetY);
    if (activeRoomBoundingRectangle.width <= 1 || activeRoomBoundingRectangle.height <= 1) {
      geometry.adjustLocation(new Vector3d(-30, -30), 25);
      return;
    }
    boundLeft = (activeRoomBoundingRectangle.left - screenPoint.x - geometry.scale * 0.25) / tileScaleX;
    boundRight = (activeRoomBoundingRectangle.right - screenPoint.x + geometry.scale * 0.25) / tileScaleX;
    boundTop = (activeRoomBoundingRectangle.top - screenPoint.y - geometry.scale * 0.5) / tileScaleY;
    boundBottom = (activeRoomBoundingRectangle.bottom - screenPoint.y + geometry.scale * 0.5) / tileScaleY;
    let limitedX = false;
    let limitedY = false;
    let centeredX = false;
    let centeredY = false;
    if (Math.round((boundRight - boundLeft) * tileScaleX) < roomCanvasRectangle.width) {
      targetZ = 2;
      cameraOffset.x = (boundRight + boundLeft) / 2;
      centeredX = true;
    } else {
      if (cameraOffset.x > boundRight - halfWidthTiles) {
        cameraOffset.x = boundRight - halfWidthTiles;
        limitedX = true;
      }
      if (cameraOffset.x < boundLeft + halfWidthTiles) {
        cameraOffset.x = boundLeft + halfWidthTiles;
        limitedX = true;
      }
    }
    if (Math.round((boundBottom - boundTop) * tileScaleY) < roomCanvasRectangle.height) {
      targetZ = 2;
      cameraOffset.y = (boundBottom + boundTop) / 2;
      centeredY = true;
    } else {
      if (cameraOffset.y > boundBottom - halfHeightTiles) {
        cameraOffset.y = boundBottom - halfHeightTiles;
        limitedY = true;
      }
      if (cameraOffset.y < boundTop + halfHeightTiles) {
        cameraOffset.y = boundTop + halfHeightTiles;
        limitedY = true;
      }
      if (limitedY) {
        cameraOffset.y /= tileScaleY / tileScaleX;
      }
    }
    cameraOffset = this.transformPoint(this.invertMatrix(flashMatrix), cameraOffset);
    cameraOffset.x += centerX;
    cameraOffset.y += centerY;
    let bottomMarginRatio = 0.35;
    let topMarginRatio = 0.2;
    let sideMarginRatio = 0.2;
    if (sideMarginRatio * canvasWidth > 100) {
      sideMarginRatio = 100 / canvasWidth;
    }
    if (bottomMarginRatio * canvasHeight > 150) {
      bottomMarginRatio = 150 / canvasHeight;
    }
    if (topMarginRatio * canvasHeight > 150) {
      topMarginRatio = 150 / canvasHeight;
    }
    if (roomCamera.limitedLocationX && roomCamera.screenWd === canvasWidth && roomCamera.screenHt === canvasHeight) {
      sideMarginRatio = 0;
    }
    if (roomCamera.limitedLocationY && roomCamera.screenWd === canvasWidth && roomCamera.screenHt === canvasHeight) {
      bottomMarginRatio = 0;
      topMarginRatio = 0;
    }
    roomCanvasRectangle.right *= 1 - sideMarginRatio * 2;
    roomCanvasRectangle.bottom *= 1 - (bottomMarginRatio + topMarginRatio);
    if (roomCanvasRectangle.right < 10) {
      roomCanvasRectangle.right = 10;
    }
    if (roomCanvasRectangle.bottom < 10) {
      roomCanvasRectangle.bottom = 10;
    }
    if (bottomMarginRatio + topMarginRatio > 0) {
      roomCanvasRectangle.offset(
        -roomCanvasRectangle.width / 2,
        -roomCanvasRectangle.height * (topMarginRatio / (bottomMarginRatio + topMarginRatio)),
      );
    } else {
      roomCanvasRectangle.offset(-roomCanvasRectangle.width / 2, -roomCanvasRectangle.height / 2);
    }
    let screenPoint2 = geometry.getScreenPoint(vector3d2);
    if (screenPoint2 == null) return;
    screenPoint2.x += roomCanvas.screenOffsetX;
    screenPoint2.y += roomCanvas.screenOffsetY;
    vector3d2.z = targetZ;
    vector3d2.x = Math.round(cameraOffset.x * 2) / 2;
    vector3d2.y = Math.round(cameraOffset.y * 2) / 2;
    if (roomCamera.location == null) {
      geometry.location = vector3d2;
      if (this.useOffsetScrolling) {
        roomCamera.initializeLocation(new Vector3d());
      } else {
        roomCamera.initializeLocation(vector3d2);
      }
    }
    let screenPoint3 = geometry.getScreenPoint(vector3d2);
    let vector3d3 = new Vector3d();
    if (screenPoint3 != null) {
      vector3d3.x = screenPoint3.x;
      vector3d3.y = screenPoint3.y;
    }
    if (
      ((screenPoint2.x < roomCanvasRectangle.left || screenPoint2.x > roomCanvasRectangle.right) &&
        !roomCamera.centeredLocX) ||
      ((screenPoint2.y < roomCanvasRectangle.top || screenPoint2.y > roomCanvasRectangle.bottom) &&
        !roomCamera.centeredLocY) ||
      (centeredX && !roomCamera.centeredLocX && roomCamera.screenWd !== canvasWidth) ||
      (centeredY && !roomCamera.centeredLocY && roomCamera.screenHt !== canvasHeight) ||
      roomCamera.roomWd !== activeRoomBoundingRectangle.width ||
      roomCamera.roomHt !== activeRoomBoundingRectangle.height ||
      roomCamera.screenWd !== canvasWidth ||
      roomCamera.screenHt !== canvasHeight
    ) {
      roomCamera.limitedLocationX = limitedX;
      roomCamera.limitedLocationY = limitedY;
      roomCamera.target = this.useOffsetScrolling ? vector3d3 : vector3d2;
    } else {
      if (!limitedX) {
        roomCamera.limitedLocationX = false;
      }
      if (!limitedY) {
        roomCamera.limitedLocationY = false;
      }
    }
    roomCamera.centeredLocX = centeredX;
    roomCamera.centeredLocY = centeredY;
    roomCamera.screenWd = canvasWidth;
    roomCamera.screenHt = canvasHeight;
    roomCamera.scale = geometry.scale;
    roomCamera.geometryUpdateId = geometry.updateId;
    roomCamera.roomWd = activeRoomBoundingRectangle.width;
    roomCamera.roomHt = activeRoomBoundingRectangle.height;
    if (!this._sessionDataManager?.isRoomCameraFollowDisabled) {
      roomCamera.update(delta, this.useOffsetScrolling ? 8 : 0.5);
    }
    if (this.useOffsetScrolling) {
      roomCanvas.screenOffsetX = -roomCamera.location.x;
      roomCanvas.screenOffsetY = -roomCamera.location.y;
    } else {
      geometry.adjustLocation(roomCamera.location, 25);
    }
  }
  getRoomCanvasRectangle(roomId, canvasId) {
    let roomCanvas = this.getRoomCanvas(roomId, canvasId);
    return roomCanvas != null ? new FlashRectangle(0, 0, roomCanvas.width, roomCanvas.height) : null;
  }
  getRoomCanvasScreenOffset(roomId, canvasId = -1) {
    let roomCanvas = this.getRoomCanvas(roomId, canvasId === -1 ? this._activeRoomActiveCanvas : canvasId);
    return roomCanvas != null ? new FlashPoint(roomCanvas.screenOffsetX, roomCanvas.screenOffsetY) : null;
  }
  setRoomCanvasScreenOffset(roomId, canvasId, offset) {
    let roomCanvas = this.getRoomCanvas(roomId, canvasId);
    return roomCanvas == null
      ? false
      : ((roomCanvas.screenOffsetX = offset.x), (roomCanvas.screenOffsetY = offset.y), true);
  }
  handleRoomDragging(roomRenderingCanvas, mouseX, mouseY, eventType, altKey, ctrlKey, shiftKey) {
    if (this._isGameMode || this.isCinematicCameraActive) return false;
    if (this._areaSelectionManager?.areaSelectionState === RoomAreaSelectionManager.SELECTING) {
      this._isRoomDragging = false;
      this._roomDragStarted = false;
      return false;
    }
    let deltaX = mouseX - this._lastCanvasMouseX;
    let deltaY = mouseY - this._lastCanvasMouseY;
    if (eventType === FlashMouseEvent.MOUSE_DOWN) {
      if (!altKey && !ctrlKey && !shiftKey && !this.isDecorateMode) {
        this._isRoomDragging = true;
        this._roomDragStarted = false;
        this._roomDragStartX = this._lastCanvasMouseX;
        this._roomDragStartY = this._lastCanvasMouseY;
      }
    } else if (eventType === FlashMouseEvent.MOUSE_UP) {
      if (this._isRoomDragging && ((this._isRoomDragging = false), this._roomDragStarted)) {
        let roomCamera = this.getRoomInstanceData(this._activeRoomId)?.roomCamera;
        if (roomCamera != null) {
          if (this.useOffsetScrolling) {
            if (!roomCamera.isMoving) {
              roomCamera.centeredLocX = false;
              roomCamera.centeredLocY = false;
            }
            let canvasTransformScale = this.getCanvasTransformScale(roomRenderingCanvas);
            let canvasWidth = roomRenderingCanvas.isFlipped ? -roomRenderingCanvas.width : roomRenderingCanvas.width;
            let canvasHeight = roomRenderingCanvas.isFlipped ? -roomRenderingCanvas.height : roomRenderingCanvas.height;
            let cinematicOffset = this._cameraOffsetRoomId === this._activeRoomId ? this._cameraOffset : null;
            roomCamera.resetLocation(
              new Vector3d(
                -this.normalizeScreenOffsetForScale(
                  roomRenderingCanvas.screenOffsetX - (cinematicOffset?.x ?? 0),
                  canvasWidth,
                  canvasTransformScale,
                ),
                -this.normalizeScreenOffsetForScale(
                  roomRenderingCanvas.screenOffsetY - (cinematicOffset?.y ?? 0),
                  canvasHeight,
                  canvasTransformScale,
                ),
                0,
              ),
            );
          }
          if (this._roomDraggingAlwaysCenters) {
            roomCamera.reset();
          }
        }
        this.events.dispatchEvent?.(
          new RoomEngineDragWithMouseEvent(RoomEngineDragWithMouseEvent.DRAG_END, this._activeRoomId),
        );
      }
    } else if (eventType === FlashMouseEvent.MOUSE_MOVE) {
      if (this._isRoomDragging) {
        if (!this._roomDragStarted) {
          deltaX = mouseX - this._roomDragStartX;
          deltaY = mouseY - this._roomDragStartY;
          if (
            deltaX <= -RoomEngine.ROOM_DRAG_THRESHOLD ||
            deltaX >= RoomEngine.ROOM_DRAG_THRESHOLD ||
            deltaY <= -RoomEngine.ROOM_DRAG_THRESHOLD ||
            deltaY >= RoomEngine.ROOM_DRAG_THRESHOLD
          ) {
            this._roomDragStarted = true;
            this.events.dispatchEvent?.(
              new RoomEngineDragWithMouseEvent(RoomEngineDragWithMouseEvent.DRAG_START, this._activeRoomId),
            );
          }
          deltaX = 0;
          deltaY = 0;
        }
        if (deltaX !== 0 || deltaY !== 0) {
          roomRenderingCanvas.screenOffsetX += deltaX;
          roomRenderingCanvas.screenOffsetY += deltaY;
          if (!this._roomDragStarted) {
            this.events.dispatchEvent?.(
              new RoomEngineDragWithMouseEvent(RoomEngineDragWithMouseEvent.DRAG_START, this._activeRoomId),
            );
          }
          this._roomDragStarted = true;
        }
      }
    } else if (
      (eventType === FlashMouseEvent.CLICK || eventType === FlashMouseEvent.DOUBLE_CLICK) &&
      ((this._isRoomDragging = false), this._roomDragStarted)
    ) {
      this._roomDragStarted = false;
      return true;
    }
    return false;
  }
  normalizeScreenOffsetForScale(offset, size, scale) {
    if (scale === 0 || scale === 1) return offset;
    let halfSize = size / scale / 2;
    return halfSize - (halfSize - offset) / scale;
  }
  syncRoomCameraLocationToCanvasOffset(roomId, roomRenderingCanvas) {
    if (!this.useOffsetScrolling || roomRenderingCanvas == null || roomRenderingCanvas.isFlipped) return;
    let roomCamera = this.getRoomInstanceData(roomId)?.roomCamera;
    roomCamera?.resetLocation(
      new Vector3d(
        -this.normalizeScreenOffsetForScale(
          roomRenderingCanvas.screenOffsetX,
          roomRenderingCanvas.width,
          roomRenderingCanvas.scale,
        ),
        -this.normalizeScreenOffsetForScale(
          roomRenderingCanvas.screenOffsetY,
          roomRenderingCanvas.height,
          roomRenderingCanvas.scale,
        ),
        0,
      ),
    );
  }
  getCanvasTransformScale(roomRenderingCanvas) {
    return roomRenderingCanvas.isFlipped ? -roomRenderingCanvas.scale : roomRenderingCanvas.scale;
  }
  updateVariableFxConfigs(roomId, configs) {
    this._roomManager.updateVariableFxConfigs(this.getRoomIdentifier(roomId), configs);
  }
  removeVariableFxConfigs(roomId, configIds) {
    this._roomManager.removeVariableFxConfigs(this.getRoomIdentifier(roomId), configIds);
  }
  updateVariableFxStatuses(roomId, statuses) {
    for (let status of statuses) this.updateVariableFxStatus(roomId, status);
  }
  removeVariableFxStatuses(roomId, statuses) {
    for (let status of statuses) this.removeVariableFxStatus(roomId, status);
  }
  updateVariableFxStatus(roomId, variableFxStatusUpdateData) {
    let category = variableFxStatusUpdateData.isUserEntity
      ? RoomObjectCategoryEnum.OBJECT_CATEGORY_USER
      : RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    let readyRoomObject = this.getReadyRoomObject(roomId, variableFxStatusUpdateData.entityId, category);
    if (readyRoomObject == null) {
      this.bufferVariableFxStatus(roomId, variableFxStatusUpdateData.entityId, category, variableFxStatusUpdateData);
      return;
    }
    this.removeBufferedVariableFxStatus(
      roomId,
      variableFxStatusUpdateData.entityId,
      category,
      variableFxStatusUpdateData.statusKey,
    );
    RoomEngine.applyVariableFxStatus(
      readyRoomObject,
      variableFxStatusUpdateData,
      variableFxStatusUpdateData.isInitialize,
    );
  }
  removeVariableFxStatus(roomId, variableFxStatusRemoveData) {
    let category = variableFxStatusRemoveData.isUserEntity
      ? RoomObjectCategoryEnum.OBJECT_CATEGORY_USER
      : RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    this.removeBufferedVariableFxStatus(
      roomId,
      variableFxStatusRemoveData.entityId,
      category,
      variableFxStatusRemoveData.configId + "|" + variableFxStatusRemoveData.variableId,
    );
    let readyRoomObject = this.getReadyRoomObject(roomId, variableFxStatusRemoveData.entityId, category);
    readyRoomObject
      ?.getEventHandler()
      .processUpdateMessage(
        new RoomObjectVariableFxStatusRemoveMessage(
          variableFxStatusRemoveData.configId,
          variableFxStatusRemoveData.variableId,
        ),
      );
  }
  updateWiredFurniTransparency(roomId, furniIds, transparency, allowClickThrough, easingMode) {
    for (let furniId of furniIds)
      this.applyOrBufferWiredFurniTransparency(
        roomId,
        furniId,
        new WiredFurnitureTransparencyData(transparency, allowClickThrough, easingMode),
        false,
      );
  }
  updateWiredFurniHighlight(roomId, furniIds, highlightType, strength, color, animationMode, easingMode) {
    for (let furniId of furniIds)
      this.applyOrBufferWiredFurniHighlight(
        roomId,
        furniId,
        new WiredFurnitureHighlightData(highlightType, strength, color, animationMode, easingMode),
        false,
      );
  }
  initializeWiredFurniVisualizationStates(roomId, transparencies, highlights) {
    for (let transparency of transparencies)
      this.applyOrBufferWiredFurniTransparency(
        roomId,
        transparency.furniId,
        new WiredFurnitureTransparencyData(
          transparency.transparency,
          transparency.allowClickThrough,
          transparency.easingMode,
        ),
        true,
      );
    for (let highlight of highlights)
      this.applyOrBufferWiredFurniHighlight(
        roomId,
        highlight.furniId,
        new WiredFurnitureHighlightData(
          highlight.highlightType,
          highlight.strength,
          highlight.color,
          highlight.animationMode,
          highlight.easingMode,
        ),
        true,
      );
  }
  applyOrBufferWiredFurniTransparency(roomId, furniId, wiredFurnitureTransparencyData, isInitial) {
    let wiredFurniCategory = RoomEngine.getWiredFurniCategory(furniId);
    let wiredFurniObjectId = RoomEngine.getWiredFurniObjectId(furniId);
    let readyRoomObject = this.getReadyRoomObject(roomId, wiredFurniObjectId, wiredFurniCategory);
    if (readyRoomObject == null) {
      this._bufferedRoomObjectModelDataManager.setData(
        roomId,
        wiredFurniObjectId,
        wiredFurniCategory,
        BufferedRoomObjectModelDataType.WIRED_TRANSPARENCY,
        wiredFurnitureTransparencyData,
      );
      return;
    }
    this._bufferedRoomObjectModelDataManager.removeData(
      roomId,
      wiredFurniObjectId,
      wiredFurniCategory,
      BufferedRoomObjectModelDataType.WIRED_TRANSPARENCY,
    );
    this.applyWiredFurniTransparency(readyRoomObject, wiredFurnitureTransparencyData, isInitial);
  }
  applyWiredFurniTransparency(roomObjectController, wiredFurnitureTransparencyData, isInitial) {
    roomObjectController
      .getEventHandler()
      .processUpdateMessage(
        new RoomObjectFurnitureTransparencyUpdateMessage(
          wiredFurnitureTransparencyData.transparency,
          wiredFurnitureTransparencyData.allowClickThrough,
          wiredFurnitureTransparencyData.easingMode,
          isInitial,
        ),
      );
  }
  applyOrBufferWiredFurniHighlight(roomId, furniId, wiredFurnitureHighlightData, isInitial) {
    let wiredFurniCategory = RoomEngine.getWiredFurniCategory(furniId);
    let wiredFurniObjectId = RoomEngine.getWiredFurniObjectId(furniId);
    let readyRoomObject = this.getReadyRoomObject(roomId, wiredFurniObjectId, wiredFurniCategory);
    if (readyRoomObject == null) {
      this._bufferedRoomObjectModelDataManager.setData(
        roomId,
        wiredFurniObjectId,
        wiredFurniCategory,
        BufferedRoomObjectModelDataType.WIRED_HIGHLIGHT,
        wiredFurnitureHighlightData,
      );
      return;
    }
    this._bufferedRoomObjectModelDataManager.removeData(
      roomId,
      wiredFurniObjectId,
      wiredFurniCategory,
      BufferedRoomObjectModelDataType.WIRED_HIGHLIGHT,
    );
    this.applyWiredFurniHighlight(readyRoomObject, wiredFurnitureHighlightData, isInitial);
  }
  applyWiredFurniHighlight(roomObjectController, wiredFurnitureHighlightData, isInitial) {
    roomObjectController
      .getEventHandler()
      .processUpdateMessage(
        new RoomObjectFurnitureHighlightUpdateMessage(
          wiredFurnitureHighlightData.highlightType,
          wiredFurnitureHighlightData.strength,
          wiredFurnitureHighlightData.color,
          wiredFurnitureHighlightData.animationMode,
          wiredFurnitureHighlightData.easingMode,
          isInitial,
        ),
      );
  }
  updateWiredUserTransparency(roomId, roomIndices, transparency, allowClickThrough, easingMode) {
    for (let roomIndex of roomIndices)
      this.applyOrBufferWiredUserTransparency(
        roomId,
        roomIndex,
        new WiredFurnitureTransparencyData(transparency, allowClickThrough, easingMode),
        false,
      );
  }
  updateWiredUserHighlight(roomId, roomIndices, highlightType, strength, color, animationMode, easingMode) {
    for (let roomIndex of roomIndices)
      this.applyOrBufferWiredUserHighlight(
        roomId,
        roomIndex,
        new WiredFurnitureHighlightData(highlightType, strength, color, animationMode, easingMode),
        false,
      );
  }
  initializeWiredUserVisualizationStates(roomId, transparencies, highlights) {
    for (let transparency of transparencies)
      this.applyOrBufferWiredUserTransparency(
        roomId,
        transparency.roomIndex,
        new WiredFurnitureTransparencyData(
          transparency.transparency,
          transparency.allowClickThrough,
          transparency.easingMode,
        ),
        true,
      );
    for (let highlight of highlights)
      this.applyOrBufferWiredUserHighlight(
        roomId,
        highlight.roomIndex,
        new WiredFurnitureHighlightData(
          highlight.highlightType,
          highlight.strength,
          highlight.color,
          highlight.animationMode,
          highlight.easingMode,
        ),
        true,
      );
  }
  applyOrBufferWiredUserTransparency(roomId, roomIndex, wiredFurnitureTransparencyData, isInitial) {
    let OBJECT_CATEGORY_USER = RoomObjectCategoryEnum.OBJECT_CATEGORY_USER;
    let readyRoomObject = this.getReadyRoomObject(roomId, roomIndex, OBJECT_CATEGORY_USER);
    if (readyRoomObject == null) {
      this._bufferedRoomObjectModelDataManager.setData(
        roomId,
        roomIndex,
        OBJECT_CATEGORY_USER,
        BufferedRoomObjectModelDataType.WIRED_TRANSPARENCY,
        wiredFurnitureTransparencyData,
      );
      return;
    }
    this._bufferedRoomObjectModelDataManager.removeData(
      roomId,
      roomIndex,
      OBJECT_CATEGORY_USER,
      BufferedRoomObjectModelDataType.WIRED_TRANSPARENCY,
    );
    this.applyWiredFurniTransparency(readyRoomObject, wiredFurnitureTransparencyData, isInitial);
  }
  applyOrBufferWiredUserHighlight(roomId, roomIndex, wiredFurnitureHighlightData, isInitial) {
    let OBJECT_CATEGORY_USER = RoomObjectCategoryEnum.OBJECT_CATEGORY_USER;
    let readyRoomObject = this.getReadyRoomObject(roomId, roomIndex, OBJECT_CATEGORY_USER);
    if (readyRoomObject == null) {
      this._bufferedRoomObjectModelDataManager.setData(
        roomId,
        roomIndex,
        OBJECT_CATEGORY_USER,
        BufferedRoomObjectModelDataType.WIRED_HIGHLIGHT,
        wiredFurnitureHighlightData,
      );
      return;
    }
    this._bufferedRoomObjectModelDataManager.removeData(
      roomId,
      roomIndex,
      OBJECT_CATEGORY_USER,
      BufferedRoomObjectModelDataType.WIRED_HIGHLIGHT,
    );
    this.applyWiredFurniHighlight(readyRoomObject, wiredFurnitureHighlightData, isInitial);
  }
  static getWiredFurniCategory(furniId) {
    return (furniId | 0) < 0
      ? RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
      : RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
  }
  static getWiredFurniObjectId(furniId) {
    return (furniId < 0 ? -furniId : furniId) | 0;
  }
  replaceFurnitureLabelsAndRegions(roomId, labelsAndRegions) {
    this._bufferedRoomObjectModelDataManager.clearDataType(roomId, BufferedRoomObjectModelDataType.FURNITURE_LABEL);
    this._bufferedRoomObjectModelDataManager.clearDataType(roomId, BufferedRoomObjectModelDataType.FURNITURE_REGION);
    for (let roomObject of this.getRoomObjects(roomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE))
      if (
        RoomEngine.isReadyRoomObject(roomObject) &&
        this.applyFurnitureLabelOrRegion(roomObject, null) === RoomEngine.LABEL_UPDATE_RESULT_LABEL_CHANGED
      ) {
        this.dispatchFurnitureLabelUpdated(roomId, roomObject.getId());
      }
    for (let labelOrRegion of labelsAndRegions)
      if (
        this.applyOrBufferFurnitureLabelOrRegion(roomId, labelOrRegion) === RoomEngine.LABEL_UPDATE_RESULT_LABEL_CHANGED
      ) {
        this.dispatchFurnitureLabelUpdated(roomId, labelOrRegion.furnitureId);
      }
  }
  updateFurnitureLabelsAndRegions(roomId, labelsAndRegions, removedFurniIds) {
    for (let labelOrRegion of labelsAndRegions)
      if (this.applyOrBufferFurnitureLabelOrRegion(roomId, labelOrRegion) !== RoomEngine.LABEL_UPDATE_RESULT_NONE) {
        this.dispatchFurnitureLabelUpdated(roomId, labelOrRegion.furnitureId);
      }
    for (let removedFurniId of removedFurniIds) {
      this._bufferedRoomObjectModelDataManager.removeData(
        roomId,
        removedFurniId,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
        BufferedRoomObjectModelDataType.FURNITURE_LABEL,
      );
      this._bufferedRoomObjectModelDataManager.removeData(
        roomId,
        removedFurniId,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
        BufferedRoomObjectModelDataType.FURNITURE_REGION,
      );
      let readyRoomObject = this.getReadyRoomObject(
        roomId,
        removedFurniId,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
      );
      if (
        readyRoomObject != null &&
        this.applyFurnitureLabelOrRegion(readyRoomObject, null) === RoomEngine.LABEL_UPDATE_RESULT_LABEL_CHANGED
      ) {
        this.dispatchFurnitureLabelUpdated(roomId, removedFurniId);
      }
    }
  }
  applyOrBufferFurnitureLabelOrRegion(roomId, furnitureLabelData) {
    let dataType =
      furnitureLabelData instanceof FurnitureRegionData
        ? BufferedRoomObjectModelDataType.FURNITURE_REGION
        : BufferedRoomObjectModelDataType.FURNITURE_LABEL;
    let otherDataType =
      furnitureLabelData instanceof FurnitureRegionData
        ? BufferedRoomObjectModelDataType.FURNITURE_LABEL
        : BufferedRoomObjectModelDataType.FURNITURE_REGION;
    this._bufferedRoomObjectModelDataManager.removeData(
      roomId,
      furnitureLabelData.furnitureId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
      otherDataType,
    );
    let readyRoomObject = this.getReadyRoomObject(
      roomId,
      furnitureLabelData.furnitureId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    return readyRoomObject == null
      ? (this._bufferedRoomObjectModelDataManager.setData(
          roomId,
          furnitureLabelData.furnitureId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
          dataType,
          furnitureLabelData,
        ),
        RoomEngine.LABEL_UPDATE_RESULT_NONE)
      : (this._bufferedRoomObjectModelDataManager.removeData(
          roomId,
          furnitureLabelData.furnitureId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
          dataType,
        ),
        this.applyFurnitureLabelOrRegion(readyRoomObject, furnitureLabelData));
  }
  applyFurnitureLabelOrRegion(roomObjectController, furnitureLabelData) {
    let logicType = this._roomContentLoader.getLogicType(roomObjectController.getType());
    let model = roomObjectController.getModel();
    let labelData = TypeCast.as({
      value: model.getObject(RoomObjectVariableEnum.FURNITURE_LABEL_DATA),
      classType: FurnitureLabelData,
    });
    let regionData = TypeCast.as({
      value: model.getObject(RoomObjectVariableEnum.FURNITURE_REGION_DATA),
      classType: FurnitureRegionData,
    });
    if (furnitureLabelData instanceof FurnitureRegionData) {
      if (logicType !== RoomObjectLogicEnum.FURNITURE_REGION)
        return logicType === RoomObjectLogicEnum.FURNITURE_LABEL && labelData != null
          ? (roomObjectController
              .getEventHandler()
              .processUpdateMessage(new RoomObjectFurnitureLabelUpdateMessage(null)),
            RoomEngine.LABEL_UPDATE_RESULT_LABEL_CHANGED)
          : RoomEngine.LABEL_UPDATE_RESULT_NONE;
      if (regionData == null || !regionData.equals(furnitureLabelData)) {
        roomObjectController
          .getEventHandler()
          .processUpdateMessage(
            new RoomObjectFurnitureRegionUpdateMessage(
              furnitureLabelData.title,
              furnitureLabelData.description,
              furnitureLabelData.xOffset,
              furnitureLabelData.yOffset,
              furnitureLabelData.minWidth,
              furnitureLabelData.minHeight,
              furnitureLabelData.color,
              furnitureLabelData.areas,
            ),
          );
      }
    } else {
      if (furnitureLabelData != null)
        return logicType !== RoomObjectLogicEnum.FURNITURE_LABEL
          ? (logicType === RoomObjectLogicEnum.FURNITURE_REGION &&
              regionData != null &&
              roomObjectController
                .getEventHandler()
                .processUpdateMessage(new RoomObjectFurnitureRegionUpdateMessage(null)),
            RoomEngine.LABEL_UPDATE_RESULT_APPLIED)
          : labelData == null || !labelData.equals(furnitureLabelData)
            ? (roomObjectController
                .getEventHandler()
                .processUpdateMessage(
                  new RoomObjectFurnitureLabelUpdateMessage(
                    furnitureLabelData.text,
                    furnitureLabelData.bubbleColor,
                    furnitureLabelData.visibility,
                    furnitureLabelData.alwaysOpen,
                  ),
                ),
              RoomEngine.LABEL_UPDATE_RESULT_LABEL_CHANGED)
            : RoomEngine.LABEL_UPDATE_RESULT_APPLIED;
      if (logicType === RoomObjectLogicEnum.FURNITURE_LABEL) {
        if (labelData != null) {
          roomObjectController.getEventHandler().processUpdateMessage(new RoomObjectFurnitureLabelUpdateMessage(null));
          return RoomEngine.LABEL_UPDATE_RESULT_LABEL_CHANGED;
        }
      } else if (logicType === RoomObjectLogicEnum.FURNITURE_REGION && regionData != null) {
        roomObjectController.getEventHandler().processUpdateMessage(new RoomObjectFurnitureRegionUpdateMessage(null));
      }
    }
    return RoomEngine.LABEL_UPDATE_RESULT_NONE;
  }
  dispatchFurnitureLabelUpdated(roomId, furnitureId) {
    this.events?.dispatchEvent(
      new RoomEngineFurnitureLabelEvent(RoomEngineFurnitureLabelEvent.FURNITURE_LABEL_UPDATED, roomId, furnitureId),
    );
  }
  bufferVariableFxStatus(roomId, objectId, category, variableFxStatusUpdateData) {
    let statuses = TypeCast.as({
      value: this._bufferedRoomObjectModelDataManager.getData(
        roomId,
        objectId,
        category,
        BufferedRoomObjectModelDataType.VARIABLE_FX_STATUS,
      ),
      classType: HabboMap,
    });
    if (statuses == null) {
      statuses = new HabboMap();
      this._bufferedRoomObjectModelDataManager.setData(
        roomId,
        objectId,
        category,
        BufferedRoomObjectModelDataType.VARIABLE_FX_STATUS,
        statuses,
      );
    }
    if (statuses.hasKey(variableFxStatusUpdateData.statusKey)) {
      statuses.replace(variableFxStatusUpdateData.statusKey, variableFxStatusUpdateData.clone());
    } else {
      statuses.add(variableFxStatusUpdateData.statusKey, variableFxStatusUpdateData.clone());
    }
  }
  removeBufferedVariableFxStatus(roomId, objectId, category, statusKey) {
    let statuses = TypeCast.as({
      value: this._bufferedRoomObjectModelDataManager.getData(
        roomId,
        objectId,
        category,
        BufferedRoomObjectModelDataType.VARIABLE_FX_STATUS,
      ),
      classType: HabboMap,
    });
    if (statuses != null) {
      statuses.remove(statusKey);
      if (statuses.length === 0) {
        this._bufferedRoomObjectModelDataManager.removeData(
          roomId,
          objectId,
          category,
          BufferedRoomObjectModelDataType.VARIABLE_FX_STATUS,
        );
        statuses.dispose();
      }
    }
  }
  static applyVariableFxStatus(roomObjectController, variableFxStatusUpdateData, isInitialize) {
    roomObjectController
      .getEventHandler()
      .processUpdateMessage(
        new RoomObjectVariableFxStatusUpdateMessage(
          variableFxStatusUpdateData.configId,
          variableFxStatusUpdateData.variableId,
          variableFxStatusUpdateData.value,
          variableFxStatusUpdateData.overrideMinValue,
          variableFxStatusUpdateData.overrideMaxValue,
          variableFxStatusUpdateData.extra,
          isInitialize,
        ),
      );
  }
  captureFurnitureLabelData(bufferedRoomObjectModelDataEvent) {
    if (bufferedRoomObjectModelDataEvent.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) return;
    let labelData = TypeCast.as({
      value: bufferedRoomObjectModelDataEvent.roomObject
        .getModel()
        .getObject(RoomObjectVariableEnum.FURNITURE_LABEL_DATA),
      classType: FurnitureLabelData,
    });
    this.setCapturedRoomObjectModelData(
      bufferedRoomObjectModelDataEvent,
      BufferedRoomObjectModelDataType.FURNITURE_LABEL,
      labelData,
    );
  }
  captureFurnitureRegionData(bufferedRoomObjectModelDataEvent) {
    if (bufferedRoomObjectModelDataEvent.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) return;
    let regionData = TypeCast.as({
      value: bufferedRoomObjectModelDataEvent.roomObject
        .getModel()
        .getObject(RoomObjectVariableEnum.FURNITURE_REGION_DATA),
      classType: FurnitureRegionData,
    });
    this.setCapturedRoomObjectModelData(
      bufferedRoomObjectModelDataEvent,
      BufferedRoomObjectModelDataType.FURNITURE_REGION,
      regionData,
    );
  }
  captureWiredFurnitureTransparencyData(bufferedRoomObjectModelDataEvent) {
    if (
      !RoomEngine.isFurnitureCategory(bufferedRoomObjectModelDataEvent.category) &&
      bufferedRoomObjectModelDataEvent.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_USER
    )
      return;
    let transparencyData = TypeCast.as({
      value: bufferedRoomObjectModelDataEvent.roomObject
        .getModel()
        .getObject(RoomObjectVariableEnum.FURNITURE_WIRED_TRANSPARENCY_DATA),
      classType: WiredFurnitureTransparencyData,
    });
    this.setCapturedRoomObjectModelData(
      bufferedRoomObjectModelDataEvent,
      BufferedRoomObjectModelDataType.WIRED_TRANSPARENCY,
      transparencyData,
    );
  }
  captureWiredFurnitureHighlightData(bufferedRoomObjectModelDataEvent) {
    if (
      !RoomEngine.isFurnitureCategory(bufferedRoomObjectModelDataEvent.category) &&
      bufferedRoomObjectModelDataEvent.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_USER
    )
      return;
    let highlightData = TypeCast.as({
      value: bufferedRoomObjectModelDataEvent.roomObject
        .getModel()
        .getObject(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_DATA),
      classType: WiredFurnitureHighlightData,
    });
    this.setCapturedRoomObjectModelData(
      bufferedRoomObjectModelDataEvent,
      BufferedRoomObjectModelDataType.WIRED_HIGHLIGHT,
      highlightData,
    );
  }
  captureVariableFxStatusData(bufferedRoomObjectModelDataEvent) {
    if (
      bufferedRoomObjectModelDataEvent.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE &&
      bufferedRoomObjectModelDataEvent.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_USER
    )
      return;
    let modelData = TypeCast.as({
      value: bufferedRoomObjectModelDataEvent.roomObject
        .getModel()
        .getObject(RoomObjectVariableEnum.VARIABLE_FX_STATUSES),
      classType: VariableFxStatusModelData,
    });
    if (modelData == null || modelData.statusesByConfig == null) {
      this.setCapturedRoomObjectModelData(
        bufferedRoomObjectModelDataEvent,
        BufferedRoomObjectModelDataType.VARIABLE_FX_STATUS,
        null,
      );
      return;
    }
    let habboMap = new HabboMap();
    for (let i = 0; i < modelData.statusesByConfig.length; i++) {
      let withIndex = modelData.statusesByConfig.getWithIndex(i);
      for (let j = 0; j < withIndex.length; j++) {
        let status = withIndex.getWithIndex(j);
        let statusKey = status.configId + "|" + status.variableId;
        habboMap.add(
          statusKey,
          new VariableFxStatusUpdateData(
            statusKey,
            true,
            bufferedRoomObjectModelDataEvent.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
            bufferedRoomObjectModelDataEvent.objectId,
            status.value,
            status.overrideMinValue,
            status.overrideMaxValue,
            status.extra.clone(),
          ),
        );
      }
    }
    if (habboMap.length === 0) {
      habboMap.dispose();
      this.setCapturedRoomObjectModelData(
        bufferedRoomObjectModelDataEvent,
        BufferedRoomObjectModelDataType.VARIABLE_FX_STATUS,
        null,
      );
    } else {
      this.setCapturedRoomObjectModelData(
        bufferedRoomObjectModelDataEvent,
        BufferedRoomObjectModelDataType.VARIABLE_FX_STATUS,
        habboMap,
      );
    }
  }
  setCapturedRoomObjectModelData(bufferedRoomObjectModelDataEvent, dataType, data) {
    if (data == null) {
      this._bufferedRoomObjectModelDataManager.removeData(
        bufferedRoomObjectModelDataEvent.roomId,
        bufferedRoomObjectModelDataEvent.objectId,
        bufferedRoomObjectModelDataEvent.category,
        dataType,
      );
    } else {
      this._bufferedRoomObjectModelDataManager.setData(
        bufferedRoomObjectModelDataEvent.roomId,
        bufferedRoomObjectModelDataEvent.objectId,
        bufferedRoomObjectModelDataEvent.category,
        dataType,
        data,
      );
    }
  }
  restoreFurnitureLabelData(bufferedRoomObjectModelDataEvent) {
    if (
      bufferedRoomObjectModelDataEvent.dataType !== BufferedRoomObjectModelDataType.FURNITURE_LABEL ||
      bufferedRoomObjectModelDataEvent.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
    )
      return;
    let labelData = TypeCast.as({ value: bufferedRoomObjectModelDataEvent.data, classType: FurnitureLabelData });
    if (labelData != null) {
      if (
        this.applyFurnitureLabelOrRegion(bufferedRoomObjectModelDataEvent.roomObject, labelData) ===
        RoomEngine.LABEL_UPDATE_RESULT_LABEL_CHANGED
      ) {
        this.dispatchFurnitureLabelUpdated(
          bufferedRoomObjectModelDataEvent.roomId,
          bufferedRoomObjectModelDataEvent.objectId,
        );
      }
      bufferedRoomObjectModelDataEvent.markRestored();
    }
  }
  restoreFurnitureRegionData(bufferedRoomObjectModelDataEvent) {
    if (
      bufferedRoomObjectModelDataEvent.dataType !== BufferedRoomObjectModelDataType.FURNITURE_REGION ||
      bufferedRoomObjectModelDataEvent.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
    )
      return;
    let regionData = TypeCast.as({ value: bufferedRoomObjectModelDataEvent.data, classType: FurnitureRegionData });
    if (regionData != null) {
      if (
        this.applyFurnitureLabelOrRegion(bufferedRoomObjectModelDataEvent.roomObject, regionData) ===
        RoomEngine.LABEL_UPDATE_RESULT_LABEL_CHANGED
      ) {
        this.dispatchFurnitureLabelUpdated(
          bufferedRoomObjectModelDataEvent.roomId,
          bufferedRoomObjectModelDataEvent.objectId,
        );
      }
      bufferedRoomObjectModelDataEvent.markRestored();
    }
  }
  restoreWiredFurnitureTransparencyData(bufferedRoomObjectModelDataEvent) {
    if (
      bufferedRoomObjectModelDataEvent.dataType !== BufferedRoomObjectModelDataType.WIRED_TRANSPARENCY ||
      (!RoomEngine.isFurnitureCategory(bufferedRoomObjectModelDataEvent.category) &&
        bufferedRoomObjectModelDataEvent.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_USER)
    )
      return;
    let transparencyData = TypeCast.as({
      value: bufferedRoomObjectModelDataEvent.data,
      classType: WiredFurnitureTransparencyData,
    });
    if (transparencyData != null) {
      this.applyWiredFurniTransparency(bufferedRoomObjectModelDataEvent.roomObject, transparencyData, true);
      bufferedRoomObjectModelDataEvent.markRestored();
    }
  }
  restoreWiredFurnitureHighlightData(bufferedRoomObjectModelDataEvent) {
    if (
      bufferedRoomObjectModelDataEvent.dataType !== BufferedRoomObjectModelDataType.WIRED_HIGHLIGHT ||
      (!RoomEngine.isFurnitureCategory(bufferedRoomObjectModelDataEvent.category) &&
        bufferedRoomObjectModelDataEvent.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_USER)
    )
      return;
    let highlightData = TypeCast.as({
      value: bufferedRoomObjectModelDataEvent.data,
      classType: WiredFurnitureHighlightData,
    });
    if (highlightData != null) {
      this.applyWiredFurniHighlight(bufferedRoomObjectModelDataEvent.roomObject, highlightData, true);
      bufferedRoomObjectModelDataEvent.markRestored();
    }
  }
  restoreVariableFxStatusData(bufferedRoomObjectModelDataEvent) {
    if (
      bufferedRoomObjectModelDataEvent.dataType !== BufferedRoomObjectModelDataType.VARIABLE_FX_STATUS ||
      (bufferedRoomObjectModelDataEvent.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE &&
        bufferedRoomObjectModelDataEvent.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_USER)
    )
      return;
    let statuses = TypeCast.as({ value: bufferedRoomObjectModelDataEvent.data, classType: HabboMap });
    if (statuses != null) {
      for (let i = 0; i < statuses.length; i++)
        RoomEngine.applyVariableFxStatus(bufferedRoomObjectModelDataEvent.roomObject, statuses.getWithIndex(i), true);
      bufferedRoomObjectModelDataEvent.markRestored();
    }
  }
  static isFurnitureCategory(category) {
    return (
      category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE ||
      category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
    );
  }
  getReadyRoomObject(roomId, objectId, category) {
    let existingRoomObject = this.getExistingRoomObject(roomId, objectId, category);
    return RoomEngine.isReadyRoomObject(existingRoomObject) ? existingRoomObject : null;
  }
  getExistingRoomObject(roomId, objectId, category) {
    let room = this.getRoom(roomId);
    return room == null ? null : room.getObject(objectId, category);
  }
  static isReadyRoomObject(roomObjectController) {
    return (
      roomObjectController != null &&
      roomObjectController.isInitialized() &&
      roomObjectController.getEventHandler() != null
    );
  }
  restoreBufferedRoomObjectModelData(roomId, objectId, category, roomObjectController) {
    if (RoomEngine.isReadyRoomObject(roomObjectController)) {
      this._bufferedRoomObjectModelDataManager.restoreObject(roomId, objectId, category, roomObjectController);
    }
  }
  updateFurnitureColor(roomId, furniIds, red, green, blue) {
    for (let furniId of furniIds) {
      let objectFurniture = this.getObjectFurniture(roomId, furniId);
      if (objectFurniture == null) continue;
      let model = objectFurniture.getModel();
      let stringToStringMap = model.getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA);
      stringToStringMap.setProperty("r", String(red | 0));
      stringToStringMap.setProperty("g", String(green | 0));
      stringToStringMap.setProperty("b", String(blue | 0));
      let mapStuffData = new MapStuffData(stringToStringMap);
      mapStuffData.uniqueSerialNumber = model.getNumber(RoomObjectVariableEnum.FURNITURE_UNIQUE_SERIAL_NUMBER);
      mapStuffData.uniqueSeriesSize = model.getNumber(RoomObjectVariableEnum.FURNITURE_UNIQUE_EDITION_SIZE);
      this.updateObjectFurniture(roomId, furniId, null, null, objectFurniture.getState(0), mapStuffData);
    }
  }
  getRoomObjectsAt(roomId, canvasId, point, tolerance = 0) {
    return (this.getRoomCanvas(roomId, canvasId)?.getRoomObjectsAtPoint(point.x, point.y, tolerance) ?? []).map(
      (roomObject) => ({ object: roomObject, category: this.getRoomObjectCategory(roomObject.getType()) }),
    );
  }
  setRoomCanvasColor(roomId, canvasId, color) {
    this.getRoomCanvas(roomId, canvasId)?.setRoomColor(color);
  }
  setHighlightedRoomObject(roomId, canvasId, selectedObject) {
    let roomCanvas = this.getRoomCanvas(roomId, canvasId);
    if (roomCanvas == null) return;
    let roomObject =
      selectedObject == null ? null : this.getRoomObject(roomId, selectedObject.id, selectedObject.category);
    let isAvatar =
      selectedObject?.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER &&
      roomObject != null &&
      RoomObjectUserTypes.getVisualizationType(roomObject.getType()) === RoomObjectUserTypes.USER;
    roomCanvas.setHighlightedObject(roomObject, isAvatar);
  }
  handleRoomCanvasMouseEvent(
    activeRoomActiveCanvas,
    lastCanvasMouseX,
    lastCanvasMouseY,
    eventType,
    altKey,
    ctrlKey,
    shiftKey,
    buttonDown,
  ) {
    if (
      !this._isRoomDragging &&
      ((this._mouseEventsDisabledAboveY > 0 && lastCanvasMouseY < this._mouseEventsDisabledAboveY) ||
        (this._mouseEventsDisabledLeftToX > 0 && lastCanvasMouseX < this._mouseEventsDisabledLeftToX) ||
        this.isMouseEventDisabledByRect(lastCanvasMouseX, lastCanvasMouseY))
    )
      return;
    let roomCanvas = this.getRoomCanvas(this._activeRoomId, activeRoomActiveCanvas);
    if (roomCanvas == null) return;
    if (eventType === FlashMouseEvent.CLICK && ctrlKey && altKey) {
      if (this.isCinematicCameraActive && !this._isZoomAllowedInCinematic) return;
      this.events.dispatchEvent?.(new RoomEngineEvent(RoomEngineEvent.CINEMATIC_CAMERA_MANUAL_ZOOM, this.activeRoomId));
      let newScale = shiftKey ? roomCanvas.scale >> 1 : roomCanvas.scale < 1 ? 1 : roomCanvas.scale << 1;
      this.setRoomCanvasScale(
        this.activeRoomId,
        this._activeRoomActiveCanvas,
        newScale,
        new FlashPoint(lastCanvasMouseX, lastCanvasMouseY),
      );
      return;
    }
    let overlaySprite = this.getOverlaySprite(roomCanvas);
    let overlayIconSprite = this.getOverlayIconSprite(overlaySprite, RoomEngine.OBJECT_ICON_SPRITE);
    if (overlayIconSprite != null) {
      let iconBitmap = overlayIconSprite.getChildAt(0);
      let width = iconBitmap?.bitmapData?.width ?? 0;
      let height = iconBitmap?.bitmapData?.height ?? 0;
      overlayIconSprite.x = lastCanvasMouseX - width / 2;
      overlayIconSprite.y = lastCanvasMouseY - height / 2;
    }
    if (eventType === FlashMouseEvent.CLICK && this._areaSelectionManager?.finishSelecting() === true)
      this._areaSelectionManager.finishSelecting();
    else if (
      !this.handleRoomDragging(roomCanvas, lastCanvasMouseX, lastCanvasMouseY, eventType, altKey, ctrlKey, shiftKey) &&
      !roomCanvas.handleMouseEvent(lastCanvasMouseX, lastCanvasMouseY, eventType, altKey, ctrlKey, shiftKey, buttonDown)
    ) {
      let mouseEventName = "";
      if (eventType === FlashMouseEvent.CLICK) {
        this.events.dispatchEvent?.(
          new RoomEngineObjectEvent(
            RoomEngineObjectEvent.DESELECTED,
            this._activeRoomId,
            -1,
            RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED,
          ),
        );
        mouseEventName = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_CLICK;
      } else {
        if (eventType === FlashMouseEvent.MOUSE_MOVE) {
          mouseEventName = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_MOVE;
        } else {
          if (eventType === FlashMouseEvent.MOUSE_DOWN) {
            mouseEventName = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_DOWN;
          }
        }
      }
      if (mouseEventName.length > 0 && this._roomObjectEventHandler != null) {
        let roomObject = this.getRoomObject(
          this._activeRoomId,
          RoomEngine.OBJECT_ID_ROOM,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM,
        );
        if (roomObject != null) {
          this._roomObjectEventHandler.handleRoomObjectEvent(
            new RoomObjectMouseEvent(mouseEventName, roomObject, "", altKey),
            this._activeRoomId,
          );
        }
      }
    }
    this._activeRoomActiveCanvas = activeRoomActiveCanvas;
    this._lastCanvasMouseX = lastCanvasMouseX;
    this._lastCanvasMouseY = lastCanvasMouseY;
  }
  isMouseEventDisabledByRect(x, y) {
    if (this._mouseEventsDisabledRects == null) return false;
    for (let rect of this._mouseEventsDisabledRects.getValues()) if (rect != null && rect.contains(x, y)) return true;
    return false;
  }
  getObjectsByCategory(category) {
    return this.getRoomObjects(this._activeRoomId, category);
  }
  getRoomGeometry(roomId) {
    return this.getRoomCanvasGeometry(roomId, this._activeRoomActiveCanvas);
  }
  getRoomObjectCount(roomId, category) {
    return this.getRoom(roomId)?.getObjectCount(category) ?? 0;
  }
  getRoomObject(roomId, objectId, category) {
    if (!this._roomEngineInitialized) return null;
    let roomIdentifier = this.getRoomIdentifier(roomId);
    if (roomId === 0) {
      roomIdentifier = RoomEngine.ROOM_TEMP_ID;
    }
    return this.getObject(roomIdentifier, objectId, category);
  }
  getRoomObjectWithIndex(roomId, index, category) {
    return this.getRoom(roomId)?.getObjectWithIndex(index, category) ?? null;
  }
  getRoomObjectCategory(type) {
    return this._roomContentLoader?.getObjectCategory(type) ?? RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
  }
  updateObjectRoomWindow(roomId, objectId, addMask = true) {
    let maskId = `${RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM}_${objectId}`;
    let message = null;
    let objectWallItem = this.getObjectWallItem(roomId, objectId);
    if (objectWallItem != null) {
      let model = objectWallItem.getModel();
      if (model != null && model.getNumber(RoomObjectVariableEnum.FURNITURE_USES_PLANE_MASK) > 0) {
        let string = model.getString(RoomObjectVariableEnum.FURNITURE_PLANE_MASK_TYPE);
        let location = objectWallItem.getLocation();
        message = addMask
          ? new RoomObjectRoomMaskUpdateMessage(RoomObjectRoomMaskUpdateMessage.ADD_MASK, maskId, string, location)
          : new RoomObjectRoomMaskUpdateMessage(RoomObjectRoomMaskUpdateMessage.REMOVE_MASK, maskId);
      }
    } else message = new RoomObjectRoomMaskUpdateMessage(RoomObjectRoomMaskUpdateMessage.REMOVE_MASK, maskId);
    let eventHandler = this.getObjectRoom(roomId)?.getEventHandler() ?? null;
    if (eventHandler != null && message != null) {
      eventHandler.processUpdateMessage(message);
    }
  }
  getOverlaySprite(roomRenderingCanvas) {
    return roomRenderingCanvas == null
      ? null
      : roomRenderingCanvas.displayObject?.getChildByName(RoomEngine.OVERLAY_CHILD_NAME);
  }
  addOverlayIconSprite(sprite, name, bitmapData) {
    if (sprite == null || bitmapData == null || this.getOverlayIconSprite(sprite, name) != null) return null;
    let flashSprite = new FlashSprite();
    flashSprite.name = name;
    flashSprite.mouseEnabled = false;
    let bitmap = new Bitmap();
    bitmap.bitmapData = bitmapData;
    flashSprite.addChild(bitmap);
    sprite.addChild(flashSprite);
    return flashSprite;
  }
  removeOverlayIconSprite(sprite, name) {
    if (sprite == null) return false;
    for (let i = sprite.numChildren - 1; i >= 0; i--) {
      let child = sprite.getChildAt(i);
      if (child?.name === name) {
        sprite.removeChildAt(i);
        let bitmap = child.getChildAt(0);
        if (bitmap?.bitmapData != null) {
          bitmap.bitmapData.dispose();
          bitmap.bitmapData = null;
        }
        return true;
      }
    }
    return false;
  }
  getOverlayIconSprite(sprite, name) {
    if (sprite == null) return null;
    for (let i = sprite.numChildren - 1; i >= 0; i--) {
      let child = sprite.getChildAt(i);
      if (child?.name === name) return child;
    }
    return null;
  }
  setObjectMoverIconSprite(
    typeId,
    category,
    useRoomObject,
    instanceData = null,
    stuffData = null,
    state = -1,
    animFrame = -1,
    posture = null,
  ) {
    let image = null;
    if (useRoomObject) image = this.getRoomObjectImage(this._activeRoomId, typeId, category, new Vector3d(), 1, null);
    else if (this._roomContentLoader != null) {
      let objectType = null;
      let colorIndex = 0;
      if (category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
        objectType = this._roomContentLoader.getActiveObjectType(typeId);
        colorIndex = this._roomContentLoader.getActiveObjectColorIndex(typeId);
      } else {
        if (category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
          objectType = this._roomContentLoader.getWallItemType(typeId, instanceData);
          colorIndex = this._roomContentLoader.getWallItemColorIndex(typeId);
        }
      }
      if (category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
        if (((objectType = RoomObjectUserTypes.getName(typeId)), objectType === RoomObjectUserTypes.PET)) {
          objectType = this.getPetType(instanceData);
          let petFigureData = new PetFigureData(instanceData ?? "");
          image = this.getPetImage(
            petFigureData.typeId,
            petFigureData.paletteId,
            petFigureData.color,
            new Vector3d(180),
            64,
            null,
            true,
            0,
            petFigureData.customParts,
            posture,
          );
        } else
          image = this.getGenericRoomObjectImage(
            objectType,
            instanceData ?? "",
            new Vector3d(180),
            1,
            null,
            0,
            null,
            stuffData,
            state,
            animFrame,
            posture,
          );
      } else
        image = this.getGenericRoomObjectImage(
          objectType,
          String(colorIndex),
          new Vector3d(),
          1,
          null,
          0,
          instanceData,
          stuffData,
          state,
          animFrame,
          posture,
        );
    }
    if (image?.data == null) return;
    let activeRoomActiveCanvas = this.getActiveRoomActiveCanvas();
    if (activeRoomActiveCanvas != null) {
      let overlaySprite = this.getOverlaySprite(activeRoomActiveCanvas);
      this.removeOverlayIconSprite(overlaySprite, RoomEngine.OBJECT_ICON_SPRITE);
      let iconSprite = this.addOverlayIconSprite(overlaySprite, RoomEngine.OBJECT_ICON_SPRITE, image.data);
      if (iconSprite != null) {
        iconSprite.x = this._lastCanvasMouseX - image.data.width / 2;
        iconSprite.y = this._lastCanvasMouseY - image.data.height / 2;
      }
    }
  }
  setObjectMoverIconSpriteVisible(objectMoverIconSpriteVisible) {
    let activeRoomActiveCanvas = this.getActiveRoomActiveCanvas();
    if (activeRoomActiveCanvas != null) {
      let overlayIconSprite = this.getOverlayIconSprite(
        this.getOverlaySprite(activeRoomActiveCanvas),
        RoomEngine.OBJECT_ICON_SPRITE,
      );
      if (overlayIconSprite != null) {
        overlayIconSprite.visible = objectMoverIconSpriteVisible;
      }
    }
    this._objectMoverIconSpriteVisible = objectMoverIconSpriteVisible;
  }
  getObjectMoverIconSpriteVisible() {
    let activeRoomActiveCanvas = this.getActiveRoomActiveCanvas();
    if (activeRoomActiveCanvas != null) {
      let overlayIconSprite = this.getOverlayIconSprite(
        this.getOverlaySprite(activeRoomActiveCanvas),
        RoomEngine.OBJECT_ICON_SPRITE,
      );
      if (overlayIconSprite != null) return overlayIconSprite.visible;
    }
    return false;
  }
  removeObjectMoverIconSprite() {
    let activeRoomActiveCanvas = this.getActiveRoomActiveCanvas();
    if (activeRoomActiveCanvas != null) {
      this.removeOverlayIconSprite(this.getOverlaySprite(activeRoomActiveCanvas), RoomEngine.OBJECT_ICON_SPRITE);
    }
    this._objectMoverIconSpriteVisible = false;
  }
  getSelectedObjectData(roomId) {
    return this.getRoomInstanceData(roomId)?.selectedObject ?? null;
  }
  setSelectedObjectData(roomId, selectedRoomObjectData) {
    let roomInstanceData = this.getRoomInstanceData(roomId);
    if (roomInstanceData != null) {
      roomInstanceData.selectedObject = selectedRoomObjectData;
      if (selectedRoomObjectData != null) {
        roomInstanceData.placedObject = null;
      }
    }
  }
  setPlacedObjectData(roomId, selectedRoomObjectData) {
    let roomInstanceData = this.getRoomInstanceData(roomId);
    if (roomInstanceData != null) {
      roomInstanceData.placedObject = selectedRoomObjectData;
    }
  }
  getPlacedObjectData(roomId) {
    return this.getRoomInstanceData(roomId)?.placedObject ?? null;
  }
  modifyRoomObject(objectId, category, operation) {
    return this._roomObjectEventHandler?.modifyRoomObject(this._activeRoomId, objectId, category, operation) ?? false;
  }
  rotateActiveObjectPreview(forward) {
    return this._roomObjectEventHandler?.rotateActiveObjectPreview(this._activeRoomId, forward) ?? false;
  }
  modifyRoomObjectDataWithMap(objectId, category, operation, map) {
    return (
      this._roomObjectEventHandler?.modifyRoomObjectData(this._activeRoomId, objectId, category, operation, map) ??
      false
    );
  }
  modifyRoomObjectData(objectId, category, color, data) {
    switch (category) {
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
        return this._roomObjectEventHandler?.modifyWallItemData(this._activeRoomId, objectId, color, data) ?? false;
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE: {
        let habboMap = new HabboMap();
        habboMap.add("color", color);
        habboMap.add("data", data);
        return this.modifyRoomObjectDataWithMap(
          objectId,
          category,
          RoomObjectOperationEnum.OBJECT_SAVE_STUFF_DATA,
          habboMap,
        );
      }
    }
    return false;
  }
  deleteRoomObject(objectId, category) {
    return category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
      ? (this._roomObjectEventHandler?.deleteWallItem(this._activeRoomId, objectId) ?? false)
      : this.modifyRoomObject(objectId, category, RoomObjectOperationEnum.OBJECT_PICKUP);
  }
  initializeRoomObjectInsert(
    placementSource,
    objectId,
    category,
    typeId,
    instanceData = null,
    stuffData = null,
    state = -1,
    animFrame = -1,
    posture = null,
    repeatedPlacement = false,
  ) {
    let room = this.getRoom(this._activeRoomId);
    return room == null || room.getNumber(RoomVariableEnum.ROOM_IS_PUBLIC) !== 0
      ? false
      : (this._roomObjectEventHandler?.initializeRoomObjectInsert(
          placementSource,
          this._activeRoomId,
          objectId,
          category,
          typeId,
          instanceData,
          stuffData,
          state,
          animFrame,
          posture,
          repeatedPlacement,
        ) ?? false);
  }
  cancelRoomObjectInsert() {
    this._roomObjectEventHandler?.cancelRoomObjectInsert(this._activeRoomId);
  }
  selectAvatar(roomId, avatarId) {
    this._roomObjectEventHandler?.setSelectedAvatar(roomId, avatarId, true);
  }
  getSelectedAvatarId() {
    return this._roomObjectEventHandler?.getSelectedAvatarId() ?? -1;
  }
  selectRoomObject(roomId, objectId, category) {
    this._roomObjectEventHandler?.setSelectedObject(roomId, objectId, category);
  }
  addObjectFurniture(
    roomId,
    objectId,
    typeId,
    location,
    direction,
    state,
    stuffData,
    extra = Number.NaN,
    expiryTime = -1,
    usagePolicy = 0,
    ownerId = 0,
    ownerName = "",
    isSynchronized = true,
    isRealRoomObject = true,
    sizeZ = Number.NaN,
  ) {
    let roomInstanceData = this.getRoomInstanceData(roomId);
    return roomInstanceData == null
      ? false
      : (roomInstanceData.addFurnitureData(
          new FurnitureData(
            objectId,
            typeId,
            null,
            location,
            direction,
            state,
            stuffData,
            extra,
            expiryTime,
            usagePolicy,
            ownerId,
            ownerName,
            isSynchronized,
            isRealRoomObject,
            sizeZ,
          ),
        ),
        true);
  }
  addObjectFurnitureByName(roomId, objectId, className, location, direction, state, stuffData, extra = Number.NaN) {
    let roomInstanceData = this.getRoomInstanceData(roomId);
    return roomInstanceData == null
      ? false
      : (roomInstanceData.addFurnitureData(
          new FurnitureData(objectId, 0, className, location, direction, state, stuffData, extra, 0),
        ),
        true);
  }
  updateObjectFurniture(roomId, objectId, location, direction, state, stuffData, extra = Number.NaN) {
    let objectFurniture = this.getObjectFurniture(roomId, objectId);
    if (objectFurniture == null) return false;
    let roomObjectUpdateMessage = new RoomObjectUpdateMessage(location, direction);
    let roomObjectDataUpdateMessage = new RoomObjectDataUpdateMessage(state, stuffData ?? new LegacyStuffData(), extra);
    let eventHandler = objectFurniture.getEventHandler();
    if (eventHandler != null) {
      eventHandler.processUpdateMessage(roomObjectUpdateMessage);
      eventHandler.processUpdateMessage(roomObjectDataUpdateMessage);
      this.events.dispatchEvent?.(
        new RoomEngineObjectEvent(
          RoomEngineObjectEvent.UPDATED,
          roomId,
          objectId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
        ),
      );
    }
    return true;
  }
  updateObjectFurnitureHeight(roomId, objectId, height) {
    let objectFurniture = this.getObjectFurniture(roomId, objectId);
    let eventHandler = objectFurniture?.getEventHandler() ?? null;
    return objectFurniture == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectHeightUpdateMessage(null, null, height)), true);
  }
  updateObjectFurnitureLocation(
    roomId,
    objectId,
    location,
    direction,
    targetLocation,
    animationTime = Number.NaN,
    overshootAnimationTime = Number.NaN,
    curveStrength = Number.NaN,
  ) {
    let objectFurniture = this.getObjectFurniture(roomId, objectId);
    let eventHandler = objectFurniture?.getEventHandler() ?? null;
    return objectFurniture == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(
          new RoomObjectMoveUpdateMessage(
            location,
            targetLocation,
            direction,
            animationTime,
            targetLocation != null,
            false,
            overshootAnimationTime,
            curveStrength,
          ),
        ),
        true);
  }
  updateObjectFurnitureExpiryTime(roomId, objectId, expiryTime) {
    let objectFurniture = this.getObjectFurniture(roomId, objectId);
    return objectFurniture == null
      ? false
      : (objectFurniture.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIME, expiryTime),
        objectFurniture.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIMESTAMP, getTimer()),
        true);
  }
  changeObjectState(roomId, objectId, category) {
    let object = this.getObject(this.getRoomIdentifier(roomId), objectId, category);
    let modelController = object?.getModelController() ?? null;
    if (object == null || modelController == null) return;
    let stateIndex = modelController.getNumber(RoomObjectVariableEnum.FURNITURE_AUTOMATIC_STATE_INDEX);
    stateIndex = Number.isNaN(stateIndex) ? 1 : stateIndex + 1;
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_AUTOMATIC_STATE_INDEX, stateIndex);
    let number = object.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT) ?? 0;
    let stuffDataWrapperForType = StuffDataFactory.getStuffDataWrapperForType(number);
    if (stuffDataWrapperForType == null) return;
    let model = object.getModel();
    if (model != null) {
      stuffDataWrapperForType.initializeFromRoomObjectModel(model);
      object
        .getEventHandler()
        ?.processUpdateMessage(new RoomObjectDataUpdateMessage(stateIndex, stuffDataWrapperForType));
    }
  }
  changeObjectModelData(roomId, objectId, category, key, value) {
    let object = this.getObject(this.getRoomIdentifier(roomId), objectId, category);
    let eventHandler = object?.getEventHandler() ?? null;
    return object == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectModelDataUpdateMessage(key, value)), true);
  }
  disposeObjectFurniture(roomId, objectId, pickerId = -1, refreshTileMap = false, byInvisibleFurniManager = false) {
    let existingRoomObject = this.getExistingRoomObject(
      roomId,
      objectId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    if (byInvisibleFurniManager) {
      if (RoomEngine.isReadyRoomObject(existingRoomObject)) {
        this._bufferedRoomObjectModelDataManager.captureObject(
          roomId,
          objectId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
          existingRoomObject,
        );
      }
    } else {
      this._bufferedRoomObjectModelDataManager.clearObject(
        roomId,
        objectId,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
      );
    }
    this.getRoomInstanceData(roomId)?.getFurnitureDataWithId(objectId);
    if (
      this._sessionDataManager != null &&
      pickerId === this._sessionDataManager.userId &&
      !FurniId.isBuilderClubId(objectId) &&
      !FurniId.isTempId(objectId)
    ) {
      let roomObject = existingRoomObject;
      if (roomObject != null) {
        let roomObjectScreenLocation = this.getRoomObjectScreenLocation(
          roomId,
          objectId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
          this._activeRoomActiveCanvas,
        );
        if (roomObjectScreenLocation != null) {
          let model = roomObject.getModel();
          if (model != null && !(model.getNumber(RoomObjectVariableEnum.FURNITURE_DISABLE_PICKING_ANIMATION) === 1)) {
            let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
            let string = model.getString(RoomObjectVariableEnum.FURNITURE_EXTRAS);
            let dataFormat = model.getNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT);
            let stuffDataWrapperForType = StuffDataFactory.getStuffDataWrapperForType(dataFormat);
            let data = this.getFurnitureIcon(number, null, string, stuffDataWrapperForType)?.data ?? null;
            if (data != null && this._toolbar != null) {
              this._toolbar.createTransitionToIcon(
                HabboToolbarIconEnum.INVENTORY,
                data,
                roomObjectScreenLocation.x,
                roomObjectScreenLocation.y,
              );
            }
          }
        }
      }
    }
    this.disposeObject(roomId, objectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
    this.removeButtonMouseCursorOwner(roomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE, objectId);
    if (refreshTileMap) {
      this.refreshTileObjectMap(roomId, "RoomEngine.disposeObjectFurniture()");
    }
  }
  addObjectWallItem(
    roomId,
    objectId,
    typeId,
    location,
    direction,
    state,
    data,
    usagePolicy = 0,
    ownerId = 0,
    ownerName = "",
    expiryTime = -1,
    isRealRoomObject = true,
  ) {
    let roomInstanceData = this.getRoomInstanceData(roomId);
    let legacyStuffData = new LegacyStuffData();
    legacyStuffData.setString(data);
    return roomInstanceData == null
      ? false
      : (roomInstanceData.addWallItemData(
          new FurnitureData(
            objectId,
            typeId,
            null,
            location,
            direction,
            state,
            legacyStuffData,
            Number.NaN,
            expiryTime,
            usagePolicy,
            ownerId,
            ownerName,
            true,
            isRealRoomObject,
          ),
        ),
        true);
  }
  updateObjectWallItem(roomId, objectId, location, direction, state, data) {
    let objectWallItem = this.getObjectWallItem(roomId, objectId);
    if (objectWallItem == null) return false;
    let roomObjectUpdateMessage = new RoomObjectUpdateMessage(location, direction);
    let legacyStuffData = new LegacyStuffData();
    legacyStuffData.setString(data);
    let roomObjectDataUpdateMessage = new RoomObjectDataUpdateMessage(state, legacyStuffData);
    let eventHandler = objectWallItem.getEventHandler();
    if (eventHandler != null) {
      eventHandler.processUpdateMessage(roomObjectUpdateMessage);
      eventHandler.processUpdateMessage(roomObjectDataUpdateMessage);
    }
    this.updateObjectRoomWindow(roomId, objectId);
    return true;
  }
  updateObjectWallItemState(roomId, objectId, state, data) {
    let objectWallItem = this.getObjectWallItem(roomId, objectId);
    let eventHandler = objectWallItem?.getEventHandler() ?? null;
    if (objectWallItem == null || eventHandler == null) return false;
    let legacyStuffData = new LegacyStuffData();
    legacyStuffData.setString(data);
    eventHandler.processUpdateMessage(new RoomObjectDataUpdateMessage(state, legacyStuffData));
    return true;
  }
  updateObjectWallItemData(roomId, objectId, itemData) {
    let objectWallItem = this.getObjectWallItem(roomId, objectId);
    let eventHandler = objectWallItem?.getEventHandler() ?? null;
    return objectWallItem == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectItemDataUpdateMessage(itemData)), true);
  }
  updateObjectWallItemLocation(roomId, objectId, location, targetLocation = null, animationTime = Number.NaN) {
    let objectWallItem = this.getObjectWallItem(roomId, objectId);
    let eventHandler = objectWallItem?.getEventHandler() ?? null;
    return objectWallItem == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(
          new RoomObjectMoveUpdateMessage(location, targetLocation, null, animationTime, targetLocation != null),
        ),
        this.updateObjectRoomWindow(roomId, objectId),
        true);
  }
  updateObjectWallItemExpiryTime(roomId, objectId, expiryTime) {
    let objectWallItem = this.getObjectWallItem(roomId, objectId);
    return objectWallItem == null
      ? false
      : (objectWallItem.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIME, expiryTime),
        objectWallItem.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIMESTAMP, getTimer()),
        true);
  }
  disposeObjectWallItem(roomId, objectId, pickerId = -1, byInvisibleFurniManager = false) {
    let existingRoomObject = this.getExistingRoomObject(
      roomId,
      objectId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
    );
    if (byInvisibleFurniManager) {
      if (RoomEngine.isReadyRoomObject(existingRoomObject)) {
        this._bufferedRoomObjectModelDataManager.captureObject(
          roomId,
          objectId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
          existingRoomObject,
        );
      }
    } else {
      this._bufferedRoomObjectModelDataManager.clearObject(
        roomId,
        objectId,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
      );
    }
    this.getRoomInstanceData(roomId)?.getWallItemDataWithId(objectId);
    if (
      this._sessionDataManager != null &&
      pickerId === this._sessionDataManager.userId &&
      !FurniId.isBuilderClubId(objectId) &&
      !FurniId.isTempId(objectId)
    ) {
      let roomObject = existingRoomObject;
      if (roomObject != null) {
        let type = roomObject.getType();
        if (type.indexOf("post_it") === -1 && type.indexOf("external_image_wallitem") === -1) {
          let roomObjectScreenLocation = this.getRoomObjectScreenLocation(
            roomId,
            objectId,
            RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
            this._activeRoomActiveCanvas,
          );
          let model = roomObject.getModel();
          if (model != null) {
            let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
            let string = model.getString(RoomObjectVariableEnum.FURNITURE_DATA);
            let data = this.getWallItemIcon(number, null, string)?.data ?? null;
            if (this._toolbar != null && roomObjectScreenLocation != null) {
              this._toolbar.createTransitionToIcon(
                HabboToolbarIconEnum.INVENTORY,
                data,
                roomObjectScreenLocation.x,
                roomObjectScreenLocation.y,
              );
            }
          }
        }
      }
    }
    this.disposeObject(roomId, objectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
    this.updateObjectRoomWindow(roomId, objectId, false);
    this.removeButtonMouseCursorOwner(roomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM, objectId);
  }
  addObjectUser(roomId, objectId, location, direction, headDirection, userType, figure = null) {
    if (this.getObjectUser(roomId, objectId) != null) return false;
    let typeName = RoomObjectUserTypes.getName(userType);
    if (typeName === RoomObjectUserTypes.PET) {
      typeName = this.getPetType(figure) ?? RoomObjectUserTypes.PET;
    }
    let objectUser = this.createObjectUser(roomId, objectId, typeName ?? RoomObjectUserTypes.USER);
    if (objectUser == null) return false;
    let eventHandler = objectUser.getEventHandler();
    if (eventHandler != null) {
      let fixedLocation = this.fixedUserLocation(roomId, location) ?? new Vector3d();
      eventHandler.processUpdateMessage(
        new RoomObjectAvatarUpdateMessage(fixedLocation, null, direction, headDirection, false, 0),
      );
      if (figure != null) {
        eventHandler.processUpdateMessage(new RoomObjectAvatarFigureUpdateMessage(figure));
      }
      if (typeName === RoomObjectUserTypes.USER && this.userIsBlocked(roomId, objectId)) {
        eventHandler.processUpdateMessage(new RoomObjectAvatarBlockedUpdateMessage(true));
      }
    }
    this.restoreBufferedRoomObjectModelData(roomId, objectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER, objectUser);
    this.events.dispatchEvent?.(
      new RoomEngineObjectEvent(
        RoomEngineObjectEvent.ADDED,
        roomId,
        objectId,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
      ),
    );
    return true;
  }
  addObjectSnowWar(roomId, objectId, vector3d, category) {
    let visualization = "";
    if (category === RoomObjectCategoryEnum.SNOWBALL) {
      visualization = RoomObjectVisualizationEnum.SNOWBALL;
    } else {
      if (category === RoomObjectCategoryEnum.SNOW_SPLASH) {
        visualization = RoomObjectVisualizationEnum.SNOW_SPLASH;
      }
    }
    let objectSnowWar = this.createObjectSnowWar(roomId, objectId, visualization, category);
    return objectSnowWar == null
      ? false
      : (objectSnowWar
          .getEventHandler()
          ?.processUpdateMessage(new RoomObjectUpdateMessage(vector3d, objectSnowWar.getDirection() ?? new Vector3d())),
        true);
  }
  updateObjectUser(
    roomId,
    objectId,
    location,
    targetLocation,
    canStandUp = false,
    baseY = 0,
    direction = null,
    headDirection = Number.NaN,
    animationTime = Number.NaN,
    skipPositionUpdate = false,
    jumpingPower = Number.NaN,
  ) {
    let objectUser = this.getObjectUser(roomId, objectId);
    let eventHandler = objectUser?.getEventHandler() ?? null;
    let model = objectUser?.getModel() ?? null;
    if (objectUser == null || eventHandler == null || model == null) return false;
    let currentLocation = location ?? objectUser.getLocation() ?? new Vector3d();
    let currentDirection = direction ?? objectUser.getDirection() ?? new Vector3d();
    if (Number.isNaN(headDirection)) {
      headDirection = model.getNumber(RoomObjectVariableEnum.HEAD_DIRECTION);
    }
    eventHandler.processUpdateMessage(
      new RoomObjectAvatarUpdateMessage(
        this.fixedUserLocation(roomId, currentLocation) ?? currentLocation,
        this.fixedUserLocation(roomId, targetLocation) ?? null,
        currentDirection,
        headDirection,
        canStandUp,
        baseY,
        animationTime,
        skipPositionUpdate,
        jumpingPower,
      ),
    );
    if (this._roomSessionManager?.getSession(roomId)?.ownUserRoomId === objectId) {
      this._roomObjectFactory?.events?.dispatchEvent?.(
        new RoomToObjectOwnAvatarMoveEvent(RoomToObjectOwnAvatarMoveEvent.MOVE_TO, targetLocation),
      );
    }
    return true;
  }
  updateObjectUserDir(roomId, objectId, vector3d, headDirection) {
    let objectUser = this.getObjectUser(roomId, objectId);
    let eventHandler = objectUser?.getEventHandler() ?? null;
    return objectUser == null || eventHandler == null || objectUser.getModel() == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectAvatarDirectionUpdateMessage(null, vector3d, headDirection)),
        true);
  }
  updateObjectUserOwnUserAvatar(roomId, objectId) {
    let objectUser = this.getObjectUser(roomId, objectId);
    let eventHandler = objectUser?.getEventHandler() ?? null;
    return objectUser == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectAvatarOwnMessage()), true);
  }
  updateObjectUserFigure(roomId, objectId, figure, gender = null, race = null, isRiding = false) {
    let objectUser = this.getObjectUser(roomId, objectId);
    let eventHandler = objectUser?.getEventHandler() ?? null;
    return objectUser == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectAvatarFigureUpdateMessage(figure, gender, race, isRiding)),
        true);
  }
  updateObjectUserBlocked(roomId, objectId, blocked) {
    let objectUser = this.getObjectUser(roomId, objectId);
    let eventHandler = objectUser?.getEventHandler() ?? null;
    return objectUser == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectAvatarBlockedUpdateMessage(blocked)), true);
  }
  updateObjectUserFlatControl(roomId, objectId, flatControl) {
    let objectUser = this.getObjectUser(roomId, objectId);
    let eventHandler = objectUser?.getEventHandler() ?? null;
    return objectUser == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectAvatarFlatControlUpdateMessage(flatControl ?? "")), true);
  }
  updateObjectUserPosture(roomId, objectId, posture, parameter = "") {
    let objectUser = this.getObjectUser(roomId, objectId);
    let eventHandler = objectUser?.getEventHandler() ?? null;
    return objectUser == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectAvatarPostureUpdateMessage(posture, parameter)), true);
  }
  updateObjectUserGesture(roomId, objectId, gesture) {
    let objectUser = this.getObjectUser(roomId, objectId);
    let eventHandler = objectUser?.getEventHandler() ?? null;
    return objectUser == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectAvatarGestureUpdateMessage(gesture)), true);
  }
  updateObjectPetGesture(roomId, objectId, gesture) {
    let objectUser = this.getObjectUser(roomId, objectId);
    let eventHandler = objectUser?.getEventHandler() ?? null;
    return objectUser == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectAvatarPetGestureUpdateMessage(gesture)), true);
  }
  updateObjectUserEffect(roomId, objectId, effectId, delay = 0) {
    let objectUser = this.getObjectUser(roomId, objectId);
    let eventHandler = objectUser?.getEventHandler() ?? null;
    return objectUser == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectAvatarEffectUpdateMessage(effectId, delay)), true);
  }
  updateObjectSnowWar(roomId, objectId, vector3d, category) {
    let object = this.getObject(this.getRoomIdentifier(roomId), objectId, category);
    let eventHandler = object?.getEventHandler() ?? null;
    return object == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(
          new RoomObjectUpdateMessage(vector3d, object.getDirection() ?? new Vector3d()),
        ),
        true);
  }
  disposeObjectSnowWar(roomId, objectId, category) {
    this.disposeObject(roomId, objectId, category);
  }
  updateObjectUserAction(roomId, objectId, action, value, parameter = null) {
    let objectUser = this.getObjectUser(roomId, objectId);
    let eventHandler = objectUser?.getEventHandler() ?? null;
    if (objectUser == null || eventHandler == null || this.userIsBlocked(roomId, objectId)) return false;
    let message = null;
    switch (action) {
      case RoomObjectVariableEnum.AVATAR_TALK:
        message = new RoomObjectAvatarChatUpdateMessage(value);
        break;
      case RoomObjectVariableEnum.AVATAR_SLEEP:
        message = new RoomObjectAvatarSleepUpdateMessage(value !== 0);
        break;
      case RoomObjectVariableEnum.AVATAR_IS_TYPING:
        message = new RoomObjectAvatarTypingUpdateMessage(value !== 0);
        break;
      case RoomObjectVariableEnum.AVATAR_IS_MUTED:
        message = new RoomObjectAvatarMutedUpdateMessage(value !== 0);
        break;
      case RoomObjectVariableEnum.AVATAR_CARRY_OBJECT:
        message = new RoomObjectAvatarCarryObjectUpdateMessage(value, parameter ?? "");
        break;
      case RoomObjectVariableEnum.AVATAR_USE_OBJECT:
        message = new RoomObjectAvatarUseObjectUpdateMessage(value);
        break;
      case RoomObjectVariableEnum.AVATAR_DANCE:
        message = new RoomObjectAvatarDanceUpdateMessage(value);
        break;
      case RoomObjectVariableEnum.AVATAR_GAINED_EXPERIENCE:
        message = new RoomObjectAvatarExperienceUpdateMessage(value);
        break;
      case RoomObjectVariableEnum.AVATAR_NUMBER_VALUE:
        message = new RoomObjectAvatarPlayerValueUpdateMessage(value);
        break;
      case RoomObjectVariableEnum.AVATAR_SIGN:
        message = new RoomObjectAvatarSignUpdateMessage(value);
        break;
      case RoomObjectVariableEnum.AVATAR_EXPRESSION:
        message = new RoomObjectAvatarExpressionUpdateMessage(value);
        break;
      case RoomObjectVariableEnum.AVATAR_IS_PLAYING_GAME:
        message = new RoomObjectAvatarPlayingGameMessage(value !== 0);
        break;
      case RoomObjectVariableEnum.AVATAR_GUIDE_STATUS:
        message = new RoomObjectAvatarGuideStatusUpdateMessage(value);
        break;
      case RoomObjectVariableEnum.AVATAR_HABBICON:
        message = new RoomObjectAvatarHabbiconUpdateMessage(value);
        break;
    }
    return message == null ? false : (eventHandler.processUpdateMessage(message), true);
  }
  disposeObjectUser(roomId, objectId) {
    this._bufferedRoomObjectModelDataManager.clearObject(roomId, objectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
    this.disposeObject(roomId, objectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
  }
  getFurnitureType(typeId) {
    return this._roomContentLoader?.getActiveObjectType(typeId) ?? "";
  }
  getFurnitureTypeId(typeName) {
    return this._roomContentLoader?.getActiveObjectTypeId(typeName) ?? -1;
  }
  getWallItemType(typeId, param = null) {
    return this._roomContentLoader?.getWallItemType(typeId, param) ?? "";
  }
  useRoomObjectInActiveRoom(objectId, category) {
    let mouseHandler = this.getRoomObject(this._activeRoomId, objectId, category)?.getMouseHandler();
    return mouseHandler == null ? false : (mouseHandler.useObject(), true);
  }
  getFurnitureIconUrl(typeId) {
    return "";
  }
  getFurnitureIcon(typeId, unknownIHabboRoom1, extras = null, stuffData = null, forceImage = false) {
    return this.getFurnitureImage(
      typeId,
      new Vector3d(),
      1,
      unknownIHabboRoom1,
      0,
      extras,
      -1,
      -1,
      stuffData,
      forceImage,
    );
  }
  getWallItemIconUrl(typeId, param = null) {
    return "";
  }
  getWallItemIcon(typeId, unknownIHabboRoom1, param = null) {
    return this.getWallItemImage(typeId, new Vector3d(), 1, unknownIHabboRoom1, 0, param);
  }
  getFurnitureImage(
    typeId,
    vector3d,
    size,
    unknownIHabboRoom1,
    color = 0,
    extras = null,
    state = -1,
    updateCount = -1,
    stuffData = null,
    forceImage = false,
  ) {
    let type = null;
    let colorIndex = "";
    if (this._roomContentLoader != null) {
      type = this._roomContentLoader.getActiveObjectType(typeId);
      colorIndex = String(this._roomContentLoader.getActiveObjectColorIndex(typeId));
    }
    return size === 1 && unknownIHabboRoom1 != null && !forceImage
      ? this.getGenericRoomObjectThumbnail(type, colorIndex, unknownIHabboRoom1, extras, stuffData)
      : this.getGenericRoomObjectImage(
          type,
          colorIndex,
          vector3d,
          size,
          unknownIHabboRoom1,
          color,
          extras,
          stuffData,
          state,
          updateCount,
        );
  }
  getGenericRoomObjectThumbnail(type, param, unknownIHabboRoom1, extras = null, stuffData = null) {
    let imageResult = new ImageResult();
    imageResult.id = -1;
    if (!this._roomEngineInitialized || type == null) return imageResult;
    let room = this._roomManager?.getRoom(RoomEngine.ROOM_TEMP_ID) ?? null;
    if (room == null && ((room = this._roomManager?.createRoom(RoomEngine.ROOM_TEMP_ID, null) ?? null), room == null))
      return imageResult;
    let imageId = this._thumbnailObjectIdBank?.reserveNumber() ?? -1;
    if (imageId < 0) return imageResult;
    imageId += 1;
    imageResult.id = imageId;
    let assetName = [type, param].join("_");
    if (!this.assets.hasAsset(assetName) && unknownIHabboRoom1 != null) {
      let callbackInfo = this._thumbnailCallbacks?.getValue(assetName) ?? null;
      if (callbackInfo == null) {
        callbackInfo = new AssetCallbackInfo(imageId);
        this._thumbnailCallbacks?.add(assetName, callbackInfo);
        if (!this._roomContentLoader?.loadThumbnailContent(imageId, type, param, null)) {
          this._thumbnailCallbacks?.remove(assetName);
          this._thumbnailObjectIdBank?.freeNumber(imageId - 1);
          imageResult.id = -1;
          return imageResult;
        }
      } else {
        this._thumbnailObjectIdBank?.freeNumber(imageId - 1);
        imageResult.id = callbackInfo.id;
      }
      callbackInfo.listeners.push(unknownIHabboRoom1);
    } else {
      let asset = this.assets.getAssetByName(assetName);
      if (asset != null && !asset.disposed) {
        let content = asset.content;
        try {
          if (content instanceof BitmapData && content.width > 0 && content.height > 0) {
            imageResult.data = content.clone();
          }
        } catch {}
      }
      this._thumbnailObjectIdBank?.freeNumber(imageId - 1);
      imageResult.id = 0;
    }
    return imageResult;
  }
  getGenericRoomObjectImage(
    type,
    param,
    vector3d,
    size,
    unknownIHabboRoom1,
    color = 0,
    extras = null,
    stuffData = null,
    state = -1,
    updateCount = -1,
    posture = null,
    objectId = -1,
  ) {
    let imageResult = new ImageResult();
    imageResult.id = -1;
    if (!this._roomEngineInitialized || type == null) return imageResult;
    let room = this._roomManager?.getRoom(RoomEngine.ROOM_TEMP_ID) ?? null;
    if (room == null && ((room = this._roomManager?.createRoom(RoomEngine.ROOM_TEMP_ID, null) ?? null), room == null))
      return imageResult;
    let imageObjectId = this._imageObjectIdBank?.reserveNumber() ?? -1;
    let roomObjectCategory = this.getRoomObjectCategory(type);
    if (imageObjectId < 0) return imageResult;
    imageObjectId += 1;
    let roomObject = room.createRoomObject(imageObjectId, type, roomObjectCategory);
    let modelController = roomObject?.getModelController() ?? null;
    let eventHandler = roomObject?.getEventHandler() ?? null;
    if (roomObject == null || modelController == null || eventHandler == null) return imageResult;
    switch (roomObjectCategory) {
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
        modelController.setNumber(RoomObjectVariableEnum.FURNITURE_COLOR, Number.parseInt(param, 10));
        modelController.setString(RoomObjectVariableEnum.FURNITURE_EXTRAS, extras ?? "");
        break;
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_USER:
        if (
          type === RoomObjectUserTypes.USER ||
          type === RoomObjectUserTypes.BOT ||
          type === RoomObjectUserTypes.RENTABLE_BOT ||
          type === RoomObjectUserTypes.PET
        )
          modelController.setString(RoomObjectVariableEnum.AVATAR_FIGURE, param);
        else {
          let petFigureData = new PetFigureData(param);
          modelController.setNumber(RoomObjectVariableEnum.PET_PALETTE_INDEX, petFigureData.paletteId);
          modelController.setNumber(RoomObjectVariableEnum.PET_COLOR, petFigureData.color);
          if (petFigureData.headOnly) {
            modelController.setNumber(RoomObjectVariableEnum.PET_HEAD_ONLY, 1);
          }
          if (petFigureData.hasCustomParts) {
            modelController.setNumberArray(RoomObjectVariableEnum.PET_CUSTOM_LAYER_IDS, petFigureData.customLayerIds);
            modelController.setNumberArray(RoomObjectVariableEnum.PET_CUSTOM_PART_IDS, petFigureData.customPartIds);
            modelController.setNumberArray(
              RoomObjectVariableEnum.PET_CUSTOM_PALETTE_IDS,
              petFigureData.customPaletteIds,
            );
          }
          if (posture != null) {
            modelController.setString(RoomObjectVariableEnum.AVATAR_POSTURE, posture);
          }
        }
        break;
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM:
        this.initializeRoomForGettingImage(roomObject, param);
        break;
    }
    roomObject.setDirection(vector3d);
    roomObject.setState(state, 0);
    let visualization = roomObject.getVisualization();
    if (visualization == null) {
      room.disposeObject(imageObjectId, roomObjectCategory);
      return imageResult;
    }
    if (state > -1 || stuffData != null) {
      let message =
        stuffData != null && stuffData.getLegacyString() !== ""
          ? new RoomObjectDataUpdateMessage(Number.parseInt(stuffData.getLegacyString(), 10), stuffData)
          : new RoomObjectDataUpdateMessage(state, stuffData ?? new LegacyStuffData());
      eventHandler.processUpdateMessage(message);
    }
    let roomGeometry = new RoomGeometry(size, new Vector3d(-135, 30, 0), new Vector3d(11, 11, 5));
    visualization.update(roomGeometry, 0, true, false);
    if (updateCount > 0) for (let i = 0; i < updateCount; i++) visualization.update(roomGeometry, 0, true, false);
    imageResult.data = visualization.getImage(color, objectId);
    imageResult.id = imageObjectId;
    if (!this.isRoomContentTypeLoaded(type) && unknownIHabboRoom1 != null) {
      this._imageCallbacks?.add(String(imageObjectId), unknownIHabboRoom1);
      modelController.setNumber(RoomObjectVariableEnum.IMAGE_QUERY_SCALE, size, true);
    } else {
      room.disposeObject(imageObjectId, roomObjectCategory);
      this._imageObjectIdBank?.freeNumber(imageObjectId - 1);
      imageResult.id = 0;
    }
    roomGeometry.dispose();
    return imageResult;
  }
  getWallItemImage(typeId, vector3d, size, unknownIHabboRoom1, color = 0, param = null, state = -1, updateCount = -1) {
    let type = null;
    let colorIndex = "";
    if (this._roomContentLoader != null) {
      type = this._roomContentLoader.getWallItemType(typeId, param);
      colorIndex = String(this._roomContentLoader.getWallItemColorIndex(typeId));
    }
    return size === 1 && unknownIHabboRoom1 != null
      ? this.getGenericRoomObjectThumbnail(type, colorIndex, unknownIHabboRoom1, param, null)
      : this.getGenericRoomObjectImage(
          type,
          colorIndex,
          vector3d,
          size,
          unknownIHabboRoom1,
          color,
          param,
          null,
          state,
          updateCount,
        );
  }
  getPetImage(
    typeId,
    paletteId,
    color,
    vector3d,
    size,
    unknownIHabboRoom1,
    fullBody = true,
    imageColor = 0,
    customParts = null,
    posture = null,
  ) {
    let figure = `${typeId} ${paletteId} ${color.toString(16)}`;
    if (!fullBody) {
      figure += " head";
    }
    if (customParts != null) {
      let parts = customParts;
      figure += ` ${parts.length}`;
      for (let part of parts) figure += ` ${part.layerId} ${part.partId} ${part.paletteId}`;
    }
    let petType = this._roomContentLoader?.getPetType(typeId) ?? "";
    return this.getGenericRoomObjectImage(
      petType,
      figure,
      vector3d,
      size,
      unknownIHabboRoom1,
      imageColor,
      null,
      null,
      -1,
      -1,
      posture,
    );
  }
  getRoomImage(floorType, wallType, landscapeType, size, unknownIHabboRoom1, windowType = null) {
    let param = `${floorType ?? ""}
${wallType ?? ""}
${landscapeType ?? ""}
${windowType ?? ""}`;
    return this.getGenericRoomObjectImage(RoomEngine.OBJECT_TYPE_ROOM, param, new Vector3d(), size, unknownIHabboRoom1);
  }
  getRoomObjectImage(roomId, objectId, category, vector3d, size, unknownIHabboRoom1, color = 0) {
    let type = null;
    let param = "";
    let extras = null;
    let stuffData = null;
    let imageId = -1;
    let object =
      (this._roomManager?.getRoom(this.getRoomIdentifier(roomId)) ?? null)?.getObject(objectId, category) ?? null;
    let model = object?.getModel() ?? null;
    if (object != null && model != null)
      switch (((type = object.getType()), (imageId = object.getId()), category)) {
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM: {
          param = String(model.getNumber(RoomObjectVariableEnum.FURNITURE_COLOR));
          extras = model.getString(RoomObjectVariableEnum.FURNITURE_EXTRAS);
          let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT);
          if (number !== LegacyStuffData.FORMAT_KEY) {
            stuffData = StuffDataFactory.getStuffDataWrapperForType(number);
            stuffData?.initializeFromRoomObjectModel(model);
          }
          break;
        }
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_USER:
          param = model.getString(RoomObjectVariableEnum.AVATAR_FIGURE);
          break;
      }
    return this.getGenericRoomObjectImage(
      type,
      param,
      vector3d,
      size,
      unknownIHabboRoom1,
      color,
      extras,
      stuffData,
      -1,
      -1,
      null,
      imageId,
    );
  }
  initializeRoomForGettingImage(roomObjectController, param) {
    if (param == null) return;
    let parts = param.split(`
`);
    if (parts.length < 3) return;
    let floorType = parts[0] ?? "";
    let wallType = parts[1] ?? "";
    let landscapeType = parts[2] ?? "";
    let maskType = parts[3] ?? null;
    let size = 6;
    let roomPlaneParser = new RoomPlaneParser();
    roomPlaneParser.initializeTileMap(size + 2, size + 2);
    for (let i = 1; i < 1 + size; i++) for (let j = 1; j < 1 + size; j++) roomPlaneParser.setTileHeight(j, i, 0);
    roomPlaneParser.wallHeight = size;
    roomPlaneParser.initializeFromTileData();
    roomObjectController.getEventHandler()?.initialize(roomPlaneParser.getXML());
    roomObjectController.getModelController()?.setString(RoomObjectVariableEnum.ROOM_FLOOR_TYPE, floorType);
    roomObjectController.getModelController()?.setString(RoomObjectVariableEnum.ROOM_WALL_TYPE, wallType);
    roomObjectController.getModelController()?.setString(RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE, landscapeType);
    if (maskType != null && maskType.length > 0) {
      roomObjectController
        .getEventHandler()
        ?.processUpdateMessage(
          new RoomObjectRoomMaskUpdateMessage(
            RoomObjectRoomMaskUpdateMessage.ADD_MASK,
            `${RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM}_1`,
            maskType,
            new Vector3d(2.5, 0.5, 2),
          ),
        );
    }
    roomPlaneParser.dispose();
  }
  getRoomObjectBoundingRectangle(roomId, objectId, category, canvasId) {
    let roomCanvasGeometry = this.getRoomCanvasGeometry(roomId, canvasId);
    if (roomCanvasGeometry == null) return null;
    let roomObject = this.getRoomObject(roomId, objectId, category);
    if (roomObject == null) return null;
    let visualization = roomObject?.getVisualization() ?? null;
    if (visualization == null) return null;
    let rectangle = visualization?.boundingRectangle?.clone() ?? null;
    if (rectangle == null) return null;
    let roomCanvas = this.getRoomCanvas(roomId, canvasId);
    if (roomCanvas == null) return null;
    let location = roomObject.getLocation();
    if (location == null) return null;
    let screenPoint = roomCanvasGeometry.getScreenPoint(location);
    if (screenPoint == null) return null;
    let canvasTransformScale = this.getCanvasTransformScale(roomCanvas);
    if (canvasTransformScale < 0) {
      rectangle.left = (rectangle.left + rectangle.width) * canvasTransformScale;
      rectangle.top = (rectangle.top + rectangle.height) * canvasTransformScale;
      rectangle.width *= -canvasTransformScale;
      rectangle.height *= -canvasTransformScale;
    } else {
      rectangle.left *= canvasTransformScale;
      rectangle.top *= canvasTransformScale;
      rectangle.width *= canvasTransformScale;
      rectangle.height *= canvasTransformScale;
    }
    screenPoint.x *= canvasTransformScale;
    screenPoint.y *= canvasTransformScale;
    rectangle.offset(screenPoint.x, screenPoint.y);
    let canvasWidth = roomCanvas.isFlipped ? -roomCanvas.width : roomCanvas.width;
    let canvasHeight = roomCanvas.isFlipped ? -roomCanvas.height : roomCanvas.height;
    rectangle.offset(canvasWidth / 2 + roomCanvas.screenOffsetX, canvasHeight / 2 + roomCanvas.screenOffsetY);
    return rectangle;
  }
  getRoomObjectScreenLocation(roomId, objectId, category, canvasId = -1) {
    if (canvasId === -1) {
      canvasId = this._activeRoomActiveCanvas;
    }
    let roomCanvasGeometry = this.getRoomCanvasGeometry(roomId, canvasId);
    if (roomCanvasGeometry == null) return null;
    let roomObject = this.getRoomObject(roomId, objectId, category);
    if (roomObject == null) return null;
    let location = roomObject.getLocation();
    if (location == null) return null;
    let screenPoint = roomCanvasGeometry.getScreenPoint(location);
    let roomCanvas = this.getRoomCanvas(roomId, canvasId);
    if (screenPoint == null || roomCanvas == null) return null;
    let canvasTransformScale = this.getCanvasTransformScale(roomCanvas);
    screenPoint.x *= canvasTransformScale;
    screenPoint.y *= canvasTransformScale;
    let canvasWidth = roomCanvas.isFlipped ? -roomCanvas.width : roomCanvas.width;
    let canvasHeight = roomCanvas.isFlipped ? -roomCanvas.height : roomCanvas.height;
    screenPoint.offset(canvasWidth / 2 + roomCanvas.screenOffsetX, canvasHeight / 2 + roomCanvas.screenOffsetY);
    return screenPoint;
  }
  getActiveRoomBoundingRectangle(canvasId) {
    return this.getRoomObjectBoundingRectangle(
      this._activeRoomId,
      RoomEngine.OBJECT_ID_ROOM,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM,
      canvasId,
    );
  }
  getPetColor(petTypeId, paletteName) {
    return this._roomContentLoader?.getPetColor(petTypeId, paletteName) ?? null;
  }
  getPetColorsByTag(petTypeId, tag) {
    return this._roomContentLoader?.getPetColorsByTag(petTypeId, tag) ?? [];
  }
  getPetLayerIdForTag(petTypeId, tag) {
    return this._roomContentLoader?.getPetLayerIdForTag(petTypeId, tag) ?? -1;
  }
  getPetDefaultPalette(petTypeId, layerTag) {
    return this._roomContentLoader?.getPetDefaultPalette(petTypeId, layerTag) ?? null;
  }
  showUseProductSelection(inventoryStripId, furnitureTypeId, objectId = -1) {
    this.events.dispatchEvent?.(
      new RoomEngineUseProductEvent(
        RoomEngineUseProductEvent.USE_PRODUCT_FROM_INVENTORY,
        this._activeRoomId,
        objectId,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
        inventoryStripId,
        furnitureTypeId,
      ),
    );
  }
  setAvatarEffect(effectId) {
    let session = this._roomSessionManager?.getSession(this._activeRoomId) ?? null;
    if (!(this._sessionDataManager == null || session == null)) {
      this.updateObjectUserEffect(this.activeRoomId, session.ownUserRoomId, effectId);
    }
  }
  setFpsCounterEnabled(enabled) {
    let activeRoomActiveCanvas = this.getActiveRoomActiveCanvas();
    if (activeRoomActiveCanvas != null) {
      activeRoomActiveCanvas.fpsCounterEnabled = enabled;
    }
  }
  setTileCursorState(roomId, state) {
    this.getTileCursor(roomId)?.setState(state, 0);
  }
  toggleTileCursorVisibility(roomId, visible) {
    this.getTileCursor(roomId)
      ?.getModelController()
      ?.setNumber(RoomObjectVariableEnum.FURNITURE_ALPHA_MULTIPLIER, visible ? 1 : 0);
  }
  addObjectUpdateCategory(category) {
    this._roomManager?.addObjectUpdateCategory(category);
  }
  removeObjectUpdateCategory(category) {
    this._roomManager?.removeObjectUpdateCategory(category);
  }
  renderRoomCanvasLightMask(roomId, canvasId, target, lightLevels) {
    let roomCanvas = this.getRoomCanvas(roomId, canvasId);
    return roomCanvas == null ? false : (roomCanvas.drawLightMask(target, lightLevels), true);
  }
  snapshotRoomCanvasToBitmap(roomId, canvasId, bitmapData, matrix, smoothing) {
    let roomCanvas = this.getRoomCanvas(roomId, canvasId);
    return roomCanvas == null ? false : (roomCanvas.drawSnapshotToBitmap(bitmapData, matrix, smoothing), true);
  }
  getRenderRoomMessage(
    viewPort,
    backgroundColor,
    isThumbnail = false,
    includeOwnUser = true,
    skipVisibilityChecks = false,
    canvasId = -1,
  ) {
    let canvas = canvasId > -1 ? this.getRoomCanvas(this._activeRoomId, canvasId) : this.getActiveRoomActiveCanvas();
    if (canvas == null) return null;
    if (skipVisibilityChecks) {
      canvas.skipSpriteVisibilityChecking();
    }
    let ownUserId = -1;
    if (!includeOwnUser) {
      ownUserId = this._roomSessionManager?.getSession(this._activeRoomId)?.ownUserRoomId ?? -1;
    }
    let spriteDataCollector = new SpriteDataCollector();
    let furniData = spriteDataCollector.getFurniData(viewPort, canvas, this, ownUserId);
    let renderingModifiersJson = spriteDataCollector.getRenderingModifiersJson(this);
    let roomPlanes = spriteDataCollector.getRoomPlanes(viewPort, canvas, this, backgroundColor);
    if (skipVisibilityChecks) {
      canvas.resumeSpriteVisibilityChecking();
    }
    return isThumbnail
      ? new RenderRoomThumbnailMessageComposer(
          roomPlanes,
          furniData,
          renderingModifiersJson,
          this._activeRoomId,
          this._sessionDataManager?.topSecurityLevel ?? 0,
        )
      : new RenderRoomMessageComposer(
          roomPlanes,
          furniData,
          renderingModifiersJson,
          this._activeRoomId,
          this._sessionDataManager?.topSecurityLevel ?? 0,
        );
  }
  static createScreenShot() {
    let date = new Date();
    let pad = __name((value, length = 2) => StringUtil.addLeftZeroPadding(String(value), length), "pad");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`;
  }
  static encodeScreenshotPng(source, fillColor) {
    if (fillColor !== 16777215) {
      source.colorTransform(
        source.rect,
        new ColorTransform(((fillColor >> 16) & 255) / 255, ((fillColor >> 8) & 255) / 255, (fillColor & 255) / 255),
      );
    }
    return PNGEncoder.encode(source);
  }
  saveRoomScreenshot(roomId, canvasId, name, options = {}) {
    let roomCanvas = this.getRoomCanvas(roomId, canvasId);
    if (roomCanvas == null) return;
    let fileSuffix = ` ${RoomEngine.createScreenShot()}.png`;
    let fileName = StringUtil.trim(name).replace(/[:\/\\*?"<>|%]/g, "") || "Habbo";
    let zMultipliers = [FurnitureVisualization.Z_MULTIPLIER];
    let {
      bgColor: bgColor = 0,
      overlayColor: fullCanvas = 16777215,
      captureFullCanvas: layer = false,
      layer: ownUserId = "all",
      screenshotOwnUserId: hideOwnUser,
      excludeOwnUser: hideOwnAvatar,
      noShadows: crop,
      crop: image,
    } = options;
    let encodedPng = roomCanvas.createSnapshotBitmap(
      bgColor,
      layer,
      (roomObject) => {
        let type = roomObject.getType();
        if (type === RoomEngine.OBJECT_TYPE_ROOM_HIGHLIGHTER || type === RoomEngine.OBJECT_TYPE_SELECTION_ARROW)
          return { visibility: "hidden" };
        let isUser = RoomObjectUserTypes.getVisualizationType(type) === RoomObjectUserTypes.USER;
        let isOwnUser = isUser && roomObject.getId() === hideOwnUser;
        let isVisible = isUser ? ownUserId !== "noavatars" : ownUserId === "all" || ownUserId === "noavatars";
        if (ownUserId === "me") {
          isVisible = isOwnUser;
        } else {
          if (hideOwnAvatar && isOwnUser) {
            isVisible = false;
          }
        }
        let visualization = roomObject.getVisualization();
        let avatarVisualization = visualization instanceof AvatarVisualization ? visualization : null;
        return {
          visibility: isVisible ? "visible" : "bounds",
          typingSpriteInstanceId: avatarVisualization?.typingBubbleSprite?.instanceId,
          shadowSpriteInstanceId: crop ? avatarVisualization?.avatarShadowSprite?.instanceId : void 0,
          avatarImage: isVisible ? avatarVisualization?.croppedAvatarImage : null,
          screenshotExcludedFilters:
            visualization instanceof FurnitureVisualization ? visualization.filters : zMultipliers,
        };
      },
      image,
    );
    let fileReference;
    try {
      fileReference = RoomEngine.encodeScreenshotPng(encodedPng, fullCanvas);
    } finally {
      encodedPng.dispose();
    }
    let fileReference2 = new FileReference();
    fileReference2.addEventListener(IOErrorEvent.IO_ERROR, (event) => {
      event instanceof IOErrorEvent;
    });
    try {
      fileReference2.save(fileReference, fileName + fileSuffix);
    } catch {
      fileReference2.save(fileReference, "Habbo" + fileSuffix);
    }
  }
  purgeRoomContent() {
    this._roomContentLoader?.purge();
  }
  get isCinematicCameraActive() {
    return this._cinematicRoomId !== -1 && this._cinematicRoomId === this._activeRoomId;
  }
  setCinematicCameraActive(
    roomId,
    isEnabled,
    isMovementAllowedInCinematic = false,
    isZoomAllowedInCinematic = false,
    clickThroughUsers = false,
    clickThroughFurni = false,
  ) {
    if (!(!isEnabled && this._cinematicRoomId !== roomId)) {
      this._cinematicRoomId = isEnabled ? roomId : -1;
      this._isMovementAllowedInCinematic = isMovementAllowedInCinematic;
      this._isZoomAllowedInCinematic = isZoomAllowedInCinematic;
      this.setClickSettings("cinematic.camera", isEnabled && !clickThroughUsers, isEnabled && !clickThroughFurni);
      this._isRoomDragging = false;
      this._roomDragStarted = false;
      if (!isEnabled) {
        this.getRoomCamera(roomId)?.reset();
      }
      this.events.dispatchEvent?.(new RoomEngineEvent(RoomEngineEvent.CINEMATIC_CAMERA_CONTROL, roomId));
    }
  }
  setCinematicCameraOffset(cameraOffsetRoomId, offset, canvasId = -1) {
    this.updateRoomCameras(-1);
    this._cameraOffsetRoomId = cameraOffsetRoomId;
    this._cameraOffsetCanvasId = canvasId === -1 ? this._activeRoomActiveCanvas : canvasId;
    this._cameraOffset = offset.clone();
    this.updateRoomCameras(1);
  }
  updateRoomCameras(sign) {
    let cameraOffset = this._cameraOffset;
    if (cameraOffset.x === 0 && cameraOffset.y === 0) return;
    let roomCanvas = this.getRoomCanvas(this._cameraOffsetRoomId, this._cameraOffsetCanvasId);
    if (roomCanvas != null) {
      roomCanvas.screenOffsetX += sign * cameraOffset.x;
      roomCanvas.screenOffsetY += sign * cameraOffset.y;
    }
  }
  setMoveBlocked(isMoveBlocked) {
    this._isMoveBlocked = isMoveBlocked;
  }
  isAreaSelectionMode() {
    return (
      (this._areaSelectionManager?.areaSelectionState ?? RoomAreaSelectionManager.NOT_ACTIVE) !==
      RoomAreaSelectionManager.NOT_ACTIVE
    );
  }
  isMoveBlocked() {
    return this._isMoveBlocked || (this.isCinematicCameraActive && !this._isMovementAllowedInCinematic);
  }
  isWhereYouClickWhereYouGo() {
    return this._whereYouClickIsWhereYouGo && !this.isAreaSelectionMode();
  }
  setMouseEventsDisabledRect(key, rect) {
    if (this._mouseEventsDisabledRects == null || key == null || key.length === 0) return;
    if (rect == null || rect.isEmpty()) {
      this._mouseEventsDisabledRects.remove(key);
      return;
    }
    let rectCopy = rect.clone();
    if (this._mouseEventsDisabledRects.hasKey(key)) {
      this._mouseEventsDisabledRects.replace(key, rectCopy);
    } else {
      this._mouseEventsDisabledRects.add(key, rectCopy);
    }
  }
  removeMouseEventsDisabledRect(key) {
    if (!(this._mouseEventsDisabledRects == null || key == null || key.length === 0)) {
      this._mouseEventsDisabledRects.remove(key);
    }
  }
  setClickSettings(sourceId, blockUsers, blockFurni) {
    let clickThroughUsers = this.clickThroughUsers;
    let clickThroughFurni = this.clickThroughFurni;
    if (blockUsers && !this._clickThroughUserSources?.has(sourceId)) {
      this._clickThroughUserSources?.add(sourceId);
    } else {
      if (!blockUsers && this._clickThroughUserSources?.has(sourceId)) {
        this._clickThroughUserSources?.delete(sourceId);
      }
    }
    if (blockFurni && !this._clickThroughFurniIds?.has(sourceId)) {
      this._clickThroughFurniIds?.add(sourceId);
    } else {
      if (!blockFurni && this._clickThroughFurniIds?.has(sourceId)) {
        this._clickThroughFurniIds?.delete(sourceId);
      }
    }
    if (!clickThroughUsers && blockUsers) {
      this.removeButtonMouseCursorOwners(this._activeRoomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
    }
    if (!clickThroughFurni && blockFurni) {
      this.removeButtonMouseCursorOwners(this._activeRoomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
      this.removeButtonMouseCursorOwners(this._activeRoomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
    }
  }
  requestRoomAdImage(roomId, objectId, category, imageUrl, clickUrl) {
    this._adManager?.loadRoomAdImage(roomId, objectId, category, imageUrl, clickUrl);
  }
  insertContentLibrary(typeId, category, assetLibraryCollection) {
    return this._roomContentLoader?.insertObjectContent(typeId, category, assetLibraryCollection) ?? false;
  }
  setActiveObjectType(typeId, typeName) {
    this._roomContentLoader?.setActiveObjectType(typeId, typeName);
  }
  updateMouseCursor() {
    this._mouseCursorUpdate = false;
    Mouse.cursor = this.getRoomInstanceData(this._activeRoomId)?.hasButtonMouseCursorOwners()
      ? MouseCursor.BUTTON
      : MouseCursor.AUTO;
  }
  requestMouseCursor(type, playerUnderCursor, objectType) {
    let roomObjectCategory = this.getRoomObjectCategory(objectType);
    switch (type) {
      case RoomObjectFurnitureActionEvent.CURSOR_REQUEST_BUTTON:
        if (this.isGameMode && roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
          this._playerUnderCursor = playerUnderCursor;
        }
        this.addButtonMouseCursorOwner(this._activeRoomId, roomObjectCategory, playerUnderCursor);
        break;
      default:
        if (this.isGameMode && roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
          this._playerUnderCursor = -1;
        }
        this.removeButtonMouseCursorOwner(this._activeRoomId, roomObjectCategory, playerUnderCursor);
        break;
    }
  }
  addFloorHole(roomId, objectId) {
    if (objectId < 0) return;
    let objectRoom = this.getObjectRoom(roomId);
    let objectFurniture = this.getObjectFurniture(roomId, objectId);
    let model = objectFurniture?.getModel() ?? null;
    let eventHandler = objectRoom?.getEventHandler() ?? null;
    let location = objectFurniture?.getLocation() ?? null;
    if (objectFurniture == null || model == null || eventHandler == null || location == null) return;
    let x = Math.trunc(location.x);
    let y = Math.trunc(location.y);
    let sizeX = Math.trunc(model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X));
    let sizeY = Math.trunc(model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Y));
    eventHandler.processUpdateMessage(
      new RoomObjectRoomFloorHoleUpdateMessage(
        RoomObjectRoomFloorHoleUpdateMessage.ADD_HOLE,
        objectId,
        x,
        y,
        sizeX,
        sizeY,
      ),
    );
  }
  removeFloorHole(roomId, objectId) {
    this.getObjectRoom(roomId)
      ?.getEventHandler()
      ?.processUpdateMessage(
        new RoomObjectRoomFloorHoleUpdateMessage(RoomObjectRoomFloorHoleUpdateMessage.REMOVE_HOLE, objectId),
      );
  }
  getActiveRoomActiveCanvas() {
    return this.getRoomCanvas(this._activeRoomId, this._activeRoomActiveCanvas);
  }
  requestBadgeImageAsset(roomId, objectId, category, badgeId, isGroupBadge = false) {
    let roomObject = null;
    if (roomId === 0) {
      roomObject = this._roomManager?.getRoom(RoomEngine.ROOM_TEMP_ID)?.getObject(objectId, category) ?? null;
    } else {
      roomObject = this.getObjectFurniture(roomId, objectId);
    }
    if (roomObject?.getEventHandler() == null) return;
    let assetName =
      (isGroupBadge
        ? this._sessionDataManager?.getGroupBadgeAssetName
        : this._sessionDataManager?.getBadgeImageAssetName
      )?.call(this._sessionDataManager, badgeId) ?? null;
    if (assetName == null || assetName.length === 0) {
      assetName = "loading_icon";
      if (this._badgeImageListeners == null) {
        this._badgeImageListeners = new HabboMap();
      }
      if (this._badgeImageListeners.length === 0) {
        this._sessionDataManager?.events.addEventListener?.(BadgeImageReadyEvent.BADGE_READY, this.onBadgeLoaded);
      }
      let value = this._badgeImageListeners.getValue(badgeId) ?? [];
      value.push(new RoomObjectBadgeImageAssetListener(roomObject, isGroupBadge));
      this._badgeImageListeners.setProperty(badgeId, value);
    } else this.addBadgeGraphicAssets(roomObject, badgeId, isGroupBadge);
    roomObject.getEventHandler()?.processUpdateMessage(new RoomObjectGroupBadgeUpdateMessage(badgeId, assetName));
  }
  requestFurniIconAsset(roomId, objectId, category, wallItem, typeId, extra) {
    let roomObject = null;
    if (roomId === 0) {
      roomObject = this._roomManager?.getRoom(RoomEngine.ROOM_TEMP_ID)?.getObject(objectId, category) ?? null;
    } else {
      roomObject = this.getObjectFurniture(roomId, objectId);
    }
    if (roomObject?.getEventHandler() == null) return;
    let assetName = this._sessionDataManager?.getFurniIconImageAssetName(wallItem, typeId, extra) ?? null;
    let listenerKey = RoomEngine.furniIconListenerKey(wallItem, typeId, extra);
    if (assetName == null || assetName.length === 0) {
      assetName = "loading_icon";
      if (this._furniIconImageListeners == null) {
        this._furniIconImageListeners = new HabboMap();
      }
      if (this._furniIconImageListeners.length === 0) {
        this._sessionDataManager?.events.addEventListener?.(
          FurniIconImageReadyEvent.ICON_READY,
          this.onFurniIconLoaded,
        );
      }
      let value = this._furniIconImageListeners.getValue(listenerKey) ?? [];
      value.push(new RoomObjectFurniIconImageAssetListener(roomObject));
      this._furniIconImageListeners.setProperty(listenerKey, value);
    } else this.addFurniIconGraphicAssets(roomObject, wallItem, typeId, extra);
    roomObject
      .getEventHandler()
      ?.processUpdateMessage(new RoomObjectFurniIconUpdateMessage(assetName, wallItem, typeId, extra));
  }
  getActiveRoomCamera() {
    return this.getRoomCamera(this._activeRoomId);
  }
  getRoomCamera(roomId) {
    return this.getRoomInstanceData(roomId)?.roomCamera ?? null;
  }
  getRoomInstanceData(roomId) {
    if (this._roomInstanceDataMap == null) return null;
    let roomIdentifier = this.getRoomIdentifier(roomId);
    let roomInstanceData = this._roomInstanceDataMap.getValue(roomIdentifier) ?? null;
    if (roomInstanceData == null) {
      roomInstanceData = new RoomInstanceData(roomId);
      this._roomInstanceDataMap.add(roomIdentifier, roomInstanceData);
    }
    return roomInstanceData;
  }
  setFurniStackingHeightMap(roomId, furniStackingHeightMap) {
    let roomInstanceData = this.getRoomInstanceData(roomId);
    if (roomInstanceData != null) {
      roomInstanceData.furniStackingHeightMap = furniStackingHeightMap;
    }
  }
  getFurniStackingHeightMap(roomId) {
    return this.getRoomInstanceData(roomId)?.furniStackingHeightMap ?? null;
  }
  setWorldType(roomId, worldType) {
    let roomInstanceData = this.getRoomInstanceData(roomId);
    if (roomInstanceData != null) {
      roomInstanceData.worldType = worldType;
    }
  }
  getWorldType(roomId) {
    return this.getRoomInstanceData(roomId)?.worldType ?? "";
  }
  getLegacyGeometry(roomId) {
    return this.getRoomInstanceData(roomId)?.legacyGeometry ?? null;
  }
  getTileObjectMap(roomId) {
    return this.getRoomInstanceData(roomId)?.tileObjectMap ?? null;
  }
  getSelectionArrow(roomId) {
    return this.getObject(
      this.getRoomIdentifier(roomId),
      RoomEngine.OBJECT_ID_SELECTION_ARROW,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_CURSOR,
    );
  }
  getTileCursor(roomId) {
    return this.getObject(
      this.getRoomIdentifier(roomId),
      RoomEngine.OBJECT_ID_ROOM_HIGHLIGHTER,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_CURSOR,
    );
  }
  refreshTileObjectMap(roomId, reason) {
    let tileObjectMap = this.getRoomInstanceData(roomId)?.tileObjectMap;
    tileObjectMap?.populate(this.getRoomObjects(roomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE));
    this._roomObjectEventHandler?.recalibrateMovements?.(roomId);
  }
  setRoomObjectAlias(originalName, alias) {
    this._roomContentLoader?.setRoomObjectAlias(originalName, alias);
  }
  getPetTypeId(figure) {
    return Number.parseInt(figure.split(" ")[0] ?? "-1", 10);
  }
  addButtonMouseCursorOwner(roomId, category, objectId) {
    let session = this._roomSessionManager?.getSession(roomId) ?? null;
    if (
      (category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE &&
        category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) ||
      (session != null && session.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER)
    ) {
      let ownerKey = `${category}_${objectId}`;
      if (this.getRoomInstanceData(roomId)?.addButtonMouseCursorOwner(ownerKey)) {
        this._mouseCursorUpdate = true;
      }
    }
  }
  removeButtonMouseCursorOwner(roomId, category, objectId) {
    if (this.getRoomInstanceData(roomId)?.removeButtonMouseCursorOwner(`${category}_${objectId}`)) {
      this._mouseCursorUpdate = true;
    }
  }
  removeButtonMouseCursorOwners(roomId, category) {
    let roomInstanceData = this.getRoomInstanceData(roomId);
    if (roomInstanceData == null) return;
    let ownerKeys = [];
    for (let ownerKey of roomInstanceData.mouseButtonCursorOwners ?? [])
      if (ownerKey.indexOf(`${category}_`) === 0) {
        ownerKeys.push(ownerKey);
      }
    for (let ownerKey of ownerKeys)
      if (roomInstanceData.removeButtonMouseCursorOwner(ownerKey)) {
        this._mouseCursorUpdate = true;
      }
  }
  addBadgeGraphicAssets(roomObjectController, badgeId, isGroupBadge = false) {
    let getAssetName = isGroupBadge
      ? this._sessionDataManager?.getGroupBadgeAssetName
      : this._sessionDataManager?.getBadgeImageAssetName;
    let getSmallAssetName = isGroupBadge
      ? this._sessionDataManager?.getGroupBadgeSmallAssetName
      : this._sessionDataManager?.getBadgeImageSmallAssetName;
    let getImage = isGroupBadge
      ? this._sessionDataManager?.getGroupBadgeImage
      : this._sessionDataManager?.getBadgeImage;
    let getSmallImage = isGroupBadge
      ? this._sessionDataManager?.getGroupBadgeSmallImage
      : this._sessionDataManager?.getBadgeSmallImage;
    let assetName = getAssetName?.call(this._sessionDataManager, badgeId) ?? "";
    let image = getImage?.call(this._sessionDataManager, badgeId) ?? null;
    if (assetName.length > 0 && image != null) {
      this._roomContentLoader?.addGraphicAsset(roomObjectController.getType(), assetName, image, false);
    }
    let smallAssetName = getSmallAssetName?.call(this._sessionDataManager, badgeId) ?? "";
    let smallImage = getSmallImage?.call(this._sessionDataManager, badgeId) ?? null;
    if (smallAssetName.length > 0 && smallImage != null) {
      this._roomContentLoader?.addGraphicAsset(roomObjectController.getType(), smallAssetName, smallImage, false);
    }
  }
  addFurniIconGraphicAssets(roomObjectController, wallItem, typeId, extra) {
    let furniIconImageAssetName = this._sessionDataManager?.getFurniIconImageAssetName(wallItem, typeId, extra) ?? "";
    let furniIconImage = this._sessionDataManager?.getFurniIconImage(wallItem, typeId, extra) ?? null;
    if (furniIconImageAssetName.length > 0 && furniIconImage != null) {
      this._roomContentLoader?.addGraphicAsset(
        roomObjectController.getType(),
        furniIconImageAssetName,
        furniIconImage,
        false,
      );
    }
  }
  onBadgeLoaded = __name((event) => {
    let badgeEvent = event;
    let value = this._badgeImageListeners?.getValue(badgeEvent.badgeId) ?? null;
    if (value != null) {
      for (let listener of value) {
        this.addBadgeGraphicAssets(listener.object, badgeEvent.badgeId, listener.groupBadge);
        let assetName =
          (listener.groupBadge
            ? this._sessionDataManager?.getGroupBadgeAssetName
            : this._sessionDataManager?.getBadgeImageAssetName
          )?.call(this._sessionDataManager, badgeEvent.badgeId) ?? "";
        listener.object
          .getEventHandler()
          ?.processUpdateMessage(new RoomObjectGroupBadgeUpdateMessage(badgeEvent.badgeId, assetName));
      }
      this._badgeImageListeners?.remove(badgeEvent.badgeId);
      if ((this._badgeImageListeners?.length ?? 0) === 0) {
        this._sessionDataManager?.events.removeEventListener?.(BadgeImageReadyEvent.BADGE_READY, this.onBadgeLoaded);
      }
    }
  }, "onBadgeLoaded");
  onFurniIconLoaded = __name((event) => {
    let iconEvent = event;
    let listenerKey = RoomEngine.furniIconListenerKey(iconEvent.wallItem, iconEvent.typeId, iconEvent.extra);
    let value = this._furniIconImageListeners?.getValue(listenerKey) ?? null;
    if (value != null) {
      for (let listener of value) {
        this.addFurniIconGraphicAssets(listener.object, iconEvent.wallItem, iconEvent.typeId, iconEvent.extra);
        listener.object
          .getEventHandler()
          ?.processUpdateMessage(
            new RoomObjectFurniIconUpdateMessage(
              iconEvent.assetName,
              iconEvent.wallItem,
              iconEvent.typeId,
              iconEvent.extra,
            ),
          );
      }
      this._furniIconImageListeners?.remove(listenerKey);
      if ((this._furniIconImageListeners?.length ?? 0) === 0) {
        this._sessionDataManager?.events.removeEventListener?.(
          FurniIconImageReadyEvent.ICON_READY,
          this.onFurniIconLoaded,
        );
      }
    }
  }, "onFurniIconLoaded");
  static furniIconListenerKey(wallItem, typeId, extra) {
    return `${wallItem ? "1" : "0"}-${typeId}-${extra}`;
  }
  showRoomAd = __name((event) => {
    if (this._roomContentLoader == null) return;
    let objectRoom = this.getObjectRoom(event.roomId);
    if (objectRoom?.getEventHandler() == null) return;
    let eventHandler = objectRoom.getEventHandler();
    eventHandler?.processUpdateMessage(
      new RoomObjectRoomAdUpdateMessage(
        RoomObjectRoomAdUpdateMessage.ROOM_AD_ACTIVATE,
        String(RoomObjectVariableEnum.ROOM_AD_IMAGE_ASSET),
        event.clickUrl,
      ),
    );
  }, "showRoomAd");
  onRoomAdImageLoaded = __name((event) => {
    if (this.getObjectRoom(event.roomId) == null) return;
    let objectFurniture = this.getObjectFurniture(event.roomId, event.objectId);
    if (objectFurniture?.getEventHandler() == null) return;
    if (event.image != null) {
      this._roomContentLoader?.addGraphicAsset(objectFurniture.getType(), event.imageUrl, event.image, true);
    }
    let message = null;
    switch (event.type) {
      case AdEvent.ROOM_AD_IMAGE_LOADED:
        message = new RoomObjectRoomAdUpdateMessage(
          RoomObjectRoomAdUpdateMessage.ROOM_BILLBOARD_IMAGE_LOADED,
          event.imageUrl,
          event.clickUrl,
          event.objectId,
          event.image,
        );
        break;
      case AdEvent.ROOM_AD_IMAGE_LOADING_FAILED:
        message = new RoomObjectRoomAdUpdateMessage(
          RoomObjectRoomAdUpdateMessage.ROOM_BILLBOARD_LOADING_FAILED,
          event.imageUrl,
          event.clickUrl,
          event.objectId,
          event.image,
        );
        break;
    }
    let eventHandler = objectFurniture.getEventHandler();
    if (message != null && eventHandler != null) {
      eventHandler.processUpdateMessage(message);
    }
  }, "onRoomAdImageLoaded");
  isRoomContentTypeLoaded(type) {
    return this._roomManager?.createRoomObjectManager(type) ?? false;
  }
  contentLoaded(type, isLoaded) {
    if (type == null) return;
    let room = this._roomManager?.getRoom(RoomEngine.ROOM_TEMP_ID) ?? null;
    if (room == null || this._roomContentLoader == null) return;
    let geometry = null;
    let scale = 0;
    let objectCategory = this._roomContentLoader.getObjectCategory(type);
    let objectCount = room.getObjectCount(objectCategory);
    for (let i = objectCount - 1; i >= 0; i--) {
      let objectWithIndex = room.getObjectWithIndex(i, objectCategory);
      if (objectWithIndex == null || objectWithIndex.getModel() == null || objectWithIndex.getType() !== type) continue;
      let objectId = objectWithIndex.getId();
      let image = null;
      let visualization = objectWithIndex.getVisualization();
      if (visualization != null) {
        let number = objectWithIndex.getModel()?.getNumber(RoomObjectVariableEnum.IMAGE_QUERY_SCALE) ?? 0;
        if (geometry != null && scale !== number) {
          geometry.dispose();
          geometry = null;
        }
        if (geometry == null) {
          scale = number;
          geometry = new RoomGeometry(number, new Vector3d(-135, 30, 0), new Vector3d(11, 11, 5));
        }
        visualization.update(geometry, 0, true, false);
        image = visualization.image;
      }
      room.disposeObject(objectId, objectCategory);
      this._imageObjectIdBank?.freeNumber(objectId - 1);
      let callback = this._imageCallbacks?.remove(String(objectId)) ?? null;
      if (callback != null) {
        if (image != null) {
          callback.imageReady(objectId, image);
        } else {
          callback.imageFailed(objectId);
        }
      } else {
        image?.dispose();
      }
    }
    geometry?.dispose();
  }
  objectInitialized(roomIdentifier, objectId, category) {
    let roomId = this.getRoomId(roomIdentifier);
    if (category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
      this.updateObjectRoomWindow(roomId, objectId);
    }
    let roomObject = this.getRoomObject(roomId, objectId, category);
    let model = roomObject?.getModel() ?? null;
    let eventHandler = roomObject?.getEventHandler() ?? null;
    if (model != null && eventHandler != null) {
      let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT);
      if (!Number.isNaN(number)) {
        let stuffDataWrapperForType = StuffDataFactory.getStuffDataWrapperForType(number);
        stuffDataWrapperForType?.initializeFromRoomObjectModel(model);
        eventHandler.processUpdateMessage(
          new RoomObjectDataUpdateMessage(
            roomObject?.getState(0) ?? 0,
            stuffDataWrapperForType ?? new LegacyStuffData(),
          ),
        );
      }
      this.restoreBufferedRoomObjectModelData(roomId, objectId, category, roomObject);
      this.events.dispatchEvent?.(
        new RoomEngineObjectEvent(RoomEngineObjectEvent.CONTENT_UPDATED, roomId, objectId, category),
      );
    }
    if (roomIdentifier !== RoomEngine.ROOM_TEMP_ID && roomObject != null) {
      this.addObjectToTileMap(roomId, roomObject);
    }
  }
  objectsInitialized(roomIdentifier) {
    this.events.dispatchEvent?.(
      new RoomEngineEvent(RoomEngineEvent.ROOM_OBJECTS_INITIALIZED, this.getRoomId(roomIdentifier)),
    );
  }
  getObject(roomIdentifier, objectId, category) {
    let room = this._roomManager?.getRoom(roomIdentifier) ?? null;
    if (room == null) return null;
    let roomObject = room.getObject(objectId, category);
    if (roomObject == null) {
      if (category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
        this.addObjectFurnitureFromData(this.getRoomId(roomIdentifier), objectId, null);
        roomObject = room.getObject(objectId, category);
      } else {
        if (category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
          this.addObjectWallItemFromData(this.getRoomId(roomIdentifier), objectId, null);
          roomObject = room.getObject(objectId, category);
        }
      }
    }
    return roomObject;
  }
  getRoomObjects(roomId, category) {
    return (
      this.getRoom(roomId)
        ?.getObjects(category)
        .filter((roomObject) => roomObject != null) ?? []
    );
  }
  createRoomFurniture() {
    let timer = getTimer();
    for (let roomInstanceData of this._roomInstanceDataMap?.getValues() ?? []) {
      let furnitureData;
      let added = false;
      let timeLimitReached = false;
      for (; (furnitureData = roomInstanceData.getFurnitureData()) != null;)
        if (
          ((added = this.addObjectFurnitureFromData(roomInstanceData.roomId, furnitureData.id, furnitureData)),
          !this._isGameMode && getTimer() - timer >= RoomEngine.OBJECT_ADD_TIME_LIMIT_MS)
        ) {
          timeLimitReached = true;
          break;
        }
      for (; !timeLimitReached && (furnitureData = roomInstanceData.getWallItemData()) != null;)
        if (
          ((added = this.addObjectWallItemFromData(roomInstanceData.roomId, furnitureData.id, furnitureData)),
          !this._isGameMode && getTimer() - timer >= RoomEngine.OBJECT_ADD_TIME_LIMIT_MS)
        ) {
          timeLimitReached = true;
          break;
        }
      if (added && this._isGameMode) {
        let roomIdentifier = this.getRoomIdentifier(roomInstanceData.roomId);
        let room = this._roomManager?.getRoom(roomIdentifier);
        if (room != null && !room.hasUninitializedObjects()) {
          this.objectsInitialized(roomIdentifier);
        }
      }
      if (timeLimitReached) return;
    }
  }
  updateInvisibleFurniForRoom(roomId, visible) {
    this.updateInvisibleFurniForObjects(
      this.getRoomObjects(roomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE),
      visible,
    );
    this.updateInvisibleFurniForObjects(
      this.getRoomObjects(roomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM),
      visible,
    );
  }
  updateInvisibleFurniForObjects(roomObjects, visible) {
    let value = visible ? 1 : 0;
    for (let roomObject of roomObjects) {
      let modelController = roomObject?.getModelController() ?? null;
      modelController?.setNumber(RoomObjectVariableEnum.FURNITURE_INVISIBLE_LAYER, value);
    }
  }
  addObjectFurnitureFromData(roomId, objectId, furnitureData) {
    if (furnitureData == null) {
      furnitureData = this.getRoomInstanceData(roomId)?.getFurnitureDataWithId(objectId) ?? null;
    }
    if (furnitureData == null) return false;
    let isTypeResolved = false;
    let type = furnitureData.type;
    if (type == null) {
      type = this.getFurnitureType(furnitureData.typeId);
      isTypeResolved = true;
    }
    let furnitureColorIndex = this.getFurnitureColorIndex(furnitureData.typeId);
    let roomObjectAdURL = this.getRoomObjectAdURL(type);
    let objectFurniture = this.createObjectFurniture(roomId, objectId, type ?? "");
    if (objectFurniture == null) return false;
    let modelController = objectFurniture.getModelController();
    if (modelController != null && isTypeResolved) {
      modelController.setNumber(RoomObjectVariableEnum.FURNITURE_COLOR, furnitureColorIndex, true);
      modelController.setNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID, furnitureData.typeId, true);
      modelController.setString(RoomObjectVariableEnum.FURNITURE_AD_URL, roomObjectAdURL, true);
      modelController.setNumber(
        RoomObjectVariableEnum.FURNITURE_REAL_ROOM_OBJECT,
        furnitureData.realRoomObject ? 1 : 0,
      );
      modelController.setNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIME, furnitureData.expiryTime);
      modelController.setNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIMESTAMP, getTimer());
      modelController.setNumber(RoomObjectVariableEnum.FURNITURE_USAGE_POLICY, furnitureData.usagePolicy);
      modelController.setNumber(RoomObjectVariableEnum.FURNITURE_OWNER_ID, furnitureData.ownerId);
      modelController.setString(RoomObjectVariableEnum.FURNITURE_OWNER_NAME, furnitureData.ownerName);
      modelController.setNumber(RoomObjectVariableEnum.FURNITURE_EXTRA, furnitureData.extra);
    }
    if (
      !this.updateObjectFurniture(
        roomId,
        objectId,
        furnitureData.loc,
        furnitureData.dir,
        furnitureData.state,
        furnitureData.data,
        furnitureData.extra,
      ) ||
      (furnitureData.sizeZ >= 0 && !this.updateObjectFurnitureHeight(roomId, objectId, furnitureData.sizeZ))
    )
      return false;
    this.restoreBufferedRoomObjectModelData(
      roomId,
      objectId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
      objectFurniture,
    );
    this.events.dispatchEvent?.(
      new RoomEngineObjectEvent(
        RoomEngineObjectEvent.ADDED,
        roomId,
        objectId,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
      ),
    );
    let placedObjectData = this.getPlacedObjectData(roomId);
    if (
      placedObjectData != null &&
      Math.abs(placedObjectData.id) === objectId &&
      placedObjectData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
    ) {
      this.selectRoomObject(roomId, objectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
    }
    if (objectFurniture.isInitialized() && furnitureData.synchronized) {
      this.addObjectToTileMap(roomId, objectFurniture);
    }
    return true;
  }
  createObjectFurniture(roomId, objectId, type) {
    let object = this.createObject(
      this.getRoomIdentifier(roomId),
      objectId,
      type,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    this.applyInvisibleFurniState(roomId, object);
    return object;
  }
  getObjectFurniture(roomId, objectId) {
    return this.getObject(this.getRoomIdentifier(roomId), objectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
  }
  addObjectWallItemFromData(roomId, objectId, furnitureData) {
    if (furnitureData == null) {
      furnitureData = this.getRoomInstanceData(roomId)?.getWallItemDataWithId(objectId) ?? null;
    }
    if (furnitureData == null) return false;
    let data = furnitureData.data?.getLegacyString() ?? "";
    let wallItemType = this.getWallItemType(furnitureData.typeId, data) ?? "";
    let wallItemColorIndex = this.getWallItemColorIndex(furnitureData.typeId);
    let roomObjectAdURL = this.getRoomObjectAdURL(wallItemType);
    let objectWallItem = this.createObjectWallItem(roomId, objectId, wallItemType);
    if (objectWallItem == null) return false;
    let modelController = objectWallItem.getModelController();
    if (modelController != null) {
      modelController.setNumber(RoomObjectVariableEnum.FURNITURE_COLOR, wallItemColorIndex, false);
      modelController.setNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID, furnitureData.typeId, true);
      modelController.setString(RoomObjectVariableEnum.FURNITURE_AD_URL, roomObjectAdURL, true);
      modelController.setNumber(
        RoomObjectVariableEnum.FURNITURE_REAL_ROOM_OBJECT,
        furnitureData.realRoomObject ? 1 : 0,
      );
      modelController.setNumber(RoomObjectVariableEnum.OBJECT_ACCURATE_Z_VALUE, 1, true);
      modelController.setNumber(RoomObjectVariableEnum.FURNITURE_USAGE_POLICY, furnitureData.usagePolicy);
      modelController.setNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIME, furnitureData.expiryTime);
      modelController.setNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIMESTAMP, getTimer());
      modelController.setNumber(RoomObjectVariableEnum.FURNITURE_OWNER_ID, furnitureData.ownerId);
      modelController.setString(RoomObjectVariableEnum.FURNITURE_OWNER_NAME, furnitureData.ownerName);
      modelController.setNumber(RoomObjectVariableEnum.FURNITURE_EXTRA, furnitureData.extra);
    }
    data = furnitureData.data?.getLegacyString() ?? "";
    if (!this.updateObjectWallItem(roomId, objectId, furnitureData.loc, furnitureData.dir, furnitureData.state, data))
      return false;
    this.restoreBufferedRoomObjectModelData(
      roomId,
      objectId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
      objectWallItem,
    );
    this.events.dispatchEvent?.(
      new RoomEngineObjectEvent(
        RoomEngineObjectEvent.ADDED,
        roomId,
        objectId,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
      ),
    );
    let placedObjectData = this.getPlacedObjectData(roomId);
    if (
      placedObjectData != null &&
      placedObjectData.id === objectId &&
      placedObjectData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
    ) {
      this.selectRoomObject(roomId, objectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
    }
    return true;
  }
  createObjectWallItem(roomId, objectId, type) {
    let object = this.createObject(
      this.getRoomIdentifier(roomId),
      objectId,
      type,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
    );
    this.applyInvisibleFurniState(roomId, object);
    return object;
  }
  applyInvisibleFurniState(roomId, roomObjectController) {
    let modelController = roomObjectController?.getModelController() ?? null;
    modelController?.setNumber(
      RoomObjectVariableEnum.FURNITURE_INVISIBLE_LAYER,
      this.isRoomVariableActive(roomId, RoomVariableEnum.INVISIBLE_FURNI) ? 1 : 0,
    );
  }
  getObjectWallItem(roomId, objectId) {
    return this.getObject(this.getRoomIdentifier(roomId), objectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
  }
  createObjectUser(roomId, objectId, type) {
    return this.createObject(
      this.getRoomIdentifier(roomId),
      objectId,
      type,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
    );
  }
  createObjectSnowWar(roomId, objectId, type, category) {
    return this.createObject(this.getRoomIdentifier(roomId), objectId, type, category);
  }
  getObjectUser(roomId, objectId) {
    return this.getObject(this.getRoomIdentifier(roomId), objectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
  }
  createObject(roomIdentifier, objectId, type, category) {
    return this._roomManager?.getRoom(roomIdentifier)?.createRoomObject(objectId, type, category);
  }
  getRoomObjectAdURL(type) {
    return type != null ? (this._roomContentLoader?.getRoomObjectAdURL(type) ?? "") : "";
  }
  getFurnitureColorIndex(typeId) {
    return this._roomContentLoader?.getActiveObjectColorIndex(typeId) ?? 0;
  }
  getWallItemColorIndex(typeId) {
    return this._roomContentLoader?.getWallItemColorIndex(typeId) ?? 0;
  }
  addObjectToTileMap(roomId, roomObject) {
    this.getRoomInstanceData(roomId)?.tileObjectMap?.addRoomObject(roomObject);
  }
  userIsBlocked(roomId, objectId) {
    let userDataByIndex =
      (this._roomSessionManager?.getSession(roomId) ?? null)?.userDataManager?.getUserDataByIndex(objectId) ?? null;
    return userDataByIndex != null && this._sessionDataManager?.isBlocked(userDataByIndex.webID) === true;
  }
  fixedUserLocation(roomId, vector3d) {
    if (vector3d == null) return null;
    let furniStackingHeightMap = this.getFurniStackingHeightMap(roomId);
    let legacyGeometry = this.getLegacyGeometry(roomId);
    if (furniStackingHeightMap == null || legacyGeometry == null) return vector3d;
    let z = vector3d.z;
    let tileHeight = furniStackingHeightMap.getTileHeight(vector3d.x, vector3d.y);
    let geometryTileHeight = legacyGeometry.getTileHeight(vector3d.x, vector3d.y);
    if (Math.abs(z - tileHeight) < 0.02 && Math.abs(tileHeight - geometryTileHeight) < 0.02) {
      z = legacyGeometry.getFloorAltitude(vector3d.x, vector3d.y);
    }
    return new Vector3d(vector3d.x, vector3d.y, z);
  }
  getPetType(figure) {
    if (figure != null) {
      let parts = figure.split(" ");
      if (parts.length > 1) {
        let typeId = Number.parseInt(parts[0], 10);
        return this._roomContentLoader?.getPetType(typeId) ?? "pet";
      }
    }
    return null;
  }
  disposeObject(roomId, objectId, category) {
    let room = this.getRoom(roomId);
    if (room != null && room.disposeObject(objectId, category)) {
      this.events.dispatchEvent?.(new RoomEngineObjectEvent(RoomEngineObjectEvent.REMOVED, roomId, objectId, category));
    }
  }
  roomObjectEventHandler(roomObjectEvent) {
    if (!(roomObjectEvent instanceof RoomObjectEvent) || this._roomObjectEventHandler == null) return;
    let roomObjectRoomIdentifier = this.getRoomObjectRoomIdentifier(roomObjectEvent.object);
    if (roomObjectRoomIdentifier != null) {
      this._roomObjectEventHandler.handleRoomObjectEvent(roomObjectEvent, this.getRoomId(roomObjectRoomIdentifier));
    }
  }
  getRoomObjectRoomIdentifier(roomObject) {
    return roomObject?.getModel()?.getString(RoomObjectVariableEnum.OBJECT_ROOM_ID) ?? null;
  }
  get cameraFollowDuration() {
    return 2e3;
  }
};
