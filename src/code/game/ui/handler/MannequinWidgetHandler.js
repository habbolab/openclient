var MannequinWidgetHandler = class {
  static {
    __name(this, "MannequinWidgetHandler");
  }
  _previewerDisposed = false;
  _widget = null;
  _container = null;
  get disposed() {
    return this._previewerDisposed;
  }
  dispose() {
    if (!this._previewerDisposed) {
      this.container = null;
      this._previewerDisposed = true;
    }
  }
  get type() {
    return RoomWidgetEnum.MANNEQUIN;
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
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(roomWidgetMessage) {
    return null;
  }
  getProcessedEvents() {
    return [RoomEngineToWidgetEvent.REQUEST_MANNEQUIN];
  }
  processEvent(event) {
    switch (event.type) {
      case RoomEngineToWidgetEvent.REQUEST_MANNEQUIN: {
        let mannequinEvent = event;
        let roomObject = this._container?.roomEngine?.getRoomObject(
          mannequinEvent.roomId,
          mannequinEvent.objectId,
          mannequinEvent.category,
        );
        let model = roomObject?.getModel();
        let figure = model?.getString(RoomObjectVariableEnum.FURNITURE_MANNEQUIN_FIGURE) ?? null;
        let gender = model?.getString(RoomObjectVariableEnum.FURNITURE_MANNEQUIN_GENDER) ?? null;
        let name = model?.getString(RoomObjectVariableEnum.FURNITURE_MANNEQUIN_NAME) ?? "";
        if (figure != null && gender != null) {
          this._widget?.open(roomObject?.getId() ?? mannequinEvent.objectId, figure, gender, name);
        }
        break;
      }
    }
  }
  update() {}
};
