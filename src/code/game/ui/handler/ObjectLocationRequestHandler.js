var ObjectLocationRequestHandler = class {
  static {
    __name(this, "ObjectLocationRequestHandler");
  }
  _disposed = false;
  _container = null;
  dispose() {
    this._disposed = true;
    this._container = null;
  }
  get disposed() {
    return this._disposed;
  }
  get type() {
    return "";
  }
  set container(container) {
    this._container = container;
  }
  getWidgetMessages() {
    return [
      RoomWidgetGetObjectLocationMessage.WIDGET_MESSAGE_GET_OBJECT_LOCATION,
      RoomWidgetGetObjectLocationMessage.WIDGET_MESSAGE_GET_GAME_OBJECT_LOCATION,
    ];
  }
  processWidgetMessage(roomWidgetMessage) {
    if (roomWidgetMessage == null || this._container == null) return null;
    let locationMessage = roomWidgetMessage instanceof RoomWidgetGetObjectLocationMessage ? roomWidgetMessage : null;
    if (locationMessage == null) return null;
    let roomSession = this._container.roomSession;
    let boundingRectangle = null;
    let screenLocation = null;
    let roomViewRect = null;
    switch (roomWidgetMessage.type) {
      case RoomWidgetGetObjectLocationMessage.WIDGET_MESSAGE_GET_OBJECT_LOCATION: {
        if (roomSession?.userDataManager == null) return null;
        let userDataByType = roomSession.userDataManager.getUserDataByType(
          locationMessage.objectId,
          locationMessage.objectType,
        );
        if (userDataByType != null) {
          boundingRectangle =
            this._container.roomEngine?.getRoomObjectBoundingRectangle(
              roomSession.roomId,
              userDataByType.roomObjectId,
              RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
              this._container.getFirstCanvasId(),
            ) ?? null;
          screenLocation =
            this._container.roomEngine?.getRoomObjectScreenLocation(
              roomSession.roomId,
              userDataByType.roomObjectId,
              RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
              this._container.getFirstCanvasId(),
            ) ?? null;
          roomViewRect = this._container.getRoomViewRect();
          if (boundingRectangle != null && roomViewRect != null && screenLocation != null) {
            boundingRectangle.offset(roomViewRect.x, roomViewRect.y);
            screenLocation.offset(roomViewRect.x, roomViewRect.y);
          }
        }
        return new RoomWidgetUserLocationUpdateEvent(locationMessage.objectId, boundingRectangle, screenLocation);
      }
      case RoomWidgetGetObjectLocationMessage.WIDGET_MESSAGE_GET_GAME_OBJECT_LOCATION:
        return roomSession == null
          ? null
          : ((boundingRectangle =
              this._container.roomEngine?.getRoomObjectBoundingRectangle(
                roomSession.roomId,
                locationMessage.objectId,
                RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
                this._container.getFirstCanvasId(),
              ) ?? null),
            (screenLocation =
              this._container.roomEngine?.getRoomObjectScreenLocation(
                roomSession.roomId,
                locationMessage.objectId,
                RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
                this._container.getFirstCanvasId(),
              ) ?? null),
            (roomViewRect = this._container.getRoomViewRect()),
            boundingRectangle != null &&
              roomViewRect != null &&
              screenLocation != null &&
              (boundingRectangle.offset(roomViewRect.x, roomViewRect.y),
              screenLocation.offset(roomViewRect.x, roomViewRect.y)),
            new RoomWidgetUserLocationUpdateEvent(locationMessage.objectId, boundingRectangle, screenLocation));
    }
    return null;
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(event) {}
  update() {}
};
