var RoomDesktop = class RoomDesktop {
  constructor(roomSession, assets, connection) {
    this._connection = connection;
    this._roomSession = roomSession;
    this._assets = assets;
    this.checkInterrupts();
    this._roomColorTransitioner = new ColorTransitioner();
    this._roomBackgroundColorTransitioner = new ColorTransitioner(0, 0);
    this._r9465470edf2d2b = assets == null ? null : new CinematicController(this, assets);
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
  set wiredMenu(wiredMenu) {
    this._wiredMenu = wiredMenu;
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
  set windowManager(windowManager) {
    this._windowManager = windowManager;
  }
  set roomEngine(roomEngine) {
    let roomEngine2 = this._roomEngine;
    if (roomEngine2?.events != null) {
      roomEngine2.events.removeEventListener?.(RoomContentLoadedEvent.CONTENT_LOAD_SUCCESS, this.onRoomContentLoaded);
      roomEngine2.events.removeEventListener?.(RoomContentLoadedEvent.CONTENT_LOAD_FAILURE, this.onRoomContentLoaded);
      roomEngine2.events.removeEventListener?.(RoomContentLoadedEvent.CONTENT_LOAD_CANCEL, this.onRoomContentLoaded);
    }
    this._roomEngine = roomEngine;
    let roomEngine3 = this._roomEngine;
    if (roomEngine3?.events != null) {
      roomEngine3.events.addEventListener?.(RoomContentLoadedEvent.CONTENT_LOAD_SUCCESS, this.onRoomContentLoaded);
      roomEngine3.events.addEventListener?.(RoomContentLoadedEvent.CONTENT_LOAD_FAILURE, this.onRoomContentLoaded);
      roomEngine3.events.addEventListener?.(RoomContentLoadedEvent.CONTENT_LOAD_CANCEL, this.onRoomContentLoaded);
    }
  }
  set roomWidgetFactory(roomWidgetFactory) {
    this._roomWidgetFactory = roomWidgetFactory;
  }
  set sessionDataManager(sessionDataManager) {
    this._sessionDataManager = sessionDataManager;
  }
  set roomSessionManager(roomSessionManager) {
    this._roomSessionManager = roomSessionManager;
    this.checkInterrupts();
  }
  set communicationManager(communicationManager) {
    this._communicationManager = communicationManager;
  }
  set friendList(friendList) {
    this._friendList = friendList;
  }
  set avatarRenderManager_(avatarRenderManager) {
    this._avatarRenderManager = avatarRenderManager;
  }
  set inventory(inventory) {
    this._inventory = inventory;
  }
  set toolbar(toolbar) {
    let toolbar2 = this._toolbar;
    toolbar2?.events.removeEventListener?.(HabboToolbarEvent.ZOOM_TOGGLE, this.onToolbarEvent);
    this._toolbar = toolbar;
    let toolbar3 = this._toolbar;
    toolbar3?.events.addEventListener?.(HabboToolbarEvent.ZOOM_TOGGLE, this.onToolbarEvent);
  }
  set navigator(navigator) {
    this._navigator = navigator;
  }
  set messenger(messenger) {
    this._messenger = messenger;
  }
  set habboGroupsManager(habboGroupsManager) {
    this._habboGroupsManager = habboGroupsManager;
  }
  set avatarEditor(avatarEditor) {
    this._avatarEditor = avatarEditor;
  }
  set catalog(catalog) {
    this._catalog = catalog;
  }
  set adManager(adManager) {
    this._adManager = adManager;
  }
  set localization(localization) {
    this._localization = localization;
  }
  set habboHelp(habboHelp) {
    this._habboHelp = habboHelp;
  }
  set moderation(moderation) {
    this._moderation = moderation;
  }
  set config(config) {
    this._config = config;
  }
  set soundManager(soundManager) {
    this._soundManager = soundManager;
  }
  set habboTracking(habboTracking) {
    this._habboTracking = habboTracking;
  }
  set userDefinedRoomEvents(userDefinedRoomEvents) {
    this._userDefinedRoomEvents = userDefinedRoomEvents;
  }
  set gameManager(gameManager) {
    this._gameManager = gameManager;
  }
  set questEngine(questEngine) {
    this._questEngine = questEngine;
  }
  set freeFlowChat(freeFlowChat) {
    this._freeFlowChat = freeFlowChat;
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
      let roomCanvasGeometry = this._roomEngine.getRoomCanvasGeometry(
        this._roomSession.roomId,
        this.getFirstCanvasId(),
      );
      if (roomCanvasGeometry != null) {
        this.trackZooming(roomCanvasGeometry.isZoomedIn(), false);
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
    let toolbar = this._toolbar;
    toolbar?.events.removeEventListener?.(HabboToolbarEvent.ZOOM_TOGGLE, this.onToolbarEvent);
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
  createWidget(e, t = false, roomWidget = null) {
    if (
      this._roomWidgetFactory == null ||
      this._widgets.getValue(e) != null ||
      (this._roomSession?.isGameSession && !this.isGameWidget(e))
    )
      return null;
    let a = e === RoomWidgetEnum.CHAT_INPUT_WIDGET;
    let s = null;
    if (roomWidget == null) {
      s = this.createWidgetHandler(e);
    } else {
      s = roomWidget?._widgetHandler ?? null;
    }
    if (s != null) {
      s.container = this;
      this.registerWidgetHandler(s);
    }
    let o = roomWidget ?? this._roomWidgetFactory.createWidget(e, s);
    return o == null
      ? null
      : ((o.messageListener = this),
        o instanceof ChooserWidgetBase && (o.itemHoverCallback = this.onChooserItemHovered),
        o.registerUpdateEvents(this._events),
        (o.reusable = t),
        (o.widgetType = e),
        this._widgets.add(e, o)
          ? (roomWidget?.reuse(this),
            this._layoutManager.addWidgetWindow(e, o.mainWindow),
            a &&
              this._events.dispatchEvent(
                new RoomWidgetRoomViewUpdateEvent(
                  RoomWidgetRoomViewUpdateEvent.ROOM_VIEW_SIZE_CHANGED,
                  this._layoutManager.roomViewRect,
                ),
              ),
            o)
          : (roomWidget == null ? o.dispose() : roomWidget.release(), null));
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
  processWidgetMessage(roomWidgetMessage) {
    if (roomWidgetMessage.type === RoomWidgetZoomToggleMessage.ZOOM_TOGGLE) {
      this.toggleZoom();
    }
    let value = this._handlersByMessageType.getValue(roomWidgetMessage.type) ?? null;
    if (value == null) return null;
    for (let r of value) {
      let a = r.processWidgetMessage(roomWidgetMessage);
      if (a != null) return a;
    }
    return null;
  }
  processEvent(event) {
    if (event.type === RoomDesktopMouseZoomEnableEvent.ENABLED && this._roomCanvasWrapper != null) {
      this.checkAndEnableMouseZoomEvent(this._roomCanvasWrapper.getDisplayObject());
    }
    let value = this._handlersByEventType.getValue(event.type) ?? null;
    if (value != null)
      for (let r of value) {
        let a = true;
        if (
          event.type === RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET ||
          event.type === RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET
        ) {
          a = event.widget === r.type;
        }
        if (a) {
          r.processEvent(event);
        }
      }
  }
  furnitureLabelEventHandler(roomEngineFurnitureLabelEvent) {
    if (!(roomEngineFurnitureLabelEvent == null || RoomId.isRoomPreviewerId(roomEngineFurnitureLabelEvent.roomId))) {
      this.events.dispatchEvent(
        new RoomWidgetFurnitureLabelUpdateEvent(
          RoomWidgetFurnitureLabelUpdateEvent.FURNITURE_LABEL_UPDATED,
          roomEngineFurnitureLabelEvent.roomId,
          roomEngineFurnitureLabelEvent.furnitureId,
        ),
      );
    }
  }
  roomObjectEventHandler(roomEngineObjectEvent) {
    let t = roomEngineObjectEvent;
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
          let userDataByIndex = this._roomSession?.userDataManager.getUserDataByIndex(t.objectId) ?? null;
          if (userDataByIndex != null && userDataByIndex.type === RoomObjectTypeEnum.OBJECT_TYPE_USER) {
            this._moderation.userSelected(userDataByIndex.webID, userDataByIndex.name);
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
        let roomObject = this._roomEngine?.getRoomObject(t.roomId, t.objectId, t.category);
        if (roomObject != null) {
          let number = roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_OWNER_ID) ?? -1;
          let userId = this._sessionDataManager?.userId ?? -1;
          if (number === userId) {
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
        this.processEvent(roomEngineObjectEvent);
        break;
    }
    if (a != null) {
      this.processWidgetMessage(a);
    }
    if (r != null) {
      this._events.dispatchEvent(r);
    }
  }
  roomEngineEventHandler(roomEngineEvent) {
    let t = null;
    switch (roomEngineEvent.type) {
      case RoomEngineEvent.ROOM_ENGINE_NORMAL_MODE:
        t = new RoomWidgetRoomEngineUpdateEvent(RoomWidgetRoomEngineUpdateEvent.NORMAL_MODE, roomEngineEvent.roomId);
        break;
      case RoomEngineEvent.ROOM_ENGINE_GAME_MODE:
        t = new RoomWidgetRoomEngineUpdateEvent(RoomWidgetRoomEngineUpdateEvent.GAME_MODE, roomEngineEvent.roomId);
        break;
    }
    if (t != null) {
      this._events.dispatchEvent(t);
    }
  }
  createRoomView(e) {
    let roomViewRect = this._layoutManager.roomViewRect;
    if (
      roomViewRect == null ||
      this._roomSession == null ||
      this._windowManager == null ||
      this._roomEngine == null ||
      this._canvasIds.indexOf(e) >= 0
    )
      return;
    let r = this._roomSession.isGameSession ? RoomGeometry.SCALE_ZOOMED_OUT : RoomGeometry.SCALE_ZOOMED_IN;
    let roomCanvas = this._roomEngine.createRoomCanvas(
      this._roomSession.roomId,
      e,
      roomViewRect.width,
      roomViewRect.height,
      r,
    );
    if (roomCanvas == null) return;
    let roomCanvasGeometry = this._roomEngine.getRoomCanvasGeometry(this._roomSession.roomId, e);
    if (roomCanvasGeometry != null) {
      let roomNumberValue = this._roomEngine.getRoomNumberValue(this._roomSession.roomId, RoomVariableEnum.ROOM_MIN_X);
      let roomNumberValue2 = this._roomEngine.getRoomNumberValue(this._roomSession.roomId, RoomVariableEnum.ROOM_MAX_X);
      let roomNumberValue3 = this._roomEngine.getRoomNumberValue(this._roomSession.roomId, RoomVariableEnum.ROOM_MIN_Y);
      let p = this._roomEngine.getRoomNumberValue(this._roomSession.roomId, RoomVariableEnum.ROOM_MAX_Y);
      if (
        !Number.isNaN(roomNumberValue) &&
        !Number.isNaN(roomNumberValue2) &&
        !Number.isNaN(roomNumberValue3) &&
        !Number.isNaN(p)
      ) {
        let v = (roomNumberValue + roomNumberValue2) / 2 + 20 - 1;
        let w = (roomNumberValue3 + p) / 2 + 20 - 1;
        let I = Math.sqrt(800) * Math.tan((30 / 180) * Math.PI);
        roomCanvasGeometry.location = new Vector3d(v, w, I);
      }
    }
    let assetByName = this._assets?.getAssetByName("room_view_container_xml");
    if (assetByName == null) return;
    let d = this._windowManager.buildFromXML(assetByName.content);
    if (d == null) return;
    d.width = roomViewRect.width;
    d.height = roomViewRect.height;
    let childByName = d.findChildByName("room_canvas_wrapper");
    if (childByName == null) return;
    this._roomCanvasWrapper = childByName;
    childByName.setDisplayObject(roomCanvas);
    this.checkAndEnableMouseZoomEvent(roomCanvas);
    childByName.addEventListener(WindowMouseEvent.CLICK, this.canvasMouseHandler);
    childByName.addEventListener(WindowMouseEvent.RIGHT_CLICK, this.canvasMouseHandler);
    childByName.addEventListener(WindowMouseEvent.DOUBLE_CLICK, this.canvasMouseHandler);
    childByName.addEventListener(WindowMouseEvent.MOVE, this.canvasMouseHandler);
    childByName.addEventListener(WindowMouseEvent.DOWN, this.canvasMouseHandler);
    childByName.addEventListener(WindowMouseEvent.UP, this.canvasMouseHandler);
    childByName.addEventListener(WindowMouseEvent.UP_OUTSIDE, this.canvasMouseHandler);
    childByName.addEventListener(WindowMouseEvent.OUT, this.canvasMouseHandler);
    childByName.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onRoomViewResized);
    let childByName2 = d.findChildByName("colorizer_wrapper");
    if (childByName2 != null) {
      let flashSprite = new FlashSprite();
      flashSprite.mouseEnabled = false;
      flashSprite.blendMode = BlendMode.MULTIPLY;
      childByName2.setDisplayObject(flashSprite);
      childByName2.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.resizeColorizer);
      this.fillColorizer(childByName2, this._roomColor ? 16777215 : this._roomColorValue);
    }
    let childByName3 = d.findChildByName("background_wrapper");
    if (childByName3 != null) {
      let flashSprite = new FlashSprite();
      flashSprite.mouseEnabled = false;
      childByName3.setDisplayObject(flashSprite);
      childByName3.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.resizeBackgroundColorizer);
      this.fillBackgroundColorizer(childByName3);
    }
    if (this._roomSession.isSpectatorMode) {
      let spectatorModeVisualization = this.getSpectatorModeVisualization();
      if (spectatorModeVisualization != null) {
        spectatorModeVisualization.width = d.width;
        spectatorModeVisualization.height = d.height;
        d.addChild(spectatorModeVisualization);
      }
    }
    this._layoutManager.addRoomView(d);
    this._canvasIds.push(e);
    this._r9465470edf2d2b?.initializeView(d, roomCanvas);
    if (this._desktopStage == null) {
      this._desktopStage = roomCanvas.stage;
      this._desktopStage?.addEventListener(FlashEvent.MOUSE_LEAVE, this.onDesktopStageMouseLeave);
      this._desktopStage?.addEventListener(FlashMouseEvent.POINTER_CANCEL, this.onDesktopStageMouseLeave);
    }
  }
  initCameraLocation(e) {
    if (this._roomEngine == null || this._roomSession == null) return;
    let roomNumberValue = this._roomEngine.getRoomNumberValue(this._roomSession.roomId, RoomVariableEnum.CAMERA_INIT_X);
    let roomNumberValue2 = this._roomEngine.getRoomNumberValue(
      this._roomSession.roomId,
      RoomVariableEnum.CAMERA_INIT_Y,
    );
    let roomNumberValue3 = this._roomEngine.getRoomNumberValue(
      this._roomSession.roomId,
      RoomVariableEnum.CAMERA_INIT_Z,
    );
    if (!Number.isNaN(roomNumberValue) && !Number.isNaN(roomNumberValue2) && !Number.isNaN(roomNumberValue3)) {
      let vector3d = new Vector3d(roomNumberValue, roomNumberValue2, roomNumberValue3);
      this._roomEngine.runUpdate_();
      this._roomEngine.updateRoomCamera(this._roomSession.roomId, e, vector3d, 1);
    }
  }
  enterAfterSpectate() {
    let roomView = this._layoutManager.getRoomView();
    if (roomView == null) return;
    let childByName = roomView.findChildByName("spectator_mode_container");
    if (childByName != null) {
      roomView.removeChild(childByName);
      childByName.dispose();
    }
  }
  setRoomViewColor(e, t, roomColor = false) {
    this._roomColor = roomColor;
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
    let currentControllableRoomCanvasScale = this.getCurrentControllableRoomCanvasScale();
    return Number.isNaN(currentControllableRoomCanvasScale)
      ? 1
      : this.getNearestZoomScale(currentControllableRoomCanvasScale);
  }
  canZoomRoomCanvas(e) {
    if (!this.canUseAnimatedRoomZoom() || e === 0) return false;
    let currentRoomCanvasZoomScale = this.getCurrentRoomCanvasZoomScale();
    return (
      Math.abs(this.getNextZoomScale(currentRoomCanvasZoomScale, e) - currentRoomCanvasZoomScale) >
      RoomDesktop.ROOM_ZOOM_EPSILON
    );
  }
  zoomRoomCanvas(e) {
    if (!this.canUseAnimatedRoomZoom() || e === 0) return;
    let currentRoomCanvasZoomScale = this.getCurrentRoomCanvasZoomScale();
    let nextZoomScale = this.getNextZoomScale(currentRoomCanvasZoomScale, e);
    if (!(Math.abs(nextZoomScale - currentRoomCanvasZoomScale) <= RoomDesktop.ROOM_ZOOM_EPSILON)) {
      this.animateRoomCanvasScale(nextZoomScale);
    }
  }
  animateRoomCanvasScale(e, pivot = null) {
    if (!(!this._rc366822b81495c() || !this.canUseAnimatedRoomZoom() || Number.isNaN(e))) {
      this._targetZoomScale = this.clampRoomCanvasZoomScale(e);
      this._pivot = pivot;
    }
  }
  update(e = 0) {
    if (!Number.isNaN(this._targetZoomScale) && this._roomEngine != null && this._roomSession != null) {
      let roomCanvasScale = this._roomEngine.getRoomCanvasScale(this._roomSession.roomId, this.getFirstCanvasId());
      let r = this.scaleToZoomAnimationValue(roomCanvasScale);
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
        let zoomAnimationStep = this.getZoomAnimationStep(r, a, e);
        let d = r + (s < 0 ? -Math.min(zoomAnimationStep, -s) : Math.min(zoomAnimationStep, s));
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
  addUpdateListener(roomWidgetHandler) {
    if (this._updateListeners.indexOf(roomWidgetHandler) === -1) {
      this._updateListeners.push(roomWidgetHandler);
    }
  }
  removeUpdateListener(roomWidgetHandler) {
    let index = this._updateListeners.indexOf(roomWidgetHandler);
    if (index >= 0) {
      this._updateListeners.splice(index, 1);
    }
  }
  showGamePlayerName(e, t, r, a) {}
  mouseEventPositionHasInputEventWindow(mouseEvent, t) {
    let r =
      "stageX" in mouseEvent ? Number(mouseEvent.stageX) : "clientX" in mouseEvent ? Number(mouseEvent.clientX) : 0;
    let a =
      "stageY" in mouseEvent ? Number(mouseEvent.stageY) : "clientY" in mouseEvent ? Number(mouseEvent.clientY) : 0;
    return hasOverlappingInputWindowsAtPoint(this._windowManager, r, a, t);
  }
  isOwnerOfFurniture(roomObject) {
    let userId = this._sessionDataManager?.userId ?? 0;
    return userId > 0 && this.getFurnitureOwnerId(roomObject) === userId;
  }
  getFurnitureOwnerId(roomObject) {
    return roomObject?.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_OWNER_ID) ?? -1;
  }
  isOwnedByUser(e) {
    return (e?.ownerId ?? -1) === (this._sessionDataManager?.userId ?? -1);
  }
  trackZooming(e, t) {
    if (this._trackZooming) {
      let timer = getTimer();
      let a = Math.round((timer - this._zoomChangedMillis) / 1e3);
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
      this._zoomChangedMillis = timer;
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
    let target = t.target;
    if (target === t.target && target != null) {
      let flashPoint = new FlashPoint();
      target.getGlobalPosition(flashPoint);
      let o = t.stageX - flashPoint.x;
      let d = t.stageY - flashPoint.y;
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
      let flashPoint = new FlashPoint(t.stageX, t.stageY);
      flashPoint.offset(-this._canvasToolTip.width / 2, 15);
      this._canvasToolTip.setGlobalPosition(flashPoint);
    }
  }, "canvasMouseHandler");
  hideTransientSelectors() {
    let widget = this.getWidget(RoomWidgetEnum.FURNI_CHOOSER);
    if (widget instanceof FurniChooserWidget) {
      widget.closeAreaMenu();
    }
    let widget2 = this.getWidget(RoomWidgetEnum.CHAT_INPUT_WIDGET);
    if (widget2 instanceof RoomChatInputWidget) {
      widget2.hideTransientSelectors();
    }
    this._messenger?.hideTransientSelectors();
  }
  handleAvatarDragRotation(e, t) {
    let roomEngine = this._roomEngine;
    let roomSession = this._roomSession;
    if (roomEngine == null || roomSession == null) return false;
    let OBJECT_CATEGORY_USER = RoomObjectCategoryEnum.OBJECT_CATEGORY_USER;
    let roomId = roomSession.roomId;
    let ownUserRoomId = roomSession.ownUserRoomId;
    if (e.type === WindowMouseEvent.DOWN) {
      this._avatarDragRotation = null;
      if (
        roomSession.isSpectatorMode ||
        roomSession.isGameSession ||
        e.ctrlKey ||
        e.altKey ||
        e.shiftKey ||
        roomEngine.getSelectedObjectData(roomId) != null
      )
        return false;
      let b = roomEngine
        .getRoomObjectsAt(roomId, this.getFirstCanvasId(), t)
        .find(({ category: v }) => v === OBJECT_CATEGORY_USER);
      let model = b?.object.getModel();
      let string = model?.getString(RoomObjectVariableEnum.AVATAR_POSTURE);
      let p = model?.getNumber(RoomObjectVariableEnum.AVATAR_CAN_STAND_UP) === 1;
      let direction = b?.object.getDirection();
      if (b?.object.getId() === ownUserRoomId && direction != null && (string === "std" || (string === "sit" && p))) {
        let number = model?.getNumber(RoomObjectVariableEnum.HEAD_DIRECTION) ?? direction.x;
        this._avatarDragRotation = new AvatarDragRotation(t, getTimer(), direction.x, number);
      }
      return false;
    }
    let avatarDragRotation = this._avatarDragRotation;
    if (avatarDragRotation == null) return false;
    if (e.type === WindowMouseEvent.MOVE && e.buttonDown) {
      let b = avatarDragRotation.move(t, getTimer());
      if (avatarDragRotation.cancelled) {
        this._avatarDragRotation = null;
      }
      return b != null
        ? ((this._avatarDragRotated = true),
          roomEngine.updateObjectUserDir(roomId, ownUserRoomId, new Vector3d(b * 45), b * 45),
          true)
        : false;
    }
    let direction = avatarDragRotation.direction;
    let location = roomEngine.getRoomObject(roomId, ownUserRoomId, OBJECT_CATEGORY_USER)?.getLocation();
    if (direction != null && e.type === WindowMouseEvent.UP && location != null) {
      this._avatarDragRotation = null;
      let b = (direction * Math.PI) / 4;
      this._connection?.send(
        new DragRotateAvatarMessageComposer(location.x + Math.round(Math.sin(b)), location.y - Math.round(Math.cos(b))),
      );
    } else this.cancelAvatarDragRotation();
    return false;
  }
  cancelAvatarDragRotation = __name(() => {
    let avatarDragRotation = this._avatarDragRotation;
    this._avatarDragRotation = null;
    if (avatarDragRotation?.direction != null && this._roomSession != null) {
      this._roomEngine?.updateObjectUserDir(
        this._roomSession.roomId,
        this._roomSession.ownUserRoomId,
        new Vector3d(avatarDragRotation._startDirection),
        avatarDragRotation._startHeadDirection,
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
    let widget = this.getWidget(RoomWidgetEnum.FURNI_CHOOSER);
    if (!(widget instanceof FurniChooserWidget)) return;
    let widget2 = this.getWidget(RoomWidgetEnum.USER_CHOOSER);
    let a = widget2 instanceof RoomWidgetBase ? widget2._widgetHandler : null;
    let flashPoint = new FlashPoint(e.stageX, e.stageY);
    let o = flashPoint.clone();
    this._roomCanvasWrapper.convertPointFromGlobalToLocalSpace(o);
    let firstCanvasId = this.getFirstCanvasId();
    let scale = this._roomEngine.getRoomCanvasGeometry(this._roomSession.roomId, firstCanvasId)?.scale ?? 64;
    let f = this._roomEngine.getRoomObjectsAt(this._roomSession.roomId, firstCanvasId, o, Math.round(scale * 0.2));
    widget.openAreaMenu(f, flashPoint, a instanceof UserChooserWidgetHandler ? a : null);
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
    let window = e.window;
    if (window != null) {
      this._roomEngine.modifyRoomCanvas(this._roomSession.roomId, this._canvasIds[0] ?? 0, window.width, window.height);
      this._r9465470edf2d2b?._r31068163e7e044(window.width, window.height);
      this._events.dispatchEvent(
        new RoomWidgetRoomViewUpdateEvent(RoomWidgetRoomViewUpdateEvent.ROOM_VIEW_SIZE_CHANGED, window.rectangle),
      );
    }
  }, "onRoomViewResized");
  resizeColorizer = __name((e) => {
    let target = e.target;
    if (target != null) {
      this.fillColorizer(target, this._roomColor ? 16777215 : this._roomColorValue);
    }
  }, "resizeColorizer");
  resizeBackgroundColorizer = __name((e) => {
    let target = e.target;
    if (target != null) {
      this.fillBackgroundColorizer(target);
    }
  }, "resizeBackgroundColorizer");
  checkAndEnableMouseZoomEvent(displayObject) {
    displayObject.removeEventListener(FlashMouseEvent.MOUSE_WHEEL, this.mouseWheelHandler);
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
      let timer = getTimer();
      let r = e.delta < 0 ? -1 : 1;
      if (!this.shouldProcessZoomScroll(e.delta, timer)) {
        e.preventDefault();
        return;
      }
      let flashPoint = new FlashPoint();
      this._roomCanvasWrapper.getGlobalPosition(flashPoint);
      let s = Math.trunc(e.stageX - flashPoint.x);
      let o = Math.trunc(e.stageY - flashPoint.y);
      let currentRoomCanvasZoomScale = this.getCurrentRoomCanvasZoomScale();
      let nextZoomScale = this.getNextZoomScale(currentRoomCanvasZoomScale, r);
      if (Math.abs(nextZoomScale - currentRoomCanvasZoomScale) <= RoomDesktop.ROOM_ZOOM_EPSILON) {
        e.preventDefault();
        return;
      }
      this._pivot = new FlashPoint(s, o);
      this.animateRoomCanvasScale(nextZoomScale, this._pivot);
      this.markZoomScroll(timer);
      e.preventDefault();
    }
  }, "mouseWheelHandler");
  shouldProcessZoomScroll(e, t) {
    return Math.abs(e) >= RoomDesktop.ZOOM_SCROLL_IMMEDIATE_DELTA
      ? true
      : this._lastZoomScrollMillis <= 0 || t - this._lastZoomScrollMillis > RoomDesktop.ROOM_ZOOM_SCROLL_COOLDOWN_MS;
  }
  markZoomScroll(lastZoomScrollMillis) {
    this._lastZoomScrollMillis = lastZoomScrollMillis;
  }
  shouldRotateActiveFurnitureWithScroll(windowMouseEvent) {
    if (
      this._roomEngine == null ||
      this._roomSession == null ||
      windowMouseEvent == null ||
      windowMouseEvent.delta === 0 ||
      windowMouseEvent.ctrlKey ||
      windowMouseEvent.altKey ||
      windowMouseEvent.shiftKey
    )
      return false;
    let selectedObjectData = this._roomEngine.getSelectedObjectData(this._roomSession.roomId);
    return selectedObjectData == null ||
      selectedObjectData.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
      ? false
      : selectedObjectData.operation === RoomObjectOperationEnum.OBJECT_MOVE ||
          selectedObjectData.operation === RoomObjectOperationEnum.OBJECT_PLACE;
  }
  handleRoomAdClick(roomEngineObjectEvent) {
    if (this._roomEngine == null || this._roomSession == null || this._sessionDataManager == null) return;
    let roomObject = this._roomEngine.getRoomObject(
      roomEngineObjectEvent.roomId,
      roomEngineObjectEvent.objectId,
      roomEngineObjectEvent.category,
    );
    if (roomObject == null) return;
    let string = roomObject.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_AD_URL) ?? null;
    if (!(string == null || !string.startsWith("http")))
      switch (roomEngineObjectEvent.type) {
        case RoomEngineRoomAdEvent.FURNI_CLICK:
          if (
            (this._roomSession.roomControllerLevel ?? 0) >= RoomControllerLevelEnum.ROOM_CONTROLLER ||
            this._sessionDataManager.isAnyRoomController
          )
            return;
          HabboWebTools.openWebPage(string);
          break;
        case RoomEngineRoomAdEvent.FURNI_DOUBLE_CLICK:
          if (
            (this._roomSession.roomControllerLevel ?? 0) < RoomControllerLevelEnum.ROOM_CONTROLLER &&
            !this._sessionDataManager.isAnyRoomController
          )
            return;
          HabboWebTools.openWebPage(string);
          break;
      }
  }
  handleRoomAdTooltip(roomEngineObjectEvent) {
    if (!(this._roomEngine == null || this._windowManager == null))
      switch (roomEngineObjectEvent.type) {
        case RoomEngineRoomAdEvent.TOOLTIP_SHOW: {
          if (this._canvasToolTip != null) return;
          let roomObject = this._roomEngine.getRoomObject(
            roomEngineObjectEvent.roomId,
            roomEngineObjectEvent.objectId,
            roomEngineObjectEvent.category,
          );
          if (roomObject == null) return;
          let r =
            this._localization?.getLocalization(`${roomObject.getType()}.tooltip`, "${ads.roomad.tooltip}") ?? null;
          if (r == null) {
            let string = roomObject.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_AD_URL) ?? null;
            if (string != null && string.startsWith("http")) {
              r = string;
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
    let assetByName = this._assets?.getAssetByName("spectator_mode_xml");
    if (assetByName == null || this._windowManager == null) return null;
    let t = this._windowManager.buildFromXML(assetByName.content);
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
  setBitmap(windowModel, t) {
    let r = windowModel;
    if (r == null || this._assets == null) return;
    let content = this._assets.getAssetByName(t)?.content ?? null;
    if (content != null) {
      r.bitmap = content.clone();
    }
  }
  onBotSkillListUpdateEvent = __name((e) => {
    let parser = e.getParser();
    if (this._roomSession != null) {
      let rentableBotUserData = this._roomSession.userDataManager.getRentableBotUserData(parser.botId);
      if (rentableBotUserData != null) {
        rentableBotUserData.botSkillData = parser.skillList.concat();
      }
    }
    this._events.dispatchEvent(new RoomWidgetRentableBotSkillListUpdateEvent(parser.botId, parser.skillList));
  }, "onBotSkillListUpdateEvent");
  onBotForceOpenContextMenuEvent = __name((e) => {
    let parser = e.getParser();
    this._events.dispatchEvent(new RoomWidgetRentableBotForceOpenContextMenuEvent(parser.botId));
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
        let furnitureContextMenuWidgetHandler = new FurnitureContextMenuWidgetHandler();
        furnitureContextMenuWidgetHandler.connection = this._connection;
        return furnitureContextMenuWidgetHandler;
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
        let friendFurniConfirmWidgetHandler = new FriendFurniConfirmWidgetHandler();
        friendFurniConfirmWidgetHandler.connection = this._connection;
        return friendFurniConfirmWidgetHandler;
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
      let value = this._handlersByMessageType.getValue(r) ?? [];
      if (!this._handlersByMessageType.hasKey(r)) {
        this._handlersByMessageType.add(r, value);
      }
      value.push(e);
    }
    let t = [...(e.getProcessedEvents() ?? [])];
    if (t.length > 0) {
      t.push(RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET, RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET);
    }
    for (let r of t) {
      let value = this._handlersByEventType.getValue(r) ?? [];
      if (!this._handlersByEventType.hasKey(r)) {
        this._handlersByEventType.add(r, value);
      }
      value.push(e);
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
  onRoomContentLoaded(roomContentLoadedEvent) {
    if (this._roomViewerMode == null || this._roomViewerMode.length === 0) return;
    let index = this._roomViewerMode.indexOf(roomContentLoadedEvent.contentType);
    if (index !== -1) {
      this._roomViewerMode.splice(index, 1);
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
  isFurnitureSelectionDisabled(roomEngineObjectEvent) {
    let t = false;
    let roomObject =
      this.roomEngine?.getRoomObject(
        roomEngineObjectEvent.roomId,
        roomEngineObjectEvent.objectId,
        roomEngineObjectEvent.category,
      ) ?? null;
    if (roomObject != null) {
      let model = roomObject.getModel();
      if (model != null && model.getNumber(RoomObjectVariableEnum.FURNITURE_SELECTION_DISABLE) === 1) {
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
        let roomCanvasGeometry = this._roomEngine.getRoomCanvasGeometry(
          this._roomSession.roomId,
          this.getFirstCanvasId(),
        );
        if (roomCanvasGeometry != null) {
          this.trackZooming(roomCanvasGeometry.isZoomedIn(), true);
          roomCanvasGeometry.performZoom();
        }
      }
  }
  getNextZoomScale(e, t) {
    if (Number.isNaN(e) || t === 0) return e;
    if (t > 0) {
      if (e >= RoomDesktop.ROOM_ZOOM_SCALES[RoomDesktop.ROOM_ZOOM_SCALES.length - 1] - RoomDesktop.ROOM_ZOOM_EPSILON)
        return e;
      for (let i = 0; i < RoomDesktop.ROOM_ZOOM_SCALES.length; i++) {
        let a = RoomDesktop.ROOM_ZOOM_SCALES[i];
        if (a > e + RoomDesktop.ROOM_ZOOM_EPSILON) return a;
      }
      return RoomDesktop.ROOM_ZOOM_SCALES[RoomDesktop.ROOM_ZOOM_SCALES.length - 1];
    }
    if (e <= RoomDesktop.ROOM_ZOOM_SCALES[0] + RoomDesktop.ROOM_ZOOM_EPSILON) return e;
    for (let i = RoomDesktop.ROOM_ZOOM_SCALES.length - 1; i >= 0; i--) {
      let a = RoomDesktop.ROOM_ZOOM_SCALES[i];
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
    let roomView = this._layoutManager.getRoomView();
    if (roomView == null) return;
    let childByName = roomView.getChildByName("colorizer_wrapper");
    if (childByName != null) {
      this.fillColorizer(childByName, this._roomColor ? 16777215 : this._roomColorValue);
    }
    this._roomEngine?.setRoomCanvasColor(
      this._roomSession?.roomId ?? 0,
      this.getFirstCanvasId(),
      this._roomColor ? this._roomColorValue : 16777215,
    );
  }
  drawRoomBackgroundColor() {
    let roomView = this._layoutManager.getRoomView();
    if (roomView == null) return;
    let childByName = roomView.getChildByName("background_wrapper");
    if (childByName != null) {
      this.fillBackgroundColorizer(childByName);
    }
  }
  redrawColorizers() {
    let roomView = this._layoutManager.getRoomView();
    if (roomView == null) return;
    let childByName = roomView.getChildByName("colorizer_wrapper");
    let childByName2 = roomView.getChildByName("background_wrapper");
    if (childByName != null) {
      this.fillColorizer(childByName, this._roomColor ? 16777215 : this._roomColorValue);
    }
    if (childByName2 != null) {
      this.fillBackgroundColorizer(childByName2);
    }
  }
  fillBackgroundColorizer(displayObjectWrapperController) {
    let roomBackgroundColor = this._roomBackgroundColor;
    displayObjectWrapperController.visible = roomBackgroundColor !== 0;
    let r = roomBackgroundColor;
    if (this._roomColor) {
      let roomColorValue = this._roomColorValue;
      let s = Math.round((((roomBackgroundColor >> 16) & 255) * ((roomColorValue >> 16) & 255)) / 255);
      let o = Math.round((((roomBackgroundColor >> 8) & 255) * ((roomColorValue >> 8) & 255)) / 255);
      let d = Math.round(((roomBackgroundColor & 255) * (roomColorValue & 255)) / 255);
      r = (s << 16) | (o << 8) | d;
    }
    this.fillColorizer(displayObjectWrapperController, r);
  }
  fillColorizer(e, t) {
    let displayObject = e.getDisplayObject();
    if (displayObject != null) {
      displayObject.graphics.clear();
      displayObject.graphics.beginFill(t);
      displayObject.graphics.drawRect(0, 0, e.width, e.height);
      displayObject.graphics.endFill();
    }
  }
};
