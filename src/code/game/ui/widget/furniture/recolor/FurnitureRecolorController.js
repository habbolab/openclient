var FurnitureRecolorController = class {
  constructor(e) {
    this._widget = e;
    this._connection = this.container.connection;
    this._messageEvents = [new FurniRecolorUpdateMessageEvent(this.onFurniRecolorUpdate)];
    for (let t of this._messageEvents) this._connection.addMessageEvent(t);
  }
  static {
    __name(this, "FurnitureRecolorController");
  }
  _connection;
  _view = null;
  _roomId = 0;
  _furniId = 0;
  _pendingColor = NaN;
  _messageEvents;
  _disposed = false;
  open(e, t) {
    if (t !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE || !this.hasRights) return;
    this._roomId = this.container.roomSession.roomId;
    this._furniId = e | 0;
    let r = this.furniture;
    if (r == null) return;
    let a = r.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_RECOLORABLE_COLOR);
    if (!isNaN(a)) {
      this._pendingColor = NaN;
      this._view ??= new FurnitureRecolorView(this);
      this._view.open(r, a >>> 0, this.collectRoomColors());
    }
  }
  collectRoomColors() {
    let e = [];
    let t = new Set();
    let r = this.container.roomEngine.getRoomObjectCount(
      this._roomId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    for (let a = 0; a < r; a++) {
      let s = this.container.roomEngine.getRoomObjectWithIndex(
        this._roomId,
        a,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
      );
      if (s == null) continue;
      let o = s.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_RECOLORABLE_COLOR);
      if (!isNaN(o) && this.allowedColors.indexOf(o >>> 0) >= 0 && !t.has(o)) {
        t.add(o);
        e.push(o >>> 0);
      }
    }
    return e.sort((a, s) => a - s);
  }
  apply(e, t) {
    e >>>= 0;
    t |= 0;
    if (!this.hasRights || this.container.roomSession.roomId !== this._roomId || this.furniture == null) {
      this._view.hide();
      return;
    }
    if (!(this.allowedColors.indexOf(e) < 0)) {
      this._pendingColor = e;
      this.send(new RecolorFurnitureMessageComposer(this._furniId, t, e));
    }
  }
  onFurniRecolorUpdate = __name((e) => {
    if (!(
      isNaN(this._pendingColor) ||
      this.container.roomSession == null ||
      this.container.roomSession.roomId !== this._roomId
    ))
      for (let t of e.getParser().updates) {
        let r = ((t.red << 16) | (t.green << 8) | t.blue) >>> 0;
        if (r === this._pendingColor && t.furniIds.indexOf(this._furniId) >= 0) {
          this._pendingColor = NaN;
          this._view.updateOriginalColor(r);
          this._view.updateRoomColors(this.collectRoomColors());
          return;
        }
      }
  }, "onFurniRecolorUpdate");
  onFurnitureRemoved(e, t) {
    if (this._view != null && e === this._furniId && t === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
      this._view.hide();
    }
  }
  send(e) {
    this.container.connection.send(e);
  }
  get hasRights() {
    let e = this.container.roomSession;
    return (
      e != null &&
      !e.playTestMode &&
      (e.isRoomOwner ||
        e.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER ||
        this.container.sessionDataManager.isAnyRoomController)
    );
  }
  get furniture() {
    return this.container.roomEngine.getRoomObject(
      this._roomId,
      this._furniId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
  }
  get allowedColors() {
    let e = this.furniture;
    if (e == null) return [];
    let t = e.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID) | 0;
    let r = this.container.sessionDataManager.getFloorItemData(t);
    return r == null ? [] : RecolorableFurniturePalette.getColors(this._widget.config, r.className);
  }
  get container() {
    return this._widget.handlerContainer;
  }
  get assets() {
    return this._widget.assets;
  }
  get roomEngine() {
    return this.container.roomEngine;
  }
  get windowManager() {
    return this._widget.windowManager;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      for (let e of this._messageEvents) this._connection.removeMessageEvent(e);
      this._messageEvents = null;
      this._connection = null;
      this._view?.dispose();
      this._view = null;
      this._widget = null;
    }
  }
};
