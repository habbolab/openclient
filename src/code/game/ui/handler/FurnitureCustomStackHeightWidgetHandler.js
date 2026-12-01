var FurnitureCustomStackHeightWidgetHandler = class {
  static {
    __name(this, "FurnitureCustomStackHeightWidgetHandler");
  }
  _container = null;
  _widget = null;
  _stackHeightRoomId = -1;
  _stackHeightObjectId = -1;
  _currentStackHeight = Number.NaN;
  set widget(e) {
    this._widget = e;
  }
  get type() {
    return RoomWidgetEnum.CUSTOM_STACK_HEIGHT;
  }
  set container(e) {
    if (this._container != null) {
      this._container.removeUpdateListener(this);
    }
    this._container = e;
    if (this._container != null) {
      this._container.addUpdateListener(this);
    }
  }
  get container() {
    return this._container;
  }
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(e) {
    return null;
  }
  getProcessedEvents() {
    return [RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET, RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET];
  }
  processEvent(e) {
    let t = e;
    switch (e.type) {
      case RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET:
        if (t != null && this._container?.roomEngine != null) {
          this._stackHeightRoomId = t.roomId;
          this._stackHeightObjectId = t.objectId;
          let r = this._container.roomEngine.getRoomObject(t.roomId, t.objectId, t.category);
          if (r != null && this.validateRights(r)) {
            let a = r.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID) ?? 0;
            let o = this.container?.sessionDataManager?.getFloorItemData(a)?.className.indexOf("tile_walkmagic") === 0;
            let d = (r.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_EXTRA) ?? 0) === 1;
            let c = this.getCurrentStackHeight(r);
            this._widget?.open(this._stackHeightObjectId, c, o ?? false, d);
            this._currentStackHeight = c;
          }
        }
        break;
      case RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET:
        if (
          t != null &&
          this._container?.roomEngine != null &&
          this._widget != null &&
          this._stackHeightObjectId === t.objectId
        ) {
          this._widget.hide();
          this.resetTrackedFurni();
        }
        break;
    }
  }
  update() {
    if (
      this._container == null ||
      this._container.roomEngine == null ||
      this._widget == null ||
      this._widget.mainWindow == null ||
      !this._widget.mainWindow.visible ||
      this._stackHeightRoomId < 0 ||
      this._stackHeightObjectId < 0
    )
      return;
    let e = this._container.roomEngine.getRoomObject(
      this._stackHeightRoomId,
      this._stackHeightObjectId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    if (e == null || !this.validateRights(e)) return;
    let t = this.getCurrentStackHeight(e);
    if (Number.isNaN(this._currentStackHeight) || this._currentStackHeight !== t) {
      this._currentStackHeight = t;
      this._widget.updateHeight(e.getId(), t);
    }
  }
  dispose() {
    if (this._container != null) {
      this._container.removeUpdateListener(this);
    }
    this.resetTrackedFurni();
    this._container = null;
    this._widget = null;
  }
  get disposed() {
    return this._container == null;
  }
  getCurrentStackHeight(e) {
    let t = e?.getLocation() ?? null;
    if (t == null) return 0;
    let r = t.z;
    return Number.isNaN(r) ? 0 : r;
  }
  validateRights(e = null) {
    let t = this._container?.roomSession?.isRoomOwner ?? false;
    let r = (this._container?.roomSession?.roomControllerLevel ?? 0) >= RoomControllerLevelEnum.ROOM_CONTROLLER;
    let a = this._container?.sessionDataManager?.isAnyRoomController ?? false;
    let s = e != null && (this._container?.isOwnerOfFurniture(e) ?? false);
    return t || a || r || s;
  }
  resetTrackedFurni() {
    this._stackHeightRoomId = -1;
    this._stackHeightObjectId = -1;
    this._currentStackHeight = Number.NaN;
  }
};
