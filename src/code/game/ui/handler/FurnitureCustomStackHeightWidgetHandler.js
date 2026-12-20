var FurnitureCustomStackHeightWidgetHandler = class {
  static {
    __name(this, "FurnitureCustomStackHeightWidgetHandler");
  }
  _container = null;
  _widget = null;
  _stackHeightRoomId = -1;
  _stackHeightObjectId = -1;
  _currentStackHeight = Number.NaN;
  set widget(widget) {
    this._widget = widget;
  }
  get type() {
    return RoomWidgetEnum.CUSTOM_STACK_HEIGHT;
  }
  set container(container) {
    if (this._container != null) {
      this._container.removeUpdateListener(this);
    }
    this._container = container;
    if (this._container != null) {
      this._container.addUpdateListener(this);
    }
  }
  get container() {
    return this._container;
  }
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(roomWidgetMessage) {
    return null;
  }
  getProcessedEvents() {
    return [RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET, RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET];
  }
  processEvent(event) {
    let widgetEvent = event;
    switch (event.type) {
      case RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET:
        if (widgetEvent != null && this._container?.roomEngine != null) {
          this._stackHeightRoomId = widgetEvent.roomId;
          this._stackHeightObjectId = widgetEvent.objectId;
          let roomObject = this._container.roomEngine.getRoomObject(
            widgetEvent.roomId,
            widgetEvent.objectId,
            widgetEvent.category,
          );
          if (roomObject != null && this.validateRights(roomObject)) {
            let number = roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID) ?? 0;
            let isWalkMagicTile =
              this.container?.sessionDataManager?.getFloorItemData(number)?.className.indexOf("tile_walkmagic") === 0;
            let isMultiWalk = (roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_EXTRA) ?? 0) === 1;
            let currentStackHeight = this.getCurrentStackHeight(roomObject);
            this._widget?.open(this._stackHeightObjectId, currentStackHeight, isWalkMagicTile ?? false, isMultiWalk);
            this._currentStackHeight = currentStackHeight;
          }
        }
        break;
      case RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET:
        if (
          widgetEvent != null &&
          this._container?.roomEngine != null &&
          this._widget != null &&
          this._stackHeightObjectId === widgetEvent.objectId
        ) {
          this._widget.hide();
          this.resetTrackedFurni();
        }
        break;
    }
  }
  update() {
    if (
      this._container == null ||
      this._container.roomEngine == null ||
      this._widget == null ||
      this._widget.mainWindow == null ||
      !this._widget.mainWindow.visible ||
      this._stackHeightRoomId < 0 ||
      this._stackHeightObjectId < 0
    )
      return;
    let roomObject = this._container.roomEngine.getRoomObject(
      this._stackHeightRoomId,
      this._stackHeightObjectId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    if (roomObject == null || !this.validateRights(roomObject)) return;
    let currentStackHeight = this.getCurrentStackHeight(roomObject);
    if (Number.isNaN(this._currentStackHeight) || this._currentStackHeight !== currentStackHeight) {
      this._currentStackHeight = currentStackHeight;
      this._widget.updateHeight(roomObject.getId(), currentStackHeight);
    }
  }
  dispose() {
    if (this._container != null) {
      this._container.removeUpdateListener(this);
    }
    this.resetTrackedFurni();
    this._container = null;
    this._widget = null;
  }
  get disposed() {
    return this._container == null;
  }
  getCurrentStackHeight(roomObject) {
    let location = roomObject?.getLocation() ?? null;
    if (location == null) return 0;
    let height = location.z;
    return Number.isNaN(height) ? 0 : height;
  }
  validateRights(roomObject = null) {
    let isRoomOwner = this._container?.roomSession?.isRoomOwner ?? false;
    let isRoomController =
      (this._container?.roomSession?.roomControllerLevel ?? 0) >= RoomControllerLevelEnum.ROOM_CONTROLLER;
    let isAnyRoomController = this._container?.sessionDataManager?.isAnyRoomController ?? false;
    let isFurnitureOwner = roomObject != null && (this._container?.isOwnerOfFurniture(roomObject) ?? false);
    return isRoomOwner || isAnyRoomController || isRoomController || isFurnitureOwner;
  }
  resetTrackedFurni() {
    this._stackHeightRoomId = -1;
    this._stackHeightObjectId = -1;
    this._currentStackHeight = Number.NaN;
  }
};
