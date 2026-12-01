var FurnitureAreaHideWidgetHandler = class {
  static {
    __name(this, "FurnitureAreaHideWidgetHandler");
  }
  _previewerDisposed = false;
  _widget = null;
  _container = null;
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.AREA_HIDE;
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
    return [RoomEngineToWidgetEvent.REQUEST_AREA_HIDE, RoomEngineAreaHideStateWidgetEvent.UPDATE_STATE_AREA_HIDE];
  }
  processEvent(e) {
    switch (e.type) {
      case RoomEngineToWidgetEvent.REQUEST_AREA_HIDE: {
        if (!this.validateRights()) return;
        let t = e;
        let r = this._container?.roomEngine?.getRoomObject(t.roomId, t.objectId, t.category);
        let a = r?.getModel();
        if (r == null || a == null) return;
        let s = r.getState(0) !== 0;
        let o = a.getNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_ROOT_X);
        let d = a.getNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_ROOT_Y);
        let c = a.getNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_WIDTH);
        let f = a.getNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_LENGTH);
        let l = a.getNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_INVISIBILITY) === 1;
        let b = a.getNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_WALL_ITEMS) === 1;
        let _ = a.getNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_INVERT) === 1;
        this._widget?.open(r.getId(), s, o, d, c, f, l, b, _);
        break;
      }
      case RoomEngineAreaHideStateWidgetEvent.UPDATE_STATE_AREA_HIDE: {
        let t = e;
        this._widget?.updateStatus(t.objectId, t.isOn);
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
