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
  set widget(e) {
    this._widget = e;
  }
  get container() {
    return this._container;
  }
  set container(e) {
    this._container = e;
  }
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(e) {
    return null;
  }
  getProcessedEvents() {
    return [RoomEngineToWidgetEvent.REQUEST_MANNEQUIN];
  }
  processEvent(e) {
    switch (e.type) {
      case RoomEngineToWidgetEvent.REQUEST_MANNEQUIN: {
        let t = e;
        let r = this._container?.roomEngine?.getRoomObject(t.roomId, t.objectId, t.category);
        let a = r?.getModel();
        let s = a?.getString(RoomObjectVariableEnum.FURNITURE_MANNEQUIN_FIGURE) ?? null;
        let o = a?.getString(RoomObjectVariableEnum.FURNITURE_MANNEQUIN_GENDER) ?? null;
        let d = a?.getString(RoomObjectVariableEnum.FURNITURE_MANNEQUIN_NAME) ?? "";
        if (s != null && o != null) {
          this._widget?.open(r?.getId() ?? t.objectId, s, o, d);
        }
        break;
      }
    }
  }
  update() {}
};
