var FurnitureAreaHideWidgetHandler = class {
  static {
    __name(this, "FurnitureAreaHideWidgetHandler");
  }
  _previewerDisposed = false;
  _widget = null;
  _container = null;
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.AREA_HIDE;
  }
  set widget(widget) {
    this._widget = widget;
  }
  get container() {
    return this._container;
  }
  set container(container) {
    this._container = container;
  }
  dispose() {
    if (!this._previewerDisposed) {
      this.container = null;
      this._previewerDisposed = true;
    }
  }
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(roomWidgetMessage) {
    return null;
  }
  getProcessedEvents() {
    return [RoomEngineToWidgetEvent.REQUEST_AREA_HIDE, RoomEngineAreaHideStateWidgetEvent.UPDATE_STATE_AREA_HIDE];
  }
  processEvent(event) {
    switch (event.type) {
      case RoomEngineToWidgetEvent.REQUEST_AREA_HIDE: {
        if (!this.validateRights()) return;
        let requestEvent = event;
        let roomObject = this._container?.roomEngine?.getRoomObject(
          requestEvent.roomId,
          requestEvent.objectId,
          requestEvent.category,
        );
        let model = roomObject?.getModel();
        if (roomObject == null || model == null) return;
        let isOn = roomObject.getState(0) !== 0;
        let rootX = model.getNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_ROOT_X);
        let rootY = model.getNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_ROOT_Y);
        let areaWidth = model.getNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_WIDTH);
        let areaLength = model.getNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_LENGTH);
        let invisibility = model.getNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_INVISIBILITY) === 1;
        let hideWallItems = model.getNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_WALL_ITEMS) === 1;
        let invert = model.getNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_INVERT) === 1;
        this._widget?.open(
          roomObject.getId(),
          isOn,
          rootX,
          rootY,
          areaWidth,
          areaLength,
          invisibility,
          hideWallItems,
          invert,
        );
        break;
      }
      case RoomEngineAreaHideStateWidgetEvent.UPDATE_STATE_AREA_HIDE: {
        let stateEvent = event;
        this._widget?.updateStatus(stateEvent.objectId, stateEvent.isOn);
        break;
      }
    }
  }
  update() {}
  validateRights() {
    let roomSession = this._container?.roomSession ?? null;
    let sessionDataManager = this._container?.sessionDataManager ?? null;
    let isRoomOwner = roomSession?.isRoomOwner ?? false;
    let isRoomController =
      (roomSession?.roomControllerLevel ?? RoomControllerLevelEnum.NOT_CONTROLLER) >=
      RoomControllerLevelEnum.ROOM_CONTROLLER;
    let isAnyRoomController = sessionDataManager?.isAnyRoomController ?? false;
    return isRoomOwner || isAnyRoomController || isRoomController;
  }
};
