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
  set widget(e) {
    this._widget = e;
  }
  get container() {
    return this._container;
  }
  set container(e) {
    this._container = e;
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
  processWidgetMessage(e) {
    return null;
  }
  getProcessedEvents() {
    return [RoomEngineToWidgetEvent.REQUEST_BACKGROUND_COLOR];
  }
  processEvent(e) {
    switch (e.type) {
      case RoomEngineToWidgetEvent.REQUEST_BACKGROUND_COLOR: {
        if (!this.validateRights()) return;
        let t = e;
        let r = this._container?.roomEngine?.getRoomObject(t.roomId, t.objectId, t.category);
        let a = r?.getModel();
        if (r == null || a == null) return;
        let s = a.getNumber(RoomObjectVariableEnum.FURNITURE_ROOM_BACKGROUND_COLOR_HUE);
        let o = a.getNumber(RoomObjectVariableEnum.FURNITURE_ROOM_BACKGROUND_COLOR_SATURATION);
        let d = a.getNumber(RoomObjectVariableEnum.FURNITURE_ROOM_BACKGROUND_COLOR_LIGHTNESS);
        this._widget?.open(r.getId(), s, o, d);
        break;
      }
    }
  }
  update() {}
  validateRights() {
    let e = this._container?.roomSession ?? null;
    let t = this._container?.sessionDataManager ?? null;
    let r = e?.isRoomOwner ?? false;
    let a =
      (e?.roomControllerLevel ?? RoomControllerLevelEnum.NOT_CONTROLLER) >= RoomControllerLevelEnum.ROOM_CONTROLLER;
    let s = t?.isAnyRoomController ?? false;
    return r || s || a;
  }
};
