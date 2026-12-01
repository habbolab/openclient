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
  set container(e) {
    this._container = e;
  }
  getWidgetMessages() {
    return [
      RoomWidgetGetObjectLocationMessage.WIDGET_MESSAGE_GET_OBJECT_LOCATION,
      RoomWidgetGetObjectLocationMessage.WIDGET_MESSAGE_GET_GAME_OBJECT_LOCATION,
    ];
  }
  processWidgetMessage(e) {
    if (e == null || this._container == null) return null;
    let t = e instanceof RoomWidgetGetObjectLocationMessage ? e : null;
    if (t == null) return null;
    let r = this._container.roomSession;
    let a = null;
    let s = null;
    let o = null;
    switch (e.type) {
      case RoomWidgetGetObjectLocationMessage.WIDGET_MESSAGE_GET_OBJECT_LOCATION: {
        if (r?.userDataManager == null) return null;
        let d = r.userDataManager.getUserDataByType(t.objectId, t.objectType);
        if (d != null) {
          a =
            this._container.roomEngine?.getRoomObjectBoundingRectangle(
              r.roomId,
              d.roomObjectId,
              RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
              this._container.getFirstCanvasId(),
            ) ?? null;
          s =
            this._container.roomEngine?.getRoomObjectScreenLocation(
              r.roomId,
              d.roomObjectId,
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
        return r == null
          ? null
          : ((a =
              this._container.roomEngine?.getRoomObjectBoundingRectangle(
                r.roomId,
                t.objectId,
                RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
                this._container.getFirstCanvasId(),
              ) ?? null),
            (s =
              this._container.roomEngine?.getRoomObjectScreenLocation(
                r.roomId,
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
  processEvent(e) {}
  update() {}
};
