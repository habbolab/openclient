var FurnitureBackgroundColorWidgetHandler = class {
  static {
    __name(this, "FurnitureBackgroundColorWidgetHandler");
  }
  _previewerDisposed = false;
  _widget = null;
  _container = null;
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.ROOM_BACKGROUND_COLOR;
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
    return [RoomEngineToWidgetEvent.REQUEST_BACKGROUND_COLOR];
  }
  processEvent(event) {
    switch (event.type) {
      case RoomEngineToWidgetEvent.REQUEST_BACKGROUND_COLOR: {
        if (!this.validateRights()) return;
        let requestEvent = event;
        let roomObject = this._container?.roomEngine?.getRoomObject(
          requestEvent.roomId,
          requestEvent.objectId,
          requestEvent.category,
        );
        let model = roomObject?.getModel();
        if (roomObject == null || model == null) return;
        let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_ROOM_BACKGROUND_COLOR_HUE);
        let saturation = model.getNumber(RoomObjectVariableEnum.FURNITURE_ROOM_BACKGROUND_COLOR_SATURATION);
        let lightness = model.getNumber(RoomObjectVariableEnum.FURNITURE_ROOM_BACKGROUND_COLOR_LIGHTNESS);
        this._widget?.open(roomObject.getId(), number, saturation, lightness);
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
