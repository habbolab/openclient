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
    let t = roomWidgetMessage instanceof RoomWidgetGetObjectLocationMessage ? roomWidgetMessage : null;
    if (t == null) return null;
    let roomSession = this._container.roomSession;
    let a = null;
    let s = null;
    let o = null;
    switch (roomWidgetMessage.type) {
      case RoomWidgetGetObjectLocationMessage.WIDGET_MESSAGE_GET_OBJECT_LOCATION: {
        if (roomSession?.userDataManager == null) return null;
        let userDataByType = roomSession.userDataManager.getUserDataByType(t.objectId, t.objectType);
        if (userDataByType != null) {
          a =
            this._container.roomEngine?.getRoomObjectBoundingRectangle(
              roomSession.roomId,
              userDataByType.roomObjectId,
              RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
              this._container.getFirstCanvasId(),
            ) ?? null;
          s =
            this._container.roomEngine?.getRoomObjectScreenLocation(
              roomSession.roomId,
              userDataByType.roomObjectId,
              RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
              this._container.getFirstCanvasId(),
            ) ?? null;
          o = this._container.getRoomViewRect();
          if (a != null && o != null && s != null) {
            a.offset(o.x, o.y);
            s.offset(o.x, o.y);
          }
        }
        return new RoomWidgetUserLocationUpdateEvent(t.objectId, a, s);
      }
      case RoomWidgetGetObjectLocationMessage.WIDGET_MESSAGE_GET_GAME_OBJECT_LOCATION:
        return roomSession == null
          ? null
          : ((a =
              this._container.roomEngine?.getRoomObjectBoundingRectangle(
                roomSession.roomId,
                t.objectId,
                RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
                this._container.getFirstCanvasId(),
              ) ?? null),
            (s =
              this._container.roomEngine?.getRoomObjectScreenLocation(
                roomSession.roomId,
                t.objectId,
                RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
                this._container.getFirstCanvasId(),
              ) ?? null),
            (o = this._container.getRoomViewRect()),
            a != null && o != null && s != null && (a.offset(o.x, o.y), s.offset(o.x, o.y)),
            new RoomWidgetUserLocationUpdateEvent(t.objectId, a, s));
    }
    return null;
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(event) {}
  update() {}
};
