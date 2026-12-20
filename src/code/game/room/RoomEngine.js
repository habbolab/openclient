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
  _r22b91abeb04239 = -1;
  _r3c2a05bf81742c = false;
  _rd923877991b759 = false;
  _r1b909d374eebb5 = -1;
  _r68d13b3983b9ac = -1;
  _rbf2e031d928b45 = new FlashPoint();
  _disableUpdate = false;
  _skipFurnitureCreationForNextFrame = false;
  _objectMoverIconSpriteVisible = false;
  _mouseCursorUpdate = false;
  _playerUnderCursor = -1;
  _mouseEventsDisabledAboveY = 0;
  _mouseEventsDisabledLeftToX = 0;
  _whereYouClickIsWhereYouGo = true;
  contentLoaderReadyListener = __name((e) => this.onContentLoaderReady(), "contentLoaderReadyListener");
  roomObjectEventListener = __name((e) => this.roomObjectEventHandler(e), "roomObjectEventListener");
  constructor(e, t = 0) {
    super(e, t);
  }
  get dependencies() {
    let e = __name((o) => this.showRoomAd(o), "showRoomAdCallback");
    let t = __name((event) => this.onRoomAdImageLoaded(event), "onRoomAdImageLoadedCallback");
    let r = __name((event) => this.onRoomSessionEvent(event), "onRoomSessionEventCallback");
    let a = __name((event) => this.onToolbarClicked(event), "onToolbarClickedCallback");
    let s = __name((o) => this.onConfigurationComplete(), "onConfigurationCompleteCallback");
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
        { type: FlashEvent.COMPLETE, callback: s },
      ]),
      new ComponentDependency(
        new IIDHabboAdManager(),
        (adManager) => {
          this._adManager = adManager;
        },
        false,
        [
          { type: AdEvent.ROOM_AD_SHOW, callback: e },
          { type: AdEvent.ROOM_AD_IMAGE_LOADED, callback: t },
          { type: AdEvent.ROOM_AD_IMAGE_LOADING_FAILED, callback: t },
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
          { type: RoomSessionEvent.STARTED, callback: r },
          { type: RoomSessionEvent.ENDED, callback: r },
        ],
      ),
      new ComponentDependency(
        new IIDHabboToolbar(),
        (toolbar) => {
          this._toolbar = toolbar;
        },
        false,
        [{ type: HabboToolbarEvent.TOOLBAR_CLICK, callback: a }],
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
  transformPoint(e, t) {
    return new FlashPoint(e.a * t.x + e.c * t.y + e.tx, e.b * t.x + e.d * t.y + e.ty);
  }
  invertMatrix(e) {
    let t = e.a * e.d - e.b * e.c;
    if (t === 0) return new FlashMatrix();
    let r = 1 / t;
    return new FlashMatrix(
      e.d * r,
      -e.b * r,
      -e.c * r,
      e.a * r,
      (e.c * e.ty - e.d * e.tx) * r,
      (e.b * e.tx - e.a * e.ty) * r,
    );
  }
  initComponent() {
    let e = __name((t) => this.roomObjectEventListener(t), "roomObjectEventListenerCallback");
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
    this._roomObjectFactory?.addObjectEventListener(e);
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
      { type: CAPTURE, callback: __name((r) => this.captureFurnitureLabelData(r), "callback") },
      { type: CAPTURE, callback: __name((r) => this.captureFurnitureRegionData(r), "callback") },
      { type: CAPTURE, callback: __name((r) => this.captureWiredFurnitureTransparencyData(r), "callback") },
      { type: CAPTURE, callback: __name((r) => this.captureWiredFurnitureHighlightData(r), "callback") },
      { type: CAPTURE, callback: __name((r) => this.captureVariableFxStatusData(r), "callback") },
      { type: RESTORE, callback: __name((r) => this.restoreFurnitureLabelData(r), "callback") },
      { type: RESTORE, callback: __name((r) => this.restoreFurnitureRegionData(r), "callback") },
      { type: RESTORE, callback: __name((r) => this.restoreWiredFurnitureTransparencyData(r), "callback") },
      { type: RESTORE, callback: __name((r) => this.restoreWiredFurnitureHighlightData(r), "callback") },
      { type: RESTORE, callback: __name((r) => this.restoreVariableFxStatusData(r), "callback") },
    ];
    for (let r of this._bufferedModelDataListeners)
      this._bufferedRoomObjectModelDataManager.events.addEventListener(r.type, r.callback);
  }
  disposeBufferedRoomObjectModelDataManager() {
    if (this._bufferedRoomObjectModelDataManager != null) {
      for (let e of this._bufferedModelDataListeners)
        this._bufferedRoomObjectModelDataManager.events.removeEventListener(e.type, e.callback);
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
        for (let e of this._roomInstanceDataMap.getValues()) e.dispose();
        this._roomInstanceDataMap.dispose();
        this._roomInstanceDataMap = null;
      }
      super.dispose();
    }
  }
  runUpdate_() {
    this.update(1);
  }
  update(e) {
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
      this._roomManager.update(e);
      for (let i = 0; i < this._roomManager.getRoomCount(); i++)
        this._roomManager.getRoomWithIndex(i)?.getRenderer()?.update(e);
    }
    this.updateRoomCameras(-1);
    this._r443ea5dd7f1101(e);
    this.updateRoomCameras(1);
    if (this._mouseCursorUpdate) {
      this.updateMouseCursor();
    }
    RoomEnterEffect.turnVisualizationOff();
  }
  iconLoaded(e, t, r) {
    if (this._roomContentLoader == null || e === -1) return;
    let value = this._thumbnailCallbacks?.getValue(t) ?? null;
    if (value == null || value.id !== e) return;
    this._thumbnailCallbacks?.remove(t);
    let s = r ? this.assets.getAssetByName(t) : null;
    let o = s != null && !s.disposed ? s.content : null;
    try {
      for (let d of value.listeners)
        try {
          if (o instanceof BitmapData && o.width > 0 && o.height > 0) {
            d.imageReady(e, o.clone());
          } else {
            d.imageFailed(e);
          }
        } catch {}
    } finally {
      this._thumbnailObjectIdBank?.freeNumber(e - 1);
    }
  }
  onConfigurationComplete() {
    this._roomContentLoader?.dispose();
    this.events.removeEventListener?.(RoomContentLoader.CONTENT_LOADER_READY, this.contentLoaderReadyListener);
    this._contentLoaderReady = false;
    let e = typeof window < "u" ? window.location.href : "";
    this._roomContentLoader = new RoomContentLoader(e);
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
  roomManagerInitialized(e) {
    if (
      e &&
      ((this._roomEngineInitialized = true),
      this.events.dispatchEvent?.(new RoomEngineEvent(RoomEngineEvent.ROOM_ENGINE_INITIALIZED, 0)),
      this._pendingRoomDatas != null)
    )
      for (let t of this._pendingRoomDatas.getValues()) this.initializeRoom(t.roomId, t.data, t.cameraInitPosition);
  }
  setActiveRoom(activeRoomId) {
    this._activeRoomId = activeRoomId;
  }
  getRoomIdentifier(e) {
    return String(e);
  }
  getRoomId(e) {
    let t = e.split("_");
    if (t.length === 0) return 0;
    let r = Number(t[0] ?? 0);
    return Number.isFinite(r) ? Math.trunc(r) : 0;
  }
  getRoomNumberValue(e, t) {
    let room = this.getRoom(e);
    return room != null && room.hasNumberValue(t) ? room.getNumber(t) : Number.NaN;
  }
  getRoomStringValue(e, t) {
    return this.getRoom(e)?.getString(t) ?? "";
  }
  setIsPlayingGame(e, t) {
    let room = this.getRoom(e);
    if (room == null) return;
    let a = t ? 1 : 0;
    room.setNumber(RoomVariableEnum.IS_PLAYING_GAME, a);
    this.events.dispatchEvent?.(
      new RoomEngineEvent(a === 0 ? RoomEngineEvent.ROOM_ENGINE_NORMAL_MODE : RoomEngineEvent.ROOM_ENGINE_GAME_MODE, e),
    );
  }
  leaveSpectate() {
    this.events.dispatchEvent?.(new RoomEngineEvent(RoomEngineEvent.ROOM_ENTRANCE_AFTER_SPECTATE, this._activeRoomId));
  }
  setHanditemControlBlocked(e, t) {
    this.getRoom(e)?.setNumber(RoomVariableEnum.HANDITEM_CONTROL_BLOCKED, t ? 1 : 0);
  }
  setChooserDisabled(e, t) {
    this.getRoom(e)?.setNumber(RoomVariableEnum.CHOOSER_DISABLED, t ? 1 : 0);
  }
  setFreeFurniMovementsMode(e, t) {
    this.getRoom(e)?.setNumber(RoomVariableEnum.FREE_FURNI_MOVEMENTS_MODE, t ? 1 : 0);
  }
  setInvisibleFurni(e, t) {
    let room = this.getRoom(e);
    if (room != null) {
      room.setNumber(RoomVariableEnum.INVISIBLE_FURNI, t ? 1 : 0);
      this.updateInvisibleFurniForRoom(e, t);
    }
  }
  getIsPlayingGame(e) {
    return this.isRoomVariableActive(e, RoomVariableEnum.IS_PLAYING_GAME);
  }
  getActiveRoomIsPlayingGame() {
    return this.getIsPlayingGame(this._activeRoomId);
  }
  isRoomVariableActive(e, t) {
    return this.getRoomNumberValue(e, t) > 0;
  }
  getRoom(e) {
    return this._roomEngineInitialized ? (this._roomManager?.getRoom(this.getRoomIdentifier(e)) ?? null) : null;
  }
  initializeRoom(e, t, vector3d = null, a = null) {
    let roomIdentifier = this.getRoomIdentifier(e);
    let o = this._pendingRoomDatas?.remove(roomIdentifier) ?? null;
    let d = o?.floorType ?? "111";
    let c = o?.wallType ?? "201";
    let f = o?.landscapeType ?? "1";
    if (o?.cameraInitPosition != null && vector3d == null) {
      vector3d = o.cameraInitPosition;
    }
    if (!this._roomEngineInitialized) {
      o = new RoomEngineRoomData(e, t ?? xmlFactory("<room/>"));
      o.floorType = d;
      o.wallType = c;
      o.landscapeType = f;
      o.cameraInitPosition = vector3d;
      this._pendingRoomDatas?.add(roomIdentifier, o);
      return;
    }
    if (!(
      t == null ||
      (o != null &&
        ((d = o.floorType?.length ? o.floorType : d),
        (c = o.wallType?.length ? o.wallType : c),
        (f = o.landscapeType?.length ? o.landscapeType : f),
        (vector3d = o.cameraInitPosition ?? vector3d)),
      this.createRoom(roomIdentifier, t, d, c, f, vector3d) == null)
    )) {
      if (a != null)
        for (let b of a) this.updateAreaHide(e, b.furniId, b.on, b.rootX, b.rootY, b.width, b.length, b.invert);
      this.events.dispatchEvent?.(new RoomEngineEvent(RoomEngineEvent.ROOM_INITIALIZED, e));
    }
  }
  createRoom(e, t, r, a, s, vector3d) {
    if (!this._roomEngineInitialized) return null;
    let room = this._roomManager?.createRoom(e, t) ?? null;
    if (room == null) return null;
    let roomObject = room.createRoomObject(
      RoomEngine.OBJECT_ID_ROOM,
      RoomEngine.OBJECT_TYPE_ROOM,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM,
    );
    room.setNumber(RoomVariableEnum.ROOM_IS_PUBLIC, 0, true);
    room.setNumber(RoomVariableEnum.ROOM_Z_SCALE, 1, true);
    let f = t.child("dimensions").toArray();
    if (f.length === 1) {
      let l = f[0];
      let b = Number.parseFloat(String(l.attribute("minX")));
      let _ = Number.parseFloat(String(l.attribute("maxX")));
      let u = Number.parseFloat(String(l.attribute("minY")));
      let p = Number.parseFloat(String(l.attribute("maxY")));
      room.setNumber(RoomVariableEnum.ROOM_MIN_X, b);
      room.setNumber(RoomVariableEnum.ROOM_MAX_X, _);
      room.setNumber(RoomVariableEnum.ROOM_MIN_Y, u);
      room.setNumber(RoomVariableEnum.ROOM_MAX_Y, p);
      roomObject
        ?.getModelController()
        ?.setNumber(RoomObjectVariableEnum.ROOM_RANDOM_SEED, b * 423 + _ * 671 + u * 913 + p * 7509, true);
    }
    if (vector3d != null) {
      room.setNumber(RoomVariableEnum.CAMERA_INIT_X, vector3d.x);
      room.setNumber(RoomVariableEnum.CAMERA_INIT_Y, vector3d.y);
      room.setNumber(RoomVariableEnum.CAMERA_INIT_Z, vector3d.z);
    }
    roomObject?.getEventHandler()?.initialize(t);
    if (r.length > 0) {
      roomObject
        ?.getEventHandler()
        ?.processUpdateMessage(new RoomObjectRoomUpdateMessage(RoomObjectRoomUpdateMessage.ROOM_FLOOR_UPDATE, r));
      room.setString(RoomObjectVariableEnum.ROOM_FLOOR_TYPE, r);
    }
    if (a.length > 0) {
      roomObject
        ?.getEventHandler()
        ?.processUpdateMessage(new RoomObjectRoomUpdateMessage(RoomObjectRoomUpdateMessage.ROOM_WALL_UPDATE, a));
      room.setString(RoomObjectVariableEnum.ROOM_WALL_TYPE, a);
    }
    if (s.length > 0) {
      roomObject
        ?.getEventHandler()
        ?.processUpdateMessage(new RoomObjectRoomUpdateMessage(RoomObjectRoomUpdateMessage.ROOM_LANDSCAPE_UPDATE, s));
      room.setString(RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE, s);
    }
    if (t != null) {
      let l = t.child("doors").toArray();
      if (l.length > 0) {
        let b = l[0];
        if (b != null && typeof b != "string") {
          let _ = b.child("door").toArray();
          let u = ["x", "y", "z", "dir"];
          for (let i = 0; i < _.length; i++) {
            let m = _[i];
            if (m == null || typeof m == "string" || !XMLValidator.checkRequiredAttributes(m, u)) continue;
            let v = Number(String(m.attribute("x")));
            let w = Number(String(m.attribute("y")));
            let I = Number(String(m.attribute("z")));
            let C = Number(String(m.attribute("dir")));
            let MASK_TYPE_DOOR = RoomObjectRoomMaskUpdateMessage.MASK_TYPE_DOOR;
            let T = `door_${i}`;
            let vector3d = new Vector3d(v, w, I);
            roomObject
              ?.getEventHandler()
              ?.processUpdateMessage(
                new RoomObjectRoomMaskUpdateMessage(
                  RoomObjectRoomMaskUpdateMessage.ADD_MASK,
                  T,
                  MASK_TYPE_DOOR,
                  vector3d,
                  RoomObjectRoomMaskUpdateMessage.MASK_CATEGORY_HOLE,
                ),
              );
            if (C === 90 || C === 180) {
              if (C === 90) {
                room.setNumber(RoomObjectVariableEnum.ROOM_DOOR_X, v - 0.5, true);
                room.setNumber(RoomObjectVariableEnum.ROOM_DOOR_Y, w, true);
              }
              if (C === 180) {
                room.setNumber(RoomObjectVariableEnum.ROOM_DOOR_X, v, true);
                room.setNumber(RoomObjectVariableEnum.ROOM_DOOR_Y, w - 0.5, true);
              }
              room.setNumber(RoomObjectVariableEnum.ROOM_DOOR_Z, I, true);
              room.setNumber(RoomObjectVariableEnum.ROOM_DOOR_DIR, C, true);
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
  getObjectRoom(e) {
    return this.getObject(
      this.getRoomIdentifier(e),
      RoomEngine.OBJECT_ID_ROOM,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM,
    );
  }
  updateObjectRoom(e, t = null, r = null, a = null, s = false) {
    let objectRoom = this.getObjectRoom(e);
    let room = this.getRoom(e);
    if (objectRoom == null) {
      let f = this._pendingRoomDatas?.getValue(this.getRoomIdentifier(e)) ?? null;
      if (f == null) {
        f = new RoomEngineRoomData(e, xmlFactory("<room/>"));
        this._pendingRoomDatas?.add(this.getRoomIdentifier(e), f);
      }
      if (t != null) {
        f.floorType = t;
      }
      if (r != null) {
        f.wallType = r;
      }
      if (a != null) {
        f.landscapeType = a;
      }
      return true;
    }
    let eventHandler = objectRoom.getEventHandler();
    return eventHandler == null
      ? false
      : (t != null &&
          (room != null && !s && room.setString(RoomObjectVariableEnum.ROOM_FLOOR_TYPE, t),
          eventHandler.processUpdateMessage(
            new RoomObjectRoomUpdateMessage(RoomObjectRoomUpdateMessage.ROOM_FLOOR_UPDATE, t),
          )),
        r != null &&
          (room != null && !s && room.setString(RoomObjectVariableEnum.ROOM_WALL_TYPE, r),
          eventHandler.processUpdateMessage(
            new RoomObjectRoomUpdateMessage(RoomObjectRoomUpdateMessage.ROOM_WALL_UPDATE, r),
          )),
        a != null &&
          (room != null && !s && room.setString(RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE, a),
          eventHandler.processUpdateMessage(
            new RoomObjectRoomUpdateMessage(RoomObjectRoomUpdateMessage.ROOM_LANDSCAPE_UPDATE, a),
          )),
        true);
  }
  updateObjectRoomColor(e, t, r, a, s = false) {
    let objectRoom = this.getObjectRoom(e);
    return objectRoom?.getEventHandler() == null
      ? false
      : (objectRoom
          .getEventHandler()
          ?.processUpdateMessage(
            new RoomObjectRoomColorUpdateMessage(RoomObjectRoomColorUpdateMessage.BACKGROUND_COLOR, t, r, a),
          ),
        this.events.dispatchEvent?.(new RoomEngineRoomColorEvent(e, t, r, a, s)),
        true);
  }
  updateObjectRoomBackgroundColor(e, t, r, a, s) {
    return this.getObjectRoom(e)?.getEventHandler() == null
      ? false
      : (this.events.dispatchEvent?.(
          new RoomEngineHSLColorEnableEvent(RoomEngineHSLColorEnableEvent.ROOM_BACKGROUND_COLOR, e, t, r, a, s),
        ),
        true);
  }
  updateObjectRoomVisibilities(e, t, r = true) {
    let objectRoom = this.getObjectRoom(e);
    return objectRoom?.getEventHandler() == null
      ? false
      : (objectRoom
          .getEventHandler()
          ?.processUpdateMessage(
            new RoomObjectRoomPlaneVisibilityUpdateMessage(
              RoomObjectRoomPlaneVisibilityUpdateMessage.WALL_VISIBILITY,
              t,
            ),
          ),
        objectRoom
          .getEventHandler()
          ?.processUpdateMessage(
            new RoomObjectRoomPlaneVisibilityUpdateMessage(
              RoomObjectRoomPlaneVisibilityUpdateMessage.FLOOR_VISIBILITY,
              r,
            ),
          ),
        true);
  }
  updateObjectRoomPlaneThicknesses(e, t, r) {
    let objectRoom = this.getObjectRoom(e);
    return objectRoom?.getEventHandler() == null
      ? false
      : (objectRoom
          .getEventHandler()
          ?.processUpdateMessage(
            new RoomObjectRoomPlanePropertyUpdateMessage(RoomObjectRoomPlanePropertyUpdateMessage.WALL_THICKNESS, t),
          ),
        objectRoom
          .getEventHandler()
          ?.processUpdateMessage(
            new RoomObjectRoomPlanePropertyUpdateMessage(RoomObjectRoomPlanePropertyUpdateMessage.FLOOR_THICKNESS, r),
          ),
        true);
  }
  updateAreaHide(e, t, r, a, s, o, d, c) {
    this.events.dispatchEvent?.(
      new RoomEngineAreaHideStateWidgetEvent(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE, r),
    );
    let objectRoom = this.getObjectRoom(e);
    if (objectRoom?.getEventHandler() == null) return false;
    let l = r
      ? new RoomObjectRoomFloorHoleUpdateMessage(RoomObjectRoomFloorHoleUpdateMessage.ADD_HOLE, t, a, s, o, d, c)
      : new RoomObjectRoomFloorHoleUpdateMessage(RoomObjectRoomFloorHoleUpdateMessage.REMOVE_HOLE, t);
    objectRoom.getEventHandler()?.processUpdateMessage(l);
    return true;
  }
  disposeRoom(e) {
    this._pendingRoomDatas?.remove(this.getRoomIdentifier(e));
    this._bufferedRoomObjectModelDataManager?.clearRoom(e);
    this._roomManager?.disposeRoom(this.getRoomIdentifier(e));
    FurnitureRoomBrandingVisualization.releaseRoomAssets(e);
    (this._roomInstanceDataMap?.remove(this.getRoomIdentifier(e)) ?? null)?.dispose();
    if (!RoomId.isRoomPreviewerId(e)) {
      this.events.dispatchEvent?.(new RoomEngineEvent(RoomEngineEvent.ROOM_DISPOSED, e));
    }
  }
  setOwnUserId(e, t) {
    let session = this._roomSessionManager?.getSession(e) ?? null;
    if (session != null) {
      session.ownUserRoomId = t;
    }
    let roomCamera = this.getRoomCamera(e);
    if (roomCamera != null) {
      roomCamera.targetId = t;
      roomCamera.targetCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_USER;
      roomCamera.activateFollowing(this.cameraFollowDuration);
    }
  }
  createRoomCanvas(e, activeRoomActiveCanvas, r, a, s) {
    let room = this._roomManager?.getRoom(this.getRoomIdentifier(e)) ?? null;
    if (room == null) return null;
    let d = room.getRenderer();
    if (d == null) {
      d = this._roomRendererFactory?.createRenderer() ?? null;
    }
    if (d == null) return null;
    d.roomObjectVariableAccurateZ = RoomObjectVariableEnum.OBJECT_ACCURATE_Z_VALUE;
    room.setRenderer(d);
    let canvas = d.createCanvas(activeRoomActiveCanvas, r, a, s);
    if (canvas == null) return null;
    canvas.mouseListener = this._roomObjectEventHandler;
    this._activeRoomActiveCanvas = activeRoomActiveCanvas;
    if (canvas.geometry instanceof RoomGeometry) {
      canvas.geometry.z_scale = room.getNumber(RoomVariableEnum.ROOM_Z_SCALE);
    }
    if (canvas.geometry != null) {
      let number = room.getNumber(RoomObjectVariableEnum.ROOM_DOOR_X);
      let number2 = room.getNumber(RoomObjectVariableEnum.ROOM_DOOR_Y);
      let number3 = room.getNumber(RoomObjectVariableEnum.ROOM_DOOR_Z);
      let p = room.getNumber(RoomObjectVariableEnum.ROOM_DOOR_DIR);
      let vector3d = new Vector3d(number, number2, number3);
      let v = null;
      if (p === 90) {
        v = new Vector3d(-2e3, 0, 0);
      }
      if (p === 180) {
        v = new Vector3d(0, -2e3, 0);
      }
      canvas.geometry?.setDisplacement(vector3d, v);
    }
    let displayObject = canvas.displayObject;
    let flashSprite = new FlashSprite();
    flashSprite.name = RoomEngine.OVERLAY_CHILD_NAME;
    flashSprite.mouseEnabled = false;
    displayObject.addChild(flashSprite);
    return displayObject;
  }
  setRoomCanvasScale(e, t, r, a = null, s = null, o = false, d = false, c = false) {
    if (!this.getBoolean("zoom.enabled") && !(d && e === this._r22b91abeb04239)) return;
    if (!d && !o) {
      r = r < 1 ? 0.5 : Math.floor(r);
    }
    let roomCanvas = this.getRoomCanvas(e, t);
    if (roomCanvas != null) {
      this.updateRoomCameras(-1);
      if (o) {
        roomCanvas.setFlip(!roomCanvas.isFlipped, a, s);
      } else {
        roomCanvas.setScale(r, a, s, c);
      }
      this.syncRoomCameraLocationToCanvasOffset(e, roomCanvas);
      this.updateRoomCameras(1);
      this.events.dispatchEvent?.(new RoomEngineEvent(RoomEngineEvent.ROOM_ZOOMED, e));
    }
  }
  getRoomCanvasScale(e = -1e3, t = -1) {
    if (e === -1e3) {
      e = this._activeRoomId;
    }
    if (t === -1) {
      t = this._activeRoomActiveCanvas;
    }
    return this.getRoomCanvas(e, t)?.scale ?? 1;
  }
  getRoomCanvasIsFlipped(e = -1e3, t = -1) {
    if (e === -1e3) {
      e = this._activeRoomId;
    }
    if (t === -1) {
      t = this._activeRoomActiveCanvas;
    }
    return this.getRoomCanvas(e, t)?.isFlipped ?? false;
  }
  getRoomCanvas(e, t) {
    return (this._roomManager?.getRoom(this.getRoomIdentifier(e)) ?? null)?.getRenderer()?.getCanvas(t) ?? null;
  }
  modifyRoomCanvas(e, t, r, a) {
    let roomCanvas = this.getRoomCanvas(e, t);
    return roomCanvas == null ? false : (roomCanvas.initialize(r, a), true);
  }
  setRoomCanvasMask(e, t, r) {
    let roomCanvas = this.getRoomCanvas(e, t);
    if (roomCanvas != null) {
      roomCanvas.useMask = r;
    }
  }
  getRoomCanvasGeometry(e, t = -1) {
    if (t === -1) {
      t = this._activeRoomActiveCanvas;
    }
    return this.getRoomCanvas(e, t)?.geometry ?? null;
  }
  _r443ea5dd7f1101(e) {
    for (let r of this._roomInstanceDataMap?.getValues() ?? []) {
      let roomCamera = r.roomCamera;
      if (roomCamera == null || r.roomId === this._r22b91abeb04239) continue;
      let roomObject = this.getRoomObject(r.roomId, roomCamera.targetId, roomCamera.targetCategory);
      if (roomObject != null && (r.roomId !== this._activeRoomId || !this._isRoomDragging)) {
        this.updateRoomCamera(r.roomId, 1, roomObject.getLocation() ?? new Vector3d(), e);
      }
    }
  }
  updateRoomCamera(e, t, vector3d, a) {
    if (e === this._r22b91abeb04239) return;
    let roomCanvas = this.getRoomCanvas(e, t);
    let roomInstanceData = this.getRoomInstanceData(e);
    if (roomCanvas == null || roomInstanceData == null || roomCanvas.scale !== 1 || roomCanvas.isFlipped) return;
    let geometry = roomCanvas.geometry;
    let roomCamera = roomInstanceData.roomCamera;
    let room = this.getRoom(e);
    if (geometry == null || roomCamera == null || room == null) return;
    let l = Math.floor(vector3d.z) + 1;
    let roomCanvasRectangle = this.getRoomCanvasRectangle(e, t);
    if (roomCanvasRectangle == null) return;
    let _ = Math.round(roomCanvasRectangle.width);
    let u = Math.round(roomCanvasRectangle.height);
    let activeRoomBoundingRectangle = this.getActiveRoomBoundingRectangle(t);
    if (
      activeRoomBoundingRectangle != null &&
      (activeRoomBoundingRectangle.right < 0 ||
        activeRoomBoundingRectangle.bottom < 0 ||
        activeRoomBoundingRectangle.left >= _ ||
        activeRoomBoundingRectangle.top >= u)
    ) {
      roomCamera.reset();
    }
    if (
      roomCamera.screenWd === _ &&
      roomCamera.screenHt === u &&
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
    let v = room.getNumber(RoomVariableEnum.ROOM_MIN_X) - 0.5;
    let w = room.getNumber(RoomVariableEnum.ROOM_MIN_Y) - 0.5;
    let I = room.getNumber(RoomVariableEnum.ROOM_MAX_X) + 0.5;
    let C = room.getNumber(RoomVariableEnum.ROOM_MAX_Y) + 0.5;
    let W = Math.round((v + I) / 2);
    let T = Math.round((w + C) / 2);
    let k = new FlashPoint(vector3d2.x - W, vector3d2.y - T);
    let S = geometry.scale / Math.sqrt(2);
    let V = S / 2;
    let flashMatrix = new FlashMatrix();
    flashMatrix.rotate((-(geometry.direction.x + 90) / 180) * Math.PI);
    k = this.transformPoint(flashMatrix, k);
    k.y *= V / S;
    let X = roomCanvasRectangle.width / 2 / S - 1;
    let Y = roomCanvasRectangle.height / 2 / V - 1;
    let te = 0;
    let J = 0;
    let ce = 0;
    let Ue = 0;
    let screenPoint = geometry.getScreenPoint(new Vector3d(W, T, 2));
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
    te = (activeRoomBoundingRectangle.left - screenPoint.x - geometry.scale * 0.25) / S;
    ce = (activeRoomBoundingRectangle.right - screenPoint.x + geometry.scale * 0.25) / S;
    J = (activeRoomBoundingRectangle.top - screenPoint.y - geometry.scale * 0.5) / V;
    Ue = (activeRoomBoundingRectangle.bottom - screenPoint.y + geometry.scale * 0.5) / V;
    let Ye = false;
    let Ct = false;
    let q = false;
    let pe = false;
    if (Math.round((ce - te) * S) < roomCanvasRectangle.width) {
      l = 2;
      k.x = (ce + te) / 2;
      q = true;
    } else {
      if (k.x > ce - X) {
        k.x = ce - X;
        Ye = true;
      }
      if (k.x < te + X) {
        k.x = te + X;
        Ye = true;
      }
    }
    if (Math.round((Ue - J) * V) < roomCanvasRectangle.height) {
      l = 2;
      k.y = (Ue + J) / 2;
      pe = true;
    } else {
      if (k.y > Ue - Y) {
        k.y = Ue - Y;
        Ct = true;
      }
      if (k.y < J + Y) {
        k.y = J + Y;
        Ct = true;
      }
      if (Ct) {
        k.y /= V / S;
      }
    }
    k = this.transformPoint(this.invertMatrix(flashMatrix), k);
    k.x += W;
    k.y += T;
    let Ae = 0.35;
    let wr = 0.2;
    let pr = 0.2;
    if (pr * _ > 100) {
      pr = 100 / _;
    }
    if (Ae * u > 150) {
      Ae = 150 / u;
    }
    if (wr * u > 150) {
      wr = 150 / u;
    }
    if (roomCamera.limitedLocationX && roomCamera.screenWd === _ && roomCamera.screenHt === u) {
      pr = 0;
    }
    if (roomCamera.limitedLocationY && roomCamera.screenWd === _ && roomCamera.screenHt === u) {
      Ae = 0;
      wr = 0;
    }
    roomCanvasRectangle.right *= 1 - pr * 2;
    roomCanvasRectangle.bottom *= 1 - (Ae + wr);
    if (roomCanvasRectangle.right < 10) {
      roomCanvasRectangle.right = 10;
    }
    if (roomCanvasRectangle.bottom < 10) {
      roomCanvasRectangle.bottom = 10;
    }
    if (Ae + wr > 0) {
      roomCanvasRectangle.offset(-roomCanvasRectangle.width / 2, -roomCanvasRectangle.height * (wr / (Ae + wr)));
    } else {
      roomCanvasRectangle.offset(-roomCanvasRectangle.width / 2, -roomCanvasRectangle.height / 2);
    }
    let screenPoint2 = geometry.getScreenPoint(vector3d2);
    if (screenPoint2 == null) return;
    screenPoint2.x += roomCanvas.screenOffsetX;
    screenPoint2.y += roomCanvas.screenOffsetY;
    vector3d2.z = l;
    vector3d2.x = Math.round(k.x * 2) / 2;
    vector3d2.y = Math.round(k.y * 2) / 2;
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
      (q && !roomCamera.centeredLocX && roomCamera.screenWd !== _) ||
      (pe && !roomCamera.centeredLocY && roomCamera.screenHt !== u) ||
      roomCamera.roomWd !== activeRoomBoundingRectangle.width ||
      roomCamera.roomHt !== activeRoomBoundingRectangle.height ||
      roomCamera.screenWd !== _ ||
      roomCamera.screenHt !== u
    ) {
      roomCamera.limitedLocationX = Ye;
      roomCamera.limitedLocationY = Ct;
      roomCamera.target = this.useOffsetScrolling ? vector3d3 : vector3d2;
    } else {
      if (!Ye) {
        roomCamera.limitedLocationX = false;
      }
      if (!Ct) {
        roomCamera.limitedLocationY = false;
      }
    }
    roomCamera.centeredLocX = q;
    roomCamera.centeredLocY = pe;
    roomCamera.screenWd = _;
    roomCamera.screenHt = u;
    roomCamera.scale = geometry.scale;
    roomCamera.geometryUpdateId = geometry.updateId;
    roomCamera.roomWd = activeRoomBoundingRectangle.width;
    roomCamera.roomHt = activeRoomBoundingRectangle.height;
    if (!this._sessionDataManager?.isRoomCameraFollowDisabled) {
      roomCamera.update(a, this.useOffsetScrolling ? 8 : 0.5);
    }
    if (this.useOffsetScrolling) {
      roomCanvas.screenOffsetX = -roomCamera.location.x;
      roomCanvas.screenOffsetY = -roomCamera.location.y;
    } else {
      geometry.adjustLocation(roomCamera.location, 25);
    }
  }
  getRoomCanvasRectangle(e, t) {
    let roomCanvas = this.getRoomCanvas(e, t);
    return roomCanvas != null ? new FlashRectangle(0, 0, roomCanvas.width, roomCanvas.height) : null;
  }
  getRoomCanvasScreenOffset(e, t = -1) {
    let roomCanvas = this.getRoomCanvas(e, t === -1 ? this._activeRoomActiveCanvas : t);
    return roomCanvas != null ? new FlashPoint(roomCanvas.screenOffsetX, roomCanvas.screenOffsetY) : null;
  }
  setRoomCanvasScreenOffset(e, t, r) {
    let roomCanvas = this.getRoomCanvas(e, t);
    return roomCanvas == null ? false : ((roomCanvas.screenOffsetX = r.x), (roomCanvas.screenOffsetY = r.y), true);
  }
  handleRoomDragging(roomRenderingCanvas, t, r, a, s, o, d) {
    if (this._isGameMode || this._rcd3705bdcee63e) return false;
    if (this._areaSelectionManager?.areaSelectionState === RoomAreaSelectionManager.SELECTING) {
      this._isRoomDragging = false;
      this._roomDragStarted = false;
      return false;
    }
    let c = t - this._lastCanvasMouseX;
    let f = r - this._lastCanvasMouseY;
    if (a === FlashMouseEvent.MOUSE_DOWN) {
      if (!s && !o && !d && !this.isDecorateMode) {
        this._isRoomDragging = true;
        this._roomDragStarted = false;
        this._roomDragStartX = this._lastCanvasMouseX;
        this._roomDragStartY = this._lastCanvasMouseY;
      }
    } else if (a === FlashMouseEvent.MOUSE_UP) {
      if (this._isRoomDragging && ((this._isRoomDragging = false), this._roomDragStarted)) {
        let roomCamera = this.getRoomInstanceData(this._activeRoomId)?.roomCamera;
        if (roomCamera != null) {
          if (this.useOffsetScrolling) {
            if (!roomCamera.isMoving) {
              roomCamera.centeredLocX = false;
              roomCamera.centeredLocY = false;
            }
            let canvasTransformScale = this.getCanvasTransformScale(roomRenderingCanvas);
            let _ = roomRenderingCanvas.isFlipped ? -roomRenderingCanvas.width : roomRenderingCanvas.width;
            let u = roomRenderingCanvas.isFlipped ? -roomRenderingCanvas.height : roomRenderingCanvas.height;
            let p = this._r1b909d374eebb5 === this._activeRoomId ? this._rbf2e031d928b45 : null;
            roomCamera.resetLocation(
              new Vector3d(
                -this.normalizeScreenOffsetForScale(
                  roomRenderingCanvas.screenOffsetX - (p?.x ?? 0),
                  _,
                  canvasTransformScale,
                ),
                -this.normalizeScreenOffsetForScale(
                  roomRenderingCanvas.screenOffsetY - (p?.y ?? 0),
                  u,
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
    } else if (a === FlashMouseEvent.MOUSE_MOVE) {
      if (this._isRoomDragging) {
        if (!this._roomDragStarted) {
          c = t - this._roomDragStartX;
          f = r - this._roomDragStartY;
          if (
            c <= -RoomEngine.ROOM_DRAG_THRESHOLD ||
            c >= RoomEngine.ROOM_DRAG_THRESHOLD ||
            f <= -RoomEngine.ROOM_DRAG_THRESHOLD ||
            f >= RoomEngine.ROOM_DRAG_THRESHOLD
          ) {
            this._roomDragStarted = true;
            this.events.dispatchEvent?.(
              new RoomEngineDragWithMouseEvent(RoomEngineDragWithMouseEvent.DRAG_START, this._activeRoomId),
            );
          }
          c = 0;
          f = 0;
        }
        if (c !== 0 || f !== 0) {
          roomRenderingCanvas.screenOffsetX += c;
          roomRenderingCanvas.screenOffsetY += f;
          if (!this._roomDragStarted) {
            this.events.dispatchEvent?.(
              new RoomEngineDragWithMouseEvent(RoomEngineDragWithMouseEvent.DRAG_START, this._activeRoomId),
            );
          }
          this._roomDragStarted = true;
        }
      }
    } else if (
      (a === FlashMouseEvent.CLICK || a === FlashMouseEvent.DOUBLE_CLICK) &&
      ((this._isRoomDragging = false), this._roomDragStarted)
    ) {
      this._roomDragStarted = false;
      return true;
    }
    return false;
  }
  normalizeScreenOffsetForScale(e, t, r) {
    if (r === 0 || r === 1) return e;
    let s = t / r / 2;
    return s - (s - e) / r;
  }
  syncRoomCameraLocationToCanvasOffset(e, roomRenderingCanvas) {
    if (!this.useOffsetScrolling || roomRenderingCanvas == null || roomRenderingCanvas.isFlipped) return;
    let roomCamera = this.getRoomInstanceData(e)?.roomCamera;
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
  updateVariableFxConfigs(e, t) {
    this._roomManager.updateVariableFxConfigs(this.getRoomIdentifier(e), t);
  }
  removeVariableFxConfigs(e, t) {
    this._roomManager.removeVariableFxConfigs(this.getRoomIdentifier(e), t);
  }
  updateVariableFxStatuses(e, t) {
    for (let r of t) this.updateVariableFxStatus(e, r);
  }
  removeVariableFxStatuses(e, t) {
    for (let r of t) this.removeVariableFxStatus(e, r);
  }
  updateVariableFxStatus(e, variableFxStatusUpdateData) {
    let r = variableFxStatusUpdateData.isUserEntity
      ? RoomObjectCategoryEnum.OBJECT_CATEGORY_USER
      : RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    let readyRoomObject = this.getReadyRoomObject(e, variableFxStatusUpdateData.entityId, r);
    if (readyRoomObject == null) {
      this.bufferVariableFxStatus(e, variableFxStatusUpdateData.entityId, r, variableFxStatusUpdateData);
      return;
    }
    this.removeBufferedVariableFxStatus(
      e,
      variableFxStatusUpdateData.entityId,
      r,
      variableFxStatusUpdateData.statusKey,
    );
    RoomEngine.applyVariableFxStatus(
      readyRoomObject,
      variableFxStatusUpdateData,
      variableFxStatusUpdateData.isInitialize,
    );
  }
  removeVariableFxStatus(e, variableFxStatusRemoveData) {
    let r = variableFxStatusRemoveData.isUserEntity
      ? RoomObjectCategoryEnum.OBJECT_CATEGORY_USER
      : RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    this.removeBufferedVariableFxStatus(
      e,
      variableFxStatusRemoveData.entityId,
      r,
      variableFxStatusRemoveData.configId + "|" + variableFxStatusRemoveData.variableId,
    );
    let readyRoomObject = this.getReadyRoomObject(e, variableFxStatusRemoveData.entityId, r);
    readyRoomObject
      ?.getEventHandler()
      .processUpdateMessage(
        new RoomObjectVariableFxStatusRemoveMessage(
          variableFxStatusRemoveData.configId,
          variableFxStatusRemoveData.variableId,
        ),
      );
  }
  updateWiredFurniTransparency(e, t, r, a, s) {
    for (let o of t) this.applyOrBufferWiredFurniTransparency(e, o, new WiredFurnitureTransparencyData(r, a, s), false);
  }
  updateWiredFurniHighlight(e, t, r, a, s, o, d) {
    for (let c of t) this.applyOrBufferWiredFurniHighlight(e, c, new WiredFurnitureHighlightData(r, a, s, o, d), false);
  }
  initializeWiredFurniVisualizationStates(e, t, r) {
    for (let a of t)
      this.applyOrBufferWiredFurniTransparency(
        e,
        a.furniId,
        new WiredFurnitureTransparencyData(a.transparency, a.allowClickThrough, a.easingMode),
        true,
      );
    for (let a of r)
      this.applyOrBufferWiredFurniHighlight(
        e,
        a.furniId,
        new WiredFurnitureHighlightData(a.highlightType, a.strength, a.color, a.animationMode, a.easingMode),
        true,
      );
  }
  applyOrBufferWiredFurniTransparency(e, t, wiredFurnitureTransparencyData, a) {
    let wiredFurniCategory = RoomEngine.getWiredFurniCategory(t);
    let wiredFurniObjectId = RoomEngine.getWiredFurniObjectId(t);
    let readyRoomObject = this.getReadyRoomObject(e, wiredFurniObjectId, wiredFurniCategory);
    if (readyRoomObject == null) {
      this._bufferedRoomObjectModelDataManager.setData(
        e,
        wiredFurniObjectId,
        wiredFurniCategory,
        BufferedRoomObjectModelDataType.WIRED_TRANSPARENCY,
        wiredFurnitureTransparencyData,
      );
      return;
    }
    this._bufferedRoomObjectModelDataManager.removeData(
      e,
      wiredFurniObjectId,
      wiredFurniCategory,
      BufferedRoomObjectModelDataType.WIRED_TRANSPARENCY,
    );
    this.applyWiredFurniTransparency(readyRoomObject, wiredFurnitureTransparencyData, a);
  }
  applyWiredFurniTransparency(roomObjectController, wiredFurnitureTransparencyData, r) {
    roomObjectController
      .getEventHandler()
      .processUpdateMessage(
        new RoomObjectFurnitureTransparencyUpdateMessage(
          wiredFurnitureTransparencyData.transparency,
          wiredFurnitureTransparencyData.allowClickThrough,
          wiredFurnitureTransparencyData.easingMode,
          r,
        ),
      );
  }
  applyOrBufferWiredFurniHighlight(e, t, wiredFurnitureHighlightData, a) {
    let wiredFurniCategory = RoomEngine.getWiredFurniCategory(t);
    let wiredFurniObjectId = RoomEngine.getWiredFurniObjectId(t);
    let readyRoomObject = this.getReadyRoomObject(e, wiredFurniObjectId, wiredFurniCategory);
    if (readyRoomObject == null) {
      this._bufferedRoomObjectModelDataManager.setData(
        e,
        wiredFurniObjectId,
        wiredFurniCategory,
        BufferedRoomObjectModelDataType.WIRED_HIGHLIGHT,
        wiredFurnitureHighlightData,
      );
      return;
    }
    this._bufferedRoomObjectModelDataManager.removeData(
      e,
      wiredFurniObjectId,
      wiredFurniCategory,
      BufferedRoomObjectModelDataType.WIRED_HIGHLIGHT,
    );
    this.applyWiredFurniHighlight(readyRoomObject, wiredFurnitureHighlightData, a);
  }
  applyWiredFurniHighlight(roomObjectController, wiredFurnitureHighlightData, r) {
    roomObjectController
      .getEventHandler()
      .processUpdateMessage(
        new RoomObjectFurnitureHighlightUpdateMessage(
          wiredFurnitureHighlightData.highlightType,
          wiredFurnitureHighlightData.strength,
          wiredFurnitureHighlightData.color,
          wiredFurnitureHighlightData.animationMode,
          wiredFurnitureHighlightData.easingMode,
          r,
        ),
      );
  }
  updateWiredUserTransparency(e, t, r, a, s) {
    for (let o of t) this.applyOrBufferWiredUserTransparency(e, o, new WiredFurnitureTransparencyData(r, a, s), false);
  }
  updateWiredUserHighlight(e, t, r, a, s, o, d) {
    for (let c of t) this.applyOrBufferWiredUserHighlight(e, c, new WiredFurnitureHighlightData(r, a, s, o, d), false);
  }
  initializeWiredUserVisualizationStates(e, t, r) {
    for (let a of t)
      this.applyOrBufferWiredUserTransparency(
        e,
        a.roomIndex,
        new WiredFurnitureTransparencyData(a.transparency, a.allowClickThrough, a.easingMode),
        true,
      );
    for (let a of r)
      this.applyOrBufferWiredUserHighlight(
        e,
        a.roomIndex,
        new WiredFurnitureHighlightData(a.highlightType, a.strength, a.color, a.animationMode, a.easingMode),
        true,
      );
  }
  applyOrBufferWiredUserTransparency(e, t, wiredFurnitureTransparencyData, a) {
    let OBJECT_CATEGORY_USER = RoomObjectCategoryEnum.OBJECT_CATEGORY_USER;
    let readyRoomObject = this.getReadyRoomObject(e, t, OBJECT_CATEGORY_USER);
    if (readyRoomObject == null) {
      this._bufferedRoomObjectModelDataManager.setData(
        e,
        t,
        OBJECT_CATEGORY_USER,
        BufferedRoomObjectModelDataType.WIRED_TRANSPARENCY,
        wiredFurnitureTransparencyData,
      );
      return;
    }
    this._bufferedRoomObjectModelDataManager.removeData(
      e,
      t,
      OBJECT_CATEGORY_USER,
      BufferedRoomObjectModelDataType.WIRED_TRANSPARENCY,
    );
    this.applyWiredFurniTransparency(readyRoomObject, wiredFurnitureTransparencyData, a);
  }
  applyOrBufferWiredUserHighlight(e, t, wiredFurnitureHighlightData, a) {
    let OBJECT_CATEGORY_USER = RoomObjectCategoryEnum.OBJECT_CATEGORY_USER;
    let readyRoomObject = this.getReadyRoomObject(e, t, OBJECT_CATEGORY_USER);
    if (readyRoomObject == null) {
      this._bufferedRoomObjectModelDataManager.setData(
        e,
        t,
        OBJECT_CATEGORY_USER,
        BufferedRoomObjectModelDataType.WIRED_HIGHLIGHT,
        wiredFurnitureHighlightData,
      );
      return;
    }
    this._bufferedRoomObjectModelDataManager.removeData(
      e,
      t,
      OBJECT_CATEGORY_USER,
      BufferedRoomObjectModelDataType.WIRED_HIGHLIGHT,
    );
    this.applyWiredFurniHighlight(readyRoomObject, wiredFurnitureHighlightData, a);
  }
  static getWiredFurniCategory(e) {
    return (e | 0) < 0
      ? RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
      : RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
  }
  static getWiredFurniObjectId(e) {
    return (e < 0 ? -e : e) | 0;
  }
  replaceFurnitureLabelsAndRegions(e, t) {
    this._bufferedRoomObjectModelDataManager.clearDataType(e, BufferedRoomObjectModelDataType.FURNITURE_LABEL);
    this._bufferedRoomObjectModelDataManager.clearDataType(e, BufferedRoomObjectModelDataType.FURNITURE_REGION);
    for (let r of this.getRoomObjects(e, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE))
      if (
        RoomEngine.isReadyRoomObject(r) &&
        this.applyFurnitureLabelOrRegion(r, null) === RoomEngine.LABEL_UPDATE_RESULT_LABEL_CHANGED
      ) {
        this.dispatchFurnitureLabelUpdated(e, r.getId());
      }
    for (let r of t)
      if (this.applyOrBufferFurnitureLabelOrRegion(e, r) === RoomEngine.LABEL_UPDATE_RESULT_LABEL_CHANGED) {
        this.dispatchFurnitureLabelUpdated(e, r.furnitureId);
      }
  }
  updateFurnitureLabelsAndRegions(e, t, r) {
    for (let a of t)
      if (this.applyOrBufferFurnitureLabelOrRegion(e, a) !== RoomEngine.LABEL_UPDATE_RESULT_NONE) {
        this.dispatchFurnitureLabelUpdated(e, a.furnitureId);
      }
    for (let a of r) {
      this._bufferedRoomObjectModelDataManager.removeData(
        e,
        a,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
        BufferedRoomObjectModelDataType.FURNITURE_LABEL,
      );
      this._bufferedRoomObjectModelDataManager.removeData(
        e,
        a,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
        BufferedRoomObjectModelDataType.FURNITURE_REGION,
      );
      let readyRoomObject = this.getReadyRoomObject(e, a, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
      if (
        readyRoomObject != null &&
        this.applyFurnitureLabelOrRegion(readyRoomObject, null) === RoomEngine.LABEL_UPDATE_RESULT_LABEL_CHANGED
      ) {
        this.dispatchFurnitureLabelUpdated(e, a);
      }
    }
  }
  applyOrBufferFurnitureLabelOrRegion(e, furnitureLabelData) {
    let r =
      furnitureLabelData instanceof FurnitureRegionData
        ? BufferedRoomObjectModelDataType.FURNITURE_REGION
        : BufferedRoomObjectModelDataType.FURNITURE_LABEL;
    let a =
      furnitureLabelData instanceof FurnitureRegionData
        ? BufferedRoomObjectModelDataType.FURNITURE_LABEL
        : BufferedRoomObjectModelDataType.FURNITURE_REGION;
    this._bufferedRoomObjectModelDataManager.removeData(
      e,
      furnitureLabelData.furnitureId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
      a,
    );
    let readyRoomObject = this.getReadyRoomObject(
      e,
      furnitureLabelData.furnitureId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    return readyRoomObject == null
      ? (this._bufferedRoomObjectModelDataManager.setData(
          e,
          furnitureLabelData.furnitureId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
          r,
          furnitureLabelData,
        ),
        RoomEngine.LABEL_UPDATE_RESULT_NONE)
      : (this._bufferedRoomObjectModelDataManager.removeData(
          e,
          furnitureLabelData.furnitureId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
          r,
        ),
        this.applyFurnitureLabelOrRegion(readyRoomObject, furnitureLabelData));
  }
  applyFurnitureLabelOrRegion(roomObjectController, furnitureLabelData) {
    let logicType = this._roomContentLoader.getLogicType(roomObjectController.getType());
    let model = roomObjectController.getModel();
    let s = TypeCast.as({
      value: model.getObject(RoomObjectVariableEnum.FURNITURE_LABEL_DATA),
      classType: FurnitureLabelData,
    });
    let o = TypeCast.as({
      value: model.getObject(RoomObjectVariableEnum.FURNITURE_REGION_DATA),
      classType: FurnitureRegionData,
    });
    if (furnitureLabelData instanceof FurnitureRegionData) {
      if (logicType !== RoomObjectLogicEnum.FURNITURE_REGION)
        return logicType === RoomObjectLogicEnum.FURNITURE_LABEL && s != null
          ? (roomObjectController
              .getEventHandler()
              .processUpdateMessage(new RoomObjectFurnitureLabelUpdateMessage(null)),
            RoomEngine.LABEL_UPDATE_RESULT_LABEL_CHANGED)
          : RoomEngine.LABEL_UPDATE_RESULT_NONE;
      if (o == null || !o.equals(furnitureLabelData)) {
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
              o != null &&
              roomObjectController
                .getEventHandler()
                .processUpdateMessage(new RoomObjectFurnitureRegionUpdateMessage(null)),
            RoomEngine.LABEL_UPDATE_RESULT_APPLIED)
          : s == null || !s.equals(furnitureLabelData)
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
        if (s != null) {
          roomObjectController.getEventHandler().processUpdateMessage(new RoomObjectFurnitureLabelUpdateMessage(null));
          return RoomEngine.LABEL_UPDATE_RESULT_LABEL_CHANGED;
        }
      } else if (logicType === RoomObjectLogicEnum.FURNITURE_REGION && o != null) {
        roomObjectController.getEventHandler().processUpdateMessage(new RoomObjectFurnitureRegionUpdateMessage(null));
      }
    }
    return RoomEngine.LABEL_UPDATE_RESULT_NONE;
  }
  dispatchFurnitureLabelUpdated(e, t) {
    this.events?.dispatchEvent(
      new RoomEngineFurnitureLabelEvent(RoomEngineFurnitureLabelEvent.FURNITURE_LABEL_UPDATED, e, t),
    );
  }
  bufferVariableFxStatus(e, t, r, variableFxStatusUpdateData) {
    let s = TypeCast.as({
      value: this._bufferedRoomObjectModelDataManager.getData(
        e,
        t,
        r,
        BufferedRoomObjectModelDataType.VARIABLE_FX_STATUS,
      ),
      classType: HabboMap,
    });
    if (s == null) {
      s = new HabboMap();
      this._bufferedRoomObjectModelDataManager.setData(e, t, r, BufferedRoomObjectModelDataType.VARIABLE_FX_STATUS, s);
    }
    if (s.hasKey(variableFxStatusUpdateData.statusKey)) {
      s.replace(variableFxStatusUpdateData.statusKey, variableFxStatusUpdateData.clone());
    } else {
      s.add(variableFxStatusUpdateData.statusKey, variableFxStatusUpdateData.clone());
    }
  }
  removeBufferedVariableFxStatus(e, t, r, a) {
    let s = TypeCast.as({
      value: this._bufferedRoomObjectModelDataManager.getData(
        e,
        t,
        r,
        BufferedRoomObjectModelDataType.VARIABLE_FX_STATUS,
      ),
      classType: HabboMap,
    });
    if (s != null) {
      s.remove(a);
      if (s.length === 0) {
        this._bufferedRoomObjectModelDataManager.removeData(
          e,
          t,
          r,
          BufferedRoomObjectModelDataType.VARIABLE_FX_STATUS,
        );
        s.dispose();
      }
    }
  }
  static applyVariableFxStatus(roomObjectController, variableFxStatusUpdateData, r) {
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
          r,
        ),
      );
  }
  captureFurnitureLabelData(bufferedRoomObjectModelDataEvent) {
    if (bufferedRoomObjectModelDataEvent.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) return;
    let t = TypeCast.as({
      value: bufferedRoomObjectModelDataEvent.roomObject
        .getModel()
        .getObject(RoomObjectVariableEnum.FURNITURE_LABEL_DATA),
      classType: FurnitureLabelData,
    });
    this.setCapturedRoomObjectModelData(
      bufferedRoomObjectModelDataEvent,
      BufferedRoomObjectModelDataType.FURNITURE_LABEL,
      t,
    );
  }
  captureFurnitureRegionData(bufferedRoomObjectModelDataEvent) {
    if (bufferedRoomObjectModelDataEvent.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) return;
    let t = TypeCast.as({
      value: bufferedRoomObjectModelDataEvent.roomObject
        .getModel()
        .getObject(RoomObjectVariableEnum.FURNITURE_REGION_DATA),
      classType: FurnitureRegionData,
    });
    this.setCapturedRoomObjectModelData(
      bufferedRoomObjectModelDataEvent,
      BufferedRoomObjectModelDataType.FURNITURE_REGION,
      t,
    );
  }
  captureWiredFurnitureTransparencyData(bufferedRoomObjectModelDataEvent) {
    if (
      !RoomEngine.isFurnitureCategory(bufferedRoomObjectModelDataEvent.category) &&
      bufferedRoomObjectModelDataEvent.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_USER
    )
      return;
    let t = TypeCast.as({
      value: bufferedRoomObjectModelDataEvent.roomObject
        .getModel()
        .getObject(RoomObjectVariableEnum.FURNITURE_WIRED_TRANSPARENCY_DATA),
      classType: WiredFurnitureTransparencyData,
    });
    this.setCapturedRoomObjectModelData(
      bufferedRoomObjectModelDataEvent,
      BufferedRoomObjectModelDataType.WIRED_TRANSPARENCY,
      t,
    );
  }
  captureWiredFurnitureHighlightData(bufferedRoomObjectModelDataEvent) {
    if (
      !RoomEngine.isFurnitureCategory(bufferedRoomObjectModelDataEvent.category) &&
      bufferedRoomObjectModelDataEvent.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_USER
    )
      return;
    let t = TypeCast.as({
      value: bufferedRoomObjectModelDataEvent.roomObject
        .getModel()
        .getObject(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_DATA),
      classType: WiredFurnitureHighlightData,
    });
    this.setCapturedRoomObjectModelData(
      bufferedRoomObjectModelDataEvent,
      BufferedRoomObjectModelDataType.WIRED_HIGHLIGHT,
      t,
    );
  }
  captureVariableFxStatusData(bufferedRoomObjectModelDataEvent) {
    if (
      bufferedRoomObjectModelDataEvent.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE &&
      bufferedRoomObjectModelDataEvent.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_USER
    )
      return;
    let t = TypeCast.as({
      value: bufferedRoomObjectModelDataEvent.roomObject
        .getModel()
        .getObject(RoomObjectVariableEnum.VARIABLE_FX_STATUSES),
      classType: VariableFxStatusModelData,
    });
    if (t == null || t.statusesByConfig == null) {
      this.setCapturedRoomObjectModelData(
        bufferedRoomObjectModelDataEvent,
        BufferedRoomObjectModelDataType.VARIABLE_FX_STATUS,
        null,
      );
      return;
    }
    let habboMap = new HabboMap();
    for (let i = 0; i < t.statusesByConfig.length; i++) {
      let withIndex = t.statusesByConfig.getWithIndex(i);
      for (let j = 0; j < withIndex.length; j++) {
        let withIndex2 = withIndex.getWithIndex(j);
        let c = withIndex2.configId + "|" + withIndex2.variableId;
        habboMap.add(
          c,
          new VariableFxStatusUpdateData(
            c,
            true,
            bufferedRoomObjectModelDataEvent.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
            bufferedRoomObjectModelDataEvent.objectId,
            withIndex2.value,
            withIndex2.overrideMinValue,
            withIndex2.overrideMaxValue,
            withIndex2.extra.clone(),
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
  setCapturedRoomObjectModelData(bufferedRoomObjectModelDataEvent, t, r) {
    if (r == null) {
      this._bufferedRoomObjectModelDataManager.removeData(
        bufferedRoomObjectModelDataEvent.roomId,
        bufferedRoomObjectModelDataEvent.objectId,
        bufferedRoomObjectModelDataEvent.category,
        t,
      );
    } else {
      this._bufferedRoomObjectModelDataManager.setData(
        bufferedRoomObjectModelDataEvent.roomId,
        bufferedRoomObjectModelDataEvent.objectId,
        bufferedRoomObjectModelDataEvent.category,
        t,
        r,
      );
    }
  }
  restoreFurnitureLabelData(bufferedRoomObjectModelDataEvent) {
    if (
      bufferedRoomObjectModelDataEvent.dataType !== BufferedRoomObjectModelDataType.FURNITURE_LABEL ||
      bufferedRoomObjectModelDataEvent.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
    )
      return;
    let t = TypeCast.as({ value: bufferedRoomObjectModelDataEvent.data, classType: FurnitureLabelData });
    if (t != null) {
      if (
        this.applyFurnitureLabelOrRegion(bufferedRoomObjectModelDataEvent.roomObject, t) ===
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
    let t = TypeCast.as({ value: bufferedRoomObjectModelDataEvent.data, classType: FurnitureRegionData });
    if (t != null) {
      if (
        this.applyFurnitureLabelOrRegion(bufferedRoomObjectModelDataEvent.roomObject, t) ===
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
    let t = TypeCast.as({ value: bufferedRoomObjectModelDataEvent.data, classType: WiredFurnitureTransparencyData });
    if (t != null) {
      this.applyWiredFurniTransparency(bufferedRoomObjectModelDataEvent.roomObject, t, true);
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
    let t = TypeCast.as({ value: bufferedRoomObjectModelDataEvent.data, classType: WiredFurnitureHighlightData });
    if (t != null) {
      this.applyWiredFurniHighlight(bufferedRoomObjectModelDataEvent.roomObject, t, true);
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
    let t = TypeCast.as({ value: bufferedRoomObjectModelDataEvent.data, classType: HabboMap });
    if (t != null) {
      for (let i = 0; i < t.length; i++)
        RoomEngine.applyVariableFxStatus(bufferedRoomObjectModelDataEvent.roomObject, t.getWithIndex(i), true);
      bufferedRoomObjectModelDataEvent.markRestored();
    }
  }
  static isFurnitureCategory(e) {
    return (
      e === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE || e === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
    );
  }
  getReadyRoomObject(e, t, r) {
    let existingRoomObject = this.getExistingRoomObject(e, t, r);
    return RoomEngine.isReadyRoomObject(existingRoomObject) ? existingRoomObject : null;
  }
  getExistingRoomObject(e, t, r) {
    let room = this.getRoom(e);
    return room == null ? null : room.getObject(t, r);
  }
  static isReadyRoomObject(roomObjectController) {
    return (
      roomObjectController != null &&
      roomObjectController.isInitialized() &&
      roomObjectController.getEventHandler() != null
    );
  }
  restoreBufferedRoomObjectModelData(e, t, r, roomObjectController) {
    if (RoomEngine.isReadyRoomObject(roomObjectController)) {
      this._bufferedRoomObjectModelDataManager.restoreObject(e, t, r, roomObjectController);
    }
  }
  updateFurnitureColor(e, t, r, a, s) {
    for (let o of t) {
      let objectFurniture = this.getObjectFurniture(e, o);
      if (objectFurniture == null) continue;
      let model = objectFurniture.getModel();
      let stringToStringMap = model.getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA);
      stringToStringMap.setProperty("r", String(r | 0));
      stringToStringMap.setProperty("g", String(a | 0));
      stringToStringMap.setProperty("b", String(s | 0));
      let mapStuffData = new MapStuffData(stringToStringMap);
      mapStuffData.uniqueSerialNumber = model.getNumber(RoomObjectVariableEnum.FURNITURE_UNIQUE_SERIAL_NUMBER);
      mapStuffData.uniqueSeriesSize = model.getNumber(RoomObjectVariableEnum.FURNITURE_UNIQUE_EDITION_SIZE);
      this.updateObjectFurniture(e, o, null, null, objectFurniture.getState(0), mapStuffData);
    }
  }
  getRoomObjectsAt(e, t, r, a = 0) {
    return (this.getRoomCanvas(e, t)?.getRoomObjectsAtPoint(r.x, r.y, a) ?? []).map((o) => ({
      object: o,
      category: this.getRoomObjectCategory(o.getType()),
    }));
  }
  setRoomCanvasColor(e, t, r) {
    this.getRoomCanvas(e, t)?.setRoomColor(r);
  }
  setHighlightedRoomObject(e, t, r) {
    let roomCanvas = this.getRoomCanvas(e, t);
    if (roomCanvas == null) return;
    let s = r == null ? null : this.getRoomObject(e, r.id, r.category);
    let o =
      r?.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER &&
      s != null &&
      RoomObjectUserTypes.getVisualizationType(s.getType()) === RoomObjectUserTypes.USER;
    roomCanvas.setHighlightedObject(s, o);
  }
  handleRoomCanvasMouseEvent(activeRoomActiveCanvas, lastCanvasMouseX, lastCanvasMouseY, a, s, o, d, c) {
    if (
      !this._isRoomDragging &&
      ((this._mouseEventsDisabledAboveY > 0 && lastCanvasMouseY < this._mouseEventsDisabledAboveY) ||
        (this._mouseEventsDisabledLeftToX > 0 && lastCanvasMouseX < this._mouseEventsDisabledLeftToX) ||
        this.isMouseEventDisabledByRect(lastCanvasMouseX, lastCanvasMouseY))
    )
      return;
    let roomCanvas = this.getRoomCanvas(this._activeRoomId, activeRoomActiveCanvas);
    if (roomCanvas == null) return;
    if (a === FlashMouseEvent.CLICK && o && s) {
      if (this._rcd3705bdcee63e && !this._rd923877991b759) return;
      this.events.dispatchEvent?.(new RoomEngineEvent(RoomEngineEvent._re358aef6c51284, this.activeRoomId));
      let _ = d ? roomCanvas.scale >> 1 : roomCanvas.scale < 1 ? 1 : roomCanvas.scale << 1;
      this.setRoomCanvasScale(
        this.activeRoomId,
        this._activeRoomActiveCanvas,
        _,
        new FlashPoint(lastCanvasMouseX, lastCanvasMouseY),
      );
      return;
    }
    let overlaySprite = this.getOverlaySprite(roomCanvas);
    let overlayIconSprite = this.getOverlayIconSprite(overlaySprite, RoomEngine.OBJECT_ICON_SPRITE);
    if (overlayIconSprite != null) {
      let _ = overlayIconSprite.getChildAt(0);
      let width = _?.bitmapData?.width ?? 0;
      let height = _?.bitmapData?.height ?? 0;
      overlayIconSprite.x = lastCanvasMouseX - width / 2;
      overlayIconSprite.y = lastCanvasMouseY - height / 2;
    }
    if (a === FlashMouseEvent.CLICK && this._areaSelectionManager?.finishSelecting() === true)
      this._areaSelectionManager.finishSelecting();
    else if (
      !this.handleRoomDragging(roomCanvas, lastCanvasMouseX, lastCanvasMouseY, a, s, o, d) &&
      !roomCanvas.handleMouseEvent(lastCanvasMouseX, lastCanvasMouseY, a, s, o, d, c)
    ) {
      let _ = "";
      if (a === FlashMouseEvent.CLICK) {
        this.events.dispatchEvent?.(
          new RoomEngineObjectEvent(
            RoomEngineObjectEvent.DESELECTED,
            this._activeRoomId,
            -1,
            RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED,
          ),
        );
        _ = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_CLICK;
      } else {
        if (a === FlashMouseEvent.MOUSE_MOVE) {
          _ = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_MOVE;
        } else {
          if (a === FlashMouseEvent.MOUSE_DOWN) {
            _ = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_DOWN;
          }
        }
      }
      if (_.length > 0 && this._roomObjectEventHandler != null) {
        let roomObject = this.getRoomObject(
          this._activeRoomId,
          RoomEngine.OBJECT_ID_ROOM,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM,
        );
        if (roomObject != null) {
          this._roomObjectEventHandler.handleRoomObjectEvent(
            new RoomObjectMouseEvent(_, roomObject, "", s),
            this._activeRoomId,
          );
        }
      }
    }
    this._activeRoomActiveCanvas = activeRoomActiveCanvas;
    this._lastCanvasMouseX = lastCanvasMouseX;
    this._lastCanvasMouseY = lastCanvasMouseY;
  }
  isMouseEventDisabledByRect(e, t) {
    if (this._mouseEventsDisabledRects == null) return false;
    for (let r of this._mouseEventsDisabledRects.getValues()) if (r != null && r.contains(e, t)) return true;
    return false;
  }
  getObjectsByCategory(e) {
    return this.getRoomObjects(this._activeRoomId, e);
  }
  getRoomGeometry(e) {
    return this.getRoomCanvasGeometry(e, this._activeRoomActiveCanvas);
  }
  getRoomObjectCount(e, t) {
    return this.getRoom(e)?.getObjectCount(t) ?? 0;
  }
  getRoomObject(e, t, r) {
    if (!this._roomEngineInitialized) return null;
    let a = this.getRoomIdentifier(e);
    if (e === 0) {
      a = RoomEngine.ROOM_TEMP_ID;
    }
    return this.getObject(a, t, r);
  }
  getRoomObjectWithIndex(e, t, r) {
    return this.getRoom(e)?.getObjectWithIndex(t, r) ?? null;
  }
  getRoomObjectCategory(e) {
    return this._roomContentLoader?.getObjectCategory(e) ?? RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
  }
  updateObjectRoomWindow(e, t, r = true) {
    let a = `${RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM}_${t}`;
    let s = null;
    let objectWallItem = this.getObjectWallItem(e, t);
    if (objectWallItem != null) {
      let model = objectWallItem.getModel();
      if (model != null && model.getNumber(RoomObjectVariableEnum.FURNITURE_USES_PLANE_MASK) > 0) {
        let string = model.getString(RoomObjectVariableEnum.FURNITURE_PLANE_MASK_TYPE);
        let location = objectWallItem.getLocation();
        s = r
          ? new RoomObjectRoomMaskUpdateMessage(RoomObjectRoomMaskUpdateMessage.ADD_MASK, a, string, location)
          : new RoomObjectRoomMaskUpdateMessage(RoomObjectRoomMaskUpdateMessage.REMOVE_MASK, a);
      }
    } else s = new RoomObjectRoomMaskUpdateMessage(RoomObjectRoomMaskUpdateMessage.REMOVE_MASK, a);
    let eventHandler = this.getObjectRoom(e)?.getEventHandler() ?? null;
    if (eventHandler != null && s != null) {
      eventHandler.processUpdateMessage(s);
    }
  }
  getOverlaySprite(roomRenderingCanvas) {
    return roomRenderingCanvas == null
      ? null
      : roomRenderingCanvas.displayObject?.getChildByName(RoomEngine.OVERLAY_CHILD_NAME);
  }
  addOverlayIconSprite(sprite, t, bitmapData) {
    if (sprite == null || bitmapData == null || this.getOverlayIconSprite(sprite, t) != null) return null;
    let flashSprite = new FlashSprite();
    flashSprite.name = t;
    flashSprite.mouseEnabled = false;
    let bitmap = new Bitmap();
    bitmap.bitmapData = bitmapData;
    flashSprite.addChild(bitmap);
    sprite.addChild(flashSprite);
    return flashSprite;
  }
  removeOverlayIconSprite(sprite, t) {
    if (sprite == null) return false;
    for (let i = sprite.numChildren - 1; i >= 0; i--) {
      let a = sprite.getChildAt(i);
      if (a?.name === t) {
        sprite.removeChildAt(i);
        let s = a.getChildAt(0);
        if (s?.bitmapData != null) {
          s.bitmapData.dispose();
          s.bitmapData = null;
        }
        return true;
      }
    }
    return false;
  }
  getOverlayIconSprite(sprite, t) {
    if (sprite == null) return null;
    for (let i = sprite.numChildren - 1; i >= 0; i--) {
      let a = sprite.getChildAt(i);
      if (a?.name === t) return a;
    }
    return null;
  }
  setObjectMoverIconSprite(e, t, r, a = null, stuffData = null, o = -1, d = -1, c = null) {
    let f = null;
    if (r) f = this.getRoomObjectImage(this._activeRoomId, e, t, new Vector3d(), 1, null);
    else if (this._roomContentLoader != null) {
      let b = null;
      let _ = 0;
      if (t === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
        b = this._roomContentLoader.getActiveObjectType(e);
        _ = this._roomContentLoader.getActiveObjectColorIndex(e);
      } else {
        if (t === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
          b = this._roomContentLoader.getWallItemType(e, a);
          _ = this._roomContentLoader.getWallItemColorIndex(e);
        }
      }
      if (t === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
        if (((b = RoomObjectUserTypes.getName(e)), b === RoomObjectUserTypes.PET)) {
          b = this.getPetType(a);
          let petFigureData = new PetFigureData(a ?? "");
          f = this.getPetImage(
            petFigureData.typeId,
            petFigureData.paletteId,
            petFigureData.color,
            new Vector3d(180),
            64,
            null,
            true,
            0,
            petFigureData.customParts,
            c,
          );
        } else f = this.getGenericRoomObjectImage(b, a ?? "", new Vector3d(180), 1, null, 0, null, stuffData, o, d, c);
      } else f = this.getGenericRoomObjectImage(b, String(_), new Vector3d(), 1, null, 0, a, stuffData, o, d, c);
    }
    if (f?.data == null) return;
    let activeRoomActiveCanvas = this.getActiveRoomActiveCanvas();
    if (activeRoomActiveCanvas != null) {
      let overlaySprite = this.getOverlaySprite(activeRoomActiveCanvas);
      this.removeOverlayIconSprite(overlaySprite, RoomEngine.OBJECT_ICON_SPRITE);
      let _ = this.addOverlayIconSprite(overlaySprite, RoomEngine.OBJECT_ICON_SPRITE, f.data);
      if (_ != null) {
        _.x = this._lastCanvasMouseX - f.data.width / 2;
        _.y = this._lastCanvasMouseY - f.data.height / 2;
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
  getSelectedObjectData(e) {
    return this.getRoomInstanceData(e)?.selectedObject ?? null;
  }
  setSelectedObjectData(e, selectedRoomObjectData) {
    let roomInstanceData = this.getRoomInstanceData(e);
    if (roomInstanceData != null) {
      roomInstanceData.selectedObject = selectedRoomObjectData;
      if (selectedRoomObjectData != null) {
        roomInstanceData.placedObject = null;
      }
    }
  }
  setPlacedObjectData(e, selectedRoomObjectData) {
    let roomInstanceData = this.getRoomInstanceData(e);
    if (roomInstanceData != null) {
      roomInstanceData.placedObject = selectedRoomObjectData;
    }
  }
  getPlacedObjectData(e) {
    return this.getRoomInstanceData(e)?.placedObject ?? null;
  }
  modifyRoomObject(e, t, r) {
    return this._roomObjectEventHandler?.modifyRoomObject(this._activeRoomId, e, t, r) ?? false;
  }
  rotateActiveObjectPreview(e) {
    return this._roomObjectEventHandler?.rotateActiveObjectPreview(this._activeRoomId, e) ?? false;
  }
  modifyRoomObjectDataWithMap(e, t, r, map) {
    return this._roomObjectEventHandler?.modifyRoomObjectData(this._activeRoomId, e, t, r, map) ?? false;
  }
  modifyRoomObjectData(e, t, r, a) {
    switch (t) {
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
        return this._roomObjectEventHandler?.modifyWallItemData(this._activeRoomId, e, r, a) ?? false;
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE: {
        let habboMap = new HabboMap();
        habboMap.add("color", r);
        habboMap.add("data", a);
        return this.modifyRoomObjectDataWithMap(e, t, RoomObjectOperationEnum.OBJECT_SAVE_STUFF_DATA, habboMap);
      }
    }
    return false;
  }
  deleteRoomObject(e, t) {
    return t === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
      ? (this._roomObjectEventHandler?.deleteWallItem(this._activeRoomId, e) ?? false)
      : this.modifyRoomObject(e, t, RoomObjectOperationEnum.OBJECT_PICKUP);
  }
  initializeRoomObjectInsert(e, t, r, a, s = null, stuffData = null, d = -1, c = -1, f = null, l = false) {
    let room = this.getRoom(this._activeRoomId);
    return room == null || room.getNumber(RoomVariableEnum.ROOM_IS_PUBLIC) !== 0
      ? false
      : (this._roomObjectEventHandler?.initializeRoomObjectInsert(
          e,
          this._activeRoomId,
          t,
          r,
          a,
          s,
          stuffData,
          d,
          c,
          f,
          l,
        ) ?? false);
  }
  cancelRoomObjectInsert() {
    this._roomObjectEventHandler?.cancelRoomObjectInsert(this._activeRoomId);
  }
  selectAvatar(e, t) {
    this._roomObjectEventHandler?.setSelectedAvatar(e, t, true);
  }
  getSelectedAvatarId() {
    return this._roomObjectEventHandler?.getSelectedAvatarId() ?? -1;
  }
  selectRoomObject(e, t, r) {
    this._roomObjectEventHandler?.setSelectedObject(e, t, r);
  }
  addObjectFurniture(
    e,
    t,
    r,
    a,
    s,
    o,
    stuffData,
    c = Number.NaN,
    f = -1,
    l = 0,
    b = 0,
    _ = "",
    u = true,
    p = true,
    m = Number.NaN,
  ) {
    let roomInstanceData = this.getRoomInstanceData(e);
    return roomInstanceData == null
      ? false
      : (roomInstanceData.addFurnitureData(new FurnitureData(t, r, null, a, s, o, stuffData, c, f, l, b, _, u, p, m)),
        true);
  }
  addObjectFurnitureByName(e, t, r, a, s, o, stuffData, c = Number.NaN) {
    let roomInstanceData = this.getRoomInstanceData(e);
    return roomInstanceData == null
      ? false
      : (roomInstanceData.addFurnitureData(new FurnitureData(t, 0, r, a, s, o, stuffData, c, 0)), true);
  }
  updateObjectFurniture(e, t, r, a, s, stuffData, d = Number.NaN) {
    let objectFurniture = this.getObjectFurniture(e, t);
    if (objectFurniture == null) return false;
    let roomObjectUpdateMessage = new RoomObjectUpdateMessage(r, a);
    let roomObjectDataUpdateMessage = new RoomObjectDataUpdateMessage(s, stuffData ?? new LegacyStuffData(), d);
    let eventHandler = objectFurniture.getEventHandler();
    if (eventHandler != null) {
      eventHandler.processUpdateMessage(roomObjectUpdateMessage);
      eventHandler.processUpdateMessage(roomObjectDataUpdateMessage);
      this.events.dispatchEvent?.(
        new RoomEngineObjectEvent(
          RoomEngineObjectEvent.UPDATED,
          e,
          t,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
        ),
      );
    }
    return true;
  }
  updateObjectFurnitureHeight(e, t, r) {
    let objectFurniture = this.getObjectFurniture(e, t);
    let eventHandler = objectFurniture?.getEventHandler() ?? null;
    return objectFurniture == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectHeightUpdateMessage(null, null, r)), true);
  }
  updateObjectFurnitureLocation(e, t, r, a, s, o = Number.NaN, d = Number.NaN, c = Number.NaN) {
    let objectFurniture = this.getObjectFurniture(e, t);
    let eventHandler = objectFurniture?.getEventHandler() ?? null;
    return objectFurniture == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectMoveUpdateMessage(r, s, a, o, s != null, false, d, c)), true);
  }
  updateObjectFurnitureExpiryTime(e, t, r) {
    let objectFurniture = this.getObjectFurniture(e, t);
    return objectFurniture == null
      ? false
      : (objectFurniture.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIME, r),
        objectFurniture.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIMESTAMP, getTimer()),
        true);
  }
  changeObjectState(e, t, r) {
    let object = this.getObject(this.getRoomIdentifier(e), t, r);
    let modelController = object?.getModelController() ?? null;
    if (object == null || modelController == null) return;
    let o = modelController.getNumber(RoomObjectVariableEnum.FURNITURE_AUTOMATIC_STATE_INDEX);
    o = Number.isNaN(o) ? 1 : o + 1;
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_AUTOMATIC_STATE_INDEX, o);
    let number = object.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT) ?? 0;
    let stuffDataWrapperForType = StuffDataFactory.getStuffDataWrapperForType(number);
    if (stuffDataWrapperForType == null) return;
    let model = object.getModel();
    if (model != null) {
      stuffDataWrapperForType.initializeFromRoomObjectModel(model);
      object.getEventHandler()?.processUpdateMessage(new RoomObjectDataUpdateMessage(o, stuffDataWrapperForType));
    }
  }
  changeObjectModelData(e, t, r, a, s) {
    let object = this.getObject(this.getRoomIdentifier(e), t, r);
    let eventHandler = object?.getEventHandler() ?? null;
    return object == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectModelDataUpdateMessage(a, s)), true);
  }
  disposeObjectFurniture(e, t, r = -1, a = false, s = false) {
    let existingRoomObject = this.getExistingRoomObject(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
    if (s) {
      if (RoomEngine.isReadyRoomObject(existingRoomObject)) {
        this._bufferedRoomObjectModelDataManager.captureObject(
          e,
          t,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
          existingRoomObject,
        );
      }
    } else {
      this._bufferedRoomObjectModelDataManager.clearObject(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
    }
    this.getRoomInstanceData(e)?.getFurnitureDataWithId(t);
    if (
      this._sessionDataManager != null &&
      r === this._sessionDataManager.userId &&
      !FurniId.isBuilderClubId(t) &&
      !FurniId.isTempId(t)
    ) {
      let c = existingRoomObject;
      if (c != null) {
        let roomObjectScreenLocation = this.getRoomObjectScreenLocation(
          e,
          t,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
          this._activeRoomActiveCanvas,
        );
        if (roomObjectScreenLocation != null) {
          let model = c.getModel();
          if (model != null && !(model.getNumber(RoomObjectVariableEnum.FURNITURE_DISABLE_PICKING_ANIMATION) === 1)) {
            let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
            let string = model.getString(RoomObjectVariableEnum.FURNITURE_EXTRAS);
            let number2 = model.getNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT);
            let stuffDataWrapperForType = StuffDataFactory.getStuffDataWrapperForType(number2);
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
    this.disposeObject(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
    this.removeButtonMouseCursorOwner(e, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE, t);
    if (a) {
      this.refreshTileObjectMap(e, "RoomEngine.disposeObjectFurniture()");
    }
  }
  addObjectWallItem(e, t, r, a, s, o, d, c = 0, f = 0, l = "", b = -1, _ = true) {
    let roomInstanceData = this.getRoomInstanceData(e);
    let legacyStuffData = new LegacyStuffData();
    legacyStuffData.setString(d);
    return roomInstanceData == null
      ? false
      : (roomInstanceData.addWallItemData(
          new FurnitureData(t, r, null, a, s, o, legacyStuffData, Number.NaN, b, c, f, l, true, _),
        ),
        true);
  }
  updateObjectWallItem(e, t, r, a, s, o) {
    let objectWallItem = this.getObjectWallItem(e, t);
    if (objectWallItem == null) return false;
    let roomObjectUpdateMessage = new RoomObjectUpdateMessage(r, a);
    let legacyStuffData = new LegacyStuffData();
    legacyStuffData.setString(o);
    let roomObjectDataUpdateMessage = new RoomObjectDataUpdateMessage(s, legacyStuffData);
    let eventHandler = objectWallItem.getEventHandler();
    if (eventHandler != null) {
      eventHandler.processUpdateMessage(roomObjectUpdateMessage);
      eventHandler.processUpdateMessage(roomObjectDataUpdateMessage);
    }
    this.updateObjectRoomWindow(e, t);
    return true;
  }
  updateObjectWallItemState(e, t, r, a) {
    let objectWallItem = this.getObjectWallItem(e, t);
    let eventHandler = objectWallItem?.getEventHandler() ?? null;
    if (objectWallItem == null || eventHandler == null) return false;
    let legacyStuffData = new LegacyStuffData();
    legacyStuffData.setString(a);
    eventHandler.processUpdateMessage(new RoomObjectDataUpdateMessage(r, legacyStuffData));
    return true;
  }
  updateObjectWallItemData(e, t, r) {
    let objectWallItem = this.getObjectWallItem(e, t);
    let eventHandler = objectWallItem?.getEventHandler() ?? null;
    return objectWallItem == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectItemDataUpdateMessage(r)), true);
  }
  updateObjectWallItemLocation(e, t, r, a = null, s = Number.NaN) {
    let objectWallItem = this.getObjectWallItem(e, t);
    let eventHandler = objectWallItem?.getEventHandler() ?? null;
    return objectWallItem == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectMoveUpdateMessage(r, a, null, s, a != null)),
        this.updateObjectRoomWindow(e, t),
        true);
  }
  updateObjectWallItemExpiryTime(e, t, r) {
    let objectWallItem = this.getObjectWallItem(e, t);
    return objectWallItem == null
      ? false
      : (objectWallItem.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIME, r),
        objectWallItem.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIMESTAMP, getTimer()),
        true);
  }
  disposeObjectWallItem(e, t, r = -1, a = false) {
    let existingRoomObject = this.getExistingRoomObject(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
    if (a) {
      if (RoomEngine.isReadyRoomObject(existingRoomObject)) {
        this._bufferedRoomObjectModelDataManager.captureObject(
          e,
          t,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
          existingRoomObject,
        );
      }
    } else {
      this._bufferedRoomObjectModelDataManager.clearObject(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
    }
    this.getRoomInstanceData(e)?.getWallItemDataWithId(t);
    if (
      this._sessionDataManager != null &&
      r === this._sessionDataManager.userId &&
      !FurniId.isBuilderClubId(t) &&
      !FurniId.isTempId(t)
    ) {
      let d = existingRoomObject;
      if (d != null) {
        let type = d.getType();
        if (type.indexOf("post_it") === -1 && type.indexOf("external_image_wallitem") === -1) {
          let roomObjectScreenLocation = this.getRoomObjectScreenLocation(
            e,
            t,
            RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
            this._activeRoomActiveCanvas,
          );
          let model = d.getModel();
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
    this.disposeObject(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
    this.updateObjectRoomWindow(e, t, false);
    this.removeButtonMouseCursorOwner(e, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM, t);
  }
  addObjectUser(e, t, r, a, s, o, d = null) {
    if (this.getObjectUser(e, t) != null) return false;
    let c = RoomObjectUserTypes.getName(o);
    if (c === RoomObjectUserTypes.PET) {
      c = this.getPetType(d) ?? RoomObjectUserTypes.PET;
    }
    let objectUser = this.createObjectUser(e, t, c ?? RoomObjectUserTypes.USER);
    if (objectUser == null) return false;
    let eventHandler = objectUser.getEventHandler();
    if (eventHandler != null) {
      let b = this.fixedUserLocation(e, r) ?? new Vector3d();
      eventHandler.processUpdateMessage(new RoomObjectAvatarUpdateMessage(b, null, a, s, false, 0));
      if (d != null) {
        eventHandler.processUpdateMessage(new RoomObjectAvatarFigureUpdateMessage(d));
      }
      if (c === RoomObjectUserTypes.USER && this.userIsBlocked(e, t)) {
        eventHandler.processUpdateMessage(new RoomObjectAvatarBlockedUpdateMessage(true));
      }
    }
    this.restoreBufferedRoomObjectModelData(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER, objectUser);
    this.events.dispatchEvent?.(
      new RoomEngineObjectEvent(RoomEngineObjectEvent.ADDED, e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER),
    );
    return true;
  }
  addObjectSnowWar(e, t, vector3d, a) {
    let s = "";
    if (a === RoomObjectCategoryEnum.SNOWBALL) {
      s = RoomObjectVisualizationEnum.SNOWBALL;
    } else {
      if (a === RoomObjectCategoryEnum.SNOW_SPLASH) {
        s = RoomObjectVisualizationEnum.SNOW_SPLASH;
      }
    }
    let objectSnowWar = this.createObjectSnowWar(e, t, s, a);
    return objectSnowWar == null
      ? false
      : (objectSnowWar
          .getEventHandler()
          ?.processUpdateMessage(new RoomObjectUpdateMessage(vector3d, objectSnowWar.getDirection() ?? new Vector3d())),
        true);
  }
  updateObjectUser(e, t, r, a, s = false, o = 0, d = null, c = Number.NaN, f = Number.NaN, l = false, b = Number.NaN) {
    let objectUser = this.getObjectUser(e, t);
    let eventHandler = objectUser?.getEventHandler() ?? null;
    let model = objectUser?.getModel() ?? null;
    if (objectUser == null || eventHandler == null || model == null) return false;
    let m = r ?? objectUser.getLocation() ?? new Vector3d();
    let v = d ?? objectUser.getDirection() ?? new Vector3d();
    if (Number.isNaN(c)) {
      c = model.getNumber(RoomObjectVariableEnum.HEAD_DIRECTION);
    }
    eventHandler.processUpdateMessage(
      new RoomObjectAvatarUpdateMessage(
        this.fixedUserLocation(e, m) ?? m,
        this.fixedUserLocation(e, a) ?? null,
        v,
        c,
        s,
        o,
        f,
        l,
        b,
      ),
    );
    if (this._roomSessionManager?.getSession(e)?.ownUserRoomId === t) {
      this._roomObjectFactory?.events?.dispatchEvent?.(
        new RoomToObjectOwnAvatarMoveEvent(RoomToObjectOwnAvatarMoveEvent.MOVE_TO, a),
      );
    }
    return true;
  }
  updateObjectUserDir(e, t, vector3d, a) {
    let objectUser = this.getObjectUser(e, t);
    let eventHandler = objectUser?.getEventHandler() ?? null;
    return objectUser == null || eventHandler == null || objectUser.getModel() == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectAvatarDirectionUpdateMessage(null, vector3d, a)), true);
  }
  updateObjectUserOwnUserAvatar(e, t) {
    let objectUser = this.getObjectUser(e, t);
    let eventHandler = objectUser?.getEventHandler() ?? null;
    return objectUser == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectAvatarOwnMessage()), true);
  }
  updateObjectUserFigure(e, t, r, a = null, s = null, o = false) {
    let objectUser = this.getObjectUser(e, t);
    let eventHandler = objectUser?.getEventHandler() ?? null;
    return objectUser == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectAvatarFigureUpdateMessage(r, a, s, o)), true);
  }
  updateObjectUserBlocked(e, t, r) {
    let objectUser = this.getObjectUser(e, t);
    let eventHandler = objectUser?.getEventHandler() ?? null;
    return objectUser == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectAvatarBlockedUpdateMessage(r)), true);
  }
  updateObjectUserFlatControl(e, t, r) {
    let objectUser = this.getObjectUser(e, t);
    let eventHandler = objectUser?.getEventHandler() ?? null;
    return objectUser == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectAvatarFlatControlUpdateMessage(r ?? "")), true);
  }
  updateObjectUserPosture(e, t, r, a = "") {
    let objectUser = this.getObjectUser(e, t);
    let eventHandler = objectUser?.getEventHandler() ?? null;
    return objectUser == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectAvatarPostureUpdateMessage(r, a)), true);
  }
  updateObjectUserGesture(e, t, r) {
    let objectUser = this.getObjectUser(e, t);
    let eventHandler = objectUser?.getEventHandler() ?? null;
    return objectUser == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectAvatarGestureUpdateMessage(r)), true);
  }
  updateObjectPetGesture(e, t, r) {
    let objectUser = this.getObjectUser(e, t);
    let eventHandler = objectUser?.getEventHandler() ?? null;
    return objectUser == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectAvatarPetGestureUpdateMessage(r)), true);
  }
  updateObjectUserEffect(e, t, r, a = 0) {
    let objectUser = this.getObjectUser(e, t);
    let eventHandler = objectUser?.getEventHandler() ?? null;
    return objectUser == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(new RoomObjectAvatarEffectUpdateMessage(r, a)), true);
  }
  updateObjectSnowWar(e, t, vector3d, a) {
    let object = this.getObject(this.getRoomIdentifier(e), t, a);
    let eventHandler = object?.getEventHandler() ?? null;
    return object == null || eventHandler == null
      ? false
      : (eventHandler.processUpdateMessage(
          new RoomObjectUpdateMessage(vector3d, object.getDirection() ?? new Vector3d()),
        ),
        true);
  }
  disposeObjectSnowWar(e, t, r) {
    this.disposeObject(e, t, r);
  }
  updateObjectUserAction(e, t, r, a, s = null) {
    let objectUser = this.getObjectUser(e, t);
    let eventHandler = objectUser?.getEventHandler() ?? null;
    if (objectUser == null || eventHandler == null || this.userIsBlocked(e, t)) return false;
    let c = null;
    switch (r) {
      case RoomObjectVariableEnum.AVATAR_TALK:
        c = new RoomObjectAvatarChatUpdateMessage(a);
        break;
      case RoomObjectVariableEnum.AVATAR_SLEEP:
        c = new RoomObjectAvatarSleepUpdateMessage(a !== 0);
        break;
      case RoomObjectVariableEnum.AVATAR_IS_TYPING:
        c = new RoomObjectAvatarTypingUpdateMessage(a !== 0);
        break;
      case RoomObjectVariableEnum.AVATAR_IS_MUTED:
        c = new RoomObjectAvatarMutedUpdateMessage(a !== 0);
        break;
      case RoomObjectVariableEnum.AVATAR_CARRY_OBJECT:
        c = new RoomObjectAvatarCarryObjectUpdateMessage(a, s ?? "");
        break;
      case RoomObjectVariableEnum.AVATAR_USE_OBJECT:
        c = new RoomObjectAvatarUseObjectUpdateMessage(a);
        break;
      case RoomObjectVariableEnum.AVATAR_DANCE:
        c = new RoomObjectAvatarDanceUpdateMessage(a);
        break;
      case RoomObjectVariableEnum.AVATAR_GAINED_EXPERIENCE:
        c = new RoomObjectAvatarExperienceUpdateMessage(a);
        break;
      case RoomObjectVariableEnum.AVATAR_NUMBER_VALUE:
        c = new RoomObjectAvatarPlayerValueUpdateMessage(a);
        break;
      case RoomObjectVariableEnum.AVATAR_SIGN:
        c = new RoomObjectAvatarSignUpdateMessage(a);
        break;
      case RoomObjectVariableEnum.AVATAR_EXPRESSION:
        c = new RoomObjectAvatarExpressionUpdateMessage(a);
        break;
      case RoomObjectVariableEnum.AVATAR_IS_PLAYING_GAME:
        c = new RoomObjectAvatarPlayingGameMessage(a !== 0);
        break;
      case RoomObjectVariableEnum.AVATAR_GUIDE_STATUS:
        c = new RoomObjectAvatarGuideStatusUpdateMessage(a);
        break;
      case RoomObjectVariableEnum.AVATAR_HABBICON:
        c = new RoomObjectAvatarHabbiconUpdateMessage(a);
        break;
    }
    return c == null ? false : (eventHandler.processUpdateMessage(c), true);
  }
  disposeObjectUser(e, t) {
    this._bufferedRoomObjectModelDataManager.clearObject(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
    this.disposeObject(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
  }
  getFurnitureType(e) {
    return this._roomContentLoader?.getActiveObjectType(e) ?? "";
  }
  getFurnitureTypeId(e) {
    return this._roomContentLoader?.getActiveObjectTypeId(e) ?? -1;
  }
  getWallItemType(e, t = null) {
    return this._roomContentLoader?.getWallItemType(e, t) ?? "";
  }
  useRoomObjectInActiveRoom(e, t) {
    let mouseHandler = this.getRoomObject(this._activeRoomId, e, t)?.getMouseHandler();
    return mouseHandler == null ? false : (mouseHandler.useObject(), true);
  }
  getFurnitureIconUrl(e) {
    return "";
  }
  getFurnitureIcon(e, unknownIHabboRoom1, r = null, stuffData = null, s = false) {
    return this.getFurnitureImage(e, new Vector3d(), 1, unknownIHabboRoom1, 0, r, -1, -1, stuffData, s);
  }
  getWallItemIconUrl(e, t = null) {
    return "";
  }
  getWallItemIcon(e, unknownIHabboRoom1, r = null) {
    return this.getWallItemImage(e, new Vector3d(), 1, unknownIHabboRoom1, 0, r);
  }
  getFurnitureImage(e, vector3d, r, unknownIHabboRoom1, s = 0, o = null, d = -1, c = -1, stuffData = null, l = false) {
    let b = null;
    let _ = "";
    if (this._roomContentLoader != null) {
      b = this._roomContentLoader.getActiveObjectType(e);
      _ = String(this._roomContentLoader.getActiveObjectColorIndex(e));
    }
    return r === 1 && unknownIHabboRoom1 != null && !l
      ? this.getGenericRoomObjectThumbnail(b, _, unknownIHabboRoom1, o, stuffData)
      : this.getGenericRoomObjectImage(b, _, vector3d, r, unknownIHabboRoom1, s, o, stuffData, d, c);
  }
  getGenericRoomObjectThumbnail(e, t, unknownIHabboRoom1, a = null, stuffData = null) {
    let imageResult = new ImageResult();
    imageResult.id = -1;
    if (!this._roomEngineInitialized || e == null) return imageResult;
    let d = this._roomManager?.getRoom(RoomEngine.ROOM_TEMP_ID) ?? null;
    if (d == null && ((d = this._roomManager?.createRoom(RoomEngine.ROOM_TEMP_ID, null) ?? null), d == null))
      return imageResult;
    let c = this._thumbnailObjectIdBank?.reserveNumber() ?? -1;
    if (c < 0) return imageResult;
    c += 1;
    imageResult.id = c;
    let f = [e, t].join("_");
    if (!this.assets.hasAsset(f) && unknownIHabboRoom1 != null) {
      let l = this._thumbnailCallbacks?.getValue(f) ?? null;
      if (l == null) {
        l = new AssetCallbackInfo(c);
        this._thumbnailCallbacks?.add(f, l);
        if (!this._roomContentLoader?.loadThumbnailContent(c, e, t, null)) {
          this._thumbnailCallbacks?.remove(f);
          this._thumbnailObjectIdBank?.freeNumber(c - 1);
          imageResult.id = -1;
          return imageResult;
        }
      } else {
        this._thumbnailObjectIdBank?.freeNumber(c - 1);
        imageResult.id = l.id;
      }
      l.listeners.push(unknownIHabboRoom1);
    } else {
      let assetByName = this.assets.getAssetByName(f);
      if (assetByName != null && !assetByName.disposed) {
        let content = assetByName.content;
        try {
          if (content instanceof BitmapData && content.width > 0 && content.height > 0) {
            imageResult.data = content.clone();
          }
        } catch {}
      }
      this._thumbnailObjectIdBank?.freeNumber(c - 1);
      imageResult.id = 0;
    }
    return imageResult;
  }
  getGenericRoomObjectImage(
    e,
    t,
    vector3d,
    a,
    unknownIHabboRoom1,
    o = 0,
    d = null,
    stuffData = null,
    f = -1,
    l = -1,
    b = null,
    _ = -1,
  ) {
    let imageResult = new ImageResult();
    imageResult.id = -1;
    if (!this._roomEngineInitialized || e == null) return imageResult;
    let p = this._roomManager?.getRoom(RoomEngine.ROOM_TEMP_ID) ?? null;
    if (p == null && ((p = this._roomManager?.createRoom(RoomEngine.ROOM_TEMP_ID, null) ?? null), p == null))
      return imageResult;
    let m = this._imageObjectIdBank?.reserveNumber() ?? -1;
    let roomObjectCategory = this.getRoomObjectCategory(e);
    if (m < 0) return imageResult;
    m += 1;
    let roomObject = p.createRoomObject(m, e, roomObjectCategory);
    let modelController = roomObject?.getModelController() ?? null;
    let eventHandler = roomObject?.getEventHandler() ?? null;
    if (roomObject == null || modelController == null || eventHandler == null) return imageResult;
    switch (roomObjectCategory) {
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
        modelController.setNumber(RoomObjectVariableEnum.FURNITURE_COLOR, Number.parseInt(t, 10));
        modelController.setString(RoomObjectVariableEnum.FURNITURE_EXTRAS, d ?? "");
        break;
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_USER:
        if (
          e === RoomObjectUserTypes.USER ||
          e === RoomObjectUserTypes.BOT ||
          e === RoomObjectUserTypes.RENTABLE_BOT ||
          e === RoomObjectUserTypes.PET
        )
          modelController.setString(RoomObjectVariableEnum.AVATAR_FIGURE, t);
        else {
          let petFigureData = new PetFigureData(t);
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
          if (b != null) {
            modelController.setString(RoomObjectVariableEnum.AVATAR_POSTURE, b);
          }
        }
        break;
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM:
        this.initializeRoomForGettingImage(roomObject, t);
        break;
    }
    roomObject.setDirection(vector3d);
    roomObject.setState(f, 0);
    let visualization = roomObject.getVisualization();
    if (visualization == null) {
      p.disposeObject(m, roomObjectCategory);
      return imageResult;
    }
    if (f > -1 || stuffData != null) {
      let k =
        stuffData != null && stuffData.getLegacyString() !== ""
          ? new RoomObjectDataUpdateMessage(Number.parseInt(stuffData.getLegacyString(), 10), stuffData)
          : new RoomObjectDataUpdateMessage(f, stuffData ?? new LegacyStuffData());
      eventHandler.processUpdateMessage(k);
    }
    let roomGeometry = new RoomGeometry(a, new Vector3d(-135, 30, 0), new Vector3d(11, 11, 5));
    visualization.update(roomGeometry, 0, true, false);
    if (l > 0) for (let i = 0; i < l; i++) visualization.update(roomGeometry, 0, true, false);
    imageResult.data = visualization.getImage(o, _);
    imageResult.id = m;
    if (!this.isRoomContentTypeLoaded(e) && unknownIHabboRoom1 != null) {
      this._imageCallbacks?.add(String(m), unknownIHabboRoom1);
      modelController.setNumber(RoomObjectVariableEnum.IMAGE_QUERY_SCALE, a, true);
    } else {
      p.disposeObject(m, roomObjectCategory);
      this._imageObjectIdBank?.freeNumber(m - 1);
      imageResult.id = 0;
    }
    roomGeometry.dispose();
    return imageResult;
  }
  getWallItemImage(e, vector3d, r, unknownIHabboRoom1, s = 0, o = null, d = -1, c = -1) {
    let f = null;
    let l = "";
    if (this._roomContentLoader != null) {
      f = this._roomContentLoader.getWallItemType(e, o);
      l = String(this._roomContentLoader.getWallItemColorIndex(e));
    }
    return r === 1 && unknownIHabboRoom1 != null
      ? this.getGenericRoomObjectThumbnail(f, l, unknownIHabboRoom1, o, null)
      : this.getGenericRoomObjectImage(f, l, vector3d, r, unknownIHabboRoom1, s, o, null, d, c);
  }
  getPetImage(e, t, r, vector3d, s, unknownIHabboRoom1, d = true, c = 0, f = null, l = null) {
    let b = `${e} ${t} ${r.toString(16)}`;
    if (!d) {
      b += " head";
    }
    if (f != null) {
      let u = f;
      b += ` ${u.length}`;
      for (let p of u) b += ` ${p.layerId} ${p.partId} ${p.paletteId}`;
    }
    let petType = this._roomContentLoader?.getPetType(e) ?? "";
    return this.getGenericRoomObjectImage(petType, b, vector3d, s, unknownIHabboRoom1, c, null, null, -1, -1, l);
  }
  getRoomImage(e, t, r, a, unknownIHabboRoom1, o = null) {
    let d = `${e ?? ""}
${t ?? ""}
${r ?? ""}
${o ?? ""}`;
    return this.getGenericRoomObjectImage(RoomEngine.OBJECT_TYPE_ROOM, d, new Vector3d(), a, unknownIHabboRoom1);
  }
  getRoomObjectImage(e, t, r, vector3d, s, unknownIHabboRoom1, d = 0) {
    let c = null;
    let f = "";
    let l = null;
    let b = null;
    let _ = -1;
    let object = (this._roomManager?.getRoom(this.getRoomIdentifier(e)) ?? null)?.getObject(t, r) ?? null;
    let model = object?.getModel() ?? null;
    if (object != null && model != null)
      switch (((c = object.getType()), (_ = object.getId()), r)) {
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM: {
          f = String(model.getNumber(RoomObjectVariableEnum.FURNITURE_COLOR));
          l = model.getString(RoomObjectVariableEnum.FURNITURE_EXTRAS);
          let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT);
          if (number !== LegacyStuffData.FORMAT_KEY) {
            b = StuffDataFactory.getStuffDataWrapperForType(number);
            b?.initializeFromRoomObjectModel(model);
          }
          break;
        }
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_USER:
          f = model.getString(RoomObjectVariableEnum.AVATAR_FIGURE);
          break;
      }
    return this.getGenericRoomObjectImage(c, f, vector3d, s, unknownIHabboRoom1, d, l, b, -1, -1, null, _);
  }
  initializeRoomForGettingImage(roomObjectController, t) {
    if (t == null) return;
    let r = t.split(`
`);
    if (r.length < 3) return;
    let a = r[0] ?? "";
    let s = r[1] ?? "";
    let o = r[2] ?? "";
    let d = r[3] ?? null;
    let c = 6;
    let roomPlaneParser = new RoomPlaneParser();
    roomPlaneParser.initializeTileMap(c + 2, c + 2);
    for (let i = 1; i < 1 + c; i++) for (let j = 1; j < 1 + c; j++) roomPlaneParser.setTileHeight(j, i, 0);
    roomPlaneParser.wallHeight = c;
    roomPlaneParser.initializeFromTileData();
    roomObjectController.getEventHandler()?.initialize(roomPlaneParser.getXML());
    roomObjectController.getModelController()?.setString(RoomObjectVariableEnum.ROOM_FLOOR_TYPE, a);
    roomObjectController.getModelController()?.setString(RoomObjectVariableEnum.ROOM_WALL_TYPE, s);
    roomObjectController.getModelController()?.setString(RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE, o);
    if (d != null && d.length > 0) {
      roomObjectController
        .getEventHandler()
        ?.processUpdateMessage(
          new RoomObjectRoomMaskUpdateMessage(
            RoomObjectRoomMaskUpdateMessage.ADD_MASK,
            `${RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM}_1`,
            d,
            new Vector3d(2.5, 0.5, 2),
          ),
        );
    }
    roomPlaneParser.dispose();
  }
  getRoomObjectBoundingRectangle(e, t, r, a) {
    let roomCanvasGeometry = this.getRoomCanvasGeometry(e, a);
    if (roomCanvasGeometry == null) return null;
    let roomObject = this.getRoomObject(e, t, r);
    if (roomObject == null) return null;
    let visualization = roomObject?.getVisualization() ?? null;
    if (visualization == null) return null;
    let c = visualization?.boundingRectangle?.clone() ?? null;
    if (c == null) return null;
    let roomCanvas = this.getRoomCanvas(e, a);
    if (roomCanvas == null) return null;
    let location = roomObject.getLocation();
    if (location == null) return null;
    let screenPoint = roomCanvasGeometry.getScreenPoint(location);
    if (screenPoint == null) return null;
    let canvasTransformScale = this.getCanvasTransformScale(roomCanvas);
    if (canvasTransformScale < 0) {
      c.left = (c.left + c.width) * canvasTransformScale;
      c.top = (c.top + c.height) * canvasTransformScale;
      c.width *= -canvasTransformScale;
      c.height *= -canvasTransformScale;
    } else {
      c.left *= canvasTransformScale;
      c.top *= canvasTransformScale;
      c.width *= canvasTransformScale;
      c.height *= canvasTransformScale;
    }
    screenPoint.x *= canvasTransformScale;
    screenPoint.y *= canvasTransformScale;
    c.offset(screenPoint.x, screenPoint.y);
    let u = roomCanvas.isFlipped ? -roomCanvas.width : roomCanvas.width;
    let p = roomCanvas.isFlipped ? -roomCanvas.height : roomCanvas.height;
    c.offset(u / 2 + roomCanvas.screenOffsetX, p / 2 + roomCanvas.screenOffsetY);
    return c;
  }
  getRoomObjectScreenLocation(e, t, r, a = -1) {
    if (a === -1) {
      a = this._activeRoomActiveCanvas;
    }
    let roomCanvasGeometry = this.getRoomCanvasGeometry(e, a);
    if (roomCanvasGeometry == null) return null;
    let roomObject = this.getRoomObject(e, t, r);
    if (roomObject == null) return null;
    let location = roomObject.getLocation();
    if (location == null) return null;
    let screenPoint = roomCanvasGeometry.getScreenPoint(location);
    let roomCanvas = this.getRoomCanvas(e, a);
    if (screenPoint == null || roomCanvas == null) return null;
    let canvasTransformScale = this.getCanvasTransformScale(roomCanvas);
    screenPoint.x *= canvasTransformScale;
    screenPoint.y *= canvasTransformScale;
    let b = roomCanvas.isFlipped ? -roomCanvas.width : roomCanvas.width;
    let _ = roomCanvas.isFlipped ? -roomCanvas.height : roomCanvas.height;
    screenPoint.offset(b / 2 + roomCanvas.screenOffsetX, _ / 2 + roomCanvas.screenOffsetY);
    return screenPoint;
  }
  getActiveRoomBoundingRectangle(e) {
    return this.getRoomObjectBoundingRectangle(
      this._activeRoomId,
      RoomEngine.OBJECT_ID_ROOM,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM,
      e,
    );
  }
  getPetColor(e, t) {
    return this._roomContentLoader?.getPetColor(e, t) ?? null;
  }
  getPetColorsByTag(e, t) {
    return this._roomContentLoader?.getPetColorsByTag(e, t) ?? [];
  }
  getPetLayerIdForTag(e, t) {
    return this._roomContentLoader?.getPetLayerIdForTag(e, t) ?? -1;
  }
  getPetDefaultPalette(e, t) {
    return this._roomContentLoader?.getPetDefaultPalette(e, t) ?? null;
  }
  showUseProductSelection(e, t, r = -1) {
    this.events.dispatchEvent?.(
      new RoomEngineUseProductEvent(
        RoomEngineUseProductEvent.USE_PRODUCT_FROM_INVENTORY,
        this._activeRoomId,
        r,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
        e,
        t,
      ),
    );
  }
  setAvatarEffect(e) {
    let session = this._roomSessionManager?.getSession(this._activeRoomId) ?? null;
    if (!(this._sessionDataManager == null || session == null)) {
      this.updateObjectUserEffect(this.activeRoomId, session.ownUserRoomId, e);
    }
  }
  setFpsCounterEnabled(e) {
    let activeRoomActiveCanvas = this.getActiveRoomActiveCanvas();
    if (activeRoomActiveCanvas != null) {
      activeRoomActiveCanvas.fpsCounterEnabled = e;
    }
  }
  setTileCursorState(e, t) {
    this.getTileCursor(e)?.setState(t, 0);
  }
  toggleTileCursorVisibility(e, t) {
    this.getTileCursor(e)
      ?.getModelController()
      ?.setNumber(RoomObjectVariableEnum.FURNITURE_ALPHA_MULTIPLIER, t ? 1 : 0);
  }
  addObjectUpdateCategory(e) {
    this._roomManager?.addObjectUpdateCategory(e);
  }
  removeObjectUpdateCategory(e) {
    this._roomManager?.removeObjectUpdateCategory(e);
  }
  _re436a9f3b2abab(e, t, r, a) {
    let roomCanvas = this.getRoomCanvas(e, t);
    return roomCanvas == null ? false : (roomCanvas._r56e8971cbbb22f(r, a), true);
  }
  snapshotRoomCanvasToBitmap(e, t, bitmapData, a, s) {
    let displayObject = this.getRoomCanvas(e, t)?.displayObject ?? null;
    return displayObject == null ? false : (bitmapData.draw(displayObject, a, null, null, null, s), true);
  }
  getRenderRoomMessage(e, t, r = false, a = true, s = false, o = -1) {
    let d = o > -1 ? this.getRoomCanvas(this._activeRoomId, o) : this.getActiveRoomActiveCanvas();
    if (d == null) return null;
    if (s) {
      d.skipSpriteVisibilityChecking();
    }
    let c = -1;
    if (!a) {
      c = this._roomSessionManager?.getSession(this._activeRoomId)?.ownUserRoomId ?? -1;
    }
    let spriteDataCollector = new SpriteDataCollector();
    let furniData = spriteDataCollector.getFurniData(e, d, this, c);
    let renderingModifiersJson = spriteDataCollector.getRenderingModifiersJson(this);
    let roomPlanes = spriteDataCollector.getRoomPlanes(e, d, this, t);
    if (s) {
      d.resumeSpriteVisibilityChecking();
    }
    return r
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
    let t = __name((r, a = 2) => StringUtil.addLeftZeroPadding(String(r), a), "pad");
    return `${date.getFullYear()}-${t(date.getMonth() + 1)}-${t(date.getDate())} ${t(date.getHours())}-${t(date.getMinutes())}-${t(date.getSeconds())}.${t(date.getMilliseconds(), 3)}`;
  }
  static _r6f87e23ba85957(e, t) {
    let r = e._r64ed5dc848d7dc(4278190080, 0, false);
    if (t === 0 && r.width === e.width && r.height === e.height) return PNGEncoder.encode(e);
    let bitmapData = new BitmapData(Math.max(1, r.width), Math.max(1, r.height), true, t);
    try {
      bitmapData.copyPixels(e, r, new FlashPoint(), null, null, t !== 0);
      return PNGEncoder.encode(bitmapData);
    } finally {
      bitmapData.dispose();
    }
  }
  _rd39ae8a7ddd4b3(e, t, r, a = {}) {
    let roomCanvas = this.getRoomCanvas(e, t);
    if (roomCanvas == null) return;
    let o = ` ${RoomEngine.createScreenShot()}.png`;
    let d = StringUtil.trim(r).replace(/[:\/\\*?"<>|%]/g, "") || "Habbo";
    let c = [FurnitureVisualization.Z_MULTIPLIER];
    let {
      bgColor: f = 0,
      _r67c1baeb6e659e: l = false,
      layer: b = "all",
      _r812267fa081f2b: _,
      _ra9d7cfc7cbd0cb: u,
      _rd2188930f6c6bb: p,
      crop: m,
    } = a;
    let v = roomCanvas._re7e27d9e78529a(m ? 0 : f, l, (C) => {
      let type = C.getType();
      if (type === RoomEngine.OBJECT_TYPE_ROOM_HIGHLIGHTER || type === RoomEngine.OBJECT_TYPE_SELECTION_ARROW)
        return { visibility: "hidden" };
      let T = RoomObjectUserTypes.getVisualizationType(type) === RoomObjectUserTypes.USER;
      let k = T && C.getId() === _;
      let S = T ? b !== "noavatars" : b === "all" || b === "noavatars";
      if (b === "me") {
        S = k;
      } else {
        if (u && k) {
          S = false;
        }
      }
      let visualization = C.getVisualization();
      let z = visualization instanceof AvatarVisualization ? visualization : null;
      return {
        visibility: S ? "visible" : "bounds",
        _r64e603212ac23f: z?._rb49ae01c466f8d?.instanceId,
        _r6eafea6894072f: p ? z?._rbba2da77c47647?.instanceId : void 0,
        avatarImage: S ? z?._rd11e6b88400b14 : null,
        _r6e105883445000: visualization instanceof FurnitureVisualization ? visualization.filters : c,
      };
    });
    let w;
    try {
      w = m ? RoomEngine._r6f87e23ba85957(v, f) : PNGEncoder.encode(v);
    } finally {
      v.dispose();
    }
    let fileReference = new FileReference();
    fileReference.addEventListener(IOErrorEvent.IO_ERROR, (C) => {
      C instanceof IOErrorEvent;
    });
    try {
      fileReference.save(w, d + o);
    } catch {
      fileReference.save(w, "Habbo" + o);
    }
  }
  purgeRoomContent() {
    this._roomContentLoader?.purge();
  }
  get _rcd3705bdcee63e() {
    return this._r22b91abeb04239 !== -1 && this._r22b91abeb04239 === this._activeRoomId;
  }
  _r107a03737f1130(e, t, r3c2a05bf81742c = false, rd923877991b759 = false, s = false, o = false) {
    if (!(!t && this._r22b91abeb04239 !== e)) {
      this._r22b91abeb04239 = t ? e : -1;
      this._r3c2a05bf81742c = r3c2a05bf81742c;
      this._rd923877991b759 = rd923877991b759;
      this.setClickSettings("cinematic.camera", t && !s, t && !o);
      this._isRoomDragging = false;
      this._roomDragStarted = false;
      if (!t) {
        this.getRoomCamera(e)?.reset();
      }
      this.events.dispatchEvent?.(new RoomEngineEvent(RoomEngineEvent._r9d043af42ab042, e));
    }
  }
  _rcc45fc0daf7b74(r1b909d374eebb5, t, r = -1) {
    this.updateRoomCameras(-1);
    this._r1b909d374eebb5 = r1b909d374eebb5;
    this._r68d13b3983b9ac = r === -1 ? this._activeRoomActiveCanvas : r;
    this._rbf2e031d928b45 = t.clone();
    this.updateRoomCameras(1);
  }
  updateRoomCameras(e) {
    let rbf2e031d928b45 = this._rbf2e031d928b45;
    if (rbf2e031d928b45.x === 0 && rbf2e031d928b45.y === 0) return;
    let roomCanvas = this.getRoomCanvas(this._r1b909d374eebb5, this._r68d13b3983b9ac);
    if (roomCanvas != null) {
      roomCanvas.screenOffsetX += e * rbf2e031d928b45.x;
      roomCanvas.screenOffsetY += e * rbf2e031d928b45.y;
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
    return this._isMoveBlocked || (this._rcd3705bdcee63e && !this._r3c2a05bf81742c);
  }
  isWhereYouClickWhereYouGo() {
    return this._whereYouClickIsWhereYouGo && !this.isAreaSelectionMode();
  }
  setMouseEventsDisabledRect(e, t) {
    if (this._mouseEventsDisabledRects == null || e == null || e.length === 0) return;
    if (t == null || t.isEmpty()) {
      this._mouseEventsDisabledRects.remove(e);
      return;
    }
    let r = t.clone();
    if (this._mouseEventsDisabledRects.hasKey(e)) {
      this._mouseEventsDisabledRects.replace(e, r);
    } else {
      this._mouseEventsDisabledRects.add(e, r);
    }
  }
  removeMouseEventsDisabledRect(e) {
    if (!(this._mouseEventsDisabledRects == null || e == null || e.length === 0)) {
      this._mouseEventsDisabledRects.remove(e);
    }
  }
  setClickSettings(e, t, r) {
    let clickThroughUsers = this.clickThroughUsers;
    let clickThroughFurni = this.clickThroughFurni;
    if (t && !this._clickThroughUserSources?.has(e)) {
      this._clickThroughUserSources?.add(e);
    } else {
      if (!t && this._clickThroughUserSources?.has(e)) {
        this._clickThroughUserSources?.delete(e);
      }
    }
    if (r && !this._clickThroughFurniIds?.has(e)) {
      this._clickThroughFurniIds?.add(e);
    } else {
      if (!r && this._clickThroughFurniIds?.has(e)) {
        this._clickThroughFurniIds?.delete(e);
      }
    }
    if (!clickThroughUsers && t) {
      this.removeButtonMouseCursorOwners(this._activeRoomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
    }
    if (!clickThroughFurni && r) {
      this.removeButtonMouseCursorOwners(this._activeRoomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
      this.removeButtonMouseCursorOwners(this._activeRoomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
    }
  }
  requestRoomAdImage(e, t, r, a, s) {
    this._adManager?.loadRoomAdImage(e, t, r, a, s);
  }
  insertContentLibrary(e, t, assetLibraryCollection) {
    return this._roomContentLoader?.insertObjectContent(e, t, assetLibraryCollection) ?? false;
  }
  setActiveObjectType(e, t) {
    this._roomContentLoader?.setActiveObjectType(e, t);
  }
  updateMouseCursor() {
    this._mouseCursorUpdate = false;
    Mouse.cursor = this.getRoomInstanceData(this._activeRoomId)?.hasButtonMouseCursorOwners()
      ? MouseCursor.BUTTON
      : MouseCursor.AUTO;
  }
  requestMouseCursor(e, playerUnderCursor, r) {
    let roomObjectCategory = this.getRoomObjectCategory(r);
    switch (e) {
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
  addFloorHole(e, t) {
    if (t < 0) return;
    let objectRoom = this.getObjectRoom(e);
    let objectFurniture = this.getObjectFurniture(e, t);
    let model = objectFurniture?.getModel() ?? null;
    let eventHandler = objectRoom?.getEventHandler() ?? null;
    let location = objectFurniture?.getLocation() ?? null;
    if (objectFurniture == null || model == null || eventHandler == null || location == null) return;
    let c = Math.trunc(location.x);
    let f = Math.trunc(location.y);
    let l = Math.trunc(model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X));
    let b = Math.trunc(model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Y));
    eventHandler.processUpdateMessage(
      new RoomObjectRoomFloorHoleUpdateMessage(RoomObjectRoomFloorHoleUpdateMessage.ADD_HOLE, t, c, f, l, b),
    );
  }
  removeFloorHole(e, t) {
    this.getObjectRoom(e)
      ?.getEventHandler()
      ?.processUpdateMessage(
        new RoomObjectRoomFloorHoleUpdateMessage(RoomObjectRoomFloorHoleUpdateMessage.REMOVE_HOLE, t),
      );
  }
  getActiveRoomActiveCanvas() {
    return this.getRoomCanvas(this._activeRoomId, this._activeRoomActiveCanvas);
  }
  requestBadgeImageAsset(e, t, r, a, s = false) {
    let o = null;
    if (e === 0) {
      o = this._roomManager?.getRoom(RoomEngine.ROOM_TEMP_ID)?.getObject(t, r) ?? null;
    } else {
      o = this.getObjectFurniture(e, t);
    }
    if (o?.getEventHandler() == null) return;
    let c =
      (s ? this._sessionDataManager?.getGroupBadgeAssetName : this._sessionDataManager?.getBadgeImageAssetName)?.call(
        this._sessionDataManager,
        a,
      ) ?? null;
    if (c == null || c.length === 0) {
      c = "loading_icon";
      if (this._badgeImageListeners == null) {
        this._badgeImageListeners = new HabboMap();
      }
      if (this._badgeImageListeners.length === 0) {
        this._sessionDataManager?.events.addEventListener?.(BadgeImageReadyEvent.BADGE_READY, this.onBadgeLoaded);
      }
      let value = this._badgeImageListeners.getValue(a) ?? [];
      value.push(new RoomObjectBadgeImageAssetListener(o, s));
      this._badgeImageListeners.setProperty(a, value);
    } else this.addBadgeGraphicAssets(o, a, s);
    o.getEventHandler()?.processUpdateMessage(new RoomObjectGroupBadgeUpdateMessage(a, c));
  }
  requestFurniIconAsset(e, t, r, a, s, o) {
    let d = null;
    if (e === 0) {
      d = this._roomManager?.getRoom(RoomEngine.ROOM_TEMP_ID)?.getObject(t, r) ?? null;
    } else {
      d = this.getObjectFurniture(e, t);
    }
    if (d?.getEventHandler() == null) return;
    let c = this._sessionDataManager?.getFurniIconImageAssetName(a, s, o) ?? null;
    let f = RoomEngine.furniIconListenerKey(a, s, o);
    if (c == null || c.length === 0) {
      c = "loading_icon";
      if (this._furniIconImageListeners == null) {
        this._furniIconImageListeners = new HabboMap();
      }
      if (this._furniIconImageListeners.length === 0) {
        this._sessionDataManager?.events.addEventListener?.(
          FurniIconImageReadyEvent.ICON_READY,
          this.onFurniIconLoaded,
        );
      }
      let value = this._furniIconImageListeners.getValue(f) ?? [];
      value.push(new RoomObjectFurniIconImageAssetListener(d));
      this._furniIconImageListeners.setProperty(f, value);
    } else this.addFurniIconGraphicAssets(d, a, s, o);
    d.getEventHandler()?.processUpdateMessage(new RoomObjectFurniIconUpdateMessage(c, a, s, o));
  }
  getActiveRoomCamera() {
    return this.getRoomCamera(this._activeRoomId);
  }
  getRoomCamera(e) {
    return this.getRoomInstanceData(e)?.roomCamera ?? null;
  }
  getRoomInstanceData(e) {
    if (this._roomInstanceDataMap == null) return null;
    let roomIdentifier = this.getRoomIdentifier(e);
    let r = this._roomInstanceDataMap.getValue(roomIdentifier) ?? null;
    if (r == null) {
      r = new RoomInstanceData(e);
      this._roomInstanceDataMap.add(roomIdentifier, r);
    }
    return r;
  }
  setFurniStackingHeightMap(e, furniStackingHeightMap) {
    let roomInstanceData = this.getRoomInstanceData(e);
    if (roomInstanceData != null) {
      roomInstanceData.furniStackingHeightMap = furniStackingHeightMap;
    }
  }
  getFurniStackingHeightMap(e) {
    return this.getRoomInstanceData(e)?.furniStackingHeightMap ?? null;
  }
  setWorldType(e, t) {
    let roomInstanceData = this.getRoomInstanceData(e);
    if (roomInstanceData != null) {
      roomInstanceData.worldType = t;
    }
  }
  getWorldType(e) {
    return this.getRoomInstanceData(e)?.worldType ?? "";
  }
  getLegacyGeometry(e) {
    return this.getRoomInstanceData(e)?.legacyGeometry ?? null;
  }
  getTileObjectMap(e) {
    return this.getRoomInstanceData(e)?.tileObjectMap ?? null;
  }
  getSelectionArrow(e) {
    return this.getObject(
      this.getRoomIdentifier(e),
      RoomEngine.OBJECT_ID_SELECTION_ARROW,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_CURSOR,
    );
  }
  getTileCursor(e) {
    return this.getObject(
      this.getRoomIdentifier(e),
      RoomEngine.OBJECT_ID_ROOM_HIGHLIGHTER,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_CURSOR,
    );
  }
  refreshTileObjectMap(e, t) {
    let tileObjectMap = this.getRoomInstanceData(e)?.tileObjectMap;
    tileObjectMap?.populate(this.getRoomObjects(e, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE));
    this._roomObjectEventHandler?.recalibrateMovements?.(e);
  }
  setRoomObjectAlias(e, t) {
    this._roomContentLoader?.setRoomObjectAlias(e, t);
  }
  getPetTypeId(e) {
    return Number.parseInt(e.split(" ")[0] ?? "-1", 10);
  }
  addButtonMouseCursorOwner(e, t, r) {
    let session = this._roomSessionManager?.getSession(e) ?? null;
    if (
      (t !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE &&
        t !== RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) ||
      (session != null && session.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER)
    ) {
      let s = `${t}_${r}`;
      if (this.getRoomInstanceData(e)?.addButtonMouseCursorOwner(s)) {
        this._mouseCursorUpdate = true;
      }
    }
  }
  removeButtonMouseCursorOwner(e, t, r) {
    if (this.getRoomInstanceData(e)?.removeButtonMouseCursorOwner(`${t}_${r}`)) {
      this._mouseCursorUpdate = true;
    }
  }
  removeButtonMouseCursorOwners(e, t) {
    let roomInstanceData = this.getRoomInstanceData(e);
    if (roomInstanceData == null) return;
    let a = [];
    for (let s of roomInstanceData.mouseButtonCursorOwners ?? [])
      if (s.indexOf(`${t}_`) === 0) {
        a.push(s);
      }
    for (let s of a)
      if (roomInstanceData.removeButtonMouseCursorOwner(s)) {
        this._mouseCursorUpdate = true;
      }
  }
  addBadgeGraphicAssets(roomObjectController, t, r = false) {
    let a = r ? this._sessionDataManager?.getGroupBadgeAssetName : this._sessionDataManager?.getBadgeImageAssetName;
    let s = r
      ? this._sessionDataManager?.getGroupBadgeSmallAssetName
      : this._sessionDataManager?.getBadgeImageSmallAssetName;
    let o = r ? this._sessionDataManager?.getGroupBadgeImage : this._sessionDataManager?.getBadgeImage;
    let d = r ? this._sessionDataManager?.getGroupBadgeSmallImage : this._sessionDataManager?.getBadgeSmallImage;
    let c = a?.call(this._sessionDataManager, t) ?? "";
    let f = o?.call(this._sessionDataManager, t) ?? null;
    if (c.length > 0 && f != null) {
      this._roomContentLoader?.addGraphicAsset(roomObjectController.getType(), c, f, false);
    }
    let l = s?.call(this._sessionDataManager, t) ?? "";
    let b = d?.call(this._sessionDataManager, t) ?? null;
    if (l.length > 0 && b != null) {
      this._roomContentLoader?.addGraphicAsset(roomObjectController.getType(), l, b, false);
    }
  }
  addFurniIconGraphicAssets(roomObjectController, t, r, a) {
    let furniIconImageAssetName = this._sessionDataManager?.getFurniIconImageAssetName(t, r, a) ?? "";
    let furniIconImage = this._sessionDataManager?.getFurniIconImage(t, r, a) ?? null;
    if (furniIconImageAssetName.length > 0 && furniIconImage != null) {
      this._roomContentLoader?.addGraphicAsset(
        roomObjectController.getType(),
        furniIconImageAssetName,
        furniIconImage,
        false,
      );
    }
  }
  onBadgeLoaded = __name((e) => {
    let t = e;
    let value = this._badgeImageListeners?.getValue(t.badgeId) ?? null;
    if (value != null) {
      for (let a of value) {
        this.addBadgeGraphicAssets(a.object, t.badgeId, a.groupBadge);
        let o =
          (a.groupBadge
            ? this._sessionDataManager?.getGroupBadgeAssetName
            : this._sessionDataManager?.getBadgeImageAssetName
          )?.call(this._sessionDataManager, t.badgeId) ?? "";
        a.object.getEventHandler()?.processUpdateMessage(new RoomObjectGroupBadgeUpdateMessage(t.badgeId, o));
      }
      this._badgeImageListeners?.remove(t.badgeId);
      if ((this._badgeImageListeners?.length ?? 0) === 0) {
        this._sessionDataManager?.events.removeEventListener?.(BadgeImageReadyEvent.BADGE_READY, this.onBadgeLoaded);
      }
    }
  }, "onBadgeLoaded");
  onFurniIconLoaded = __name((e) => {
    let t = e;
    let r = RoomEngine.furniIconListenerKey(t.wallItem, t.typeId, t.extra);
    let value = this._furniIconImageListeners?.getValue(r) ?? null;
    if (value != null) {
      for (let s of value) {
        this.addFurniIconGraphicAssets(s.object, t.wallItem, t.typeId, t.extra);
        s.object
          .getEventHandler()
          ?.processUpdateMessage(new RoomObjectFurniIconUpdateMessage(t.assetName, t.wallItem, t.typeId, t.extra));
      }
      this._furniIconImageListeners?.remove(r);
      if ((this._furniIconImageListeners?.length ?? 0) === 0) {
        this._sessionDataManager?.events.removeEventListener?.(
          FurniIconImageReadyEvent.ICON_READY,
          this.onFurniIconLoaded,
        );
      }
    }
  }, "onFurniIconLoaded");
  static furniIconListenerKey(e, t, r) {
    return `${e ? "1" : "0"}-${t}-${r}`;
  }
  showRoomAd = __name((e) => {
    if (this._roomContentLoader == null) return;
    let objectRoom = this.getObjectRoom(e.roomId);
    if (objectRoom?.getEventHandler() == null) return;
    let eventHandler = objectRoom.getEventHandler();
    eventHandler?.processUpdateMessage(
      new RoomObjectRoomAdUpdateMessage(
        RoomObjectRoomAdUpdateMessage.ROOM_AD_ACTIVATE,
        String(RoomObjectVariableEnum.ROOM_AD_IMAGE_ASSET),
        e.clickUrl,
      ),
    );
  }, "showRoomAd");
  onRoomAdImageLoaded = __name((e) => {
    if (this.getObjectRoom(e.roomId) == null) return;
    let objectFurniture = this.getObjectFurniture(e.roomId, e.objectId);
    if (objectFurniture?.getEventHandler() == null) return;
    if (e.image != null) {
      this._roomContentLoader?.addGraphicAsset(objectFurniture.getType(), e.imageUrl, e.image, true);
    }
    let a = null;
    switch (e.type) {
      case AdEvent.ROOM_AD_IMAGE_LOADED:
        a = new RoomObjectRoomAdUpdateMessage(
          RoomObjectRoomAdUpdateMessage.ROOM_BILLBOARD_IMAGE_LOADED,
          e.imageUrl,
          e.clickUrl,
          e.objectId,
          e.image,
        );
        break;
      case AdEvent.ROOM_AD_IMAGE_LOADING_FAILED:
        a = new RoomObjectRoomAdUpdateMessage(
          RoomObjectRoomAdUpdateMessage.ROOM_BILLBOARD_LOADING_FAILED,
          e.imageUrl,
          e.clickUrl,
          e.objectId,
          e.image,
        );
        break;
    }
    let eventHandler = objectFurniture.getEventHandler();
    if (a != null && eventHandler != null) {
      eventHandler.processUpdateMessage(a);
    }
  }, "onRoomAdImageLoaded");
  isRoomContentTypeLoaded(e) {
    return this._roomManager?.createRoomObjectManager(e) ?? false;
  }
  contentLoaded(e, t) {
    if (e == null) return;
    let room = this._roomManager?.getRoom(RoomEngine.ROOM_TEMP_ID) ?? null;
    if (room == null || this._roomContentLoader == null) return;
    let a = null;
    let s = 0;
    let objectCategory = this._roomContentLoader.getObjectCategory(e);
    let objectCount = room.getObjectCount(objectCategory);
    for (let i = objectCount - 1; i >= 0; i--) {
      let objectWithIndex = room.getObjectWithIndex(i, objectCategory);
      if (objectWithIndex == null || objectWithIndex.getModel() == null || objectWithIndex.getType() !== e) continue;
      let l = objectWithIndex.getId();
      let b = null;
      let visualization = objectWithIndex.getVisualization();
      if (visualization != null) {
        let number = objectWithIndex.getModel()?.getNumber(RoomObjectVariableEnum.IMAGE_QUERY_SCALE) ?? 0;
        if (a != null && s !== number) {
          a.dispose();
          a = null;
        }
        if (a == null) {
          s = number;
          a = new RoomGeometry(number, new Vector3d(-135, 30, 0), new Vector3d(11, 11, 5));
        }
        visualization.update(a, 0, true, false);
        b = visualization.image;
      }
      room.disposeObject(l, objectCategory);
      this._imageObjectIdBank?.freeNumber(l - 1);
      let u = this._imageCallbacks?.remove(String(l)) ?? null;
      if (u != null) {
        if (b != null) {
          u.imageReady(l, b);
        } else {
          u.imageFailed(l);
        }
      } else {
        b?.dispose();
      }
    }
    a?.dispose();
  }
  objectInitialized(e, t, r) {
    let roomId = this.getRoomId(e);
    if (r === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
      this.updateObjectRoomWindow(roomId, t);
    }
    let roomObject = this.getRoomObject(roomId, t, r);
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
      this.restoreBufferedRoomObjectModelData(roomId, t, r, roomObject);
      this.events.dispatchEvent?.(new RoomEngineObjectEvent(RoomEngineObjectEvent.CONTENT_UPDATED, roomId, t, r));
    }
    if (e !== RoomEngine.ROOM_TEMP_ID && roomObject != null) {
      this.addObjectToTileMap(roomId, roomObject);
    }
  }
  objectsInitialized(e) {
    this.events.dispatchEvent?.(new RoomEngineEvent(RoomEngineEvent.ROOM_OBJECTS_INITIALIZED, this.getRoomId(e)));
  }
  getObject(e, t, r) {
    let room = this._roomManager?.getRoom(e) ?? null;
    if (room == null) return null;
    let s = room.getObject(t, r);
    if (s == null) {
      if (r === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
        this.addObjectFurnitureFromData(this.getRoomId(e), t, null);
        s = room.getObject(t, r);
      } else {
        if (r === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
          this.addObjectWallItemFromData(this.getRoomId(e), t, null);
          s = room.getObject(t, r);
        }
      }
    }
    return s;
  }
  getRoomObjects(e, t) {
    return (
      this.getRoom(e)
        ?.getObjects(t)
        .filter((r) => r != null) ?? []
    );
  }
  createRoomFurniture() {
    let timer = getTimer();
    for (let t of this._roomInstanceDataMap?.getValues() ?? []) {
      let r;
      let a = false;
      let s = false;
      for (; (r = t.getFurnitureData()) != null;)
        if (
          ((a = this.addObjectFurnitureFromData(t.roomId, r.id, r)),
          !this._isGameMode && getTimer() - timer >= RoomEngine.OBJECT_ADD_TIME_LIMIT_MS)
        ) {
          s = true;
          break;
        }
      for (; !s && (r = t.getWallItemData()) != null;)
        if (
          ((a = this.addObjectWallItemFromData(t.roomId, r.id, r)),
          !this._isGameMode && getTimer() - timer >= RoomEngine.OBJECT_ADD_TIME_LIMIT_MS)
        ) {
          s = true;
          break;
        }
      if (a && this._isGameMode) {
        let roomIdentifier = this.getRoomIdentifier(t.roomId);
        let room = this._roomManager?.getRoom(roomIdentifier);
        if (room != null && !room.hasUninitializedObjects()) {
          this.objectsInitialized(roomIdentifier);
        }
      }
      if (s) return;
    }
  }
  updateInvisibleFurniForRoom(e, t) {
    this.updateInvisibleFurniForObjects(this.getRoomObjects(e, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE), t);
    this.updateInvisibleFurniForObjects(this.getRoomObjects(e, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM), t);
  }
  updateInvisibleFurniForObjects(e, t) {
    let r = t ? 1 : 0;
    for (let a of e) {
      let modelController = a?.getModelController() ?? null;
      modelController?.setNumber(RoomObjectVariableEnum.FURNITURE_INVISIBLE_LAYER, r);
    }
  }
  addObjectFurnitureFromData(e, t, furnitureData) {
    if (furnitureData == null) {
      furnitureData = this.getRoomInstanceData(e)?.getFurnitureDataWithId(t) ?? null;
    }
    if (furnitureData == null) return false;
    let a = false;
    let s = furnitureData.type;
    if (s == null) {
      s = this.getFurnitureType(furnitureData.typeId);
      a = true;
    }
    let furnitureColorIndex = this.getFurnitureColorIndex(furnitureData.typeId);
    let roomObjectAdURL = this.getRoomObjectAdURL(s);
    let objectFurniture = this.createObjectFurniture(e, t, s ?? "");
    if (objectFurniture == null) return false;
    let modelController = objectFurniture.getModelController();
    if (modelController != null && a) {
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
        e,
        t,
        furnitureData.loc,
        furnitureData.dir,
        furnitureData.state,
        furnitureData.data,
        furnitureData.extra,
      ) ||
      (furnitureData.sizeZ >= 0 && !this.updateObjectFurnitureHeight(e, t, furnitureData.sizeZ))
    )
      return false;
    this.restoreBufferedRoomObjectModelData(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE, objectFurniture);
    this.events.dispatchEvent?.(
      new RoomEngineObjectEvent(RoomEngineObjectEvent.ADDED, e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE),
    );
    let placedObjectData = this.getPlacedObjectData(e);
    if (
      placedObjectData != null &&
      Math.abs(placedObjectData.id) === t &&
      placedObjectData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
    ) {
      this.selectRoomObject(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
    }
    if (objectFurniture.isInitialized() && furnitureData.synchronized) {
      this.addObjectToTileMap(e, objectFurniture);
    }
    return true;
  }
  createObjectFurniture(e, t, r) {
    let object = this.createObject(this.getRoomIdentifier(e), t, r, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
    this.applyInvisibleFurniState(e, object);
    return object;
  }
  getObjectFurniture(e, t) {
    return this.getObject(this.getRoomIdentifier(e), t, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
  }
  addObjectWallItemFromData(e, t, furnitureData) {
    if (furnitureData == null) {
      furnitureData = this.getRoomInstanceData(e)?.getWallItemDataWithId(t) ?? null;
    }
    if (furnitureData == null) return false;
    let a = furnitureData.data?.getLegacyString() ?? "";
    let wallItemType = this.getWallItemType(furnitureData.typeId, a) ?? "";
    let wallItemColorIndex = this.getWallItemColorIndex(furnitureData.typeId);
    let roomObjectAdURL = this.getRoomObjectAdURL(wallItemType);
    let objectWallItem = this.createObjectWallItem(e, t, wallItemType);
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
    a = furnitureData.data?.getLegacyString() ?? "";
    if (!this.updateObjectWallItem(e, t, furnitureData.loc, furnitureData.dir, furnitureData.state, a)) return false;
    this.restoreBufferedRoomObjectModelData(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM, objectWallItem);
    this.events.dispatchEvent?.(
      new RoomEngineObjectEvent(RoomEngineObjectEvent.ADDED, e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM),
    );
    let placedObjectData = this.getPlacedObjectData(e);
    if (
      placedObjectData != null &&
      placedObjectData.id === t &&
      placedObjectData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
    ) {
      this.selectRoomObject(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
    }
    return true;
  }
  createObjectWallItem(e, t, r) {
    let object = this.createObject(this.getRoomIdentifier(e), t, r, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
    this.applyInvisibleFurniState(e, object);
    return object;
  }
  applyInvisibleFurniState(e, roomObjectController) {
    let modelController = roomObjectController?.getModelController() ?? null;
    modelController?.setNumber(
      RoomObjectVariableEnum.FURNITURE_INVISIBLE_LAYER,
      this.isRoomVariableActive(e, RoomVariableEnum.INVISIBLE_FURNI) ? 1 : 0,
    );
  }
  getObjectWallItem(e, t) {
    return this.getObject(this.getRoomIdentifier(e), t, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
  }
  createObjectUser(e, t, r) {
    return this.createObject(this.getRoomIdentifier(e), t, r, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
  }
  createObjectSnowWar(e, t, r, a) {
    return this.createObject(this.getRoomIdentifier(e), t, r, a);
  }
  getObjectUser(e, t) {
    return this.getObject(this.getRoomIdentifier(e), t, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
  }
  createObject(e, t, r, a) {
    return this._roomManager?.getRoom(e)?.createRoomObject(t, r, a);
  }
  getRoomObjectAdURL(e) {
    return e != null ? (this._roomContentLoader?.getRoomObjectAdURL(e) ?? "") : "";
  }
  getFurnitureColorIndex(e) {
    return this._roomContentLoader?.getActiveObjectColorIndex(e) ?? 0;
  }
  getWallItemColorIndex(e) {
    return this._roomContentLoader?.getWallItemColorIndex(e) ?? 0;
  }
  addObjectToTileMap(e, roomObject) {
    this.getRoomInstanceData(e)?.tileObjectMap?.addRoomObject(roomObject);
  }
  userIsBlocked(e, t) {
    let userDataByIndex =
      (this._roomSessionManager?.getSession(e) ?? null)?.userDataManager?.getUserDataByIndex(t) ?? null;
    return userDataByIndex != null && this._sessionDataManager?.isBlocked(userDataByIndex.webID) === true;
  }
  fixedUserLocation(e, vector3d) {
    if (vector3d == null) return null;
    let furniStackingHeightMap = this.getFurniStackingHeightMap(e);
    let legacyGeometry = this.getLegacyGeometry(e);
    if (furniStackingHeightMap == null || legacyGeometry == null) return vector3d;
    let s = vector3d.z;
    let tileHeight = furniStackingHeightMap.getTileHeight(vector3d.x, vector3d.y);
    let tileHeight2 = legacyGeometry.getTileHeight(vector3d.x, vector3d.y);
    if (Math.abs(s - tileHeight) < 0.02 && Math.abs(tileHeight - tileHeight2) < 0.02) {
      s = legacyGeometry.getFloorAltitude(vector3d.x, vector3d.y);
    }
    return new Vector3d(vector3d.x, vector3d.y, s);
  }
  getPetType(e) {
    if (e != null) {
      let t = e.split(" ");
      if (t.length > 1) {
        let r = Number.parseInt(t[0], 10);
        return this._roomContentLoader?.getPetType(r) ?? "pet";
      }
    }
    return null;
  }
  disposeObject(e, t, r) {
    let room = this.getRoom(e);
    if (room != null && room.disposeObject(t, r)) {
      this.events.dispatchEvent?.(new RoomEngineObjectEvent(RoomEngineObjectEvent.REMOVED, e, t, r));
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
