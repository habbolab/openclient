var RoomDesktop = class RoomDesktop {
  constructor(roomSession, assets, connection) {
    this._connection = connection;
    this._roomSession = roomSession;
    this._assets = assets;
    this.checkInterrupts();
    this._roomColorTransitioner = new ColorTransitioner();
    this._roomBackgroundColorTransitioner = new ColorTransitioner(0, 0);
    this._cinematicController = assets == null ? null : new CinematicController(this, assets);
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
  _cinematicController;
  _picnicShow = null;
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
  get roomOverlayColor() {
    return this._roomColor ? 16777215 : this._roomColorValue;
  }
  get roomBackgroundFill() {
    let roomBackgroundColor = this._roomBackgroundColor;
    if (!this._roomColor) return roomBackgroundColor;
    let roomColorValue = this._roomColorValue;
    let red = Math.round((((roomBackgroundColor >> 16) & 255) * ((roomColorValue >> 16) & 255)) / 255);
    let green = Math.round((((roomBackgroundColor >> 8) & 255) * ((roomColorValue >> 8) & 255)) / 255);
    let blue = Math.round(((roomBackgroundColor & 255) * (roomColorValue & 255)) / 255);
    return (red << 16) | (green << 8) | blue;
  }
  set windowManager(windowManager) {
    this._windowManager = windowManager;
  }
  set roomEngine(roomEngine) {
    let previousRoomEngine = this._roomEngine;
    if (previousRoomEngine?.events != null) {
      previousRoomEngine.events.removeEventListener?.(
        RoomContentLoadedEvent.CONTENT_LOAD_SUCCESS,
        this.onRoomContentLoaded,
      );
      previousRoomEngine.events.removeEventListener?.(
        RoomContentLoadedEvent.CONTENT_LOAD_FAILURE,
        this.onRoomContentLoaded,
      );
      previousRoomEngine.events.removeEventListener?.(
        RoomContentLoadedEvent.CONTENT_LOAD_CANCEL,
        this.onRoomContentLoaded,
      );
    }
    this._roomEngine = roomEngine;
    let currentRoomEngine = this._roomEngine;
    if (currentRoomEngine?.events != null) {
      currentRoomEngine.events.addEventListener?.(
        RoomContentLoadedEvent.CONTENT_LOAD_SUCCESS,
        this.onRoomContentLoaded,
      );
      currentRoomEngine.events.addEventListener?.(
        RoomContentLoadedEvent.CONTENT_LOAD_FAILURE,
        this.onRoomContentLoaded,
      );
      currentRoomEngine.events.addEventListener?.(RoomContentLoadedEvent.CONTENT_LOAD_CANCEL, this.onRoomContentLoaded);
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
    if (this._friendList !== friendList) {
      this._friendList?.events?.removeEventListener?.(FriendRequestEvent.ACCEPTED, this.onFriendRequestRemoved);
      this._friendList?.events?.removeEventListener?.(FriendRequestEvent.DECLINED, this.onFriendRequestRemoved);
      this._friendList = friendList;
      this._friendList?.events?.addEventListener?.(FriendRequestEvent.ACCEPTED, this.onFriendRequestRemoved);
      this._friendList?.events?.addEventListener?.(FriendRequestEvent.DECLINED, this.onFriendRequestRemoved);
    }
  }
  set avatarRenderManager_(avatarRenderManager) {
    this._avatarRenderManager = avatarRenderManager;
  }
  set inventory(inventory) {
    this._inventory = inventory;
  }
  set toolbar(toolbar) {
    let previousToolbar = this._toolbar;
    previousToolbar?.events.removeEventListener?.(HabboToolbarEvent.ZOOM_TOGGLE, this.onToolbarEvent);
    this._toolbar = toolbar;
    let currentToolbar = this._toolbar;
    currentToolbar?.events.addEventListener?.(HabboToolbarEvent.ZOOM_TOGGLE, this.onToolbarEvent);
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
  set layout(layoutXml) {
    this._layoutManager.setLayout(layoutXml, this._windowManager, this._config);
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
  set visible(visible) {
    if (this._roomCanvasWrapper != null) {
      this._roomCanvasWrapper.visible = visible;
    }
  }
  requestInterstitial() {
    this._adManager?.showInterstitial?.();
  }
  get isChatInputBlockedByCinematic() {
    return this._cinematicController?.isChatInputSuppressed ?? false;
  }
  allowsRoomZoom() {
    return this._cinematicController?.resetCameraForRoomZoom() ?? true;
  }
  cancelAnimatedRoomZoom() {
    this._targetZoomScale = Number.NaN;
  }
  previewPicnicShow(mode) {
    this._picnicShow?.preview(mode);
  }
  dispose() {
    this._picnicShow?.dispose();
    this._picnicShow = null;
    this._cinematicController?.dispose();
    this._cinematicController = null;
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
    for (let canvasId of this._canvasIds) this._windowManager?.removeWindow?.(`Room_Engine_Window_${canvasId}`);
    let toolbar = this._toolbar;
    toolbar?.events.removeEventListener?.(HabboToolbarEvent.ZOOM_TOGGLE, this.onToolbarEvent);
    let widgets = [...this._widgets.getValues()];
    for (let widget of widgets)
      if (widget != null) {
        if (widget.reusable) {
          if (widget.widgetType != null) {
            this._layoutManager.removeWidgetWindow(widget.widgetType, widget.mainWindow);
          }
          widget.release();
        } else {
          widget.dispose();
        }
      }
    this._widgets.dispose();
    this._handlersByMessageType.dispose();
    this._handlersByEventType.dispose();
    this._wiredMenu = null;
    this._updateListeners = [];
    this._canvasIds = [];
    this.friendList = null;
    this._layoutManager.dispose();
    this._roomViewerMode = null;
    this._roomCanvasWrapper = null;
    this._canvasToolTip?.dispose();
    this._canvasToolTip = null;
    this._roomColorTransitioner = null;
    this._roomBackgroundColorTransitioner = null;
  }
  createWidget(widgetType, reusable = false, roomWidget = null) {
    if (
      this._roomWidgetFactory == null ||
      this._widgets.getValue(widgetType) != null ||
      (this._roomSession?.isGameSession && !this.isGameWidget(widgetType))
    )
      return null;
    let isChatInput = widgetType === RoomWidgetEnum.CHAT_INPUT_WIDGET;
    let handler = null;
    if (roomWidget == null) {
      handler = this.createWidgetHandler(widgetType);
    } else {
      handler = roomWidget?._widgetHandler ?? null;
    }
    if (handler != null) {
      handler.container = this;
      this.registerWidgetHandler(handler);
    }
    let widget = roomWidget ?? this._roomWidgetFactory.createWidget(widgetType, handler);
    return widget == null
      ? null
      : ((widget.messageListener = this),
        widget instanceof ChooserWidgetBase && (widget.itemHoverCallback = this.onChooserItemHovered),
        widget.registerUpdateEvents(this._events),
        (widget.reusable = reusable),
        (widget.widgetType = widgetType),
        this._widgets.add(widgetType, widget)
          ? (roomWidget?.reuse(this),
            this._layoutManager.addWidgetWindow(widgetType, widget.mainWindow),
            isChatInput &&
              this._events.dispatchEvent(
                new RoomWidgetRoomViewUpdateEvent(
                  RoomWidgetRoomViewUpdateEvent.ROOM_VIEW_SIZE_CHANGED,
                  this._layoutManager.roomViewRect,
                ),
              ),
            widget)
          : (roomWidget == null ? widget.dispose() : roomWidget.release(), null));
  }
  disposeWidget(widgetType) {
    let widget = this._widgets.remove(widgetType);
    if (widget != null) {
      this._layoutManager.removeWidgetWindow(widgetType, widget.mainWindow);
      widget.dispose();
    }
  }
  getWidget(widgetType) {
    return this._widgets.getValue(widgetType) ?? null;
  }
  processWidgetMessage(roomWidgetMessage) {
    if (roomWidgetMessage.type === RoomWidgetZoomToggleMessage.ZOOM_TOGGLE) {
      this.toggleZoom();
    }
    let value = this._handlersByMessageType.getValue(roomWidgetMessage.type) ?? null;
    if (value == null) return null;
    for (let handler of value) {
      let result = handler.processWidgetMessage(roomWidgetMessage);
      if (result != null) return result;
    }
    return null;
  }
  processEvent(event) {
    if (event.type === RoomDesktopMouseZoomEnableEvent.ENABLED && this._roomCanvasWrapper != null) {
      this.checkAndEnableMouseZoomEvent(this._roomCanvasWrapper.getDisplayObject());
    }
    let value = this._handlersByEventType.getValue(event.type) ?? null;
    if (value != null)
      for (let handler of value) {
        let shouldProcess = true;
        if (
          event.type === RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET ||
          event.type === RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET
        ) {
          shouldProcess = event.widget === handler.type;
        }
        if (shouldProcess) {
          handler.processEvent(event);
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
    let objectEvent = roomEngineObjectEvent;
    let updateEvent = null;
    let widgetMessage = null;
    let updateType = null;
    switch (objectEvent.type) {
      case RoomEngineObjectEvent.SELECTED:
        if (!this.isFurnitureSelectionDisabled(objectEvent)) {
          updateEvent = new RoomWidgetRoomObjectUpdateEvent(
            RoomWidgetRoomObjectUpdateEvent.OBJECT_SELECTED,
            objectEvent.objectId,
            objectEvent.category,
            objectEvent.roomId,
            false,
            false,
            objectEvent.modifierKey,
          );
        }
        if (this._moderation != null && objectEvent.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
          let userDataByIndex = this._roomSession?.userDataManager.getUserDataByIndex(objectEvent.objectId) ?? null;
          if (userDataByIndex != null && userDataByIndex.type === RoomObjectTypeEnum.OBJECT_TYPE_USER) {
            this._moderation.userSelected(userDataByIndex.webID, userDataByIndex.name);
          }
        }
        break;
      case RoomEngineObjectEvent.ADDED:
        switch (objectEvent.category) {
          case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
          case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
            updateType = RoomWidgetRoomObjectUpdateEvent.FURNI_ADDED;
            break;
          case RoomObjectCategoryEnum.OBJECT_CATEGORY_USER:
            updateType = RoomWidgetRoomObjectUpdateEvent.USER_ADDED;
            break;
        }
        if (updateType != null) {
          updateEvent = new RoomWidgetRoomObjectUpdateEvent(
            updateType,
            objectEvent.objectId,
            objectEvent.category,
            objectEvent.roomId,
          );
        }
        break;
      case RoomEngineObjectEvent.REMOVED:
        switch (objectEvent.category) {
          case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
          case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
            updateType = RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED;
            break;
          case RoomObjectCategoryEnum.OBJECT_CATEGORY_USER:
            updateType = RoomWidgetRoomObjectUpdateEvent.USER_REMOVED;
            break;
        }
        if (updateType != null) {
          updateEvent = new RoomWidgetRoomObjectUpdateEvent(
            updateType,
            objectEvent.objectId,
            objectEvent.category,
            objectEvent.roomId,
          );
        }
        break;
      case RoomEngineObjectEvent.DESELECTED:
        updateEvent = new RoomWidgetRoomObjectUpdateEvent(
          RoomWidgetRoomObjectUpdateEvent.OBJECT_DESELECTED,
          objectEvent.objectId,
          objectEvent.category,
          objectEvent.roomId,
        );
        break;
      case RoomEngineObjectEvent.MOUSE_ENTER:
        updateEvent = new RoomWidgetRoomObjectUpdateEvent(
          RoomWidgetRoomObjectUpdateEvent.OBJECT_ROLL_OVER,
          objectEvent.objectId,
          objectEvent.category,
          objectEvent.roomId,
        );
        break;
      case RoomEngineObjectEvent.MOUSE_LEAVE:
        updateEvent = new RoomWidgetRoomObjectUpdateEvent(
          RoomWidgetRoomObjectUpdateEvent.OBJECT_ROLL_OUT,
          objectEvent.objectId,
          objectEvent.category,
          objectEvent.roomId,
        );
        break;
      case RoomEngineObjectEvent.PLACED: {
        let placeEvent = objectEvent;
        updateEvent = new RoomWidgetRoomObjectPlaceEvent(
          RoomWidgetRoomObjectPlaceEvent.OBJECT_PLACED,
          objectEvent.objectId,
          objectEvent.category,
          objectEvent.roomId,
          placeEvent.wallLocation,
          placeEvent.x,
          placeEvent.y,
          placeEvent.z,
          placeEvent.direction,
          placeEvent.placedInRoom,
          placeEvent.placedOnFloor,
          placeEvent.placedOnWall,
          placeEvent.instanceData,
          placeEvent.placementSource,
        );
        break;
      }
      case RoomEngineObjectEvent.REQUEST_MOVE:
        if (this.checkFurniManipulationRights(objectEvent.roomId, objectEvent.objectId, objectEvent.category)) {
          this._roomEngine?.modifyRoomObject(
            objectEvent.objectId,
            objectEvent.category,
            RoomObjectOperationEnum.OBJECT_MOVE,
          );
        }
        break;
      case RoomEngineObjectEvent.REQUEST_ROTATE:
        if (this.checkFurniManipulationRights(objectEvent.roomId, objectEvent.objectId, objectEvent.category)) {
          this._roomEngine?.modifyRoomObject(
            objectEvent.objectId,
            objectEvent.category,
            RoomObjectOperationEnum.OBJECT_ROTATE_POSITIVE,
          );
        }
        break;
      case RoomEngineObjectEvent.REQUEST_PICKUP:
        this._roomEngine?.modifyRoomObject(
          objectEvent.objectId,
          objectEvent.category,
          RoomObjectOperationEnum.OBJECT_PICKUP,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_CREDITFURNI:
        widgetMessage = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_CREDITFURNI_WIDGET,
          objectEvent.objectId,
          objectEvent.category,
          objectEvent.roomId,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_STICKIE:
        widgetMessage = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_STICKIE_WIDGET,
          objectEvent.objectId,
          objectEvent.category,
          objectEvent.roomId,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_PRESENT:
        widgetMessage = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_PRESENT_WIDGET,
          objectEvent.objectId,
          objectEvent.category,
          objectEvent.roomId,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_TROPHY:
        widgetMessage = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_TROPHY_WIDGET,
          objectEvent.objectId,
          objectEvent.category,
          objectEvent.roomId,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_TEASER:
        widgetMessage = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_TEASER_WIDGET,
          objectEvent.objectId,
          objectEvent.category,
          objectEvent.roomId,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_ECOTRONBOX:
        widgetMessage = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_ECOTRONBOX_WIDGET,
          objectEvent.objectId,
          objectEvent.category,
          objectEvent.roomId,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_DIMMER:
        widgetMessage = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_DIMMER_WIDGET,
          objectEvent.objectId,
          objectEvent.category,
          objectEvent.roomId,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_PLACEHOLDER:
        widgetMessage = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_PLACEHOLDER_WIDGET,
          objectEvent.objectId,
          objectEvent.category,
          objectEvent.roomId,
        );
        break;
      case RoomEngineRoomAdEvent.FURNI_CLICK:
      case RoomEngineRoomAdEvent.FURNI_DOUBLE_CLICK:
        this.handleRoomAdClick(objectEvent);
        break;
      case RoomEngineRoomAdEvent.TOOLTIP_SHOW:
      case RoomEngineRoomAdEvent.TOOLTIP_HIDE:
        this.handleRoomAdTooltip(objectEvent);
        break;
      case RoomEngineToWidgetEvent.REQUEST_CLOTHING_CHANGE:
        widgetMessage = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_CLOTHING_CHANGE_WIDGET,
          objectEvent.objectId,
          objectEvent.category,
          objectEvent.roomId,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_PLAYLIST_EDITOR:
        widgetMessage = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_PLAYLIST_EDITOR_WIDGET,
          objectEvent.objectId,
          objectEvent.category,
          objectEvent.roomId,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_ACHIEVEMENT_RESOLUTION_ENGRAVING:
        widgetMessage = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_ACHIEVEMENT_RESOLUTION_ENGRAVING,
          objectEvent.objectId,
          objectEvent.category,
          objectEvent.roomId,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_BADGE_DISPLAY_ENGRAVING:
        widgetMessage = new RoomWidgetFurniToWidgetMessage(
          RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_BADGE_DISPLAY_ENGRAVING,
          objectEvent.objectId,
          objectEvent.category,
          objectEvent.roomId,
        );
        break;
      case RoomEngineToWidgetEvent.REQUEST_ACHIEVEMENT_RESOLUTION_FAILED: {
        let roomObject = this._roomEngine?.getRoomObject(
          objectEvent.roomId,
          objectEvent.objectId,
          objectEvent.category,
        );
        if (roomObject != null) {
          let number = roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_OWNER_ID) ?? -1;
          let userId = this._sessionDataManager?.userId ?? -1;
          if (number === userId) {
            widgetMessage = new RoomWidgetFurniToWidgetMessage(
              RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_ACHIEVEMENT_RESOLUTION_FAILED,
              objectEvent.objectId,
              objectEvent.category,
              objectEvent.roomId,
            );
          }
        }
        break;
      }
      default:
        this.processEvent(roomEngineObjectEvent);
        break;
    }
    if (widgetMessage != null) {
      this.processWidgetMessage(widgetMessage);
    }
    if (updateEvent != null) {
      this._events.dispatchEvent(updateEvent);
    }
  }
  roomEngineEventHandler(roomEngineEvent) {
    let updateEvent = null;
    switch (roomEngineEvent.type) {
      case RoomEngineEvent.ROOM_ENGINE_NORMAL_MODE:
        updateEvent = new RoomWidgetRoomEngineUpdateEvent(
          RoomWidgetRoomEngineUpdateEvent.NORMAL_MODE,
          roomEngineEvent.roomId,
        );
        break;
      case RoomEngineEvent.ROOM_ENGINE_GAME_MODE:
        updateEvent = new RoomWidgetRoomEngineUpdateEvent(
          RoomWidgetRoomEngineUpdateEvent.GAME_MODE,
          roomEngineEvent.roomId,
        );
        break;
    }
    if (updateEvent != null) {
      this._events.dispatchEvent(updateEvent);
    }
  }
  createRoomView(canvasId) {
    let roomViewRect = this._layoutManager.roomViewRect;
    if (
      roomViewRect == null ||
      this._roomSession == null ||
      this._windowManager == null ||
      this._roomEngine == null ||
      this._canvasIds.indexOf(canvasId) >= 0
    )
      return;
    let scale = this._roomSession.isGameSession ? RoomGeometry.SCALE_ZOOMED_OUT : RoomGeometry.SCALE_ZOOMED_IN;
    let roomCanvas = this._roomEngine.createRoomCanvas(
      this._roomSession.roomId,
      canvasId,
      roomViewRect.width,
      roomViewRect.height,
      scale,
    );
    if (roomCanvas == null) return;
    let roomCanvasGeometry = this._roomEngine.getRoomCanvasGeometry(this._roomSession.roomId, canvasId);
    if (roomCanvasGeometry != null) {
      let minX = this._roomEngine.getRoomNumberValue(this._roomSession.roomId, RoomVariableEnum.ROOM_MIN_X);
      let maxX = this._roomEngine.getRoomNumberValue(this._roomSession.roomId, RoomVariableEnum.ROOM_MAX_X);
      let minY = this._roomEngine.getRoomNumberValue(this._roomSession.roomId, RoomVariableEnum.ROOM_MIN_Y);
      let maxY = this._roomEngine.getRoomNumberValue(this._roomSession.roomId, RoomVariableEnum.ROOM_MAX_Y);
      if (!Number.isNaN(minX) && !Number.isNaN(maxX) && !Number.isNaN(minY) && !Number.isNaN(maxY)) {
        let cameraX = (minX + maxX) / 2 + 20 - 1;
        let cameraY = (minY + maxY) / 2 + 20 - 1;
        let cameraZ = Math.sqrt(800) * Math.tan((30 / 180) * Math.PI);
        roomCanvasGeometry.location = new Vector3d(cameraX, cameraY, cameraZ);
      }
    }
    let roomViewContainerXml = this._assets?.getAssetByName("room_view_container_xml");
    if (roomViewContainerXml == null) return;
    let roomView = this._windowManager.buildFromXML(roomViewContainerXml.content);
    if (roomView == null) return;
    roomView.width = roomViewRect.width;
    roomView.height = roomViewRect.height;
    let roomCanvasWrapper = roomView.findChildByName("room_canvas_wrapper");
    if (roomCanvasWrapper == null) return;
    this._roomCanvasWrapper = roomCanvasWrapper;
    roomCanvasWrapper.setDisplayObject(roomCanvas);
    this.checkAndEnableMouseZoomEvent(roomCanvas);
    roomCanvasWrapper.addEventListener(WindowMouseEvent.CLICK, this.canvasMouseHandler);
    roomCanvasWrapper.addEventListener(WindowMouseEvent.RIGHT_CLICK, this.canvasMouseHandler);
    roomCanvasWrapper.addEventListener(WindowMouseEvent.DOUBLE_CLICK, this.canvasMouseHandler);
    roomCanvasWrapper.addEventListener(WindowMouseEvent.MOVE, this.canvasMouseHandler);
    roomCanvasWrapper.addEventListener(WindowMouseEvent.DOWN, this.canvasMouseHandler);
    roomCanvasWrapper.addEventListener(WindowMouseEvent.UP, this.canvasMouseHandler);
    roomCanvasWrapper.addEventListener(WindowMouseEvent.UP_OUTSIDE, this.canvasMouseHandler);
    roomCanvasWrapper.addEventListener(WindowMouseEvent.OUT, this.canvasMouseHandler);
    roomCanvasWrapper.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onRoomViewResized);
    let colorizerWrapper = roomView.findChildByName("colorizer_wrapper");
    if (colorizerWrapper != null) {
      let flashSprite = new FlashSprite();
      flashSprite.mouseEnabled = false;
      flashSprite.blendMode = BlendMode.MULTIPLY;
      colorizerWrapper.setDisplayObject(flashSprite);
      colorizerWrapper.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.resizeColorizer);
      this.fillColorizer(colorizerWrapper, this.roomOverlayColor);
    }
    let backgroundWrapper = roomView.findChildByName("background_wrapper");
    if (backgroundWrapper != null) {
      let flashSprite = new FlashSprite();
      flashSprite.mouseEnabled = false;
      backgroundWrapper.setDisplayObject(flashSprite);
      backgroundWrapper.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.resizeBackgroundColorizer);
      this.fillBackgroundColorizer(backgroundWrapper);
    }
    if (this._roomSession.isSpectatorMode) {
      let spectatorModeVisualization = this.getSpectatorModeVisualization();
      if (spectatorModeVisualization != null) {
        spectatorModeVisualization.width = roomView.width;
        spectatorModeVisualization.height = roomView.height;
        roomView.addChild(spectatorModeVisualization);
      }
    }
    this._layoutManager.addRoomView(roomView);
    this._canvasIds.push(canvasId);
    this._cinematicController?.initializeView(roomView, roomCanvas);
    if (this._canvasIds.length === 1 && this._cinematicController != null && this._assets != null) {
      this._picnicShow = PicnicShowController.create_(
        this,
        this._cinematicController,
        roomView,
        roomCanvas,
        this._assets,
      );
    }
    if (this._desktopStage == null) {
      this._desktopStage = roomCanvas.stage;
      this._desktopStage?.addEventListener(FlashEvent.MOUSE_LEAVE, this.onDesktopStageMouseLeave);
      this._desktopStage?.addEventListener(FlashMouseEvent.POINTER_CANCEL, this.onDesktopStageMouseLeave);
    }
  }
  initCameraLocation(canvasId) {
    if (this._roomEngine == null || this._roomSession == null) return;
    let cameraInitX = this._roomEngine.getRoomNumberValue(this._roomSession.roomId, RoomVariableEnum.CAMERA_INIT_X);
    let cameraInitY = this._roomEngine.getRoomNumberValue(this._roomSession.roomId, RoomVariableEnum.CAMERA_INIT_Y);
    let cameraInitZ = this._roomEngine.getRoomNumberValue(this._roomSession.roomId, RoomVariableEnum.CAMERA_INIT_Z);
    if (!Number.isNaN(cameraInitX) && !Number.isNaN(cameraInitY) && !Number.isNaN(cameraInitZ)) {
      let vector3d = new Vector3d(cameraInitX, cameraInitY, cameraInitZ);
      this._roomEngine.runUpdate_();
      this._roomEngine.updateRoomCamera(this._roomSession.roomId, canvasId, vector3d, 1);
    }
  }
  enterAfterSpectate() {
    let roomView = this._layoutManager.getRoomView();
    if (roomView == null) return;
    let spectatorModeContainer = roomView.findChildByName("spectator_mode_container");
    if (spectatorModeContainer != null) {
      roomView.removeChild(spectatorModeContainer);
      spectatorModeContainer.dispose();
    }
  }
  setRoomViewColor(color, brightness, roomColor = false) {
    this._roomColor = roomColor;
    this._roomColorTransitioner?.startTransition(color, brightness, Date.now());
  }
  setRoomBackgroundColor(hue, saturation, lightness) {
    this._roomBackgroundColorTransitioner?.startTransition(
      ColorConverter.hslToRGB(((hue & 255) << 16) + ((saturation & 255) << 8) + (lightness & 255)),
      lightness,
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
  canZoomRoomCanvas(direction) {
    if (!this.canUseAnimatedRoomZoom() || direction === 0) return false;
    let currentRoomCanvasZoomScale = this.getCurrentRoomCanvasZoomScale();
    return (
      Math.abs(this.getNextZoomScale(currentRoomCanvasZoomScale, direction) - currentRoomCanvasZoomScale) >
      RoomDesktop.ROOM_ZOOM_EPSILON
    );
  }
  zoomRoomCanvas(direction) {
    if (!this.canUseAnimatedRoomZoom() || direction === 0) return;
    let currentRoomCanvasZoomScale = this.getCurrentRoomCanvasZoomScale();
    let nextZoomScale = this.getNextZoomScale(currentRoomCanvasZoomScale, direction);
    if (!(Math.abs(nextZoomScale - currentRoomCanvasZoomScale) <= RoomDesktop.ROOM_ZOOM_EPSILON)) {
      this.animateRoomCanvasScale(nextZoomScale);
    }
  }
  animateRoomCanvasScale(scale, pivot = null) {
    if (!(!this.allowsRoomZoom() || !this.canUseAnimatedRoomZoom() || Number.isNaN(scale))) {
      this._targetZoomScale = this.clampRoomCanvasZoomScale(scale);
      this._pivot = pivot;
    }
  }
  update(deltaTime = 0) {
    if (!Number.isNaN(this._targetZoomScale) && this._roomEngine != null && this._roomSession != null) {
      let roomCanvasScale = this._roomEngine.getRoomCanvasScale(this._roomSession.roomId, this.getFirstCanvasId());
      let currentValue = this.scaleToZoomAnimationValue(roomCanvasScale);
      let targetValue = this.scaleToZoomAnimationValue(this._targetZoomScale);
      let difference = targetValue - currentValue;
      if (Math.abs(difference) <= 0.01) {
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
        let zoomAnimationStep = this.getZoomAnimationStep(currentValue, targetValue, deltaTime);
        let nextValue =
          currentValue +
          (difference < 0 ? -Math.min(zoomAnimationStep, -difference) : Math.min(zoomAnimationStep, difference));
        let nextScale = this.zoomLevelToScale(nextValue);
        this._roomEngine.setRoomCanvasScale(
          this._roomSession.roomId,
          this.getFirstCanvasId(),
          nextScale,
          this._pivot,
          null,
          false,
          true,
        );
      }
    }
    for (let listener of this._updateListeners) listener.update();
    this._cinematicController?.update(deltaTime);
    this._picnicShow?.update();
    this.updateColor();
  }
  getWidgetState(widgetType) {
    return this._widgets.getValue(widgetType)?.state ?? RoomDesktop.WIDGET_STATE_UNDEFINED;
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
  showGamePlayerName(unused, unused2, unused3, unused4) {}
  mouseEventPositionHasInputEventWindow(mouseEvent, desktopIndexes) {
    let stageX =
      "stageX" in mouseEvent ? Number(mouseEvent.stageX) : "clientX" in mouseEvent ? Number(mouseEvent.clientX) : 0;
    let stageY =
      "stageY" in mouseEvent ? Number(mouseEvent.stageY) : "clientY" in mouseEvent ? Number(mouseEvent.clientY) : 0;
    return hasOverlappingInputWindowsAtPoint(this._windowManager, stageX, stageY, desktopIndexes);
  }
  isOwnerOfFurniture(roomObject) {
    let userId = this._sessionDataManager?.userId ?? 0;
    return userId > 0 && this.getFurnitureOwnerId(roomObject) === userId;
  }
  getFurnitureOwnerId(roomObject) {
    return roomObject?.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_OWNER_ID) ?? -1;
  }
  isOwnedByUser(ownedItem) {
    return (ownedItem?.ownerId ?? -1) === (this._sessionDataManager?.userId ?? -1);
  }
  trackZooming(isZoomedIn, isToggle) {
    if (this._trackZooming) {
      let timer = getTimer();
      let durationSeconds = Math.round((timer - this._zoomChangedMillis) / 1e3);
      if (this._habboTracking != null) {
        if (isZoomedIn) {
          if (isToggle) {
            this._habboTracking.trackGoogle("zoomEvent", "out");
          }
          this._habboTracking.trackGoogle("zoomEnded", "in", durationSeconds);
        } else {
          if (isToggle) {
            this._habboTracking.trackGoogle("zoomEvent", "in");
          }
          this._habboTracking.trackGoogle("zoomEnded", "out", durationSeconds);
        }
      }
      this._zoomChangedMillis = timer;
    }
  }
  onFriendRequestRemoved = __name((event) => this.processEvent(event), "onFriendRequestRemoved");
  onToolbarEvent = __name((event) => {
    if (event.type === HabboToolbarEvent.ZOOM_TOGGLE) {
      this.toggleZoom();
    }
  }, "onToolbarEvent");
  canvasMouseHandler = __name((event) => {
    if (this._roomEngine == null || this._roomSession == null) return;
    let mouseEvent = event;
    if (mouseEvent == null) return;
    if (mouseEvent.type === WindowMouseEvent.DOWN) {
      this.hideTransientSelectors();
    }
    let mouseEventType = "";
    switch (mouseEvent.type) {
      case WindowMouseEvent.CLICK:
        if (this._avatarDragRotated) return;
        mouseEventType = FlashMouseEvent.CLICK;
        break;
      case WindowMouseEvent.RIGHT_CLICK:
        this.openFurniAreaMenu(mouseEvent);
        return;
      case WindowMouseEvent.DOUBLE_CLICK:
        if (this._avatarDragRotated) return;
        mouseEventType = FlashMouseEvent.DOUBLE_CLICK;
        break;
      case WindowMouseEvent.DOWN:
        this._avatarDragRotated = false;
        mouseEventType = FlashMouseEvent.MOUSE_DOWN;
        break;
      case WindowMouseEvent.UP:
      case WindowMouseEvent.UP_OUTSIDE:
      case WindowMouseEvent.OUT:
        if (mouseEvent.type === WindowMouseEvent.OUT && this._avatarDragRotation == null) return;
        mouseEventType = FlashMouseEvent.MOUSE_UP;
        break;
      case WindowMouseEvent.MOVE:
        mouseEventType = FlashMouseEvent.MOUSE_MOVE;
        break;
      default:
        return;
    }
    let target = mouseEvent.target;
    if (target === mouseEvent.target && target != null) {
      let flashPoint = new FlashPoint();
      target.getGlobalPosition(flashPoint);
      let localX = mouseEvent.stageX - flashPoint.x;
      let localY = mouseEvent.stageY - flashPoint.y;
      if (
        (this._avatarDragRotation != null || mouseEventType === FlashMouseEvent.MOUSE_DOWN) &&
        this.handleAvatarDragRotation(mouseEvent, new FlashPoint(localX, localY))
      )
        return;
      this._roomEngine.setActiveRoom(this._roomSession.roomId);
      this._roomEngine.handleRoomCanvasMouseEvent(
        this._canvasIds[0] ?? 0,
        localX,
        localY,
        mouseEventType,
        mouseEvent.altKey,
        mouseEvent.ctrlKey,
        mouseEvent.shiftKey,
        mouseEvent.buttonDown,
      );
    }
    if (mouseEventType === FlashMouseEvent.MOUSE_MOVE && this._canvasToolTip != null) {
      let flashPoint = new FlashPoint(mouseEvent.stageX, mouseEvent.stageY);
      flashPoint.offset(-this._canvasToolTip.width / 2, 15);
      this._canvasToolTip.setGlobalPosition(flashPoint);
    }
  }, "canvasMouseHandler");
  hideTransientSelectors() {
    let widget = this.getWidget(RoomWidgetEnum.FURNI_CHOOSER);
    if (widget instanceof FurniChooserWidget) {
      widget.closeAreaMenu();
    }
    let chatInputWidget = this.getWidget(RoomWidgetEnum.CHAT_INPUT_WIDGET);
    if (chatInputWidget instanceof RoomChatInputWidget) {
      chatInputWidget.hideTransientSelectors();
    }
    this._messenger?.hideTransientSelectors();
  }
  handleAvatarDragRotation(mouseEvent, localPoint) {
    let roomEngine = this._roomEngine;
    let roomSession = this._roomSession;
    if (roomEngine == null || roomSession == null) return false;
    let OBJECT_CATEGORY_USER = RoomObjectCategoryEnum.OBJECT_CATEGORY_USER;
    let roomId = roomSession.roomId;
    let ownUserRoomId = roomSession.ownUserRoomId;
    if (mouseEvent.type === WindowMouseEvent.DOWN) {
      this._avatarDragRotation = null;
      if (
        roomSession.isSpectatorMode ||
        roomSession.isGameSession ||
        mouseEvent.ctrlKey ||
        mouseEvent.altKey ||
        mouseEvent.shiftKey ||
        roomEngine.getSelectedObjectData(roomId) != null
      )
        return false;
      let userHit = roomEngine
        .getRoomObjectsAt(roomId, this.getFirstCanvasId(), localPoint)
        .find(({ category }) => category === OBJECT_CATEGORY_USER);
      let model = userHit?.object.getModel();
      let string = model?.getString(RoomObjectVariableEnum.AVATAR_POSTURE);
      let canStandUp = model?.getNumber(RoomObjectVariableEnum.AVATAR_CAN_STAND_UP) === 1;
      let direction = userHit?.object.getDirection();
      if (
        userHit?.object.getId() === ownUserRoomId &&
        direction != null &&
        (string === "std" || (string === "sit" && canStandUp))
      ) {
        let number = model?.getNumber(RoomObjectVariableEnum.HEAD_DIRECTION) ?? direction.x;
        this._avatarDragRotation = new AvatarDragRotation(localPoint, getTimer(), direction.x, number);
      }
      return false;
    }
    let avatarDragRotation = this._avatarDragRotation;
    if (avatarDragRotation == null) return false;
    if (mouseEvent.type === WindowMouseEvent.MOVE && mouseEvent.buttonDown) {
      let rotationStep = avatarDragRotation.move(localPoint, getTimer());
      if (avatarDragRotation.cancelled) {
        this._avatarDragRotation = null;
      }
      return rotationStep != null
        ? ((this._avatarDragRotated = true),
          roomEngine.updateObjectUserDir(roomId, ownUserRoomId, new Vector3d(rotationStep * 45), rotationStep * 45),
          true)
        : false;
    }
    let direction = avatarDragRotation.direction;
    let location = roomEngine.getRoomObject(roomId, ownUserRoomId, OBJECT_CATEGORY_USER)?.getLocation();
    if (direction != null && mouseEvent.type === WindowMouseEvent.UP && location != null) {
      this._avatarDragRotation = null;
      let angle = (direction * Math.PI) / 4;
      this._connection?.send(
        new DragRotateAvatarMessageComposer(
          location.x + Math.round(Math.sin(angle)),
          location.y - Math.round(Math.cos(angle)),
        ),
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
  openFurniAreaMenu(mouseEvent) {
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
    let userChooserWidget = this.getWidget(RoomWidgetEnum.USER_CHOOSER);
    let userChooserHandler = userChooserWidget instanceof RoomWidgetBase ? userChooserWidget._widgetHandler : null;
    let flashPoint = new FlashPoint(mouseEvent.stageX, mouseEvent.stageY);
    let localPoint = flashPoint.clone();
    this._roomCanvasWrapper.convertPointFromGlobalToLocalSpace(localPoint);
    let firstCanvasId = this.getFirstCanvasId();
    let scale = this._roomEngine.getRoomCanvasGeometry(this._roomSession.roomId, firstCanvasId)?.scale ?? 64;
    let objects = this._roomEngine.getRoomObjectsAt(
      this._roomSession.roomId,
      firstCanvasId,
      localPoint,
      Math.round(scale * 0.2),
    );
    widget.openAreaMenu(
      objects,
      flashPoint,
      userChooserHandler instanceof UserChooserWidgetHandler ? userChooserHandler : null,
    );
  }
  onChooserItemHovered = __name((chooserView, chooserItem) => {
    if (!(chooserItem == null && chooserView !== this._hoveredChooserView)) {
      if (chooserItem != null && chooserView !== this._hoveredChooserView) {
        this.clearChooserHover();
      }
      this._hoveredChooserView = chooserItem == null ? null : chooserView;
      if (this._roomSession != null) {
        this._roomEngine?.setHighlightedRoomObject(this._roomSession.roomId, this.getFirstCanvasId(), chooserItem);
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
  onRoomViewResized = __name((event) => {
    if (this._roomSession == null || this._roomEngine == null) return;
    let window = event.window;
    if (window != null) {
      this._roomEngine.modifyRoomCanvas(this._roomSession.roomId, this._canvasIds[0] ?? 0, window.width, window.height);
      this._cinematicController?.onViewportResized(window.width, window.height);
      this._events.dispatchEvent(
        new RoomWidgetRoomViewUpdateEvent(RoomWidgetRoomViewUpdateEvent.ROOM_VIEW_SIZE_CHANGED, window.rectangle),
      );
    }
  }, "onRoomViewResized");
  resizeColorizer = __name((event) => {
    let target = event.target;
    if (target != null) {
      this.fillColorizer(target, this.roomOverlayColor);
    }
  }, "resizeColorizer");
  resizeBackgroundColorizer = __name((event) => {
    let target = event.target;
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
  mouseWheelHandler = __name((event) => {
    if (this.shouldRotateActiveFurnitureWithScroll(event)) {
      this._roomEngine?.rotateActiveObjectPreview(event.delta > 0);
      event.preventDefault();
      return;
    }
    if (event.ctrlKey && !event.altKey && !event.shiftKey) {
      if (this._roomSession?.isGameSession) {
        event.preventDefault();
        return;
      }
      if (event.delta === 0 || this._roomCanvasWrapper == null) return;
      let timer = getTimer();
      let direction = event.delta < 0 ? -1 : 1;
      if (!this.shouldProcessZoomScroll(event.delta, timer)) {
        event.preventDefault();
        return;
      }
      let flashPoint = new FlashPoint();
      this._roomCanvasWrapper.getGlobalPosition(flashPoint);
      let pivotX = Math.trunc(event.stageX - flashPoint.x);
      let pivotY = Math.trunc(event.stageY - flashPoint.y);
      let currentRoomCanvasZoomScale = this.getCurrentRoomCanvasZoomScale();
      let nextZoomScale = this.getNextZoomScale(currentRoomCanvasZoomScale, direction);
      if (Math.abs(nextZoomScale - currentRoomCanvasZoomScale) <= RoomDesktop.ROOM_ZOOM_EPSILON) {
        event.preventDefault();
        return;
      }
      this._pivot = new FlashPoint(pivotX, pivotY);
      this.animateRoomCanvasScale(nextZoomScale, this._pivot);
      this.markZoomScroll(timer);
      event.preventDefault();
    }
  }, "mouseWheelHandler");
  shouldProcessZoomScroll(delta, timer) {
    return Math.abs(delta) >= RoomDesktop.ZOOM_SCROLL_IMMEDIATE_DELTA
      ? true
      : this._lastZoomScrollMillis <= 0 ||
          timer - this._lastZoomScrollMillis > RoomDesktop.ROOM_ZOOM_SCROLL_COOLDOWN_MS;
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
          let tooltipText =
            this._localization?.getLocalization(`${roomObject.getType()}.tooltip`, "${ads.roomad.tooltip}") ?? null;
          if (tooltipText == null) {
            let string = roomObject.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_AD_URL) ?? null;
            if (string != null && string.startsWith("http")) {
              tooltipText = string;
            }
          }
          if (
            tooltipText == null ||
            ((this._canvasToolTip = this._windowManager.createWindow(
              "room_ad_tooltip",
              tooltipText,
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
    let spectatorModeXml = this._assets?.getAssetByName("spectator_mode_xml");
    if (spectatorModeXml == null || this._windowManager == null) return null;
    let spectatorWindow = this._windowManager.buildFromXML(spectatorModeXml.content);
    return spectatorWindow == null
      ? null
      : (this.setBitmap(spectatorWindow.findChildByName("top_left"), "spec_top_left_png"),
        this.setBitmap(spectatorWindow.findChildByName("top_middle"), "spec_top_middle_png"),
        this.setBitmap(spectatorWindow.findChildByName("top_right"), "spec_top_right_png"),
        this.setBitmap(spectatorWindow.findChildByName("middle_left"), "spec_middle_left_png"),
        this.setBitmap(spectatorWindow.findChildByName("middle_right"), "spec_middle_right_png"),
        this.setBitmap(spectatorWindow.findChildByName("bottom_left"), "spec_bottom_left_png"),
        this.setBitmap(spectatorWindow.findChildByName("bottom_middle"), "spec_bottom_middle_png"),
        this.setBitmap(spectatorWindow.findChildByName("bottom_right"), "spec_bottom_right_png"),
        spectatorWindow);
  }
  setBitmap(windowModel, assetName) {
    let wrapper = windowModel;
    if (wrapper == null || this._assets == null) return;
    let content = this._assets.getAssetByName(assetName)?.content ?? null;
    if (content != null) {
      wrapper.bitmap = content.clone();
    }
  }
  onBotSkillListUpdateEvent = __name((event) => {
    let parser = event.getParser();
    if (this._roomSession != null) {
      let rentableBotUserData = this._roomSession.userDataManager.getRentableBotUserData(parser.botId);
      if (rentableBotUserData != null) {
        rentableBotUserData.botSkillData = parser.skillList.concat();
      }
    }
    this._events.dispatchEvent(new RoomWidgetRentableBotSkillListUpdateEvent(parser.botId, parser.skillList));
  }, "onBotSkillListUpdateEvent");
  onBotForceOpenContextMenuEvent = __name((event) => {
    let parser = event.getParser();
    this._events.dispatchEvent(new RoomWidgetRentableBotForceOpenContextMenuEvent(parser.botId));
  }, "onBotForceOpenContextMenuEvent");
  createWidgetHandler(widgetType) {
    switch (widgetType) {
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
  registerWidgetHandler(handler) {
    for (let messageType of handler.getWidgetMessages() ?? []) {
      let value = this._handlersByMessageType.getValue(messageType) ?? [];
      if (!this._handlersByMessageType.hasKey(messageType)) {
        this._handlersByMessageType.add(messageType, value);
      }
      value.push(handler);
    }
    let eventTypes = [...(handler.getProcessedEvents() ?? [])];
    if (eventTypes.length > 0) {
      eventTypes.push(RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET, RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET);
    }
    for (let eventType of eventTypes) {
      let value = this._handlersByEventType.getValue(eventType) ?? [];
      if (!this._handlersByEventType.hasKey(eventType)) {
        this._handlersByEventType.add(eventType, value);
      }
      value.push(handler);
    }
  }
  isGameWidget(widgetType) {
    switch (widgetType) {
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
  checkFurniManipulationRights(roomId, objectId, category) {
    return (
      (this._roomSession?.roomControllerLevel ?? 0) >= RoomControllerLevelEnum.ROOM_CONTROLLER ||
      (this._sessionDataManager?.isAnyRoomController ?? false) ||
      this.isOwnerOfFurniture(this._roomEngine?.getRoomObject(roomId, objectId, category) ?? null) ||
      (this._roomEngine?.activeRoomHasFreeFurniMovementsMode ?? false)
    );
  }
  isFurnitureSelectionDisabled(roomEngineObjectEvent) {
    let disabled = false;
    let roomObject =
      this.roomEngine?.getRoomObject(
        roomEngineObjectEvent.roomId,
        roomEngineObjectEvent.objectId,
        roomEngineObjectEvent.category,
      ) ?? null;
    if (roomObject != null) {
      let model = roomObject.getModel();
      if (model != null && model.getNumber(RoomObjectVariableEnum.FURNITURE_SELECTION_DISABLE) === 1) {
        disabled = true;
        if (this._sessionDataManager?.isAnyRoomController) {
          disabled = false;
        }
      }
    }
    return disabled;
  }
  toggleZoom() {
    if (
      this.allowsRoomZoom() &&
      !(this._roomSession == null || this._roomSession.isGameSession || this._roomEngine == null)
    )
      if (this._roomEngine.getBoolean("zoom.enabled")) {
        let targetScale = this.getCurrentRoomCanvasZoomScale() === 1 ? 0.5 : 1;
        this.animateRoomCanvasScale(targetScale);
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
  getNextZoomScale(currentScale, direction) {
    if (Number.isNaN(currentScale) || direction === 0) return currentScale;
    if (direction > 0) {
      if (
        currentScale >=
        RoomDesktop.ROOM_ZOOM_SCALES[RoomDesktop.ROOM_ZOOM_SCALES.length - 1] - RoomDesktop.ROOM_ZOOM_EPSILON
      )
        return currentScale;
      for (let i = 0; i < RoomDesktop.ROOM_ZOOM_SCALES.length; i++) {
        let zoomScale = RoomDesktop.ROOM_ZOOM_SCALES[i];
        if (zoomScale > currentScale + RoomDesktop.ROOM_ZOOM_EPSILON) return zoomScale;
      }
      return RoomDesktop.ROOM_ZOOM_SCALES[RoomDesktop.ROOM_ZOOM_SCALES.length - 1];
    }
    if (currentScale <= RoomDesktop.ROOM_ZOOM_SCALES[0] + RoomDesktop.ROOM_ZOOM_EPSILON) return currentScale;
    for (let i = RoomDesktop.ROOM_ZOOM_SCALES.length - 1; i >= 0; i--) {
      let zoomScale = RoomDesktop.ROOM_ZOOM_SCALES[i];
      if (zoomScale < currentScale - RoomDesktop.ROOM_ZOOM_EPSILON) return zoomScale;
    }
    return RoomDesktop.ROOM_ZOOM_SCALES[0];
  }
  canUseAnimatedRoomZoom() {
    return (
      (this._cinematicController?.isRoomZoomAllowed ?? true) &&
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
  clampRoomCanvasZoomScale(scale) {
    return Math.max(
      RoomDesktop.ROOM_ZOOM_SCALES[0],
      Math.min(RoomDesktop.ROOM_ZOOM_SCALES[RoomDesktop.ROOM_ZOOM_SCALES.length - 1], scale),
    );
  }
  getNearestZoomScale(scale) {
    let nearest = RoomDesktop.ROOM_ZOOM_SCALES[0];
    let nearestDistance = Math.abs(scale - nearest);
    for (let candidate of RoomDesktop.ROOM_ZOOM_SCALES) {
      let distance = Math.abs(scale - candidate);
      if (distance < nearestDistance) {
        nearest = candidate;
        nearestDistance = distance;
      }
    }
    return nearest;
  }
  getZoomAnimationStep(current, target, deltaTime) {
    let remaining = Math.abs(target - current);
    let frameMs = deltaTime > 0 ? Math.min(deltaTime, 50) : RoomDesktop.REFERENCE_FRAME_MS;
    return Math.min(remaining, (0.14 * frameMs) / RoomDesktop.REFERENCE_FRAME_MS);
  }
  scaleToZoomAnimationValue(scale) {
    return Math.log(scale) / Math.LN2;
  }
  zoomLevelToScale(level) {
    return Math.pow(2, level);
  }
  updateColor() {
    let now = Date.now();
    let colorChanged = this._roomColorTransitioner?.updateColor(now) ?? false;
    let backgroundChanged = this._roomBackgroundColorTransitioner?.updateColor(now) ?? false;
    if (colorChanged && this._roomColorTransitioner != null) {
      this._roomColorValue = this._roomColorTransitioner.color;
      this.drawRoomColor();
    }
    if (backgroundChanged && this._roomBackgroundColorTransitioner != null) {
      this._roomBackgroundColor = this._roomBackgroundColorTransitioner.color;
    }
    if (colorChanged || backgroundChanged) {
      this.drawRoomBackgroundColor();
    }
  }
  drawRoomColor() {
    let roomView = this._layoutManager.getRoomView();
    if (roomView == null) return;
    let colorizerWrapper = roomView.getChildByName("colorizer_wrapper");
    if (colorizerWrapper != null) {
      this.fillColorizer(colorizerWrapper, this.roomOverlayColor);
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
    let backgroundWrapper = roomView.getChildByName("background_wrapper");
    if (backgroundWrapper != null) {
      this.fillBackgroundColorizer(backgroundWrapper);
    }
  }
  redrawColorizers() {
    let roomView = this._layoutManager.getRoomView();
    if (roomView == null) return;
    let colorizerWrapper = roomView.getChildByName("colorizer_wrapper");
    let backgroundWrapper = roomView.getChildByName("background_wrapper");
    if (colorizerWrapper != null) {
      this.fillColorizer(colorizerWrapper, this.roomOverlayColor);
    }
    if (backgroundWrapper != null) {
      this.fillBackgroundColorizer(backgroundWrapper);
    }
  }
  fillBackgroundColorizer(displayObjectWrapperController) {
    displayObjectWrapperController.visible = this._roomBackgroundColor !== 0;
    this.fillColorizer(displayObjectWrapperController, this.roomBackgroundFill);
  }
  fillColorizer(wrapper, color) {
    let displayObject = wrapper.getDisplayObject();
    if (displayObject != null) {
      displayObject.graphics.clear();
      displayObject.graphics.beginFill(color);
      displayObject.graphics.drawRect(0, 0, wrapper.width, wrapper.height);
      displayObject.graphics.endFill();
    }
  }
};
