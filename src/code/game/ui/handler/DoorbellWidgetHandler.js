var DoorbellWidgetHandler = class {
  static {
    __name(this, "DoorbellWidgetHandler");
  }
  _disposed = false;
  _container = null;
  get disposed() {
    return this._disposed;
  }
  get type() {
    return RoomWidgetEnum.DOORBELL;
  }
  set container(container) {
    this._container = container;
  }
  dispose() {
    this._disposed = true;
    this._container = null;
  }
  getWidgetMessages() {
    return [RoomWidgetLetUserInMessage.LET_USER_IN];
  }
  processWidgetMessage(roomWidgetMessage) {
    if (roomWidgetMessage.type === RoomWidgetLetUserInMessage.LET_USER_IN) {
      let t = roomWidgetMessage instanceof RoomWidgetLetUserInMessage ? roomWidgetMessage : null;
      if (t == null) return null;
      this._container?.roomSession?.letUserIn(t.userName, t.canEnter);
    }
    return null;
  }
  getProcessedEvents() {
    return [RoomSessionDoorbellEvent.DOORBELL, RoomSessionDoorbellEvent.REJECTED, RoomSessionDoorbellEvent.ACCEPTED];
  }
  processEvent(event) {
    let t = null;
    switch (event.type) {
      case RoomSessionDoorbellEvent.DOORBELL:
        t = event;
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetDoorbellEvent(RoomWidgetDoorbellEvent.RINGING, t.userName),
        );
        break;
      case RoomSessionDoorbellEvent.REJECTED:
        t = event;
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetDoorbellEvent(RoomWidgetDoorbellEvent.REJECTED, t.userName),
        );
        break;
      case RoomSessionDoorbellEvent.ACCEPTED:
        t = event;
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetDoorbellEvent(RoomWidgetDoorbellEvent.ACCEPTED, t.userName),
        );
        break;
    }
  }
  update() {}
};
