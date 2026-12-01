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
  set container(e) {
    this._container = e;
  }
  dispose() {
    this._disposed = true;
    this._container = null;
  }
  getWidgetMessages() {
    return [RoomWidgetLetUserInMessage.LET_USER_IN];
  }
  processWidgetMessage(e) {
    if (e.type === RoomWidgetLetUserInMessage.LET_USER_IN) {
      let t = e instanceof RoomWidgetLetUserInMessage ? e : null;
      if (t == null) return null;
      this._container?.roomSession?.letUserIn(t.userName, t.canEnter);
    }
    return null;
  }
  getProcessedEvents() {
    return [RoomSessionDoorbellEvent.DOORBELL, RoomSessionDoorbellEvent.REJECTED, RoomSessionDoorbellEvent.ACCEPTED];
  }
  processEvent(e) {
    let t = null;
    switch (e.type) {
      case RoomSessionDoorbellEvent.DOORBELL:
        t = e;
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetDoorbellEvent(RoomWidgetDoorbellEvent.RINGING, t.userName),
        );
        break;
      case RoomSessionDoorbellEvent.REJECTED:
        t = e;
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetDoorbellEvent(RoomWidgetDoorbellEvent.REJECTED, t.userName),
        );
        break;
      case RoomSessionDoorbellEvent.ACCEPTED:
        t = e;
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetDoorbellEvent(RoomWidgetDoorbellEvent.ACCEPTED, t.userName),
        );
        break;
    }
  }
  update() {}
};
