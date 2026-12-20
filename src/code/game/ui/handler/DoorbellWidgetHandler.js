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
      let letUserInMessage = roomWidgetMessage instanceof RoomWidgetLetUserInMessage ? roomWidgetMessage : null;
      if (letUserInMessage == null) return null;
      this._container?.roomSession?.letUserIn(letUserInMessage.userName, letUserInMessage.canEnter);
    }
    return null;
  }
  getProcessedEvents() {
    return [RoomSessionDoorbellEvent.DOORBELL, RoomSessionDoorbellEvent.REJECTED, RoomSessionDoorbellEvent.ACCEPTED];
  }
  processEvent(event) {
    let doorbellEvent = null;
    switch (event.type) {
      case RoomSessionDoorbellEvent.DOORBELL:
        doorbellEvent = event;
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetDoorbellEvent(RoomWidgetDoorbellEvent.RINGING, doorbellEvent.userName),
        );
        break;
      case RoomSessionDoorbellEvent.REJECTED:
        doorbellEvent = event;
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetDoorbellEvent(RoomWidgetDoorbellEvent.REJECTED, doorbellEvent.userName),
        );
        break;
      case RoomSessionDoorbellEvent.ACCEPTED:
        doorbellEvent = event;
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetDoorbellEvent(RoomWidgetDoorbellEvent.ACCEPTED, doorbellEvent.userName),
        );
        break;
    }
  }
  update() {}
};
