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
    let t = __name((o) => this.onRoomAdImageLoaded(o), "onRoomAdImageLoadedCallback");
    let r = __name((o) => this.onRoomSessionEvent(o), "onRoomSessionEventCallback");
    let a = __name((o) => this.onToolbarClicked(o), "onToolbarClickedCallback");
    let s = __name((o) => this.onConfigurationComplete(), "onConfigurationCompleteCallback");
    return super.dependencies.concat([
      new ComponentDependency(new IIDRoomObjectFactory(), (o) => {
        this._roomObjectFactory = o;
      }),
      new ComponentDependency(new IIDRoomObjectVisualizationFactory(), (o) => {
        this._visualizationFactory = o;
      }),
      new ComponentDependency(new IIDRoomManager(), (o) => {
        this._roomManager = o;
      }),
      new ComponentDependency(new IIDRoomRendererFactory(), (o) => {
        this._roomRendererFactory = o;
      }),
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (o) => {
          this._communication = o;
        },
        (this.flags & RoomEngine.SETUP_WITHOUT_COMMUNICATION) === 0,
      ),
      new ComponentDependency(new IIDHabboConfigurationManager(), null, true, [
        { type: FlashEvent.COMPLETE, callback: s },
      ]),
      new ComponentDependency(
        new IIDHabboAdManager(),
        (o) => {
          this._adManager = o;
        },
        false,
        [
          { type: AdEvent.ROOM_AD_SHOW, callback: e },
          { type: AdEvent.ROOM_AD_IMAGE_LOADED, callback: t },
          { type: AdEvent.ROOM_AD_IMAGE_LOADING_FAILED, callback: t },
        ],
      ),
      new ComponentDependency(new IIDSessionDataManager(), (o) => {
        this._sessionDataManager = o;
      }),
      new ComponentDependency(
        new IIDHabboRoomSessionManager(),
        (o) => {
          this._roomSessionManager = o;
        },
        false,
        [
          { type: RoomSessionEvent.STARTED, callback: r },
          { type: RoomSessionEvent.ENDED, callback: r },
        ],
      ),
      new ComponentDependency(
        new IIDHabboToolbar(),
        (o) => {
          this._toolbar = o;
        },
        false,
        [{ type: HabboToolbarEvent.TOOLBAR_CLICK, callback: a }],
      ),
      new ComponentDependency(
        new IIDHabboTracking(),
        (o) => {
          this._habboTracking = o;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboCatalog(),
        (o) => {
          this._catalog = o;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboUserDefinedRoomEvents(),
        (o) => {
          this._roomEvents = o;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboGameManager(),
        (o) => {
          this._gameManager = o;
        },
        (this.flags & RoomEngine.SETUP_WITHOUT_GAME_MANAGER) === 0,
      ),
      new ComponentDependency(new IIDHabboWindowManager(), (o) => {
        this._windowManager = o;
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
  set mouseEventsDisabledAboveY(e) {
    this._mouseEventsDisabledAboveY = e;
  }
  get mouseEventsDisabledLeftToX() {
    return this._mouseEventsDisabledLeftToX;
  }
  set mouseEventsDisabledLeftToX(e) {
    this._mouseEventsDisabledLeftToX = e;
  }
  get isDecorateMode() {
    return this._roomSessionManager?.getSession(this._activeRoomId)?.isUserDecorating ?? false;
  }
  get isGameMode() {
    return this._isGameMode;
  }
  set isGameMode(e) {
    this._isGameMode = e;
  }
  get disableUpdate() {
    return this._disableUpdate;
  }
  set disableUpdate(e) {
    this._disableUpdate = e;
    if (e) {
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
    let e = BufferedRoomObjectModelDataEvent.CAPTURE;
    let t = BufferedRoomObjectModelDataEvent.RESTORE;
    this._bufferedModelDataListeners = [
      { type: e, callback: __name((r) => this.captureFurnitureLabelData(r), "callback") },
      { type: e, callback: __name((r) => this.captureFurnitureRegionData(r), "callback") },
      { type: e, callback: __name((r) => this.captureWiredFurnitureTransparencyData(r), "callback") },
      { type: e, callback: __name((r) => this.captureWiredFurnitureHighlightData(r), "callback") },
      { type: e, callback: __name((r) => this.captureVariableFxStatusData(r), "callback") },
      { type: t, callback: __name((r) => this.restoreFurnitureLabelData(r), "callback") },
      { type: t, callback: __name((r) => this.restoreFurnitureRegionData(r), "callback") },
      { type: t, callback: __name((r) => this.restoreWiredFurnitureTransparencyData(r), "callback") },
      { type: t, callback: __name((r) => this.restoreWiredFurnitureHighlightData(r), "callback") },
      { type: t, callback: __name((r) => this.restoreVariableFxStatusData(r), "callback") },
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
    let t = this.getActiveRoomActiveCanvas();
    if (t != null) {
      t.pingMs = this._habboTracking?.latencyPingMs ?? -1;
    }
    if (this._skipFurnitureCreationForNextFrame) {
      this._skipFurnitureCreationForNextFrame = false;
    } else {
      this.createRoomFurniture();
    }
    if (this._roomManager != null && !this._disableUpdate) {
      this._roomManager.update(e);
      for (let r = 0; r < this._roomManager.getRoomCount(); r++)
        this._roomManager.getRoomWithIndex(r)?.getRenderer()?.update(e);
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
    let a = this._thumbnailCallbacks?.getValue(t) ?? null;
    if (a == null || a.id !== e) return;
    this._thumbnailCallbacks?.remove(t);
    let s = r ? this.assets.getAssetByName(t) : null;
    let o = s != null && !s.disposed ? s.content : null;
    try {
      for (let d of a.listeners)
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
  onRoomSessionEvent(e) {
    switch (e.type) {
      case RoomSessionEvent.STARTED:
        this._roomMessageHandler?.setCurrentRoom(e.session.roomId);
        this._roomObjectEventHandler?.enterNewRoom();
        break;
      case RoomSessionEvent.ENDED:
        this._roomMessageHandler?.resetCurrentRoom();
        this.disposeRoom(e.session.roomId);
        break;
    }
  }
  onToolbarClicked(e) {
    if (e.iconId === HabboToolbarIconEnum.MEMENU) {
      let t = this.getActiveRoomCamera();
      if (t != null) {
        t.activateFollowing(this.cameraFollowDuration);
        t.reset();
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
  setActiveRoom(e) {
    this._activeRoomId = e;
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
    let r = this.getRoom(e);
    return r != null && r.hasNumberValue(t) ? r.getNumber(t) : Number.NaN;
  }
  getRoomStringValue(e, t) {
    return this.getRoom(e)?.getString(t) ?? "";
  }
  setIsPlayingGame(e, t) {
    let r = this.getRoom(e);
    if (r == null) return;
    let a = t ? 1 : 0;
    r.setNumber(RoomVariableEnum.IS_PLAYING_GAME, a);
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
    let r = this.getRoom(e);
    if (r != null) {
      r.setNumber(RoomVariableEnum.INVISIBLE_FURNI, t ? 1 : 0);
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
  initializeRoom(e, t, r = null, a = null) {
    let s = this.getRoomIdentifier(e);
    let o = this._pendingRoomDatas?.remove(s) ?? null;
    let d = o?.floorType ?? "111";
    let c = o?.wallType ?? "201";
    let f = o?.landscapeType ?? "1";
    if (o?.cameraInitPosition != null && r == null) {
      r = o.cameraInitPosition;
    }
    if (!this._roomEngineInitialized) {
      o = new RoomEngineRoomData(e, t ?? xmlFactory("<room/>"));
      o.floorType = d;
      o.wallType = c;
      o.landscapeType = f;
      o.cameraInitPosition = r;
      this._pendingRoomDatas?.add(s, o);
      return;
    }
    if (!(
      t == null ||
      (o != null &&
        ((d = o.floorType?.length ? o.floorType : d),
        (c = o.wallType?.length ? o.wallType : c),
        (f = o.landscapeType?.length ? o.landscapeType : f),
        (r = o.cameraInitPosition ?? r)),
      this.createRoom(s, t, d, c, f, r) == null)
    )) {
      if (a != null)
        for (let b of a) this.updateAreaHide(e, b.furniId, b.on, b.rootX, b.rootY, b.width, b.length, b.invert);
      this.events.dispatchEvent?.(new RoomEngineEvent(RoomEngineEvent.ROOM_INITIALIZED, e));
    }
  }
  createRoom(e, t, r, a, s, o) {
    if (!this._roomEngineInitialized) return null;
    let d = this._roomManager?.createRoom(e, t) ?? null;
    if (d == null) return null;
    let c = d.createRoomObject(
      RoomEngine.OBJECT_ID_ROOM,
      RoomEngine.OBJECT_TYPE_ROOM,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM,
    );
    d.setNumber(RoomVariableEnum.ROOM_IS_PUBLIC, 0, true);
    d.setNumber(RoomVariableEnum.ROOM_Z_SCALE, 1, true);
    let f = t.child("dimensions").toArray();
    if (f.length === 1) {
      let l = f[0];
      let b = Number.parseFloat(String(l.attribute("minX")));
      let _ = Number.parseFloat(String(l.attribute("maxX")));
      let u = Number.parseFloat(String(l.attribute("minY")));
      let p = Number.parseFloat(String(l.attribute("maxY")));
      d.setNumber(RoomVariableEnum.ROOM_MIN_X, b);
      d.setNumber(RoomVariableEnum.ROOM_MAX_X, _);
      d.setNumber(RoomVariableEnum.ROOM_MIN_Y, u);
      d.setNumber(RoomVariableEnum.ROOM_MAX_Y, p);
      c?.getModelController()?.setNumber(
        RoomObjectVariableEnum.ROOM_RANDOM_SEED,
        b * 423 + _ * 671 + u * 913 + p * 7509,
        true,
      );
    }
    if (o != null) {
      d.setNumber(RoomVariableEnum.CAMERA_INIT_X, o.x);
      d.setNumber(RoomVariableEnum.CAMERA_INIT_Y, o.y);
      d.setNumber(RoomVariableEnum.CAMERA_INIT_Z, o.z);
    }
    c?.getEventHandler()?.initialize(t);
    if (r.length > 0) {
      c?.getEventHandler()?.processUpdateMessage(
        new RoomObjectRoomUpdateMessage(RoomObjectRoomUpdateMessage.ROOM_FLOOR_UPDATE, r),
      );
      d.setString(RoomObjectVariableEnum.ROOM_FLOOR_TYPE, r);
    }
    if (a.length > 0) {
      c?.getEventHandler()?.processUpdateMessage(
        new RoomObjectRoomUpdateMessage(RoomObjectRoomUpdateMessage.ROOM_WALL_UPDATE, a),
      );
      d.setString(RoomObjectVariableEnum.ROOM_WALL_TYPE, a);
    }
    if (s.length > 0) {
      c?.getEventHandler()?.processUpdateMessage(
        new RoomObjectRoomUpdateMessage(RoomObjectRoomUpdateMessage.ROOM_LANDSCAPE_UPDATE, s),
      );
      d.setString(RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE, s);
    }
    if (t != null) {
      let l = t.child("doors").toArray();
      if (l.length > 0) {
        let b = l[0];
        if (b != null && typeof b != "string") {
          let _ = b.child("door").toArray();
          let u = ["x", "y", "z", "dir"];
          for (let p = 0; p < _.length; p++) {
            let m = _[p];
            if (m == null || typeof m == "string" || !XMLValidator.checkRequiredAttributes(m, u)) continue;
            let v = Number(String(m.attribute("x")));
            let w = Number(String(m.attribute("y")));
            let I = Number(String(m.attribute("z")));
            let C = Number(String(m.attribute("dir")));
            let W = RoomObjectRoomMaskUpdateMessage.MASK_TYPE_DOOR;
            let T = `door_${p}`;
            let k = new Vector3d(v, w, I);
            c?.getEventHandler()?.processUpdateMessage(
              new RoomObjectRoomMaskUpdateMessage(
                RoomObjectRoomMaskUpdateMessage.ADD_MASK,
                T,
                W,
                k,
                RoomObjectRoomMaskUpdateMessage.MASK_CATEGORY_HOLE,
              ),
            );
            if (C === 90 || C === 180) {
              if (C === 90) {
                d.setNumber(RoomObjectVariableEnum.ROOM_DOOR_X, v - 0.5, true);
                d.setNumber(RoomObjectVariableEnum.ROOM_DOOR_Y, w, true);
              }
              if (C === 180) {
                d.setNumber(RoomObjectVariableEnum.ROOM_DOOR_X, v, true);
                d.setNumber(RoomObjectVariableEnum.ROOM_DOOR_Y, w - 0.5, true);
              }
              d.setNumber(RoomObjectVariableEnum.ROOM_DOOR_Z, I, true);
              d.setNumber(RoomObjectVariableEnum.ROOM_DOOR_DIR, C, true);
            }
          }
        }
      }
    }
    d.createRoomObject(
      RoomEngine.OBJECT_ID_ROOM_HIGHLIGHTER,
      RoomEngine.OBJECT_TYPE_ROOM_HIGHLIGHTER,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_CURSOR,
    );
    if (!this.getBoolean("avatar.widget.enabled")) {
      d.createRoomObject(
        RoomEngine.OBJECT_ID_SELECTION_ARROW,
        RoomEngine.OBJECT_TYPE_SELECTION_ARROW,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_CURSOR,
      );
    }
    return d;
  }
  getObjectRoom(e) {
    return this.getObject(
      this.getRoomIdentifier(e),
      RoomEngine.OBJECT_ID_ROOM,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM,
    );
  }
  updateObjectRoom(e, t = null, r = null, a = null, s = false) {
    let o = this.getObjectRoom(e);
    let d = this.getRoom(e);
    if (o == null) {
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
    let c = o.getEventHandler();
    return c == null
      ? false
      : (t != null &&
          (d != null && !s && d.setString(RoomObjectVariableEnum.ROOM_FLOOR_TYPE, t),
          c.processUpdateMessage(new RoomObjectRoomUpdateMessage(RoomObjectRoomUpdateMessage.ROOM_FLOOR_UPDATE, t))),
        r != null &&
          (d != null && !s && d.setString(RoomObjectVariableEnum.ROOM_WALL_TYPE, r),
          c.processUpdateMessage(new RoomObjectRoomUpdateMessage(RoomObjectRoomUpdateMessage.ROOM_WALL_UPDATE, r))),
        a != null &&
          (d != null && !s && d.setString(RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE, a),
          c.processUpdateMessage(
            new RoomObjectRoomUpdateMessage(RoomObjectRoomUpdateMessage.ROOM_LANDSCAPE_UPDATE, a),
          )),
        true);
  }
  updateObjectRoomColor(e, t, r, a, s = false) {
    let o = this.getObjectRoom(e);
    return o?.getEventHandler() == null
      ? false
      : (o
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
    let a = this.getObjectRoom(e);
    return a?.getEventHandler() == null
      ? false
      : (a
          .getEventHandler()
          ?.processUpdateMessage(
            new RoomObjectRoomPlaneVisibilityUpdateMessage(
              RoomObjectRoomPlaneVisibilityUpdateMessage.WALL_VISIBILITY,
              t,
            ),
          ),
        a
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
    let a = this.getObjectRoom(e);
    return a?.getEventHandler() == null
      ? false
      : (a
          .getEventHandler()
          ?.processUpdateMessage(
            new RoomObjectRoomPlanePropertyUpdateMessage(RoomObjectRoomPlanePropertyUpdateMessage.WALL_THICKNESS, t),
          ),
        a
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
    let f = this.getObjectRoom(e);
    if (f?.getEventHandler() == null) return false;
    let l = r
      ? new RoomObjectRoomFloorHoleUpdateMessage(RoomObjectRoomFloorHoleUpdateMessage.ADD_HOLE, t, a, s, o, d, c)
      : new RoomObjectRoomFloorHoleUpdateMessage(RoomObjectRoomFloorHoleUpdateMessage.REMOVE_HOLE, t);
    f.getEventHandler()?.processUpdateMessage(l);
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
    let r = this._roomSessionManager?.getSession(e) ?? null;
    if (r != null) {
      r.ownUserRoomId = t;
    }
    let a = this.getRoomCamera(e);
    if (a != null) {
      a.targetId = t;
      a.targetCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_USER;
      a.activateFollowing(this.cameraFollowDuration);
    }
  }
  createRoomCanvas(e, t, r, a, s) {
    let o = this._roomManager?.getRoom(this.getRoomIdentifier(e)) ?? null;
    if (o == null) return null;
    let d = o.getRenderer();
    if (d == null) {
      d = this._roomRendererFactory?.createRenderer() ?? null;
    }
    if (d == null) return null;
    d.roomObjectVariableAccurateZ = RoomObjectVariableEnum.OBJECT_ACCURATE_Z_VALUE;
    o.setRenderer(d);
    let c = d.createCanvas(t, r, a, s);
    if (c == null) return null;
    c.mouseListener = this._roomObjectEventHandler;
    this._activeRoomActiveCanvas = t;
    if (c.geometry instanceof RoomGeometry) {
      c.geometry.z_scale = o.getNumber(RoomVariableEnum.ROOM_Z_SCALE);
    }
    if (c.geometry != null) {
      let b = o.getNumber(RoomObjectVariableEnum.ROOM_DOOR_X);
      let _ = o.getNumber(RoomObjectVariableEnum.ROOM_DOOR_Y);
      let u = o.getNumber(RoomObjectVariableEnum.ROOM_DOOR_Z);
      let p = o.getNumber(RoomObjectVariableEnum.ROOM_DOOR_DIR);
      let m = new Vector3d(b, _, u);
      let v = null;
      if (p === 90) {
        v = new Vector3d(-2e3, 0, 0);
      }
      if (p === 180) {
        v = new Vector3d(0, -2e3, 0);
      }
      c.geometry?.setDisplacement(m, v);
    }
    let f = c.displayObject;
    let l = new FlashSprite();
    l.name = RoomEngine.OVERLAY_CHILD_NAME;
    l.mouseEnabled = false;
    f.addChild(l);
    return f;
  }
  setRoomCanvasScale(e, t, r, a = null, s = null, o = false, d = false, c = false) {
    if (!this.getBoolean("zoom.enabled") && !(d && e === this._r22b91abeb04239)) return;
    if (!d && !o) {
      r = r < 1 ? 0.5 : Math.floor(r);
    }
    let f = this.getRoomCanvas(e, t);
    if (f != null) {
      this.updateRoomCameras(-1);
      if (o) {
        f.setFlip(!f.isFlipped, a, s);
      } else {
        f.setScale(r, a, s, c);
      }
      this.syncRoomCameraLocationToCanvasOffset(e, f);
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
    let s = this.getRoomCanvas(e, t);
    return s == null ? false : (s.initialize(r, a), true);
  }
  setRoomCanvasMask(e, t, r) {
    let a = this.getRoomCanvas(e, t);
    if (a != null) {
      a.useMask = r;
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
      let a = r.roomCamera;
      if (a == null || r.roomId === this._r22b91abeb04239) continue;
      let s = this.getRoomObject(r.roomId, a.targetId, a.targetCategory);
      if (s != null && (r.roomId !== this._activeRoomId || !this._isRoomDragging)) {
        this.updateRoomCamera(r.roomId, 1, s.getLocation() ?? new Vector3d(), e);
      }
    }
  }
  updateRoomCamera(e, t, r, a) {
    if (e === this._r22b91abeb04239) return;
    let s = this.getRoomCanvas(e, t);
    let o = this.getRoomInstanceData(e);
    if (s == null || o == null || s.scale !== 1 || s.isFlipped) return;
    let d = s.geometry;
    let c = o.roomCamera;
    let f = this.getRoom(e);
    if (d == null || c == null || f == null) return;
    let l = Math.floor(r.z) + 1;
    let b = this.getRoomCanvasRectangle(e, t);
    if (b == null) return;
    let _ = Math.round(b.width);
    let u = Math.round(b.height);
    let p = this.getActiveRoomBoundingRectangle(t);
    if (p != null && (p.right < 0 || p.bottom < 0 || p.left >= _ || p.top >= u)) {
      c.reset();
    }
    if (
      c.screenWd === _ &&
      c.screenHt === u &&
      c.scale === d.scale &&
      c.geometryUpdateId === d.updateId &&
      Vector3d.isEqual(r, c.targetObjectLoc) &&
      !c.isMoving
    ) {
      c.limitedLocationX = false;
      c.limitedLocationY = false;
      c.centeredLocX = false;
      c.centeredLocY = false;
      return;
    }
    c.targetObjectLoc = r;
    let m = new Vector3d();
    m.assign(r);
    m.x = Math.round(m.x);
    m.y = Math.round(m.y);
    let v = f.getNumber(RoomVariableEnum.ROOM_MIN_X) - 0.5;
    let w = f.getNumber(RoomVariableEnum.ROOM_MIN_Y) - 0.5;
    let I = f.getNumber(RoomVariableEnum.ROOM_MAX_X) + 0.5;
    let C = f.getNumber(RoomVariableEnum.ROOM_MAX_Y) + 0.5;
    let W = Math.round((v + I) / 2);
    let T = Math.round((w + C) / 2);
    let k = new FlashPoint(m.x - W, m.y - T);
    let S = d.scale / Math.sqrt(2);
    let V = S / 2;
    let z = new FlashMatrix();
    z.rotate((-(d.direction.x + 90) / 180) * Math.PI);
    k = this.transformPoint(z, k);
    k.y *= V / S;
    let X = b.width / 2 / S - 1;
    let Y = b.height / 2 / V - 1;
    let te = 0;
    let J = 0;
    let ce = 0;
    let Ue = 0;
    let me = d.getScreenPoint(new Vector3d(W, T, 2));
    if (me == null) return;
    me.x += Math.round(b.width / 2);
    me.y += Math.round(b.height / 2);
    if (p == null) {
      d.adjustLocation(new Vector3d(0, 0), 25);
      return;
    }
    p.offset(-s.screenOffsetX, -s.screenOffsetY);
    if (p.width <= 1 || p.height <= 1) {
      d.adjustLocation(new Vector3d(-30, -30), 25);
      return;
    }
    te = (p.left - me.x - d.scale * 0.25) / S;
    ce = (p.right - me.x + d.scale * 0.25) / S;
    J = (p.top - me.y - d.scale * 0.5) / V;
    Ue = (p.bottom - me.y + d.scale * 0.5) / V;
    let Ye = false;
    let Ct = false;
    let q = false;
    let pe = false;
    if (Math.round((ce - te) * S) < b.width) {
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
    if (Math.round((Ue - J) * V) < b.height) {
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
    k = this.transformPoint(this.invertMatrix(z), k);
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
    if (c.limitedLocationX && c.screenWd === _ && c.screenHt === u) {
      pr = 0;
    }
    if (c.limitedLocationY && c.screenWd === _ && c.screenHt === u) {
      Ae = 0;
      wr = 0;
    }
    b.right *= 1 - pr * 2;
    b.bottom *= 1 - (Ae + wr);
    if (b.right < 10) {
      b.right = 10;
    }
    if (b.bottom < 10) {
      b.bottom = 10;
    }
    if (Ae + wr > 0) {
      b.offset(-b.width / 2, -b.height * (wr / (Ae + wr)));
    } else {
      b.offset(-b.width / 2, -b.height / 2);
    }
    let na = d.getScreenPoint(m);
    if (na == null) return;
    na.x += s.screenOffsetX;
    na.y += s.screenOffsetY;
    m.z = l;
    m.x = Math.round(k.x * 2) / 2;
    m.y = Math.round(k.y * 2) / 2;
    if (c.location == null) {
      d.location = m;
      if (this.useOffsetScrolling) {
        c.initializeLocation(new Vector3d());
      } else {
        c.initializeLocation(m);
      }
    }
    let Ws = d.getScreenPoint(m);
    let Bo = new Vector3d();
    if (Ws != null) {
      Bo.x = Ws.x;
      Bo.y = Ws.y;
    }
    if (
      ((na.x < b.left || na.x > b.right) && !c.centeredLocX) ||
      ((na.y < b.top || na.y > b.bottom) && !c.centeredLocY) ||
      (q && !c.centeredLocX && c.screenWd !== _) ||
      (pe && !c.centeredLocY && c.screenHt !== u) ||
      c.roomWd !== p.width ||
      c.roomHt !== p.height ||
      c.screenWd !== _ ||
      c.screenHt !== u
    ) {
      c.limitedLocationX = Ye;
      c.limitedLocationY = Ct;
      c.target = this.useOffsetScrolling ? Bo : m;
    } else {
      if (!Ye) {
        c.limitedLocationX = false;
      }
      if (!Ct) {
        c.limitedLocationY = false;
      }
    }
    c.centeredLocX = q;
    c.centeredLocY = pe;
    c.screenWd = _;
    c.screenHt = u;
    c.scale = d.scale;
    c.geometryUpdateId = d.updateId;
    c.roomWd = p.width;
    c.roomHt = p.height;
    if (!this._sessionDataManager?.isRoomCameraFollowDisabled) {
      c.update(a, this.useOffsetScrolling ? 8 : 0.5);
    }
    if (this.useOffsetScrolling) {
      s.screenOffsetX = -c.location.x;
      s.screenOffsetY = -c.location.y;
    } else {
      d.adjustLocation(c.location, 25);
    }
  }
  getRoomCanvasRectangle(e, t) {
    let r = this.getRoomCanvas(e, t);
    return r != null ? new FlashRectangle(0, 0, r.width, r.height) : null;
  }
  getRoomCanvasScreenOffset(e, t = -1) {
    let r = this.getRoomCanvas(e, t === -1 ? this._activeRoomActiveCanvas : t);
    return r != null ? new FlashPoint(r.screenOffsetX, r.screenOffsetY) : null;
  }
  setRoomCanvasScreenOffset(e, t, r) {
    let a = this.getRoomCanvas(e, t);
    return a == null ? false : ((a.screenOffsetX = r.x), (a.screenOffsetY = r.y), true);
  }
  handleRoomDragging(e, t, r, a, s, o, d) {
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
        let l = this.getRoomInstanceData(this._activeRoomId)?.roomCamera;
        if (l != null) {
          if (this.useOffsetScrolling) {
            if (!l.isMoving) {
              l.centeredLocX = false;
              l.centeredLocY = false;
            }
            let b = this.getCanvasTransformScale(e);
            let _ = e.isFlipped ? -e.width : e.width;
            let u = e.isFlipped ? -e.height : e.height;
            let p = this._r1b909d374eebb5 === this._activeRoomId ? this._rbf2e031d928b45 : null;
            l.resetLocation(
              new Vector3d(
                -this.normalizeScreenOffsetForScale(e.screenOffsetX - (p?.x ?? 0), _, b),
                -this.normalizeScreenOffsetForScale(e.screenOffsetY - (p?.y ?? 0), u, b),
                0,
              ),
            );
          }
          if (this._roomDraggingAlwaysCenters) {
            l.reset();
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
          e.screenOffsetX += c;
          e.screenOffsetY += f;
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
  syncRoomCameraLocationToCanvasOffset(e, t) {
    if (!this.useOffsetScrolling || t == null || t.isFlipped) return;
    let a = this.getRoomInstanceData(e)?.roomCamera;
    a?.resetLocation(
      new Vector3d(
        -this.normalizeScreenOffsetForScale(t.screenOffsetX, t.width, t.scale),
        -this.normalizeScreenOffsetForScale(t.screenOffsetY, t.height, t.scale),
        0,
      ),
    );
  }
  getCanvasTransformScale(e) {
    return e.isFlipped ? -e.scale : e.scale;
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
  updateVariableFxStatus(e, t) {
    let r = t.isUserEntity
      ? RoomObjectCategoryEnum.OBJECT_CATEGORY_USER
      : RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    let a = this.getReadyRoomObject(e, t.entityId, r);
    if (a == null) {
      this.bufferVariableFxStatus(e, t.entityId, r, t);
      return;
    }
    this.removeBufferedVariableFxStatus(e, t.entityId, r, t.statusKey);
    RoomEngine.applyVariableFxStatus(a, t, t.isInitialize);
  }
  removeVariableFxStatus(e, t) {
    let r = t.isUserEntity
      ? RoomObjectCategoryEnum.OBJECT_CATEGORY_USER
      : RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    this.removeBufferedVariableFxStatus(e, t.entityId, r, t.configId + "|" + t.variableId);
    let a = this.getReadyRoomObject(e, t.entityId, r);
    a?.getEventHandler().processUpdateMessage(new RoomObjectVariableFxStatusRemoveMessage(t.configId, t.variableId));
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
  applyOrBufferWiredFurniTransparency(e, t, r, a) {
    let s = RoomEngine.getWiredFurniCategory(t);
    let o = RoomEngine.getWiredFurniObjectId(t);
    let d = this.getReadyRoomObject(e, o, s);
    if (d == null) {
      this._bufferedRoomObjectModelDataManager.setData(e, o, s, BufferedRoomObjectModelDataType.WIRED_TRANSPARENCY, r);
      return;
    }
    this._bufferedRoomObjectModelDataManager.removeData(e, o, s, BufferedRoomObjectModelDataType.WIRED_TRANSPARENCY);
    this.applyWiredFurniTransparency(d, r, a);
  }
  applyWiredFurniTransparency(e, t, r) {
    e.getEventHandler().processUpdateMessage(
      new RoomObjectFurnitureTransparencyUpdateMessage(t.transparency, t.allowClickThrough, t.easingMode, r),
    );
  }
  applyOrBufferWiredFurniHighlight(e, t, r, a) {
    let s = RoomEngine.getWiredFurniCategory(t);
    let o = RoomEngine.getWiredFurniObjectId(t);
    let d = this.getReadyRoomObject(e, o, s);
    if (d == null) {
      this._bufferedRoomObjectModelDataManager.setData(e, o, s, BufferedRoomObjectModelDataType.WIRED_HIGHLIGHT, r);
      return;
    }
    this._bufferedRoomObjectModelDataManager.removeData(e, o, s, BufferedRoomObjectModelDataType.WIRED_HIGHLIGHT);
    this.applyWiredFurniHighlight(d, r, a);
  }
  applyWiredFurniHighlight(e, t, r) {
    e.getEventHandler().processUpdateMessage(
      new RoomObjectFurnitureHighlightUpdateMessage(
        t.highlightType,
        t.strength,
        t.color,
        t.animationMode,
        t.easingMode,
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
  applyOrBufferWiredUserTransparency(e, t, r, a) {
    let s = RoomObjectCategoryEnum.OBJECT_CATEGORY_USER;
    let o = this.getReadyRoomObject(e, t, s);
    if (o == null) {
      this._bufferedRoomObjectModelDataManager.setData(e, t, s, BufferedRoomObjectModelDataType.WIRED_TRANSPARENCY, r);
      return;
    }
    this._bufferedRoomObjectModelDataManager.removeData(e, t, s, BufferedRoomObjectModelDataType.WIRED_TRANSPARENCY);
    this.applyWiredFurniTransparency(o, r, a);
  }
  applyOrBufferWiredUserHighlight(e, t, r, a) {
    let s = RoomObjectCategoryEnum.OBJECT_CATEGORY_USER;
    let o = this.getReadyRoomObject(e, t, s);
    if (o == null) {
      this._bufferedRoomObjectModelDataManager.setData(e, t, s, BufferedRoomObjectModelDataType.WIRED_HIGHLIGHT, r);
      return;
    }
    this._bufferedRoomObjectModelDataManager.removeData(e, t, s, BufferedRoomObjectModelDataType.WIRED_HIGHLIGHT);
    this.applyWiredFurniHighlight(o, r, a);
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
      let s = this.getReadyRoomObject(e, a, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
      if (s != null && this.applyFurnitureLabelOrRegion(s, null) === RoomEngine.LABEL_UPDATE_RESULT_LABEL_CHANGED) {
        this.dispatchFurnitureLabelUpdated(e, a);
      }
    }
  }
  applyOrBufferFurnitureLabelOrRegion(e, t) {
    let r =
      t instanceof FurnitureRegionData
        ? BufferedRoomObjectModelDataType.FURNITURE_REGION
        : BufferedRoomObjectModelDataType.FURNITURE_LABEL;
    let a =
      t instanceof FurnitureRegionData
        ? BufferedRoomObjectModelDataType.FURNITURE_LABEL
        : BufferedRoomObjectModelDataType.FURNITURE_REGION;
    this._bufferedRoomObjectModelDataManager.removeData(
      e,
      t.furnitureId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
      a,
    );
    let s = this.getReadyRoomObject(e, t.furnitureId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
    return s == null
      ? (this._bufferedRoomObjectModelDataManager.setData(
          e,
          t.furnitureId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
          r,
          t,
        ),
        RoomEngine.LABEL_UPDATE_RESULT_NONE)
      : (this._bufferedRoomObjectModelDataManager.removeData(
          e,
          t.furnitureId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
          r,
        ),
        this.applyFurnitureLabelOrRegion(s, t));
  }
  applyFurnitureLabelOrRegion(e, t) {
    let r = this._roomContentLoader.getLogicType(e.getType());
    let a = e.getModel();
    let s = TypeCast.as({
      value: a.getObject(RoomObjectVariableEnum.FURNITURE_LABEL_DATA),
      classType: FurnitureLabelData,
    });
    let o = TypeCast.as({
      value: a.getObject(RoomObjectVariableEnum.FURNITURE_REGION_DATA),
      classType: FurnitureRegionData,
    });
    if (t instanceof FurnitureRegionData) {
      if (r !== RoomObjectLogicEnum.FURNITURE_REGION)
        return r === RoomObjectLogicEnum.FURNITURE_LABEL && s != null
          ? (e.getEventHandler().processUpdateMessage(new RoomObjectFurnitureLabelUpdateMessage(null)),
            RoomEngine.LABEL_UPDATE_RESULT_LABEL_CHANGED)
          : RoomEngine.LABEL_UPDATE_RESULT_NONE;
      if (o == null || !o.equals(t)) {
        e.getEventHandler().processUpdateMessage(
          new RoomObjectFurnitureRegionUpdateMessage(
            t.title,
            t.description,
            t.xOffset,
            t.yOffset,
            t.minWidth,
            t.minHeight,
            t.color,
            t.areas,
          ),
        );
      }
    } else {
      if (t != null)
        return r !== RoomObjectLogicEnum.FURNITURE_LABEL
          ? (r === RoomObjectLogicEnum.FURNITURE_REGION &&
              o != null &&
              e.getEventHandler().processUpdateMessage(new RoomObjectFurnitureRegionUpdateMessage(null)),
            RoomEngine.LABEL_UPDATE_RESULT_APPLIED)
          : s == null || !s.equals(t)
            ? (e
                .getEventHandler()
                .processUpdateMessage(
                  new RoomObjectFurnitureLabelUpdateMessage(t.text, t.bubbleColor, t.visibility, t.alwaysOpen),
                ),
              RoomEngine.LABEL_UPDATE_RESULT_LABEL_CHANGED)
            : RoomEngine.LABEL_UPDATE_RESULT_APPLIED;
      if (r === RoomObjectLogicEnum.FURNITURE_LABEL) {
        if (s != null) {
          e.getEventHandler().processUpdateMessage(new RoomObjectFurnitureLabelUpdateMessage(null));
          return RoomEngine.LABEL_UPDATE_RESULT_LABEL_CHANGED;
        }
      } else if (r === RoomObjectLogicEnum.FURNITURE_REGION && o != null) {
        e.getEventHandler().processUpdateMessage(new RoomObjectFurnitureRegionUpdateMessage(null));
      }
    }
    return RoomEngine.LABEL_UPDATE_RESULT_NONE;
  }
  dispatchFurnitureLabelUpdated(e, t) {
    this.events?.dispatchEvent(
      new RoomEngineFurnitureLabelEvent(RoomEngineFurnitureLabelEvent.FURNITURE_LABEL_UPDATED, e, t),
    );
  }
  bufferVariableFxStatus(e, t, r, a) {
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
    if (s.hasKey(a.statusKey)) {
      s.replace(a.statusKey, a.clone());
    } else {
      s.add(a.statusKey, a.clone());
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
  static applyVariableFxStatus(e, t, r) {
    e.getEventHandler().processUpdateMessage(
      new RoomObjectVariableFxStatusUpdateMessage(
        t.configId,
        t.variableId,
        t.value,
        t.overrideMinValue,
        t.overrideMaxValue,
        t.extra,
        r,
      ),
    );
  }
  captureFurnitureLabelData(e) {
    if (e.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) return;
    let t = TypeCast.as({
      value: e.roomObject.getModel().getObject(RoomObjectVariableEnum.FURNITURE_LABEL_DATA),
      classType: FurnitureLabelData,
    });
    this.setCapturedRoomObjectModelData(e, BufferedRoomObjectModelDataType.FURNITURE_LABEL, t);
  }
  captureFurnitureRegionData(e) {
    if (e.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) return;
    let t = TypeCast.as({
      value: e.roomObject.getModel().getObject(RoomObjectVariableEnum.FURNITURE_REGION_DATA),
      classType: FurnitureRegionData,
    });
    this.setCapturedRoomObjectModelData(e, BufferedRoomObjectModelDataType.FURNITURE_REGION, t);
  }
  captureWiredFurnitureTransparencyData(e) {
    if (!RoomEngine.isFurnitureCategory(e.category) && e.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_USER)
      return;
    let t = TypeCast.as({
      value: e.roomObject.getModel().getObject(RoomObjectVariableEnum.FURNITURE_WIRED_TRANSPARENCY_DATA),
      classType: WiredFurnitureTransparencyData,
    });
    this.setCapturedRoomObjectModelData(e, BufferedRoomObjectModelDataType.WIRED_TRANSPARENCY, t);
  }
  captureWiredFurnitureHighlightData(e) {
    if (!RoomEngine.isFurnitureCategory(e.category) && e.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_USER)
      return;
    let t = TypeCast.as({
      value: e.roomObject.getModel().getObject(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_DATA),
      classType: WiredFurnitureHighlightData,
    });
    this.setCapturedRoomObjectModelData(e, BufferedRoomObjectModelDataType.WIRED_HIGHLIGHT, t);
  }
  captureVariableFxStatusData(e) {
    if (
      e.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE &&
      e.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_USER
    )
      return;
    let t = TypeCast.as({
      value: e.roomObject.getModel().getObject(RoomObjectVariableEnum.VARIABLE_FX_STATUSES),
      classType: VariableFxStatusModelData,
    });
    if (t == null || t.statusesByConfig == null) {
      this.setCapturedRoomObjectModelData(e, BufferedRoomObjectModelDataType.VARIABLE_FX_STATUS, null);
      return;
    }
    let r = new HabboMap();
    for (let a = 0; a < t.statusesByConfig.length; a++) {
      let s = t.statusesByConfig.getWithIndex(a);
      for (let o = 0; o < s.length; o++) {
        let d = s.getWithIndex(o);
        let c = d.configId + "|" + d.variableId;
        r.add(
          c,
          new VariableFxStatusUpdateData(
            c,
            true,
            e.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
            e.objectId,
            d.value,
            d.overrideMinValue,
            d.overrideMaxValue,
            d.extra.clone(),
          ),
        );
      }
    }
    if (r.length === 0) {
      r.dispose();
      this.setCapturedRoomObjectModelData(e, BufferedRoomObjectModelDataType.VARIABLE_FX_STATUS, null);
    } else {
      this.setCapturedRoomObjectModelData(e, BufferedRoomObjectModelDataType.VARIABLE_FX_STATUS, r);
    }
  }
  setCapturedRoomObjectModelData(e, t, r) {
    if (r == null) {
      this._bufferedRoomObjectModelDataManager.removeData(e.roomId, e.objectId, e.category, t);
    } else {
      this._bufferedRoomObjectModelDataManager.setData(e.roomId, e.objectId, e.category, t, r);
    }
  }
  restoreFurnitureLabelData(e) {
    if (
      e.dataType !== BufferedRoomObjectModelDataType.FURNITURE_LABEL ||
      e.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
    )
      return;
    let t = TypeCast.as({ value: e.data, classType: FurnitureLabelData });
    if (t != null) {
      if (this.applyFurnitureLabelOrRegion(e.roomObject, t) === RoomEngine.LABEL_UPDATE_RESULT_LABEL_CHANGED) {
        this.dispatchFurnitureLabelUpdated(e.roomId, e.objectId);
      }
      e.markRestored();
    }
  }
  restoreFurnitureRegionData(e) {
    if (
      e.dataType !== BufferedRoomObjectModelDataType.FURNITURE_REGION ||
      e.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
    )
      return;
    let t = TypeCast.as({ value: e.data, classType: FurnitureRegionData });
    if (t != null) {
      if (this.applyFurnitureLabelOrRegion(e.roomObject, t) === RoomEngine.LABEL_UPDATE_RESULT_LABEL_CHANGED) {
        this.dispatchFurnitureLabelUpdated(e.roomId, e.objectId);
      }
      e.markRestored();
    }
  }
  restoreWiredFurnitureTransparencyData(e) {
    if (
      e.dataType !== BufferedRoomObjectModelDataType.WIRED_TRANSPARENCY ||
      (!RoomEngine.isFurnitureCategory(e.category) && e.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_USER)
    )
      return;
    let t = TypeCast.as({ value: e.data, classType: WiredFurnitureTransparencyData });
    if (t != null) {
      this.applyWiredFurniTransparency(e.roomObject, t, true);
      e.markRestored();
    }
  }
  restoreWiredFurnitureHighlightData(e) {
    if (
      e.dataType !== BufferedRoomObjectModelDataType.WIRED_HIGHLIGHT ||
      (!RoomEngine.isFurnitureCategory(e.category) && e.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_USER)
    )
      return;
    let t = TypeCast.as({ value: e.data, classType: WiredFurnitureHighlightData });
    if (t != null) {
      this.applyWiredFurniHighlight(e.roomObject, t, true);
      e.markRestored();
    }
  }
  restoreVariableFxStatusData(e) {
    if (
      e.dataType !== BufferedRoomObjectModelDataType.VARIABLE_FX_STATUS ||
      (e.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE &&
        e.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_USER)
    )
      return;
    let t = TypeCast.as({ value: e.data, classType: HabboMap });
    if (t != null) {
      for (let r = 0; r < t.length; r++) RoomEngine.applyVariableFxStatus(e.roomObject, t.getWithIndex(r), true);
      e.markRestored();
    }
  }
  static isFurnitureCategory(e) {
    return (
      e === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE || e === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
    );
  }
  getReadyRoomObject(e, t, r) {
    let a = this.getExistingRoomObject(e, t, r);
    return RoomEngine.isReadyRoomObject(a) ? a : null;
  }
  getExistingRoomObject(e, t, r) {
    let a = this.getRoom(e);
    return a == null ? null : a.getObject(t, r);
  }
  static isReadyRoomObject(e) {
    return e != null && e.isInitialized() && e.getEventHandler() != null;
  }
  restoreBufferedRoomObjectModelData(e, t, r, a) {
    if (RoomEngine.isReadyRoomObject(a)) {
      this._bufferedRoomObjectModelDataManager.restoreObject(e, t, r, a);
    }
  }
  updateFurnitureColor(e, t, r, a, s) {
    for (let o of t) {
      let d = this.getObjectFurniture(e, o);
      if (d == null) continue;
      let c = d.getModel();
      let f = c.getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA);
      f.setProperty("r", String(r | 0));
      f.setProperty("g", String(a | 0));
      f.setProperty("b", String(s | 0));
      let l = new MapStuffData(f);
      l.uniqueSerialNumber = c.getNumber(RoomObjectVariableEnum.FURNITURE_UNIQUE_SERIAL_NUMBER);
      l.uniqueSeriesSize = c.getNumber(RoomObjectVariableEnum.FURNITURE_UNIQUE_EDITION_SIZE);
      this.updateObjectFurniture(e, o, null, null, d.getState(0), l);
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
    let a = this.getRoomCanvas(e, t);
    if (a == null) return;
    let s = r == null ? null : this.getRoomObject(e, r.id, r.category);
    let o =
      r?.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER &&
      s != null &&
      RoomObjectUserTypes.getVisualizationType(s.getType()) === RoomObjectUserTypes.USER;
    a.setHighlightedObject(s, o);
  }
  handleRoomCanvasMouseEvent(e, t, r, a, s, o, d, c) {
    if (
      !this._isRoomDragging &&
      ((this._mouseEventsDisabledAboveY > 0 && r < this._mouseEventsDisabledAboveY) ||
        (this._mouseEventsDisabledLeftToX > 0 && t < this._mouseEventsDisabledLeftToX) ||
        this.isMouseEventDisabledByRect(t, r))
    )
      return;
    let f = this.getRoomCanvas(this._activeRoomId, e);
    if (f == null) return;
    if (a === FlashMouseEvent.CLICK && o && s) {
      if (this._rcd3705bdcee63e && !this._rd923877991b759) return;
      this.events.dispatchEvent?.(new RoomEngineEvent(RoomEngineEvent._re358aef6c51284, this.activeRoomId));
      let _ = d ? f.scale >> 1 : f.scale < 1 ? 1 : f.scale << 1;
      this.setRoomCanvasScale(this.activeRoomId, this._activeRoomActiveCanvas, _, new FlashPoint(t, r));
      return;
    }
    let l = this.getOverlaySprite(f);
    let b = this.getOverlayIconSprite(l, RoomEngine.OBJECT_ICON_SPRITE);
    if (b != null) {
      let _ = b.getChildAt(0);
      let u = _?.bitmapData?.width ?? 0;
      let p = _?.bitmapData?.height ?? 0;
      b.x = t - u / 2;
      b.y = r - p / 2;
    }
    if (a === FlashMouseEvent.CLICK && this._areaSelectionManager?.finishSelecting() === true)
      this._areaSelectionManager.finishSelecting();
    else if (!this.handleRoomDragging(f, t, r, a, s, o, d) && !f.handleMouseEvent(t, r, a, s, o, d, c)) {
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
        let u = this.getRoomObject(
          this._activeRoomId,
          RoomEngine.OBJECT_ID_ROOM,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM,
        );
        if (u != null) {
          this._roomObjectEventHandler.handleRoomObjectEvent(new RoomObjectMouseEvent(_, u, "", s), this._activeRoomId);
        }
      }
    }
    this._activeRoomActiveCanvas = e;
    this._lastCanvasMouseX = t;
    this._lastCanvasMouseY = r;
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
    let o = this.getObjectWallItem(e, t);
    if (o != null) {
      let f = o.getModel();
      if (f != null && f.getNumber(RoomObjectVariableEnum.FURNITURE_USES_PLANE_MASK) > 0) {
        let l = f.getString(RoomObjectVariableEnum.FURNITURE_PLANE_MASK_TYPE);
        let b = o.getLocation();
        s = r
          ? new RoomObjectRoomMaskUpdateMessage(RoomObjectRoomMaskUpdateMessage.ADD_MASK, a, l, b)
          : new RoomObjectRoomMaskUpdateMessage(RoomObjectRoomMaskUpdateMessage.REMOVE_MASK, a);
      }
    } else s = new RoomObjectRoomMaskUpdateMessage(RoomObjectRoomMaskUpdateMessage.REMOVE_MASK, a);
    let c = this.getObjectRoom(e)?.getEventHandler() ?? null;
    if (c != null && s != null) {
      c.processUpdateMessage(s);
    }
  }
  getOverlaySprite(e) {
    return e == null ? null : e.displayObject?.getChildByName(RoomEngine.OVERLAY_CHILD_NAME);
  }
  addOverlayIconSprite(e, t, r) {
    if (e == null || r == null || this.getOverlayIconSprite(e, t) != null) return null;
    let a = new FlashSprite();
    a.name = t;
    a.mouseEnabled = false;
    let s = new Bitmap();
    s.bitmapData = r;
    a.addChild(s);
    e.addChild(a);
    return a;
  }
  removeOverlayIconSprite(e, t) {
    if (e == null) return false;
    for (let r = e.numChildren - 1; r >= 0; r--) {
      let a = e.getChildAt(r);
      if (a?.name === t) {
        e.removeChildAt(r);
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
  getOverlayIconSprite(e, t) {
    if (e == null) return null;
    for (let r = e.numChildren - 1; r >= 0; r--) {
      let a = e.getChildAt(r);
      if (a?.name === t) return a;
    }
    return null;
  }
  setObjectMoverIconSprite(e, t, r, a = null, s = null, o = -1, d = -1, c = null) {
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
          let u = new PetFigureData(a ?? "");
          f = this.getPetImage(u.typeId, u.paletteId, u.color, new Vector3d(180), 64, null, true, 0, u.customParts, c);
        } else f = this.getGenericRoomObjectImage(b, a ?? "", new Vector3d(180), 1, null, 0, null, s, o, d, c);
      } else f = this.getGenericRoomObjectImage(b, String(_), new Vector3d(), 1, null, 0, a, s, o, d, c);
    }
    if (f?.data == null) return;
    let l = this.getActiveRoomActiveCanvas();
    if (l != null) {
      let b = this.getOverlaySprite(l);
      this.removeOverlayIconSprite(b, RoomEngine.OBJECT_ICON_SPRITE);
      let _ = this.addOverlayIconSprite(b, RoomEngine.OBJECT_ICON_SPRITE, f.data);
      if (_ != null) {
        _.x = this._lastCanvasMouseX - f.data.width / 2;
        _.y = this._lastCanvasMouseY - f.data.height / 2;
      }
    }
  }
  setObjectMoverIconSpriteVisible(e) {
    let t = this.getActiveRoomActiveCanvas();
    if (t != null) {
      let r = this.getOverlayIconSprite(this.getOverlaySprite(t), RoomEngine.OBJECT_ICON_SPRITE);
      if (r != null) {
        r.visible = e;
      }
    }
    this._objectMoverIconSpriteVisible = e;
  }
  getObjectMoverIconSpriteVisible() {
    let e = this.getActiveRoomActiveCanvas();
    if (e != null) {
      let t = this.getOverlayIconSprite(this.getOverlaySprite(e), RoomEngine.OBJECT_ICON_SPRITE);
      if (t != null) return t.visible;
    }
    return false;
  }
  removeObjectMoverIconSprite() {
    let e = this.getActiveRoomActiveCanvas();
    if (e != null) {
      this.removeOverlayIconSprite(this.getOverlaySprite(e), RoomEngine.OBJECT_ICON_SPRITE);
    }
    this._objectMoverIconSpriteVisible = false;
  }
  getSelectedObjectData(e) {
    return this.getRoomInstanceData(e)?.selectedObject ?? null;
  }
  setSelectedObjectData(e, t) {
    let r = this.getRoomInstanceData(e);
    if (r != null) {
      r.selectedObject = t;
      if (t != null) {
        r.placedObject = null;
      }
    }
  }
  setPlacedObjectData(e, t) {
    let r = this.getRoomInstanceData(e);
    if (r != null) {
      r.placedObject = t;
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
  modifyRoomObjectDataWithMap(e, t, r, a) {
    return this._roomObjectEventHandler?.modifyRoomObjectData(this._activeRoomId, e, t, r, a) ?? false;
  }
  modifyRoomObjectData(e, t, r, a) {
    switch (t) {
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
        return this._roomObjectEventHandler?.modifyWallItemData(this._activeRoomId, e, r, a) ?? false;
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE: {
        let s = new HabboMap();
        s.add("color", r);
        s.add("data", a);
        return this.modifyRoomObjectDataWithMap(e, t, RoomObjectOperationEnum.OBJECT_SAVE_STUFF_DATA, s);
      }
    }
    return false;
  }
  deleteRoomObject(e, t) {
    return t === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
      ? (this._roomObjectEventHandler?.deleteWallItem(this._activeRoomId, e) ?? false)
      : this.modifyRoomObject(e, t, RoomObjectOperationEnum.OBJECT_PICKUP);
  }
  initializeRoomObjectInsert(e, t, r, a, s = null, o = null, d = -1, c = -1, f = null, l = false) {
    let b = this.getRoom(this._activeRoomId);
    return b == null || b.getNumber(RoomVariableEnum.ROOM_IS_PUBLIC) !== 0
      ? false
      : (this._roomObjectEventHandler?.initializeRoomObjectInsert(e, this._activeRoomId, t, r, a, s, o, d, c, f, l) ??
          false);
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
    d,
    c = Number.NaN,
    f = -1,
    l = 0,
    b = 0,
    _ = "",
    u = true,
    p = true,
    m = Number.NaN,
  ) {
    let v = this.getRoomInstanceData(e);
    return v == null
      ? false
      : (v.addFurnitureData(new FurnitureData(t, r, null, a, s, o, d, c, f, l, b, _, u, p, m)), true);
  }
  addObjectFurnitureByName(e, t, r, a, s, o, d, c = Number.NaN) {
    let f = this.getRoomInstanceData(e);
    return f == null ? false : (f.addFurnitureData(new FurnitureData(t, 0, r, a, s, o, d, c, 0)), true);
  }
  updateObjectFurniture(e, t, r, a, s, o, d = Number.NaN) {
    let c = this.getObjectFurniture(e, t);
    if (c == null) return false;
    let f = new RoomObjectUpdateMessage(r, a);
    let l = new RoomObjectDataUpdateMessage(s, o ?? new LegacyStuffData(), d);
    let b = c.getEventHandler();
    if (b != null) {
      b.processUpdateMessage(f);
      b.processUpdateMessage(l);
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
    let a = this.getObjectFurniture(e, t);
    let s = a?.getEventHandler() ?? null;
    return a == null || s == null
      ? false
      : (s.processUpdateMessage(new RoomObjectHeightUpdateMessage(null, null, r)), true);
  }
  updateObjectFurnitureLocation(e, t, r, a, s, o = Number.NaN, d = Number.NaN, c = Number.NaN) {
    let f = this.getObjectFurniture(e, t);
    let l = f?.getEventHandler() ?? null;
    return f == null || l == null
      ? false
      : (l.processUpdateMessage(new RoomObjectMoveUpdateMessage(r, s, a, o, s != null, false, d, c)), true);
  }
  updateObjectFurnitureExpiryTime(e, t, r) {
    let a = this.getObjectFurniture(e, t);
    return a == null
      ? false
      : (a.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIME, r),
        a.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIMESTAMP, getTimer()),
        true);
  }
  changeObjectState(e, t, r) {
    let a = this.getObject(this.getRoomIdentifier(e), t, r);
    let s = a?.getModelController() ?? null;
    if (a == null || s == null) return;
    let o = s.getNumber(RoomObjectVariableEnum.FURNITURE_AUTOMATIC_STATE_INDEX);
    o = Number.isNaN(o) ? 1 : o + 1;
    s.setNumber(RoomObjectVariableEnum.FURNITURE_AUTOMATIC_STATE_INDEX, o);
    let d = a.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT) ?? 0;
    let c = StuffDataFactory.getStuffDataWrapperForType(d);
    if (c == null) return;
    let f = a.getModel();
    if (f != null) {
      c.initializeFromRoomObjectModel(f);
      a.getEventHandler()?.processUpdateMessage(new RoomObjectDataUpdateMessage(o, c));
    }
  }
  changeObjectModelData(e, t, r, a, s) {
    let o = this.getObject(this.getRoomIdentifier(e), t, r);
    let d = o?.getEventHandler() ?? null;
    return o == null || d == null ? false : (d.processUpdateMessage(new RoomObjectModelDataUpdateMessage(a, s)), true);
  }
  disposeObjectFurniture(e, t, r = -1, a = false, s = false) {
    let o = this.getExistingRoomObject(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
    if (s) {
      if (RoomEngine.isReadyRoomObject(o)) {
        this._bufferedRoomObjectModelDataManager.captureObject(
          e,
          t,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
          o,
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
      let c = o;
      if (c != null) {
        let f = this.getRoomObjectScreenLocation(
          e,
          t,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
          this._activeRoomActiveCanvas,
        );
        if (f != null) {
          let l = c.getModel();
          if (l != null && !(l.getNumber(RoomObjectVariableEnum.FURNITURE_DISABLE_PICKING_ANIMATION) === 1)) {
            let _ = l.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
            let u = l.getString(RoomObjectVariableEnum.FURNITURE_EXTRAS);
            let p = l.getNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT);
            let m = StuffDataFactory.getStuffDataWrapperForType(p);
            let v = this.getFurnitureIcon(_, null, u, m)?.data ?? null;
            if (v != null && this._toolbar != null) {
              this._toolbar.createTransitionToIcon(HabboToolbarIconEnum.INVENTORY, v, f.x, f.y);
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
    let u = this.getRoomInstanceData(e);
    let p = new LegacyStuffData();
    p.setString(d);
    return u == null
      ? false
      : (u.addWallItemData(new FurnitureData(t, r, null, a, s, o, p, Number.NaN, b, c, f, l, true, _)), true);
  }
  updateObjectWallItem(e, t, r, a, s, o) {
    let d = this.getObjectWallItem(e, t);
    if (d == null) return false;
    let c = new RoomObjectUpdateMessage(r, a);
    let f = new LegacyStuffData();
    f.setString(o);
    let l = new RoomObjectDataUpdateMessage(s, f);
    let b = d.getEventHandler();
    if (b != null) {
      b.processUpdateMessage(c);
      b.processUpdateMessage(l);
    }
    this.updateObjectRoomWindow(e, t);
    return true;
  }
  updateObjectWallItemState(e, t, r, a) {
    let s = this.getObjectWallItem(e, t);
    let o = s?.getEventHandler() ?? null;
    if (s == null || o == null) return false;
    let d = new LegacyStuffData();
    d.setString(a);
    o.processUpdateMessage(new RoomObjectDataUpdateMessage(r, d));
    return true;
  }
  updateObjectWallItemData(e, t, r) {
    let a = this.getObjectWallItem(e, t);
    let s = a?.getEventHandler() ?? null;
    return a == null || s == null ? false : (s.processUpdateMessage(new RoomObjectItemDataUpdateMessage(r)), true);
  }
  updateObjectWallItemLocation(e, t, r, a = null, s = Number.NaN) {
    let o = this.getObjectWallItem(e, t);
    let d = o?.getEventHandler() ?? null;
    return o == null || d == null
      ? false
      : (d.processUpdateMessage(new RoomObjectMoveUpdateMessage(r, a, null, s, a != null)),
        this.updateObjectRoomWindow(e, t),
        true);
  }
  updateObjectWallItemExpiryTime(e, t, r) {
    let a = this.getObjectWallItem(e, t);
    return a == null
      ? false
      : (a.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIME, r),
        a.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIMESTAMP, getTimer()),
        true);
  }
  disposeObjectWallItem(e, t, r = -1, a = false) {
    let s = this.getExistingRoomObject(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
    if (a) {
      if (RoomEngine.isReadyRoomObject(s)) {
        this._bufferedRoomObjectModelDataManager.captureObject(
          e,
          t,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
          s,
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
      let d = s;
      if (d != null) {
        let c = d.getType();
        if (c.indexOf("post_it") === -1 && c.indexOf("external_image_wallitem") === -1) {
          let f = this.getRoomObjectScreenLocation(
            e,
            t,
            RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
            this._activeRoomActiveCanvas,
          );
          let l = d.getModel();
          if (l != null) {
            let b = l.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
            let _ = l.getString(RoomObjectVariableEnum.FURNITURE_DATA);
            let u = this.getWallItemIcon(b, null, _)?.data ?? null;
            if (this._toolbar != null && f != null) {
              this._toolbar.createTransitionToIcon(HabboToolbarIconEnum.INVENTORY, u, f.x, f.y);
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
    let f = this.createObjectUser(e, t, c ?? RoomObjectUserTypes.USER);
    if (f == null) return false;
    let l = f.getEventHandler();
    if (l != null) {
      let b = this.fixedUserLocation(e, r) ?? new Vector3d();
      l.processUpdateMessage(new RoomObjectAvatarUpdateMessage(b, null, a, s, false, 0));
      if (d != null) {
        l.processUpdateMessage(new RoomObjectAvatarFigureUpdateMessage(d));
      }
      if (c === RoomObjectUserTypes.USER && this.userIsBlocked(e, t)) {
        l.processUpdateMessage(new RoomObjectAvatarBlockedUpdateMessage(true));
      }
    }
    this.restoreBufferedRoomObjectModelData(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER, f);
    this.events.dispatchEvent?.(
      new RoomEngineObjectEvent(RoomEngineObjectEvent.ADDED, e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER),
    );
    return true;
  }
  addObjectSnowWar(e, t, r, a) {
    let s = "";
    if (a === RoomObjectCategoryEnum.SNOWBALL) {
      s = RoomObjectVisualizationEnum.SNOWBALL;
    } else {
      if (a === RoomObjectCategoryEnum.SNOW_SPLASH) {
        s = RoomObjectVisualizationEnum.SNOW_SPLASH;
      }
    }
    let o = this.createObjectSnowWar(e, t, s, a);
    return o == null
      ? false
      : (o.getEventHandler()?.processUpdateMessage(new RoomObjectUpdateMessage(r, o.getDirection() ?? new Vector3d())),
        true);
  }
  updateObjectUser(e, t, r, a, s = false, o = 0, d = null, c = Number.NaN, f = Number.NaN, l = false, b = Number.NaN) {
    let _ = this.getObjectUser(e, t);
    let u = _?.getEventHandler() ?? null;
    let p = _?.getModel() ?? null;
    if (_ == null || u == null || p == null) return false;
    let m = r ?? _.getLocation() ?? new Vector3d();
    let v = d ?? _.getDirection() ?? new Vector3d();
    if (Number.isNaN(c)) {
      c = p.getNumber(RoomObjectVariableEnum.HEAD_DIRECTION);
    }
    u.processUpdateMessage(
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
  updateObjectUserDir(e, t, r, a) {
    let s = this.getObjectUser(e, t);
    let o = s?.getEventHandler() ?? null;
    return s == null || o == null || s.getModel() == null
      ? false
      : (o.processUpdateMessage(new RoomObjectAvatarDirectionUpdateMessage(null, r, a)), true);
  }
  updateObjectUserOwnUserAvatar(e, t) {
    let r = this.getObjectUser(e, t);
    let a = r?.getEventHandler() ?? null;
    return r == null || a == null ? false : (a.processUpdateMessage(new RoomObjectAvatarOwnMessage()), true);
  }
  updateObjectUserFigure(e, t, r, a = null, s = null, o = false) {
    let d = this.getObjectUser(e, t);
    let c = d?.getEventHandler() ?? null;
    return d == null || c == null
      ? false
      : (c.processUpdateMessage(new RoomObjectAvatarFigureUpdateMessage(r, a, s, o)), true);
  }
  updateObjectUserBlocked(e, t, r) {
    let a = this.getObjectUser(e, t);
    let s = a?.getEventHandler() ?? null;
    return a == null || s == null ? false : (s.processUpdateMessage(new RoomObjectAvatarBlockedUpdateMessage(r)), true);
  }
  updateObjectUserFlatControl(e, t, r) {
    let a = this.getObjectUser(e, t);
    let s = a?.getEventHandler() ?? null;
    return a == null || s == null
      ? false
      : (s.processUpdateMessage(new RoomObjectAvatarFlatControlUpdateMessage(r ?? "")), true);
  }
  updateObjectUserPosture(e, t, r, a = "") {
    let s = this.getObjectUser(e, t);
    let o = s?.getEventHandler() ?? null;
    return s == null || o == null
      ? false
      : (o.processUpdateMessage(new RoomObjectAvatarPostureUpdateMessage(r, a)), true);
  }
  updateObjectUserGesture(e, t, r) {
    let a = this.getObjectUser(e, t);
    let s = a?.getEventHandler() ?? null;
    return a == null || s == null ? false : (s.processUpdateMessage(new RoomObjectAvatarGestureUpdateMessage(r)), true);
  }
  updateObjectPetGesture(e, t, r) {
    let a = this.getObjectUser(e, t);
    let s = a?.getEventHandler() ?? null;
    return a == null || s == null
      ? false
      : (s.processUpdateMessage(new RoomObjectAvatarPetGestureUpdateMessage(r)), true);
  }
  updateObjectUserEffect(e, t, r, a = 0) {
    let s = this.getObjectUser(e, t);
    let o = s?.getEventHandler() ?? null;
    return s == null || o == null
      ? false
      : (o.processUpdateMessage(new RoomObjectAvatarEffectUpdateMessage(r, a)), true);
  }
  updateObjectSnowWar(e, t, r, a) {
    let s = this.getObject(this.getRoomIdentifier(e), t, a);
    let o = s?.getEventHandler() ?? null;
    return s == null || o == null
      ? false
      : (o.processUpdateMessage(new RoomObjectUpdateMessage(r, s.getDirection() ?? new Vector3d())), true);
  }
  disposeObjectSnowWar(e, t, r) {
    this.disposeObject(e, t, r);
  }
  updateObjectUserAction(e, t, r, a, s = null) {
    let o = this.getObjectUser(e, t);
    let d = o?.getEventHandler() ?? null;
    if (o == null || d == null || this.userIsBlocked(e, t)) return false;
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
    return c == null ? false : (d.processUpdateMessage(c), true);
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
    let a = this.getRoomObject(this._activeRoomId, e, t)?.getMouseHandler();
    return a == null ? false : (a.useObject(), true);
  }
  getFurnitureIconUrl(e) {
    return "";
  }
  getFurnitureIcon(e, t, r = null, a = null, s = false) {
    return this.getFurnitureImage(e, new Vector3d(), 1, t, 0, r, -1, -1, a, s);
  }
  getWallItemIconUrl(e, t = null) {
    return "";
  }
  getWallItemIcon(e, t, r = null) {
    return this.getWallItemImage(e, new Vector3d(), 1, t, 0, r);
  }
  getFurnitureImage(e, t, r, a, s = 0, o = null, d = -1, c = -1, f = null, l = false) {
    let b = null;
    let _ = "";
    if (this._roomContentLoader != null) {
      b = this._roomContentLoader.getActiveObjectType(e);
      _ = String(this._roomContentLoader.getActiveObjectColorIndex(e));
    }
    return r === 1 && a != null && !l
      ? this.getGenericRoomObjectThumbnail(b, _, a, o, f)
      : this.getGenericRoomObjectImage(b, _, t, r, a, s, o, f, d, c);
  }
  getGenericRoomObjectThumbnail(e, t, r, a = null, s = null) {
    let o = new ImageResult();
    o.id = -1;
    if (!this._roomEngineInitialized || e == null) return o;
    let d = this._roomManager?.getRoom(RoomEngine.ROOM_TEMP_ID) ?? null;
    if (d == null && ((d = this._roomManager?.createRoom(RoomEngine.ROOM_TEMP_ID, null) ?? null), d == null)) return o;
    let c = this._thumbnailObjectIdBank?.reserveNumber() ?? -1;
    if (c < 0) return o;
    c += 1;
    o.id = c;
    let f = [e, t].join("_");
    if (!this.assets.hasAsset(f) && r != null) {
      let l = this._thumbnailCallbacks?.getValue(f) ?? null;
      if (l == null) {
        l = new AssetCallbackInfo(c);
        this._thumbnailCallbacks?.add(f, l);
        if (!this._roomContentLoader?.loadThumbnailContent(c, e, t, null)) {
          this._thumbnailCallbacks?.remove(f);
          this._thumbnailObjectIdBank?.freeNumber(c - 1);
          o.id = -1;
          return o;
        }
      } else {
        this._thumbnailObjectIdBank?.freeNumber(c - 1);
        o.id = l.id;
      }
      l.listeners.push(r);
    } else {
      let l = this.assets.getAssetByName(f);
      if (l != null && !l.disposed) {
        let b = l.content;
        try {
          if (b instanceof BitmapData && b.width > 0 && b.height > 0) {
            o.data = b.clone();
          }
        } catch {}
      }
      this._thumbnailObjectIdBank?.freeNumber(c - 1);
      o.id = 0;
    }
    return o;
  }
  getGenericRoomObjectImage(e, t, r, a, s, o = 0, d = null, c = null, f = -1, l = -1, b = null, _ = -1) {
    let u = new ImageResult();
    u.id = -1;
    if (!this._roomEngineInitialized || e == null) return u;
    let p = this._roomManager?.getRoom(RoomEngine.ROOM_TEMP_ID) ?? null;
    if (p == null && ((p = this._roomManager?.createRoom(RoomEngine.ROOM_TEMP_ID, null) ?? null), p == null)) return u;
    let m = this._imageObjectIdBank?.reserveNumber() ?? -1;
    let v = this.getRoomObjectCategory(e);
    if (m < 0) return u;
    m += 1;
    let w = p.createRoomObject(m, e, v);
    let I = w?.getModelController() ?? null;
    let C = w?.getEventHandler() ?? null;
    if (w == null || I == null || C == null) return u;
    switch (v) {
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
        I.setNumber(RoomObjectVariableEnum.FURNITURE_COLOR, Number.parseInt(t, 10));
        I.setString(RoomObjectVariableEnum.FURNITURE_EXTRAS, d ?? "");
        break;
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_USER:
        if (
          e === RoomObjectUserTypes.USER ||
          e === RoomObjectUserTypes.BOT ||
          e === RoomObjectUserTypes.RENTABLE_BOT ||
          e === RoomObjectUserTypes.PET
        )
          I.setString(RoomObjectVariableEnum.AVATAR_FIGURE, t);
        else {
          let k = new PetFigureData(t);
          I.setNumber(RoomObjectVariableEnum.PET_PALETTE_INDEX, k.paletteId);
          I.setNumber(RoomObjectVariableEnum.PET_COLOR, k.color);
          if (k.headOnly) {
            I.setNumber(RoomObjectVariableEnum.PET_HEAD_ONLY, 1);
          }
          if (k.hasCustomParts) {
            I.setNumberArray(RoomObjectVariableEnum.PET_CUSTOM_LAYER_IDS, k.customLayerIds);
            I.setNumberArray(RoomObjectVariableEnum.PET_CUSTOM_PART_IDS, k.customPartIds);
            I.setNumberArray(RoomObjectVariableEnum.PET_CUSTOM_PALETTE_IDS, k.customPaletteIds);
          }
          if (b != null) {
            I.setString(RoomObjectVariableEnum.AVATAR_POSTURE, b);
          }
        }
        break;
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM:
        this.initializeRoomForGettingImage(w, t);
        break;
    }
    w.setDirection(r);
    w.setState(f, 0);
    let W = w.getVisualization();
    if (W == null) {
      p.disposeObject(m, v);
      return u;
    }
    if (f > -1 || c != null) {
      let k =
        c != null && c.getLegacyString() !== ""
          ? new RoomObjectDataUpdateMessage(Number.parseInt(c.getLegacyString(), 10), c)
          : new RoomObjectDataUpdateMessage(f, c ?? new LegacyStuffData());
      C.processUpdateMessage(k);
    }
    let T = new RoomGeometry(a, new Vector3d(-135, 30, 0), new Vector3d(11, 11, 5));
    W.update(T, 0, true, false);
    if (l > 0) for (let k = 0; k < l; k++) W.update(T, 0, true, false);
    u.data = W.getImage(o, _);
    u.id = m;
    if (!this.isRoomContentTypeLoaded(e) && s != null) {
      this._imageCallbacks?.add(String(m), s);
      I.setNumber(RoomObjectVariableEnum.IMAGE_QUERY_SCALE, a, true);
    } else {
      p.disposeObject(m, v);
      this._imageObjectIdBank?.freeNumber(m - 1);
      u.id = 0;
    }
    T.dispose();
    return u;
  }
  getWallItemImage(e, t, r, a, s = 0, o = null, d = -1, c = -1) {
    let f = null;
    let l = "";
    if (this._roomContentLoader != null) {
      f = this._roomContentLoader.getWallItemType(e, o);
      l = String(this._roomContentLoader.getWallItemColorIndex(e));
    }
    return r === 1 && a != null
      ? this.getGenericRoomObjectThumbnail(f, l, a, o, null)
      : this.getGenericRoomObjectImage(f, l, t, r, a, s, o, null, d, c);
  }
  getPetImage(e, t, r, a, s, o, d = true, c = 0, f = null, l = null) {
    let b = `${e} ${t} ${r.toString(16)}`;
    if (!d) {
      b += " head";
    }
    if (f != null) {
      let u = f;
      b += ` ${u.length}`;
      for (let p of u) b += ` ${p.layerId} ${p.partId} ${p.paletteId}`;
    }
    let _ = this._roomContentLoader?.getPetType(e) ?? "";
    return this.getGenericRoomObjectImage(_, b, a, s, o, c, null, null, -1, -1, l);
  }
  getRoomImage(e, t, r, a, s, o = null) {
    let d = `${e ?? ""}
${t ?? ""}
${r ?? ""}
${o ?? ""}`;
    return this.getGenericRoomObjectImage(RoomEngine.OBJECT_TYPE_ROOM, d, new Vector3d(), a, s);
  }
  getRoomObjectImage(e, t, r, a, s, o, d = 0) {
    let c = null;
    let f = "";
    let l = null;
    let b = null;
    let _ = -1;
    let p = (this._roomManager?.getRoom(this.getRoomIdentifier(e)) ?? null)?.getObject(t, r) ?? null;
    let m = p?.getModel() ?? null;
    if (p != null && m != null)
      switch (((c = p.getType()), (_ = p.getId()), r)) {
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM: {
          f = String(m.getNumber(RoomObjectVariableEnum.FURNITURE_COLOR));
          l = m.getString(RoomObjectVariableEnum.FURNITURE_EXTRAS);
          let v = m.getNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT);
          if (v !== LegacyStuffData.FORMAT_KEY) {
            b = StuffDataFactory.getStuffDataWrapperForType(v);
            b?.initializeFromRoomObjectModel(m);
          }
          break;
        }
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_USER:
          f = m.getString(RoomObjectVariableEnum.AVATAR_FIGURE);
          break;
      }
    return this.getGenericRoomObjectImage(c, f, a, s, o, d, l, b, -1, -1, null, _);
  }
  initializeRoomForGettingImage(e, t) {
    if (t == null) return;
    let r = t.split(`
`);
    if (r.length < 3) return;
    let a = r[0] ?? "";
    let s = r[1] ?? "";
    let o = r[2] ?? "";
    let d = r[3] ?? null;
    let c = 6;
    let f = new RoomPlaneParser();
    f.initializeTileMap(c + 2, c + 2);
    for (let l = 1; l < 1 + c; l++) for (let b = 1; b < 1 + c; b++) f.setTileHeight(b, l, 0);
    f.wallHeight = c;
    f.initializeFromTileData();
    e.getEventHandler()?.initialize(f.getXML());
    e.getModelController()?.setString(RoomObjectVariableEnum.ROOM_FLOOR_TYPE, a);
    e.getModelController()?.setString(RoomObjectVariableEnum.ROOM_WALL_TYPE, s);
    e.getModelController()?.setString(RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE, o);
    if (d != null && d.length > 0) {
      e.getEventHandler()?.processUpdateMessage(
        new RoomObjectRoomMaskUpdateMessage(
          RoomObjectRoomMaskUpdateMessage.ADD_MASK,
          `${RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM}_1`,
          d,
          new Vector3d(2.5, 0.5, 2),
        ),
      );
    }
    f.dispose();
  }
  getRoomObjectBoundingRectangle(e, t, r, a) {
    let s = this.getRoomCanvasGeometry(e, a);
    if (s == null) return null;
    let o = this.getRoomObject(e, t, r);
    if (o == null) return null;
    let d = o?.getVisualization() ?? null;
    if (d == null) return null;
    let c = d?.boundingRectangle?.clone() ?? null;
    if (c == null) return null;
    let f = this.getRoomCanvas(e, a);
    if (f == null) return null;
    let l = o.getLocation();
    if (l == null) return null;
    let b = s.getScreenPoint(l);
    if (b == null) return null;
    let _ = this.getCanvasTransformScale(f);
    if (_ < 0) {
      c.left = (c.left + c.width) * _;
      c.top = (c.top + c.height) * _;
      c.width *= -_;
      c.height *= -_;
    } else {
      c.left *= _;
      c.top *= _;
      c.width *= _;
      c.height *= _;
    }
    b.x *= _;
    b.y *= _;
    c.offset(b.x, b.y);
    let u = f.isFlipped ? -f.width : f.width;
    let p = f.isFlipped ? -f.height : f.height;
    c.offset(u / 2 + f.screenOffsetX, p / 2 + f.screenOffsetY);
    return c;
  }
  getRoomObjectScreenLocation(e, t, r, a = -1) {
    if (a === -1) {
      a = this._activeRoomActiveCanvas;
    }
    let s = this.getRoomCanvasGeometry(e, a);
    if (s == null) return null;
    let o = this.getRoomObject(e, t, r);
    if (o == null) return null;
    let d = o.getLocation();
    if (d == null) return null;
    let c = s.getScreenPoint(d);
    let f = this.getRoomCanvas(e, a);
    if (c == null || f == null) return null;
    let l = this.getCanvasTransformScale(f);
    c.x *= l;
    c.y *= l;
    let b = f.isFlipped ? -f.width : f.width;
    let _ = f.isFlipped ? -f.height : f.height;
    c.offset(b / 2 + f.screenOffsetX, _ / 2 + f.screenOffsetY);
    return c;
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
    let t = this._roomSessionManager?.getSession(this._activeRoomId) ?? null;
    if (!(this._sessionDataManager == null || t == null)) {
      this.updateObjectUserEffect(this.activeRoomId, t.ownUserRoomId, e);
    }
  }
  setFpsCounterEnabled(e) {
    let t = this.getActiveRoomActiveCanvas();
    if (t != null) {
      t.fpsCounterEnabled = e;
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
    let s = this.getRoomCanvas(e, t);
    return s == null ? false : (s._r56e8971cbbb22f(r, a), true);
  }
  snapshotRoomCanvasToBitmap(e, t, r, a, s) {
    let o = this.getRoomCanvas(e, t)?.displayObject ?? null;
    return o == null ? false : (r.draw(o, a, null, null, null, s), true);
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
    let f = new SpriteDataCollector();
    let l = f.getFurniData(e, d, this, c);
    let b = f.getRenderingModifiersJson(this);
    let _ = f.getRoomPlanes(e, d, this, t);
    if (s) {
      d.resumeSpriteVisibilityChecking();
    }
    return r
      ? new RenderRoomThumbnailMessageComposer(
          _,
          l,
          b,
          this._activeRoomId,
          this._sessionDataManager?.topSecurityLevel ?? 0,
        )
      : new RenderRoomMessageComposer(_, l, b, this._activeRoomId, this._sessionDataManager?.topSecurityLevel ?? 0);
  }
  static createScreenShot() {
    let e = new Date();
    let t = __name((r, a = 2) => StringUtil.addLeftZeroPadding(String(r), a), "pad");
    return `${e.getFullYear()}-${t(e.getMonth() + 1)}-${t(e.getDate())} ${t(e.getHours())}-${t(e.getMinutes())}-${t(e.getSeconds())}.${t(e.getMilliseconds(), 3)}`;
  }
  static _r6f87e23ba85957(e, t) {
    let r = e._r64ed5dc848d7dc(4278190080, 0, false);
    if (t === 0 && r.width === e.width && r.height === e.height) return PNGEncoder.encode(e);
    let a = new BitmapData(Math.max(1, r.width), Math.max(1, r.height), true, t);
    try {
      a.copyPixels(e, r, new FlashPoint(), null, null, t !== 0);
      return PNGEncoder.encode(a);
    } finally {
      a.dispose();
    }
  }
  _rd39ae8a7ddd4b3(e, t, r, a = {}) {
    let s = this.getRoomCanvas(e, t);
    if (s == null) return;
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
    let v = s._re7e27d9e78529a(m ? 0 : f, l, (C) => {
      let W = C.getType();
      if (W === RoomEngine.OBJECT_TYPE_ROOM_HIGHLIGHTER || W === RoomEngine.OBJECT_TYPE_SELECTION_ARROW)
        return { visibility: "hidden" };
      let T = RoomObjectUserTypes.getVisualizationType(W) === RoomObjectUserTypes.USER;
      let k = T && C.getId() === _;
      let S = T ? b !== "noavatars" : b === "all" || b === "noavatars";
      if (b === "me") {
        S = k;
      } else {
        if (u && k) {
          S = false;
        }
      }
      let V = C.getVisualization();
      let z = V instanceof AvatarVisualization ? V : null;
      return {
        visibility: S ? "visible" : "bounds",
        _r64e603212ac23f: z?._rb49ae01c466f8d?.instanceId,
        _r6eafea6894072f: p ? z?._rbba2da77c47647?.instanceId : void 0,
        avatarImage: S ? z?._rd11e6b88400b14 : null,
        _r6e105883445000: V instanceof FurnitureVisualization ? V.filters : c,
      };
    });
    let w;
    try {
      w = m ? RoomEngine._r6f87e23ba85957(v, f) : PNGEncoder.encode(v);
    } finally {
      v.dispose();
    }
    let I = new FileReference();
    I.addEventListener(IOErrorEvent.IO_ERROR, (C) => {
      C instanceof IOErrorEvent;
    });
    try {
      I.save(w, d + o);
    } catch {
      I.save(w, "Habbo" + o);
    }
  }
  _r3e3c540f654139() {
    this._roomContentLoader?.purge();
  }
  get _rcd3705bdcee63e() {
    return this._r22b91abeb04239 !== -1 && this._r22b91abeb04239 === this._activeRoomId;
  }
  _r107a03737f1130(e, t, r = false, a = false, s = false, o = false) {
    if (!(!t && this._r22b91abeb04239 !== e)) {
      this._r22b91abeb04239 = t ? e : -1;
      this._r3c2a05bf81742c = r;
      this._rd923877991b759 = a;
      this.setClickSettings("cinematic.camera", t && !s, t && !o);
      this._isRoomDragging = false;
      this._roomDragStarted = false;
      if (!t) {
        this.getRoomCamera(e)?.reset();
      }
      this.events.dispatchEvent?.(new RoomEngineEvent(RoomEngineEvent._r9d043af42ab042, e));
    }
  }
  _rcc45fc0daf7b74(e, t, r = -1) {
    this.updateRoomCameras(-1);
    this._r1b909d374eebb5 = e;
    this._r68d13b3983b9ac = r === -1 ? this._activeRoomActiveCanvas : r;
    this._rbf2e031d928b45 = t.clone();
    this.updateRoomCameras(1);
  }
  updateRoomCameras(e) {
    let t = this._rbf2e031d928b45;
    if (t.x === 0 && t.y === 0) return;
    let r = this.getRoomCanvas(this._r1b909d374eebb5, this._r68d13b3983b9ac);
    if (r != null) {
      r.screenOffsetX += e * t.x;
      r.screenOffsetY += e * t.y;
    }
  }
  setMoveBlocked(e) {
    this._isMoveBlocked = e;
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
    let a = this.clickThroughUsers;
    let s = this.clickThroughFurni;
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
    if (!a && t) {
      this.removeButtonMouseCursorOwners(this._activeRoomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
    }
    if (!s && r) {
      this.removeButtonMouseCursorOwners(this._activeRoomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
      this.removeButtonMouseCursorOwners(this._activeRoomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
    }
  }
  requestRoomAdImage(e, t, r, a, s) {
    this._adManager?.loadRoomAdImage(e, t, r, a, s);
  }
  insertContentLibrary(e, t, r) {
    return this._roomContentLoader?.insertObjectContent(e, t, r) ?? false;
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
  requestMouseCursor(e, t, r) {
    let a = this.getRoomObjectCategory(r);
    switch (e) {
      case RoomObjectFurnitureActionEvent.CURSOR_REQUEST_BUTTON:
        if (this.isGameMode && a === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
          this._playerUnderCursor = t;
        }
        this.addButtonMouseCursorOwner(this._activeRoomId, a, t);
        break;
      default:
        if (this.isGameMode && a === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
          this._playerUnderCursor = -1;
        }
        this.removeButtonMouseCursorOwner(this._activeRoomId, a, t);
        break;
    }
  }
  addFloorHole(e, t) {
    if (t < 0) return;
    let r = this.getObjectRoom(e);
    let a = this.getObjectFurniture(e, t);
    let s = a?.getModel() ?? null;
    let o = r?.getEventHandler() ?? null;
    let d = a?.getLocation() ?? null;
    if (a == null || s == null || o == null || d == null) return;
    let c = Math.trunc(d.x);
    let f = Math.trunc(d.y);
    let l = Math.trunc(s.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X));
    let b = Math.trunc(s.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Y));
    o.processUpdateMessage(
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
      let f = this._badgeImageListeners.getValue(a) ?? [];
      f.push(new RoomObjectBadgeImageAssetListener(o, s));
      this._badgeImageListeners.setProperty(a, f);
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
      let l = this._furniIconImageListeners.getValue(f) ?? [];
      l.push(new RoomObjectFurniIconImageAssetListener(d));
      this._furniIconImageListeners.setProperty(f, l);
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
    let t = this.getRoomIdentifier(e);
    let r = this._roomInstanceDataMap.getValue(t) ?? null;
    if (r == null) {
      r = new RoomInstanceData(e);
      this._roomInstanceDataMap.add(t, r);
    }
    return r;
  }
  setFurniStackingHeightMap(e, t) {
    let r = this.getRoomInstanceData(e);
    if (r != null) {
      r.furniStackingHeightMap = t;
    }
  }
  getFurniStackingHeightMap(e) {
    return this.getRoomInstanceData(e)?.furniStackingHeightMap ?? null;
  }
  setWorldType(e, t) {
    let r = this.getRoomInstanceData(e);
    if (r != null) {
      r.worldType = t;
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
    let r = this.getRoomInstanceData(e)?.tileObjectMap;
    r?.populate(this.getRoomObjects(e, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE));
    this._roomObjectEventHandler?.recalibrateMovements?.(e);
  }
  setRoomObjectAlias(e, t) {
    this._roomContentLoader?.setRoomObjectAlias(e, t);
  }
  getPetTypeId(e) {
    return Number.parseInt(e.split(" ")[0] ?? "-1", 10);
  }
  addButtonMouseCursorOwner(e, t, r) {
    let a = this._roomSessionManager?.getSession(e) ?? null;
    if (
      (t !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE &&
        t !== RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) ||
      (a != null && a.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER)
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
    let r = this.getRoomInstanceData(e);
    if (r == null) return;
    let a = [];
    for (let s of r.mouseButtonCursorOwners ?? [])
      if (s.indexOf(`${t}_`) === 0) {
        a.push(s);
      }
    for (let s of a)
      if (r.removeButtonMouseCursorOwner(s)) {
        this._mouseCursorUpdate = true;
      }
  }
  addBadgeGraphicAssets(e, t, r = false) {
    let a = r ? this._sessionDataManager?.getGroupBadgeAssetName : this._sessionDataManager?.getBadgeImageAssetName;
    let s = r
      ? this._sessionDataManager?.getGroupBadgeSmallAssetName
      : this._sessionDataManager?.getBadgeImageSmallAssetName;
    let o = r ? this._sessionDataManager?.getGroupBadgeImage : this._sessionDataManager?.getBadgeImage;
    let d = r ? this._sessionDataManager?.getGroupBadgeSmallImage : this._sessionDataManager?.getBadgeSmallImage;
    let c = a?.call(this._sessionDataManager, t) ?? "";
    let f = o?.call(this._sessionDataManager, t) ?? null;
    if (c.length > 0 && f != null) {
      this._roomContentLoader?.addGraphicAsset(e.getType(), c, f, false);
    }
    let l = s?.call(this._sessionDataManager, t) ?? "";
    let b = d?.call(this._sessionDataManager, t) ?? null;
    if (l.length > 0 && b != null) {
      this._roomContentLoader?.addGraphicAsset(e.getType(), l, b, false);
    }
  }
  addFurniIconGraphicAssets(e, t, r, a) {
    let s = this._sessionDataManager?.getFurniIconImageAssetName(t, r, a) ?? "";
    let o = this._sessionDataManager?.getFurniIconImage(t, r, a) ?? null;
    if (s.length > 0 && o != null) {
      this._roomContentLoader?.addGraphicAsset(e.getType(), s, o, false);
    }
  }
  onBadgeLoaded = __name((e) => {
    let t = e;
    let r = this._badgeImageListeners?.getValue(t.badgeId) ?? null;
    if (r != null) {
      for (let a of r) {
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
    let a = this._furniIconImageListeners?.getValue(r) ?? null;
    if (a != null) {
      for (let s of a) {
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
    let t = this.getObjectRoom(e.roomId);
    if (t?.getEventHandler() == null) return;
    let r = t.getEventHandler();
    r?.processUpdateMessage(
      new RoomObjectRoomAdUpdateMessage(
        RoomObjectRoomAdUpdateMessage.ROOM_AD_ACTIVATE,
        String(RoomObjectVariableEnum.ROOM_AD_IMAGE_ASSET),
        e.clickUrl,
      ),
    );
  }, "showRoomAd");
  onRoomAdImageLoaded = __name((e) => {
    if (this.getObjectRoom(e.roomId) == null) return;
    let r = this.getObjectFurniture(e.roomId, e.objectId);
    if (r?.getEventHandler() == null) return;
    if (e.image != null) {
      this._roomContentLoader?.addGraphicAsset(r.getType(), e.imageUrl, e.image, true);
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
    let s = r.getEventHandler();
    if (a != null && s != null) {
      s.processUpdateMessage(a);
    }
  }, "onRoomAdImageLoaded");
  isRoomContentTypeLoaded(e) {
    return this._roomManager?.createRoomObjectManager(e) ?? false;
  }
  contentLoaded(e, t) {
    if (e == null) return;
    let r = this._roomManager?.getRoom(RoomEngine.ROOM_TEMP_ID) ?? null;
    if (r == null || this._roomContentLoader == null) return;
    let a = null;
    let s = 0;
    let o = this._roomContentLoader.getObjectCategory(e);
    let d = r.getObjectCount(o);
    for (let c = d - 1; c >= 0; c--) {
      let f = r.getObjectWithIndex(c, o);
      if (f == null || f.getModel() == null || f.getType() !== e) continue;
      let l = f.getId();
      let b = null;
      let _ = f.getVisualization();
      if (_ != null) {
        let p = f.getModel()?.getNumber(RoomObjectVariableEnum.IMAGE_QUERY_SCALE) ?? 0;
        if (a != null && s !== p) {
          a.dispose();
          a = null;
        }
        if (a == null) {
          s = p;
          a = new RoomGeometry(p, new Vector3d(-135, 30, 0), new Vector3d(11, 11, 5));
        }
        _.update(a, 0, true, false);
        b = _.image;
      }
      r.disposeObject(l, o);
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
    let a = this.getRoomId(e);
    if (r === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
      this.updateObjectRoomWindow(a, t);
    }
    let s = this.getRoomObject(a, t, r);
    let o = s?.getModel() ?? null;
    let d = s?.getEventHandler() ?? null;
    if (o != null && d != null) {
      let c = o.getNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT);
      if (!Number.isNaN(c)) {
        let f = StuffDataFactory.getStuffDataWrapperForType(c);
        f?.initializeFromRoomObjectModel(o);
        d.processUpdateMessage(new RoomObjectDataUpdateMessage(s?.getState(0) ?? 0, f ?? new LegacyStuffData()));
      }
      this.restoreBufferedRoomObjectModelData(a, t, r, s);
      this.events.dispatchEvent?.(new RoomEngineObjectEvent(RoomEngineObjectEvent.CONTENT_UPDATED, a, t, r));
    }
    if (e !== RoomEngine.ROOM_TEMP_ID && s != null) {
      this.addObjectToTileMap(a, s);
    }
  }
  objectsInitialized(e) {
    this.events.dispatchEvent?.(new RoomEngineEvent(RoomEngineEvent.ROOM_OBJECTS_INITIALIZED, this.getRoomId(e)));
  }
  getObject(e, t, r) {
    let a = this._roomManager?.getRoom(e) ?? null;
    if (a == null) return null;
    let s = a.getObject(t, r);
    if (s == null) {
      if (r === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
        this.addObjectFurnitureFromData(this.getRoomId(e), t, null);
        s = a.getObject(t, r);
      } else {
        if (r === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
          this.addObjectWallItemFromData(this.getRoomId(e), t, null);
          s = a.getObject(t, r);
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
    let e = getTimer();
    for (let t of this._roomInstanceDataMap?.getValues() ?? []) {
      let r;
      let a = false;
      let s = false;
      for (; (r = t.getFurnitureData()) != null;)
        if (
          ((a = this.addObjectFurnitureFromData(t.roomId, r.id, r)),
          !this._isGameMode && getTimer() - e >= RoomEngine.OBJECT_ADD_TIME_LIMIT_MS)
        ) {
          s = true;
          break;
        }
      for (; !s && (r = t.getWallItemData()) != null;)
        if (
          ((a = this.addObjectWallItemFromData(t.roomId, r.id, r)),
          !this._isGameMode && getTimer() - e >= RoomEngine.OBJECT_ADD_TIME_LIMIT_MS)
        ) {
          s = true;
          break;
        }
      if (a && this._isGameMode) {
        let o = this.getRoomIdentifier(t.roomId);
        let d = this._roomManager?.getRoom(o);
        if (d != null && !d.hasUninitializedObjects()) {
          this.objectsInitialized(o);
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
      let o = a?.getModelController() ?? null;
      o?.setNumber(RoomObjectVariableEnum.FURNITURE_INVISIBLE_LAYER, r);
    }
  }
  addObjectFurnitureFromData(e, t, r) {
    if (r == null) {
      r = this.getRoomInstanceData(e)?.getFurnitureDataWithId(t) ?? null;
    }
    if (r == null) return false;
    let a = false;
    let s = r.type;
    if (s == null) {
      s = this.getFurnitureType(r.typeId);
      a = true;
    }
    let o = this.getFurnitureColorIndex(r.typeId);
    let d = this.getRoomObjectAdURL(s);
    let c = this.createObjectFurniture(e, t, s ?? "");
    if (c == null) return false;
    let f = c.getModelController();
    if (f != null && a) {
      f.setNumber(RoomObjectVariableEnum.FURNITURE_COLOR, o, true);
      f.setNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID, r.typeId, true);
      f.setString(RoomObjectVariableEnum.FURNITURE_AD_URL, d, true);
      f.setNumber(RoomObjectVariableEnum.FURNITURE_REAL_ROOM_OBJECT, r.realRoomObject ? 1 : 0);
      f.setNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIME, r.expiryTime);
      f.setNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIMESTAMP, getTimer());
      f.setNumber(RoomObjectVariableEnum.FURNITURE_USAGE_POLICY, r.usagePolicy);
      f.setNumber(RoomObjectVariableEnum.FURNITURE_OWNER_ID, r.ownerId);
      f.setString(RoomObjectVariableEnum.FURNITURE_OWNER_NAME, r.ownerName);
      f.setNumber(RoomObjectVariableEnum.FURNITURE_EXTRA, r.extra);
    }
    if (
      !this.updateObjectFurniture(e, t, r.loc, r.dir, r.state, r.data, r.extra) ||
      (r.sizeZ >= 0 && !this.updateObjectFurnitureHeight(e, t, r.sizeZ))
    )
      return false;
    this.restoreBufferedRoomObjectModelData(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE, c);
    this.events.dispatchEvent?.(
      new RoomEngineObjectEvent(RoomEngineObjectEvent.ADDED, e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE),
    );
    let l = this.getPlacedObjectData(e);
    if (l != null && Math.abs(l.id) === t && l.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
      this.selectRoomObject(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
    }
    if (c.isInitialized() && r.synchronized) {
      this.addObjectToTileMap(e, c);
    }
    return true;
  }
  createObjectFurniture(e, t, r) {
    let a = this.createObject(this.getRoomIdentifier(e), t, r, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
    this.applyInvisibleFurniState(e, a);
    return a;
  }
  getObjectFurniture(e, t) {
    return this.getObject(this.getRoomIdentifier(e), t, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
  }
  addObjectWallItemFromData(e, t, r) {
    if (r == null) {
      r = this.getRoomInstanceData(e)?.getWallItemDataWithId(t) ?? null;
    }
    if (r == null) return false;
    let a = r.data?.getLegacyString() ?? "";
    let s = this.getWallItemType(r.typeId, a) ?? "";
    let o = this.getWallItemColorIndex(r.typeId);
    let d = this.getRoomObjectAdURL(s);
    let c = this.createObjectWallItem(e, t, s);
    if (c == null) return false;
    let f = c.getModelController();
    if (f != null) {
      f.setNumber(RoomObjectVariableEnum.FURNITURE_COLOR, o, false);
      f.setNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID, r.typeId, true);
      f.setString(RoomObjectVariableEnum.FURNITURE_AD_URL, d, true);
      f.setNumber(RoomObjectVariableEnum.FURNITURE_REAL_ROOM_OBJECT, r.realRoomObject ? 1 : 0);
      f.setNumber(RoomObjectVariableEnum.OBJECT_ACCURATE_Z_VALUE, 1, true);
      f.setNumber(RoomObjectVariableEnum.FURNITURE_USAGE_POLICY, r.usagePolicy);
      f.setNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIME, r.expiryTime);
      f.setNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIMESTAMP, getTimer());
      f.setNumber(RoomObjectVariableEnum.FURNITURE_OWNER_ID, r.ownerId);
      f.setString(RoomObjectVariableEnum.FURNITURE_OWNER_NAME, r.ownerName);
      f.setNumber(RoomObjectVariableEnum.FURNITURE_EXTRA, r.extra);
    }
    a = r.data?.getLegacyString() ?? "";
    if (!this.updateObjectWallItem(e, t, r.loc, r.dir, r.state, a)) return false;
    this.restoreBufferedRoomObjectModelData(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM, c);
    this.events.dispatchEvent?.(
      new RoomEngineObjectEvent(RoomEngineObjectEvent.ADDED, e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM),
    );
    let l = this.getPlacedObjectData(e);
    if (l != null && l.id === t && l.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
      this.selectRoomObject(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
    }
    return true;
  }
  createObjectWallItem(e, t, r) {
    let a = this.createObject(this.getRoomIdentifier(e), t, r, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
    this.applyInvisibleFurniState(e, a);
    return a;
  }
  applyInvisibleFurniState(e, t) {
    let r = t?.getModelController() ?? null;
    r?.setNumber(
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
  addObjectToTileMap(e, t) {
    this.getRoomInstanceData(e)?.tileObjectMap?.addRoomObject(t);
  }
  userIsBlocked(e, t) {
    let a = (this._roomSessionManager?.getSession(e) ?? null)?.userDataManager?.getUserDataByIndex(t) ?? null;
    return a != null && this._sessionDataManager?.isBlocked(a.webID) === true;
  }
  fixedUserLocation(e, t) {
    if (t == null) return null;
    let r = this.getFurniStackingHeightMap(e);
    let a = this.getLegacyGeometry(e);
    if (r == null || a == null) return t;
    let s = t.z;
    let o = r.getTileHeight(t.x, t.y);
    let d = a.getTileHeight(t.x, t.y);
    if (Math.abs(s - o) < 0.02 && Math.abs(o - d) < 0.02) {
      s = a.getFloorAltitude(t.x, t.y);
    }
    return new Vector3d(t.x, t.y, s);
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
    let a = this.getRoom(e);
    if (a != null && a.disposeObject(t, r)) {
      this.events.dispatchEvent?.(new RoomEngineObjectEvent(RoomEngineObjectEvent.REMOVED, e, t, r));
    }
  }
  roomObjectEventHandler(e) {
    if (!(e instanceof RoomObjectEvent) || this._roomObjectEventHandler == null) return;
    let t = this.getRoomObjectRoomIdentifier(e.object);
    if (t != null) {
      this._roomObjectEventHandler.handleRoomObjectEvent(e, this.getRoomId(t));
    }
  }
  getRoomObjectRoomIdentifier(e) {
    return e?.getModel()?.getString(RoomObjectVariableEnum.OBJECT_ROOM_ID) ?? null;
  }
  get cameraFollowDuration() {
    return 2e3;
  }
};
