var RoomDesktop = class RoomDesktop {
  constructor(e, t, r) {
    this._connection = r;
    this._roomSession = e;
    this._assets = t;
    this.checkInterrupts();
    this._roomColorTransitioner = new ColorTransitioner();
    this._roomBackgroundColorTransitioner = new ColorTransitioner(0, 0);
    this._r9465470edf2d2b = t == null ? null : new CinematicController(this, t);
  }
  static {
    __name(this, "RoomDesktop");
  }
  static WIDGET_STATE_UNDEFINED = -1;
  static REFERENCE_FRAME_MS = 1e3 / 60;
  static ROOM_ZOOM_EPSILON = 0.001;
  static ROOM_ZOOM_SCALES = [0.5, 1, 2, 4, 8, 16];
  static ROOM_ZOOM_SCROLL_COOLDOWN_MS = 400;
  static ZOOM_SCROLL_IMMEDIATE_DELTA = 1;
  _events = new EventDispatcherWrapper();
  _windowManager = null;
  _roomEngine = null;
  _roomWidgetFactory = null;
  _sessionDataManager = null;
  _roomSessionManager = null;
  _communicationManager = null;
  _avatarRenderManager = null;
  _friendList = null;
  _inventory = null;
  _toolbar = null;
  _navigator = null;
  _messenger = null;
  _habboGroupsManager = null;
  _avatarEditor = null;
  _catalog = null;
  _adManager = null;
  _localization = null;
  _habboHelp = null;
  _moderation = null;
  _config = null;
  _soundManager = null;
  _habboTracking = null;
  _wiredMenu = null;
  _userDefinedRoomEvents = null;
  _gameManager = null;
  _questEngine = null;
  _freeFlowChat = null;
  _assets;
  _roomSession;
  _canvasIds = [];
  _widgets = new HabboMap();
  _handlersByMessageType = new HabboMap();
  _handlersByEventType = new HabboMap();
  _updateListeners = [];
  _layoutManager = new DesktopLayoutManager();
  _resourcesLoaded = true;
  _roomViewerMode = null;
  _roomColorTransitioner = null;
  _roomColorValue = 16777215;
  _roomColor = false;
  _roomBackgroundColorTransitioner = null;
  _roomBackgroundColor = 0;
  _roomCanvasWrapper = null;
  _avatarDragRotation = null;
  _desktopStage = null;
  _hoveredChooserView = null;
  _avatarDragRotated = false;
  _canvasToolTip = null;
  _trackZooming = false;
  _zoomChangedMillis = 0;
  _pivot = null;
  _r9465470edf2d2b;
  _targetZoomScale = Number.NaN;
  _lastZoomScrollMillis = 0;
  _botSkillListUpdateEvent = null;
  _botForceOpenContextMenuEvent = null;
  get events() {
    return this._events;
  }
  get roomSession() {
    return this._roomSession;
  }
  get sessionDataManager() {
    return this._sessionDataManager;
  }
  get roomEngine() {
    return this._roomEngine;
  }
  get roomSessionManager() {
    return this._roomSessionManager;
  }
  get friendList() {
    return this._friendList;
  }
  get avatarRenderManager_() {
    return this._avatarRenderManager;
  }
  get inventory() {
    return this._inventory;
  }
  get toolbar() {
    return this._toolbar;
  }
  get roomWidgetFactory() {
    return this._roomWidgetFactory;
  }
  get navigator() {
    return this._navigator;
  }
  get habboGroupsManager() {
    return this._habboGroupsManager;
  }
  get communicationManager() {
    return this._communicationManager;
  }
  get avatarEditor() {
    return this._avatarEditor;
  }
  get catalog() {
    return this._catalog;
  }
  get localization() {
    return this._localization;
  }
  get habboHelp() {
    return this._habboHelp;
  }
  get config() {
    return this._config;
  }
  get soundManager() {
    return this._soundManager;
  }
  get messenger() {
    return this._messenger;
  }
  get moderation() {
    return this._moderation;
  }
  get windowManager() {
    return this._windowManager;
  }
  get habboTracking() {
    return this._habboTracking;
  }
  get gameManager() {
    return this._gameManager;
  }
  get questEngine() {
    return this._questEngine;
  }
  get freeFlowChat() {
    return this._freeFlowChat;
  }
  get wiredMenu() {
    return this._wiredMenu;
  }
  set wiredMenu(e) {
    this._wiredMenu = e;
  }
  get userDefinedRoomEvents() {
    return this._userDefinedRoomEvents;
  }
  get connection() {
    return this._connection;
  }
  get layoutManager() {
    return this._layoutManager;
  }
  get roomBackgroundColor() {
    return this._roomBackgroundColor;
  }
  set windowManager(e) {
    this._windowManager = e;
  }
  set roomEngine(e) {
    let t = this._roomEngine;
    if (t?.events != null) {
      t.events.removeEventListener?.(RoomContentLoadedEvent.CONTENT_LOAD_SUCCESS, this.onRoomContentLoaded);
      t.events.removeEventListener?.(RoomContentLoadedEvent.CONTENT_LOAD_FAILURE, this.onRoomContentLoaded);
      t.events.removeEventListener?.(RoomContentLoadedEvent.CONTENT_LOAD_CANCEL, this.onRoomContentLoaded);
    }
    this._roomEngine = e;
    let r = this._roomEngine;
    if (r?.events != null) {
      r.events.addEventListener?.(RoomContentLoadedEvent.CONTENT_LOAD_SUCCESS, this.onRoomContentLoaded);
      r.events.addEventListener?.(RoomContentLoadedEvent.CONTENT_LOAD_FAILURE, this.onRoomContentLoaded);
      r.events.addEventListener?.(RoomContentLoadedEvent.CONTENT_LOAD_CANCEL, this.onRoomContentLoaded);
    }
  }
  set roomWidgetFactory(e) {
    this._roomWidgetFactory = e;
  }
  set sessionDataManager(e) {
    this._sessionDataManager = e;
  }
  set roomSessionManager(e) {
    this._roomSessionManager = e;
    this.checkInterrupts();
  }
  set communicationManager(e) {
    this._communicationManager = e;
  }
  set friendList(e) {
    this._friendList = e;
  }
  set avatarRenderManager_(e) {
    this._avatarRenderManager = e;
  }
  set inventory(e) {
    this._inventory = e;
  }
  set toolbar(e) {
    let t = this._toolbar;
    t?.events.removeEventListener?.(HabboToolbarEvent.ZOOM_TOGGLE, this.onToolbarEvent);
    this._toolbar = e;
    let r = this._toolbar;
    r?.events.addEventListener?.(HabboToolbarEvent.ZOOM_TOGGLE, this.onToolbarEvent);
  }
  set navigator(e) {
    this._navigator = e;
  }
  set messenger(e) {
    this._messenger = e;
  }
  set habboGroupsManager(e) {
    this._habboGroupsManager = e;
  }
  set avatarEditor(e) {
    this._avatarEditor = e;
  }
  set catalog(e) {
    this._catalog = e;
  }
  set adManager(e) {
    this._adManager = e;
  }
  set localization(e) {
    this._localization = e;
  }
  set habboHelp(e) {
    this._habboHelp = e;
  }
  set moderation(e) {
    this._moderation = e;
  }
  set config(e) {
    this._config = e;
  }
  set soundManager(e) {
    this._soundManager = e;
  }
  set habboTracking(e) {
    this._habboTracking = e;
  }
  set userDefinedRoomEvents(e) {
    this._userDefinedRoomEvents = e;
  }
  set gameManager(e) {
    this._gameManager = e;
  }
  set questEngine(e) {
    this._questEngine = e;
  }
  set freeFlowChat(e) {
    this._freeFlowChat = e;
  }
  set layout(e) {
    this._layoutManager.setLayout(e, this._windowManager, this._config);
  }
  init() {
    if (this._roomEngine != null && this._roomSession != null) {
      this._roomViewerMode = [];
      if (this._roomViewerMode.length > 0) {
        this._resourcesLoaded = false;
        this.processEvent(new RoomWidgetLoadingBarUpdateEvent(RoomWidgetLoadingBarUpdateEvent.SHOW));
      }
    }
    if (this._communicationManager != null) {
      this._botSkillListUpdateEvent = this._communicationManager.addHabboConnectionMessageEvent(
        new BotSkillListUpdateEvent(this.onBotSkillListUpdateEvent),
      );
      this._botForceOpenContextMenuEvent = this._communicationManager.addHabboConnectionMessageEvent(
        new BotForceOpenContextMenuEvent(this.onBotForceOpenContextMenuEvent),
      );
    }
  }
  get visible() {
    return this._roomCanvasWrapper?.visible ?? true;
  }
  set visible(e) {
    if (this._roomCanvasWrapper != null) {
      this._roomCanvasWrapper.visible = e;
    }
  }
  requestInterstitial() {
    this._adManager?.showInterstitial?.();
  }
  get _r4c33e80c8e6698() {
    return this._r9465470edf2d2b?._r1aca1df93842e3 ?? false;
  }
  _rc366822b81495c() {
    return this._r9465470edf2d2b?._r7a39dd66504df3() ?? true;
  }
  _r6b58537781fc26() {
    this._targetZoomScale = Number.NaN;
  }
  dispose() {
    this._r9465470edf2d2b?.dispose();
    this._r9465470edf2d2b = null;
    this._desktopStage?.removeEventListener(FlashEvent.MOUSE_LEAVE, this.onDesktopStageMouseLeave);
    this._desktopStage?.removeEventListener(FlashMouseEvent.POINTER_CANCEL, this.onDesktopStageMouseLeave);
    this._desktopStage = null;
    this._avatarDragRotation = null;
    this.clearChooserHover();
    if (this._roomEngine != null && this._roomSession != null) {
      let r = this._roomEngine.getRoomCanvasGeometry(this._roomSession.roomId, this.getFirstCanvasId());
      if (r != null) {
        this.trackZooming(r.isZoomedIn(), false);
      }
    }
    if (this._roomEngine?.events != null) {
      this._roomEngine.events.removeEventListener?.(
        RoomContentLoadedEvent.CONTENT_LOAD_SUCCESS,
        this.onRoomContentLoaded,
      );
      this._roomEngine.events.removeEventListener?.(
        RoomContentLoadedEvent.CONTENT_LOAD_FAILURE,
        this.onRoomContentLoaded,
      );
      this._roomEngine.events.removeEventListener?.(
        RoomContentLoadedEvent.CONTENT_LOAD_CANCEL,
        this.onRoomContentLoaded,
      );
    }
    if (this._communicationManager != null) {
      if (this._botSkillListUpdateEvent != null) {
        this._communicationManager.removeHabboConnectionMessageEvent(this._botSkillListUpdateEvent);
        this._botSkillListUpdateEvent = null;
      }
      if (this._botForceOpenContextMenuEvent != null) {
        this._communicationManager.removeHabboConnectionMessageEvent(this._botForceOpenContextMenuEvent);
        this._botForceOpenContextMenuEvent = null;
      }
    }
    for (let r of this._canvasIds) this._windowManager?.removeWindow?.(`Room_Engine_Window_${r}`);
    let e = this._toolbar;
    e?.events.removeEventListener?.(HabboToolbarEvent.ZOOM_TOGGLE, this.onToolbarEvent);
    let t = [...this._widgets.getValues()];
    for (let r of t)
      if (r != null) {
        if (r.reusable) {
          if (r.widgetType != null) {
            this._layoutManager.removeWidgetWindow(r.widgetType, r.mainWindow);
          }
          r.release();
        } else {
          r.dispose();
        }
      }
    this._widgets.dispose();
    this._handlersByMessageType.dispose();
    this._handlersByEventType.dispose();
    this._wiredMenu = null;
    this._updateListeners = [];
    this._canvasIds = [];
    this._layoutManager.dispose();
    this._roomViewerMode = null;
    this._roomCanvasWrapper = null;
    this._canvasToolTip?.dispose();
    this._canvasToolTip = null;
    this._roomColorTransitioner = null;
    this._roomBackgroundColorTransitioner = null;
  }
  createWidget(e, t = false, r = null) {
    if (
      this._roomWidgetFactory == null ||
      this._widgets.getValue(e) != null ||
      (this._roomSession?.isGameSession && !this.isGameWidget(e))
    )
      return null;
    let a = e === RoomWidgetEnum.CHAT_INPUT_WIDGET;
    let s = null;
    if (r == null) {
      s = this.createWidgetHandler(e);
    } else {
      s = r?._widgetHandler ?? null;
    }
    if (s != null) {
      s.container = this;
      this.registerWidgetHandler(s);
    }
    let o = r ?? this._roomWidgetFactory.createWidget(e, s);
    return o == null
      ? null
      : ((o.messageListener = this),
        o instanceof ChooserWidgetBase && (o.itemHoverCallback = this.onChooserItemHovered),
        o.registerUpdateEvents(this._events),
        (o.reusable = t),
        (o.widgetType = e),
        this._widgets.add(e, o)
          ? (r?.reuse(this),
            this._layoutManager.addWidgetWindow(e, o.mainWindow),
            a &&
              this._events.dispatchEvent(
                new RoomWidgetRoomViewUpdateEvent(
                  RoomWidgetRoomViewUpdateEvent.ROOM_VIEW_SIZE_CHANGED,
                  this._layoutManager.roomViewRect,
                ),
              ),
            o)
          : (r == null ? o.dispose() : r.release(), null));
  }
  disposeWidget(e) {
    let t = this._widgets.remove(e);
    if (t != null) {
      this._layoutManager.removeWidgetWindow(e, t.mainWindow);
      t.dispose();
    }
  }
  getWidget(e) {
    return this._widgets.getValue(e) ?? null;
  }
  processWidgetMessage(e) {
    if (e.type === RoomWidgetZoomToggleMessage.ZOOM_TOGGLE) {
      this.toggleZoom();
    }
    let t = this._handlersByMessageType.getValue(e.type) ?? null;
    if (t == null) return null;
    for (let r of t) {
      let a = r.processWidgetMessage(e);
      if (a != null) return a;
    }
    return null;
  }
  processEvent(e) {
    if (e.type === RoomDesktopMouseZoomEnableEvent.ENABLED && this._roomCanvasWrapper != null) {
      this.checkAndEnableMouseZoomEvent(this._roomCanvasWrapper.getDisplayObject());
    }
    let t = this._handlersByEventType.getValue(e.type) ?? null;
    if (t != null)
      for (let r of t) {
        let a = true;
        if (
          e.type === RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET ||
          e.type === RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET
        ) {
          a = e.widget === r.type;
        }
        if (a) {
          r.processEvent(e);
        }
      }
  }
  furnitureLabelEventHandler(e) {
    if (!(e == null || RoomId.isRoomPreviewerId(e.roomId))) {
      this.events.dispatchEvent(
        new RoomWidgetFurnitureLabelUpdateEvent(
          RoomWidgetFurnitureLabelUpdateEvent.FURNITURE_LABEL_UPDATED,
          e.roomId,
          e.furnitureId,
        ),
      );
    }
  }
  roomObjectEventHandler(e) {
    let t = e;
    let r = null;
    let a = null;
    let s = null;
    switch (t.type) {
      case RoomEngineObjectEvent.SELECTED:
        if (!this.isFurnitureSelectionDisabled(t)) {
          r = new RoomWidgetRoomObjectUpdateEvent(
            RoomWidgetRoomObjectUpdateEvent.OBJECT_SELECTED,
            t.objectId,
            t.category,
            t.roomId,
            false,
            false,
            t.modifierKey,
          );
        }
        if (this._moderation != null && t.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
          let o = this._roomSession?.userDataManager.getUserDataByIndex(t.objectId) ?? null;
          if (o != null && o.type === RoomObjectTypeEnum.OBJECT_TYPE_USER) {
            this._moderation.userSelected(o.webID, o.name);
          }
        }
        break;
      case RoomEngineObjectEvent.ADDED:
        switch (t.category) {
          case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
          case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
            s = RoomWidgetRoomObjectUpdateEvent.FURNI_ADDED;
            break;
          case RoomObjectCategoryEnum.OBJECT_CATEGORY_USER:
            s = RoomWidgetRoomObjectUpdateEvent.USER_ADDED;
            break;
        }
        if (s != null) {
          r = new RoomWidgetRoomObjectUpdateEvent(s, t.objectId, t.category, t.roomId);
        }
        break;
      case RoomEngineObjectEvent.REMOVED:
        switch (t.category) {
          case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
          case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
            s = RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED;
            break;
          case RoomObjectCategoryEnum.OBJECT_CATEGORY_USER:
            s = RoomWidgetRoomObjectUpdateEvent.USER_REMOVED;
            break;
        }
        if (s != null) {
          r = new RoomWidgetRoomObjectUpdateEvent(s, t.objectId, t.category, t.roomId);
        }
        break;
      case RoomEngineObjectEvent.DESELECTED:
        r = new RoomWidgetRoomObjectUpdateEvent(
          RoomWidgetRoomObjectUpdateEvent.OBJECT_DESELECTED,
          t.objectId,
          t.category,
          t.roomId,
        );
        break;
      case RoomEngineObjectEvent.MOUSE_ENTER:
        r = new RoomWidgetRoomObjectUpdateEvent(
          RoomWidgetRoomObjectUpdateEvent.OBJECT_ROLL_OVER,
          t.objectId,
          t.category,
          t.roomId,
        );
        break;
      case RoomEngineObjectEvent.MOUSE_LEAVE:
        r = new RoomWidgetRoomObjectUpdateEvent(
          RoomWidgetRoomObjectUpdateEvent.OBJECT_ROLL_OUT,
          t.objectId,
          t.category,
          t.roomId,
        );
        break;
      case RoomEngineObjectEvent.PLACED: {
        let o = t;
        r = new RoomWidgetRoomObjectPlaceEvent(
          RoomWidgetRoomObjectPlaceEvent.OBJECT_PLACED,
          t.objectId,
          t.category,
          t.roomId,
          o.wallLocation,
          o.x,
          o.y,
          o.z,
          o.direction,
          o.placedInRoom,
          o.placedOnFloor,
          o.placedOnWall,
          o.instanceData,
          o.placementSource,
        );
        break;
      }
      case RoomEngineObjectEvent.REQUEST_MOVE:
        if (this.checkFurniManipulationRights(t.roomId, t.objectId, t.category)) {
          this._roomEngine?.modifyRoomObject(t.objectId, t.category, RoomObjectOperationEnum.OBJECT_MOVE);
        }
        break;
      case RoomEngineObjectEvent.REQUEST_ROTATE:
        if (this.checkFurniManipulationRights(t.roomId, t.objectId, t.category)) {
          this._roomEngine?.modifyRoomObject(t.objectId, t.category, RoomObjectOperationEnum.OBJECT_ROTATE_POSITIVE);
        }
        break;
      case RoomEngineObjectEvent.REQUEST_PICKUP:
        this._roomEngine?.modifyRoomObject(t.objectId, t.category, RoomObjectOperationEnum.OBJECT_PICKUP);
        break;
      case RoomEngineToWidgetEvent.REQUEST_CREDITFURNI:
        a = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_CREDITFURNI_WIDGET,
          t.objectId,
          t.category,
          t.roomId,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_STICKIE:
        a = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_STICKIE_WIDGET,
          t.objectId,
          t.category,
          t.roomId,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_PRESENT:
        a = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_PRESENT_WIDGET,
          t.objectId,
          t.category,
          t.roomId,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_TROPHY:
        a = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_TROPHY_WIDGET,
          t.objectId,
          t.category,
          t.roomId,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_TEASER:
        a = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_TEASER_WIDGET,
          t.objectId,
          t.category,
          t.roomId,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_ECOTRONBOX:
        a = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_ECOTRONBOX_WIDGET,
          t.objectId,
          t.category,
          t.roomId,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_DIMMER:
        a = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_DIMMER_WIDGET,
          t.objectId,
          t.category,
          t.roomId,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_PLACEHOLDER:
        a = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_PLACEHOLDER_WIDGET,
          t.objectId,
          t.category,
          t.roomId,
        );
        break;
      case RoomEngineRoomAdEvent.FURNI_CLICK:
      case RoomEngineRoomAdEvent.FURNI_DOUBLE_CLICK:
        this.handleRoomAdClick(t);
        break;
      case RoomEngineRoomAdEvent.TOOLTIP_SHOW:
      case RoomEngineRoomAdEvent.TOOLTIP_HIDE:
        this.handleRoomAdTooltip(t);
        break;
      case RoomEngineToWidgetEvent.REQUEST_CLOTHING_CHANGE:
        a = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_CLOTHING_CHANGE_WIDGET,
          t.objectId,
          t.category,
          t.roomId,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_PLAYLIST_EDITOR:
        a = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_PLAYLIST_EDITOR_WIDGET,
          t.objectId,
          t.category,
          t.roomId,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_ACHIEVEMENT_RESOLUTION_ENGRAVING:
        a = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_ACHIEVEMENT_RESOLUTION_ENGRAVING,
          t.objectId,
          t.category,
          t.roomId,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_BADGE_DISPLAY_ENGRAVING:
        a = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_BADGE_DISPLAY_ENGRAVING,
          t.objectId,
          t.category,
          t.roomId,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_ACHIEVEMENT_RESOLUTION_FAILED: {
        let o = this._roomEngine?.getRoomObject(t.roomId, t.objectId, t.category);
        if (o != null) {
          let d = o.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_OWNER_ID) ?? -1;
          let c = this._sessionDataManager?.userId ?? -1;
          if (d === c) {
            a = new RoomWidgetFurniToWidgetMessage(
              RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_ACHIEVEMENT_RESOLUTION_FAILED,
              t.objectId,
              t.category,
              t.roomId,
            );
          }
        }
        break;
      }
      default:
        this.processEvent(e);
        break;
    }
    if (a != null) {
      this.processWidgetMessage(a);
    }
    if (r != null) {
      this._events.dispatchEvent(r);
    }
  }
  roomEngineEventHandler(e) {
    let t = null;
    switch (e.type) {
      case RoomEngineEvent.ROOM_ENGINE_NORMAL_MODE:
        t = new RoomWidgetRoomEngineUpdateEvent(RoomWidgetRoomEngineUpdateEvent.NORMAL_MODE, e.roomId);
        break;
      case RoomEngineEvent.ROOM_ENGINE_GAME_MODE:
        t = new RoomWidgetRoomEngineUpdateEvent(RoomWidgetRoomEngineUpdateEvent.GAME_MODE, e.roomId);
        break;
    }
    if (t != null) {
      this._events.dispatchEvent(t);
    }
  }
  createRoomView(e) {
    let t = this._layoutManager.roomViewRect;
    if (
      t == null ||
      this._roomSession == null ||
      this._windowManager == null ||
      this._roomEngine == null ||
      this._canvasIds.indexOf(e) >= 0
    )
      return;
    let r = this._roomSession.isGameSession ? RoomGeometry.SCALE_ZOOMED_OUT : RoomGeometry.SCALE_ZOOMED_IN;
    let a = this._roomEngine.createRoomCanvas(this._roomSession.roomId, e, t.width, t.height, r);
    if (a == null) return;
    let s = this._roomEngine.getRoomCanvasGeometry(this._roomSession.roomId, e);
    if (s != null) {
      let b = this._roomEngine.getRoomNumberValue(this._roomSession.roomId, RoomVariableEnum.ROOM_MIN_X);
      let _ = this._roomEngine.getRoomNumberValue(this._roomSession.roomId, RoomVariableEnum.ROOM_MAX_X);
      let u = this._roomEngine.getRoomNumberValue(this._roomSession.roomId, RoomVariableEnum.ROOM_MIN_Y);
      let p = this._roomEngine.getRoomNumberValue(this._roomSession.roomId, RoomVariableEnum.ROOM_MAX_Y);
      if (!Number.isNaN(b) && !Number.isNaN(_) && !Number.isNaN(u) && !Number.isNaN(p)) {
        let v = (b + _) / 2 + 20 - 1;
        let w = (u + p) / 2 + 20 - 1;
        let I = Math.sqrt(800) * Math.tan((30 / 180) * Math.PI);
        s.location = new Vector3d(v, w, I);
      }
    }
    let o = this._assets?.getAssetByName("room_view_container_xml");
    if (o == null) return;
    let d = this._windowManager.buildFromXML(o.content);
    if (d == null) return;
    d.width = t.width;
    d.height = t.height;
    let c = d.findChildByName("room_canvas_wrapper");
    if (c == null) return;
    this._roomCanvasWrapper = c;
    c.setDisplayObject(a);
    this.checkAndEnableMouseZoomEvent(a);
    c.addEventListener(WindowMouseEvent.CLICK, this.canvasMouseHandler);
    c.addEventListener(WindowMouseEvent.RIGHT_CLICK, this.canvasMouseHandler);
    c.addEventListener(WindowMouseEvent.DOUBLE_CLICK, this.canvasMouseHandler);
    c.addEventListener(WindowMouseEvent.MOVE, this.canvasMouseHandler);
    c.addEventListener(WindowMouseEvent.DOWN, this.canvasMouseHandler);
    c.addEventListener(WindowMouseEvent.UP, this.canvasMouseHandler);
    c.addEventListener(WindowMouseEvent.UP_OUTSIDE, this.canvasMouseHandler);
    c.addEventListener(WindowMouseEvent.OUT, this.canvasMouseHandler);
    c.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onRoomViewResized);
    let f = d.findChildByName("colorizer_wrapper");
    if (f != null) {
      let b = new FlashSprite();
      b.mouseEnabled = false;
      b.blendMode = BlendMode.MULTIPLY;
      f.setDisplayObject(b);
      f.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.resizeColorizer);
      this.fillColorizer(f, this._roomColor ? 16777215 : this._roomColorValue);
    }
    let l = d.findChildByName("background_wrapper");
    if (l != null) {
      let b = new FlashSprite();
      b.mouseEnabled = false;
      l.setDisplayObject(b);
      l.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.resizeBackgroundColorizer);
      this.fillBackgroundColorizer(l);
    }
    if (this._roomSession.isSpectatorMode) {
      let b = this.getSpectatorModeVisualization();
      if (b != null) {
        b.width = d.width;
        b.height = d.height;
        d.addChild(b);
      }
    }
    this._layoutManager.addRoomView(d);
    this._canvasIds.push(e);
    this._r9465470edf2d2b?.initializeView(d, a);
    if (this._desktopStage == null) {
      this._desktopStage = a.stage;
      this._desktopStage?.addEventListener(FlashEvent.MOUSE_LEAVE, this.onDesktopStageMouseLeave);
      this._desktopStage?.addEventListener(FlashMouseEvent.POINTER_CANCEL, this.onDesktopStageMouseLeave);
    }
  }
  initCameraLocation(e) {
    if (this._roomEngine == null || this._roomSession == null) return;
    let t = this._roomEngine.getRoomNumberValue(this._roomSession.roomId, RoomVariableEnum.CAMERA_INIT_X);
    let r = this._roomEngine.getRoomNumberValue(this._roomSession.roomId, RoomVariableEnum.CAMERA_INIT_Y);
    let a = this._roomEngine.getRoomNumberValue(this._roomSession.roomId, RoomVariableEnum.CAMERA_INIT_Z);
    if (!Number.isNaN(t) && !Number.isNaN(r) && !Number.isNaN(a)) {
      let s = new Vector3d(t, r, a);
      this._roomEngine.runUpdate_();
      this._roomEngine.updateRoomCamera(this._roomSession.roomId, e, s, 1);
    }
  }
  enterAfterSpectate() {
    let e = this._layoutManager.getRoomView();
    if (e == null) return;
    let t = e.findChildByName("spectator_mode_container");
    if (t != null) {
      e.removeChild(t);
      t.dispose();
    }
  }
  setRoomViewColor(e, t, r = false) {
    this._roomColor = r;
    this._roomColorTransitioner?.startTransition(e, t, Date.now());
  }
  setRoomBackgroundColor(e, t, r) {
    this._roomBackgroundColorTransitioner?.startTransition(
      ColorConverter.hslToRGB(((e & 255) << 16) + ((t & 255) << 8) + (r & 255)),
      r,
      Date.now(),
    );
  }
  getFirstCanvasId() {
    return this._canvasIds.length > 0 ? this._canvasIds[0] : 0;
  }
  getRoomViewRect() {
    return this._layoutManager.roomViewRect;
  }
  getCurrentRoomCanvasZoomScale() {
    let e = this.getCurrentControllableRoomCanvasScale();
    return Number.isNaN(e) ? 1 : this.getNearestZoomScale(e);
  }
  canZoomRoomCanvas(e) {
    if (!this.canUseAnimatedRoomZoom() || e === 0) return false;
    let t = this.getCurrentRoomCanvasZoomScale();
    return Math.abs(this.getNextZoomScale(t, e) - t) > RoomDesktop.ROOM_ZOOM_EPSILON;
  }
  zoomRoomCanvas(e) {
    if (!this.canUseAnimatedRoomZoom() || e === 0) return;
    let t = this.getCurrentRoomCanvasZoomScale();
    let r = this.getNextZoomScale(t, e);
    if (!(Math.abs(r - t) <= RoomDesktop.ROOM_ZOOM_EPSILON)) {
      this.animateRoomCanvasScale(r);
    }
  }
  animateRoomCanvasScale(e, t = null) {
    if (!(!this._rc366822b81495c() || !this.canUseAnimatedRoomZoom() || Number.isNaN(e))) {
      this._targetZoomScale = this.clampRoomCanvasZoomScale(e);
      this._pivot = t;
    }
  }
  update(e = 0) {
    if (!Number.isNaN(this._targetZoomScale) && this._roomEngine != null && this._roomSession != null) {
      let t = this._roomEngine.getRoomCanvasScale(this._roomSession.roomId, this.getFirstCanvasId());
      let r = this.scaleToZoomAnimationValue(t);
      let a = this.scaleToZoomAnimationValue(this._targetZoomScale);
      let s = a - r;
      if (Math.abs(s) <= 0.01) {
        this._roomEngine.setRoomCanvasScale(
          this._roomSession.roomId,
          this.getFirstCanvasId(),
          this._targetZoomScale,
          this._pivot,
          null,
          false,
          true,
        );
        this._targetZoomScale = Number.NaN;
      } else {
        let o = this.getZoomAnimationStep(r, a, e);
        let d = r + (s < 0 ? -Math.min(o, -s) : Math.min(o, s));
        let c = this.zoomLevelToScale(d);
        this._roomEngine.setRoomCanvasScale(
          this._roomSession.roomId,
          this.getFirstCanvasId(),
          c,
          this._pivot,
          null,
          false,
          true,
        );
      }
    }
    for (let t of this._updateListeners) t.update();
    this._r9465470edf2d2b?.update(e);
    this.updateColor();
  }
  getWidgetState(e) {
    return this._widgets.getValue(e)?.state ?? RoomDesktop.WIDGET_STATE_UNDEFINED;
  }
  addUpdateListener(e) {
    if (this._updateListeners.indexOf(e) === -1) {
      this._updateListeners.push(e);
    }
  }
  removeUpdateListener(e) {
    let t = this._updateListeners.indexOf(e);
    if (t >= 0) {
      this._updateListeners.splice(t, 1);
    }
  }
  showGamePlayerName(e, t, r, a) {}
  mouseEventPositionHasInputEventWindow(e, t) {
    let r = "stageX" in e ? Number(e.stageX) : "clientX" in e ? Number(e.clientX) : 0;
    let a = "stageY" in e ? Number(e.stageY) : "clientY" in e ? Number(e.clientY) : 0;
    return hasOverlappingInputWindowsAtPoint(this._windowManager, r, a, t);
  }
  isOwnerOfFurniture(e) {
    let t = this._sessionDataManager?.userId ?? 0;
    return t > 0 && this.getFurnitureOwnerId(e) === t;
  }
  getFurnitureOwnerId(e) {
    return e?.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_OWNER_ID) ?? -1;
  }
  isOwnedByUser(e) {
    return (e?.ownerId ?? -1) === (this._sessionDataManager?.userId ?? -1);
  }
  trackZooming(e, t) {
    if (this._trackZooming) {
      let r = getTimer();
      let a = Math.round((r - this._zoomChangedMillis) / 1e3);
      if (this._habboTracking != null) {
        if (e) {
          if (t) {
            this._habboTracking.trackGoogle("zoomEvent", "out");
          }
          this._habboTracking.trackGoogle("zoomEnded", "in", a);
        } else {
          if (t) {
            this._habboTracking.trackGoogle("zoomEvent", "in");
          }
          this._habboTracking.trackGoogle("zoomEnded", "out", a);
        }
      }
      this._zoomChangedMillis = r;
    }
  }
  onToolbarEvent = __name((e) => {
    if (e.type === HabboToolbarEvent.ZOOM_TOGGLE) {
      this.toggleZoom();
    }
  }, "onToolbarEvent");
  canvasMouseHandler = __name((e) => {
    if (this._roomEngine == null || this._roomSession == null) return;
    let t = e;
    if (t == null) return;
    if (t.type === WindowMouseEvent.DOWN) {
      this.hideTransientSelectors();
    }
    let r = "";
    switch (t.type) {
      case WindowMouseEvent.CLICK:
        if (this._avatarDragRotated) return;
        r = FlashMouseEvent.CLICK;
        break;
      case WindowMouseEvent.RIGHT_CLICK:
        this.openFurniAreaMenu(t);
        return;
      case WindowMouseEvent.DOUBLE_CLICK:
        if (this._avatarDragRotated) return;
        r = FlashMouseEvent.DOUBLE_CLICK;
        break;
      case WindowMouseEvent.DOWN:
        this._avatarDragRotated = false;
        r = FlashMouseEvent.MOUSE_DOWN;
        break;
      case WindowMouseEvent.UP:
      case WindowMouseEvent.UP_OUTSIDE:
      case WindowMouseEvent.OUT:
        if (t.type === WindowMouseEvent.OUT && this._avatarDragRotation == null) return;
        r = FlashMouseEvent.MOUSE_UP;
        break;
      case WindowMouseEvent.MOVE:
        r = FlashMouseEvent.MOUSE_MOVE;
        break;
      default:
        return;
    }
    let a = t.target;
    if (a === t.target && a != null) {
      let s = new FlashPoint();
      a.getGlobalPosition(s);
      let o = t.stageX - s.x;
      let d = t.stageY - s.y;
      if (
        (this._avatarDragRotation != null || r === FlashMouseEvent.MOUSE_DOWN) &&
        this.handleAvatarDragRotation(t, new FlashPoint(o, d))
      )
        return;
      this._roomEngine.setActiveRoom(this._roomSession.roomId);
      this._roomEngine.handleRoomCanvasMouseEvent(
        this._canvasIds[0] ?? 0,
        o,
        d,
        r,
        t.altKey,
        t.ctrlKey,
        t.shiftKey,
        t.buttonDown,
      );
    }
    if (r === FlashMouseEvent.MOUSE_MOVE && this._canvasToolTip != null) {
      let s = new FlashPoint(t.stageX, t.stageY);
      s.offset(-this._canvasToolTip.width / 2, 15);
      this._canvasToolTip.setGlobalPosition(s);
    }
  }, "canvasMouseHandler");
  hideTransientSelectors() {
    let e = this.getWidget(RoomWidgetEnum.FURNI_CHOOSER);
    if (e instanceof FurniChooserWidget) {
      e.closeAreaMenu();
    }
    let t = this.getWidget(RoomWidgetEnum.CHAT_INPUT_WIDGET);
    if (t instanceof RoomChatInputWidget) {
      t.hideTransientSelectors();
    }
    this._messenger?.hideTransientSelectors();
  }
  handleAvatarDragRotation(e, t) {
    let r = this._roomEngine;
    let a = this._roomSession;
    if (r == null || a == null) return false;
    let s = RoomObjectCategoryEnum.OBJECT_CATEGORY_USER;
    let o = a.roomId;
    let d = a.ownUserRoomId;
    if (e.type === WindowMouseEvent.DOWN) {
      this._avatarDragRotation = null;
      if (
        a.isSpectatorMode ||
        a.isGameSession ||
        e.ctrlKey ||
        e.altKey ||
        e.shiftKey ||
        r.getSelectedObjectData(o) != null
      )
        return false;
      let b = r.getRoomObjectsAt(o, this.getFirstCanvasId(), t).find(({ category: v }) => v === s);
      let _ = b?.object.getModel();
      let u = _?.getString(RoomObjectVariableEnum.AVATAR_POSTURE);
      let p = _?.getNumber(RoomObjectVariableEnum.AVATAR_CAN_STAND_UP) === 1;
      let m = b?.object.getDirection();
      if (b?.object.getId() === d && m != null && (u === "std" || (u === "sit" && p))) {
        let v = _?.getNumber(RoomObjectVariableEnum.HEAD_DIRECTION) ?? m.x;
        this._avatarDragRotation = new AvatarDragRotation(t, getTimer(), m.x, v);
      }
      return false;
    }
    let c = this._avatarDragRotation;
    if (c == null) return false;
    if (e.type === WindowMouseEvent.MOVE && e.buttonDown) {
      let b = c.move(t, getTimer());
      if (c.cancelled) {
        this._avatarDragRotation = null;
      }
      return b != null
        ? ((this._avatarDragRotated = true), r.updateObjectUserDir(o, d, new Vector3d(b * 45), b * 45), true)
        : false;
    }
    let f = c.direction;
    let l = r.getRoomObject(o, d, s)?.getLocation();
    if (f != null && e.type === WindowMouseEvent.UP && l != null) {
      this._avatarDragRotation = null;
      let b = (f * Math.PI) / 4;
      this._connection?.send(
        new DragRotateAvatarMessageComposer(l.x + Math.round(Math.sin(b)), l.y - Math.round(Math.cos(b))),
      );
    } else this.cancelAvatarDragRotation();
    return false;
  }
  cancelAvatarDragRotation = __name(() => {
    let e = this._avatarDragRotation;
    this._avatarDragRotation = null;
    if (e?.direction != null && this._roomSession != null) {
      this._roomEngine?.updateObjectUserDir(
        this._roomSession.roomId,
        this._roomSession.ownUserRoomId,
        new Vector3d(e._startDirection),
        e._startHeadDirection,
      );
    }
  }, "cancelAvatarDragRotation");
  openFurniAreaMenu(e) {
    if (
      this._roomEngine == null ||
      this._roomSession == null ||
      this._roomCanvasWrapper == null ||
      this._roomEngine.getSelectedObjectData(this._roomSession.roomId) != null ||
      (this._config?.propertyExists("overlapping.furni.selector.desktop.enabled") &&
        !this._config.getBoolean("overlapping.furni.selector.desktop.enabled"))
    )
      return;
    let t = this.getWidget(RoomWidgetEnum.FURNI_CHOOSER);
    if (!(t instanceof FurniChooserWidget)) return;
    let r = this.getWidget(RoomWidgetEnum.USER_CHOOSER);
    let a = r instanceof RoomWidgetBase ? r._widgetHandler : null;
    let s = new FlashPoint(e.stageX, e.stageY);
    let o = s.clone();
    this._roomCanvasWrapper.convertPointFromGlobalToLocalSpace(o);
    let d = this.getFirstCanvasId();
    let c = this._roomEngine.getRoomCanvasGeometry(this._roomSession.roomId, d)?.scale ?? 64;
    let f = this._roomEngine.getRoomObjectsAt(this._roomSession.roomId, d, o, Math.round(c * 0.2));
    t.openAreaMenu(f, s, a instanceof UserChooserWidgetHandler ? a : null);
  }
  onChooserItemHovered = __name((e, t) => {
    if (!(t == null && e !== this._hoveredChooserView)) {
      if (t != null && e !== this._hoveredChooserView) {
        this.clearChooserHover();
      }
      this._hoveredChooserView = t == null ? null : e;
      if (this._roomSession != null) {
        this._roomEngine?.setHighlightedRoomObject(this._roomSession.roomId, this.getFirstCanvasId(), t);
      }
    }
  }, "onChooserItemHovered");
  onDesktopStageMouseLeave = __name(() => {
    this.cancelAvatarDragRotation();
    this.clearChooserHover();
  }, "onDesktopStageMouseLeave");
  clearChooserHover() {
    this._hoveredChooserView?.clearHover();
  }
  onRoomViewResized = __name((e) => {
    if (this._roomSession == null || this._roomEngine == null) return;
    let t = e.window;
    if (t != null) {
      this._roomEngine.modifyRoomCanvas(this._roomSession.roomId, this._canvasIds[0] ?? 0, t.width, t.height);
      this._r9465470edf2d2b?._r31068163e7e044(t.width, t.height);
      this._events.dispatchEvent(
        new RoomWidgetRoomViewUpdateEvent(RoomWidgetRoomViewUpdateEvent.ROOM_VIEW_SIZE_CHANGED, t.rectangle),
      );
    }
  }, "onRoomViewResized");
  resizeColorizer = __name((e) => {
    let t = e.target;
    if (t != null) {
      this.fillColorizer(t, this._roomColor ? 16777215 : this._roomColorValue);
    }
  }, "resizeColorizer");
  resizeBackgroundColorizer = __name((e) => {
    let t = e.target;
    if (t != null) {
      this.fillBackgroundColorizer(t);
    }
  }, "resizeBackgroundColorizer");
  checkAndEnableMouseZoomEvent(e) {
    e.removeEventListener(FlashMouseEvent.MOUSE_WHEEL, this.mouseWheelHandler);
    if (this._roomCanvasWrapper != null) {
      this._roomCanvasWrapper.removeEventListener(WindowMouseEvent.WHEEL, this.mouseWheelHandler);
      this._roomCanvasWrapper.addEventListener(WindowMouseEvent.WHEEL, this.mouseWheelHandler);
    }
  }
  mouseWheelHandler = __name((e) => {
    if (this.shouldRotateActiveFurnitureWithScroll(e)) {
      this._roomEngine?.rotateActiveObjectPreview(e.delta > 0);
      e.preventDefault();
      return;
    }
    if (e.ctrlKey && !e.altKey && !e.shiftKey) {
      if (this._roomSession?.isGameSession) {
        e.preventDefault();
        return;
      }
      if (e.delta === 0 || this._roomCanvasWrapper == null) return;
      let t = getTimer();
      let r = e.delta < 0 ? -1 : 1;
      if (!this.shouldProcessZoomScroll(e.delta, t)) {
        e.preventDefault();
        return;
      }
      let a = new FlashPoint();
      this._roomCanvasWrapper.getGlobalPosition(a);
      let s = Math.trunc(e.stageX - a.x);
      let o = Math.trunc(e.stageY - a.y);
      let d = this.getCurrentRoomCanvasZoomScale();
      let c = this.getNextZoomScale(d, r);
      if (Math.abs(c - d) <= RoomDesktop.ROOM_ZOOM_EPSILON) {
        e.preventDefault();
        return;
      }
      this._pivot = new FlashPoint(s, o);
      this.animateRoomCanvasScale(c, this._pivot);
      this.markZoomScroll(t);
      e.preventDefault();
    }
  }, "mouseWheelHandler");
  shouldProcessZoomScroll(e, t) {
    return Math.abs(e) >= RoomDesktop.ZOOM_SCROLL_IMMEDIATE_DELTA
      ? true
      : this._lastZoomScrollMillis <= 0 || t - this._lastZoomScrollMillis > RoomDesktop.ROOM_ZOOM_SCROLL_COOLDOWN_MS;
  }
  markZoomScroll(e) {
    this._lastZoomScrollMillis = e;
  }
  shouldRotateActiveFurnitureWithScroll(e) {
    if (
      this._roomEngine == null ||
      this._roomSession == null ||
      e == null ||
      e.delta === 0 ||
      e.ctrlKey ||
      e.altKey ||
      e.shiftKey
    )
      return false;
    let t = this._roomEngine.getSelectedObjectData(this._roomSession.roomId);
    return t == null || t.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
      ? false
      : t.operation === RoomObjectOperationEnum.OBJECT_MOVE || t.operation === RoomObjectOperationEnum.OBJECT_PLACE;
  }
  handleRoomAdClick(e) {
    if (this._roomEngine == null || this._roomSession == null || this._sessionDataManager == null) return;
    let t = this._roomEngine.getRoomObject(e.roomId, e.objectId, e.category);
    if (t == null) return;
    let a = t.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_AD_URL) ?? null;
    if (!(a == null || !a.startsWith("http")))
      switch (e.type) {
        case RoomEngineRoomAdEvent.FURNI_CLICK:
          if (
            (this._roomSession.roomControllerLevel ?? 0) >= RoomControllerLevelEnum.ROOM_CONTROLLER ||
            this._sessionDataManager.isAnyRoomController
          )
            return;
          HabboWebTools.openWebPage(a);
          break;
        case RoomEngineRoomAdEvent.FURNI_DOUBLE_CLICK:
          if (
            (this._roomSession.roomControllerLevel ?? 0) < RoomControllerLevelEnum.ROOM_CONTROLLER &&
            !this._sessionDataManager.isAnyRoomController
          )
            return;
          HabboWebTools.openWebPage(a);
          break;
      }
  }
  handleRoomAdTooltip(e) {
    if (!(this._roomEngine == null || this._windowManager == null))
      switch (e.type) {
        case RoomEngineRoomAdEvent.TOOLTIP_SHOW: {
          if (this._canvasToolTip != null) return;
          let t = this._roomEngine.getRoomObject(e.roomId, e.objectId, e.category);
          if (t == null) return;
          let r = this._localization?.getLocalization(`${t.getType()}.tooltip`, "${ads.roomad.tooltip}") ?? null;
          if (r == null) {
            let s = t.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_AD_URL) ?? null;
            if (s != null && s.startsWith("http")) {
              r = s;
            }
          }
          if (
            r == null ||
            ((this._canvasToolTip = this._windowManager.createWindow(
              "room_ad_tooltip",
              r,
              WindowType.WINDOW_TYPE_TOOLTIP,
              WindowStyle.WINDOW_STYLE_DEFAULT,
              WindowParam.WINDOW_PARAM_BOUND_TO_PARENT_RECT,
            )),
            this._canvasToolTip == null)
          )
            return;
          this._canvasToolTip.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, false);
          this._canvasToolTip.visible = true;
          this._canvasToolTip.center();
          break;
        }
        case RoomEngineRoomAdEvent.TOOLTIP_HIDE:
          this._canvasToolTip?.dispose();
          this._canvasToolTip = null;
          break;
      }
  }
  getSpectatorModeVisualization() {
    let e = this._assets?.getAssetByName("spectator_mode_xml");
    if (e == null || this._windowManager == null) return null;
    let t = this._windowManager.buildFromXML(e.content);
    return t == null
      ? null
      : (this.setBitmap(t.findChildByName("top_left"), "spec_top_left_png"),
        this.setBitmap(t.findChildByName("top_middle"), "spec_top_middle_png"),
        this.setBitmap(t.findChildByName("top_right"), "spec_top_right_png"),
        this.setBitmap(t.findChildByName("middle_left"), "spec_middle_left_png"),
        this.setBitmap(t.findChildByName("middle_right"), "spec_middle_right_png"),
        this.setBitmap(t.findChildByName("bottom_left"), "spec_bottom_left_png"),
        this.setBitmap(t.findChildByName("bottom_middle"), "spec_bottom_middle_png"),
        this.setBitmap(t.findChildByName("bottom_right"), "spec_bottom_right_png"),
        t);
  }
  setBitmap(e, t) {
    let r = e;
    if (r == null || this._assets == null) return;
    let s = this._assets.getAssetByName(t)?.content ?? null;
    if (s != null) {
      r.bitmap = s.clone();
    }
  }
  onBotSkillListUpdateEvent = __name((e) => {
    let t = e.getParser();
    if (this._roomSession != null) {
      let r = this._roomSession.userDataManager.getRentableBotUserData(t.botId);
      if (r != null) {
        r.botSkillData = t.skillList.concat();
      }
    }
    this._events.dispatchEvent(new RoomWidgetRentableBotSkillListUpdateEvent(t.botId, t.skillList));
  }, "onBotSkillListUpdateEvent");
  onBotForceOpenContextMenuEvent = __name((e) => {
    let t = e.getParser();
    this._events.dispatchEvent(new RoomWidgetRentableBotForceOpenContextMenuEvent(t.botId));
  }, "onBotForceOpenContextMenuEvent");
  createWidgetHandler(e) {
    switch (e) {
      case RoomWidgetEnum.INFOSTAND_WIDGET:
        return new InfoStandWidgetHandler(this._soundManager?.musicController ?? null);
      case RoomWidgetEnum.CHAT_INPUT_WIDGET:
        return new ChatInputWidgetHandler();
      case RoomWidgetEnum.ME_MENU_WIDGET:
        return new MeMenuWidgetHandler();
      case RoomWidgetEnum.FURNI_PLACEHOLDER_WIDGET:
        return new PlaceholderWidgetHandler();
      case RoomWidgetEnum.FURNI_CREDIT_WIDGET:
        return new FurnitureCreditWidgetHandler();
      case RoomWidgetEnum.FURNI_STICKIE_WIDGET:
        return new FurnitureStickieWidgetHandler();
      case RoomWidgetEnum.FURNI_PRESENT_WIDGET:
        return new FurniturePresentWidgetHandler();
      case RoomWidgetEnum.FURNI_TROPHY_WIDGET:
        return new FurnitureTrophyWidgetHandler();
      case RoomWidgetEnum.FURNITURE_LABEL:
        return new FurnitureLabelWidgetHandler();
      case RoomWidgetEnum.FURNI_ECOTRONBOX_WIDGET:
        return new FurnitureEcotronBoxWidgetHandler();
      case RoomWidgetEnum.FURNI_PET_PACKAGE_WIDGET:
        return new PetPackageFurniWidgetHandler();
      case RoomWidgetEnum.DOORBELL:
        return new DoorbellWidgetHandler();
      case RoomWidgetEnum.ROOM_QUEUE:
        return new RoomQueueWidgetHandler();
      case RoomWidgetEnum.LOADINGBAR:
        return new LoadingBarWidgetHandler();
      case RoomWidgetEnum.POLL:
        return new PollWidgetHandler();
      case RoomWidgetEnum.WORD_QUIZZ:
        return new WordQuizWidgetHandler();
      case RoomWidgetEnum.FURNI_CHOOSER:
        return new FurniChooserWidgetHandler();
      case RoomWidgetEnum.USER_CHOOSER:
        return new UserChooserWidgetHandler();
      case RoomWidgetEnum.DIMMER:
        return new FurnitureDimmerWidgetHandler();
      case RoomWidgetEnum.FRIEND_REQUEST:
        return new FriendRequestWidgetHandler();
      case RoomWidgetEnum.CLOTHING_CHANGE:
        return new FurnitureClothingChangeWidgetHandler();
      case RoomWidgetEnum.MANNEQUIN:
        return new MannequinWidgetHandler();
      case RoomWidgetEnum.CONVERSION_TRACKING:
        return new ConversionPointWidgetHandler();
      case RoomWidgetEnum.AVATAR_INFO:
        return new AvatarInfoWidgetHandler();
      case RoomWidgetEnum.PLAYLIST_EDITOR_WIDGET:
        return new PlayListEditorWidgetHandler();
      case RoomWidgetEnum.SPAMWALL_POSTIT_WIDGET:
        return new SpamWallPostItWidgetHandler();
      case RoomWidgetEnum.EFFECTS:
        return new EffectsWidgetHandler();
      case RoomWidgetEnum.FURNITURE_CONTEXT_MENU: {
        let t = new FurnitureContextMenuWidgetHandler();
        t.connection = this._connection;
        return t;
      }
      case RoomWidgetEnum.LOCATION_WIDGET:
        return new ObjectLocationRequestHandler();
      case RoomWidgetEnum.CAMERA:
        return new CameraWidgetHandler(this);
      case RoomWidgetEnum.ROOM_BACKGROUND_COLOR:
        return new FurnitureBackgroundColorWidgetHandler();
      case RoomWidgetEnum.AREA_HIDE:
        return new FurnitureAreaHideWidgetHandler();
      case RoomWidgetEnum.CUSTOM_USER_NOTIFICATION:
        return new CustomUserNotificationWidgetHandler();
      case RoomWidgetEnum.FURNI_ACHIEVEMENT_RESOLUTION_ENGRAVING:
        return new FurnitureBadgeDisplayWidgetHandler();
      case RoomWidgetEnum.FRIEND_FURNI_CONFIRM: {
        let t = new FriendFurniConfirmWidgetHandler();
        t.connection = this._connection;
        return t;
      }
      case RoomWidgetEnum.FRIEND_FURNI_ENGRAVING:
        return new FriendFurniEngravingWidgetHandler();
      case RoomWidgetEnum.HIGH_SCORE_DISPLAY:
        return new HighScoreFurniWidgetHandler();
      case RoomWidgetEnum.INTERNAL_LINK:
        return new FurnitureInternalLinkHandler();
      case RoomWidgetEnum.ROOM_LINK:
        return new FurnitureRoomLinkHandler();
      case RoomWidgetEnum.CUSTOM_STACK_HEIGHT:
        return new FurnitureCustomStackHeightWidgetHandler();
      case RoomWidgetEnum.RENTABLESPACE:
        return new FurnitureRentableSpaceWidgetHandler();
      case RoomWidgetEnum.YOUTUBE:
        return new FurnitureYoutubeDisplayWidgetHandler();
      case RoomWidgetEnum.VIMEO:
        return new FurnitureVimeoDisplayWidgetHandler();
      case RoomWidgetEnum.ROOM_TOOLS:
        return new RoomToolsWidgetHandler();
      case RoomWidgetEnum.EXTERNAL_IMAGE:
        return new ExternalImageWidgetHandler();
      case RoomWidgetEnum.UI_HELP_BUBBLE:
        return new UiHelpBubbleWidgetHandler();
      case RoomWidgetEnum.ROOM_THUMBNAIL_CAMERA:
        return new RoomThumbnailCameraWidgetHandler(this);
      case RoomWidgetEnum.CRAFTING:
        return new CraftingWidgetHandler(this);
      default:
        return null;
    }
  }
  registerWidgetHandler(e) {
    for (let r of e.getWidgetMessages() ?? []) {
      let a = this._handlersByMessageType.getValue(r) ?? [];
      if (!this._handlersByMessageType.hasKey(r)) {
        this._handlersByMessageType.add(r, a);
      }
      a.push(e);
    }
    let t = [...(e.getProcessedEvents() ?? [])];
    if (t.length > 0) {
      t.push(RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET, RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET);
    }
    for (let r of t) {
      let a = this._handlersByEventType.getValue(r) ?? [];
      if (!this._handlersByEventType.hasKey(r)) {
        this._handlersByEventType.add(r, a);
      }
      a.push(e);
    }
  }
  isGameWidget(e) {
    switch (e) {
      case RoomWidgetEnum.CHAT_INPUT_WIDGET:
      case RoomWidgetEnum.AVATAR_INFO:
      case RoomWidgetEnum.LOCATION_WIDGET:
        return true;
      default:
        return false;
    }
  }
  onRoomContentLoaded(e) {
    if (this._roomViewerMode == null || this._roomViewerMode.length === 0) return;
    let t = this._roomViewerMode.indexOf(e.contentType);
    if (t !== -1) {
      this._roomViewerMode.splice(t, 1);
    }
    if (this._roomViewerMode.length === 0) {
      this._resourcesLoaded = true;
      this.checkInterrupts();
    }
  }
  checkInterrupts() {
    return this._roomSessionManager != null && this._roomSession != null && this._resourcesLoaded
      ? (this._roomSessionManager.startSession(this._roomSession),
        this.processEvent(new RoomWidgetLoadingBarUpdateEvent(RoomWidgetLoadingBarUpdateEvent.HIDE)),
        true)
      : false;
  }
  checkFurniManipulationRights(e, t, r) {
    return (
      (this._roomSession?.roomControllerLevel ?? 0) >= RoomControllerLevelEnum.ROOM_CONTROLLER ||
      (this._sessionDataManager?.isAnyRoomController ?? false) ||
      this.isOwnerOfFurniture(this._roomEngine?.getRoomObject(e, t, r) ?? null) ||
      (this._roomEngine?.activeRoomHasFreeFurniMovementsMode ?? false)
    );
  }
  isFurnitureSelectionDisabled(e) {
    let t = false;
    let r = this.roomEngine?.getRoomObject(e.roomId, e.objectId, e.category) ?? null;
    if (r != null) {
      let a = r.getModel();
      if (a != null && a.getNumber(RoomObjectVariableEnum.FURNITURE_SELECTION_DISABLE) === 1) {
        t = true;
        if (this._sessionDataManager?.isAnyRoomController) {
          t = false;
        }
      }
    }
    return t;
  }
  toggleZoom() {
    if (
      this._rc366822b81495c() &&
      !(this._roomSession == null || this._roomSession.isGameSession || this._roomEngine == null)
    )
      if (this._roomEngine.getBoolean("zoom.enabled")) {
        let t = this.getCurrentRoomCanvasZoomScale() === 1 ? 0.5 : 1;
        this.animateRoomCanvasScale(t);
      } else {
        let e = this._roomEngine.getRoomCanvasGeometry(this._roomSession.roomId, this.getFirstCanvasId());
        if (e != null) {
          this.trackZooming(e.isZoomedIn(), true);
          e.performZoom();
        }
      }
  }
  getNextZoomScale(e, t) {
    if (Number.isNaN(e) || t === 0) return e;
    if (t > 0) {
      if (e >= RoomDesktop.ROOM_ZOOM_SCALES[RoomDesktop.ROOM_ZOOM_SCALES.length - 1] - RoomDesktop.ROOM_ZOOM_EPSILON)
        return e;
      for (let r = 0; r < RoomDesktop.ROOM_ZOOM_SCALES.length; r++) {
        let a = RoomDesktop.ROOM_ZOOM_SCALES[r];
        if (a > e + RoomDesktop.ROOM_ZOOM_EPSILON) return a;
      }
      return RoomDesktop.ROOM_ZOOM_SCALES[RoomDesktop.ROOM_ZOOM_SCALES.length - 1];
    }
    if (e <= RoomDesktop.ROOM_ZOOM_SCALES[0] + RoomDesktop.ROOM_ZOOM_EPSILON) return e;
    for (let r = RoomDesktop.ROOM_ZOOM_SCALES.length - 1; r >= 0; r--) {
      let a = RoomDesktop.ROOM_ZOOM_SCALES[r];
      if (a < e - RoomDesktop.ROOM_ZOOM_EPSILON) return a;
    }
    return RoomDesktop.ROOM_ZOOM_SCALES[0];
  }
  canUseAnimatedRoomZoom() {
    return (
      (this._r9465470edf2d2b?._r29f4509ffe27a1 ?? true) &&
      this._roomSession != null &&
      !this._roomSession.isGameSession &&
      this._roomEngine != null &&
      this._roomEngine != null &&
      this._roomEngine.getBoolean("zoom.enabled")
    );
  }
  getCurrentControllableRoomCanvasScale() {
    return !this.canUseAnimatedRoomZoom() || this._roomSession == null || this._roomEngine == null
      ? Number.NaN
      : Number.isNaN(this._targetZoomScale)
        ? this._roomEngine.getRoomCanvasScale(this._roomSession.roomId, this.getFirstCanvasId())
        : this._targetZoomScale;
  }
  clampRoomCanvasZoomScale(e) {
    return Math.max(
      RoomDesktop.ROOM_ZOOM_SCALES[0],
      Math.min(RoomDesktop.ROOM_ZOOM_SCALES[RoomDesktop.ROOM_ZOOM_SCALES.length - 1], e),
    );
  }
  getNearestZoomScale(e) {
    let t = RoomDesktop.ROOM_ZOOM_SCALES[0];
    let r = Math.abs(e - t);
    for (let a of RoomDesktop.ROOM_ZOOM_SCALES) {
      let s = Math.abs(e - a);
      if (s < r) {
        t = a;
        r = s;
      }
    }
    return t;
  }
  getZoomAnimationStep(e, t, r) {
    let a = Math.abs(t - e);
    let s = r > 0 ? Math.min(r, 50) : RoomDesktop.REFERENCE_FRAME_MS;
    return Math.min(a, (0.14 * s) / RoomDesktop.REFERENCE_FRAME_MS);
  }
  scaleToZoomAnimationValue(e) {
    return Math.log(e) / Math.LN2;
  }
  zoomLevelToScale(e) {
    return Math.pow(2, e);
  }
  updateColor() {
    let e = Date.now();
    let t = this._roomColorTransitioner?.updateColor(e) ?? false;
    let r = this._roomBackgroundColorTransitioner?.updateColor(e) ?? false;
    if (t && this._roomColorTransitioner != null) {
      this._roomColorValue = this._roomColorTransitioner.color;
      this.drawRoomColor();
    }
    if (r && this._roomBackgroundColorTransitioner != null) {
      this._roomBackgroundColor = this._roomBackgroundColorTransitioner.color;
    }
    if (t || r) {
      this.drawRoomBackgroundColor();
    }
  }
  drawRoomColor() {
    let e = this._layoutManager.getRoomView();
    if (e == null) return;
    let t = e.getChildByName("colorizer_wrapper");
    if (t != null) {
      this.fillColorizer(t, this._roomColor ? 16777215 : this._roomColorValue);
    }
    this._roomEngine?.setRoomCanvasColor(
      this._roomSession?.roomId ?? 0,
      this.getFirstCanvasId(),
      this._roomColor ? this._roomColorValue : 16777215,
    );
  }
  drawRoomBackgroundColor() {
    let e = this._layoutManager.getRoomView();
    if (e == null) return;
    let t = e.getChildByName("background_wrapper");
    if (t != null) {
      this.fillBackgroundColorizer(t);
    }
  }
  redrawColorizers() {
    let e = this._layoutManager.getRoomView();
    if (e == null) return;
    let t = e.getChildByName("colorizer_wrapper");
    let r = e.getChildByName("background_wrapper");
    if (t != null) {
      this.fillColorizer(t, this._roomColor ? 16777215 : this._roomColorValue);
    }
    if (r != null) {
      this.fillBackgroundColorizer(r);
    }
  }
  fillBackgroundColorizer(e) {
    let t = this._roomBackgroundColor;
    e.visible = t !== 0;
    let r = t;
    if (this._roomColor) {
      let a = this._roomColorValue;
      let s = Math.round((((t >> 16) & 255) * ((a >> 16) & 255)) / 255);
      let o = Math.round((((t >> 8) & 255) * ((a >> 8) & 255)) / 255);
      let d = Math.round(((t & 255) * (a & 255)) / 255);
      r = (s << 16) | (o << 8) | d;
    }
    this.fillColorizer(e, r);
  }
  fillColorizer(e, t) {
    let r = e.getDisplayObject();
    if (r != null) {
      r.graphics.clear();
      r.graphics.beginFill(t);
      r.graphics.drawRect(0, 0, e.width, e.height);
      r.graphics.endFill();
    }
  }
};
