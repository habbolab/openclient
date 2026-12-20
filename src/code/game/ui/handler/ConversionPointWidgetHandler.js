var ConversionPointWidgetHandler = class {
  static {
    __name(this, "ConversionPointWidgetHandler");
  }
  _previewerDisposed = false;
  _container = null;
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.CONVERSION_TRACKING;
  }
  set container(container) {
    this._container = container;
  }
  dispose() {
    this._previewerDisposed = true;
    this._container = null;
  }
  getWidgetMessages() {
    return [RoomWidgetConversionPointMessage.CONVERSION_POINT];
  }
  processWidgetMessage(roomWidgetMessage) {
    switch (roomWidgetMessage.type) {
      case RoomWidgetConversionPointMessage.CONVERSION_POINT: {
        let conversionPointMessage =
          roomWidgetMessage instanceof RoomWidgetConversionPointMessage ? roomWidgetMessage : null;
        if (conversionPointMessage == null) return null;
        this._container?.roomSession?.sendConversionPoint(
          conversionPointMessage.category,
          conversionPointMessage.pointType,
          conversionPointMessage.action,
          conversionPointMessage.extraString,
          conversionPointMessage.extraInt,
        );
        break;
      }
    }
    return null;
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(event) {}
  update() {}
};
