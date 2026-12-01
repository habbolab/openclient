var FriendFurniEngravingWidgetHandler = class {
  static {
    __name(this, "FriendFurniEngravingWidgetHandler");
  }
  _previewerDisposed = false;
  _container = null;
  _widget = null;
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.FRIEND_FURNI_ENGRAVING;
  }
  get container() {
    return this._container;
  }
  set container(e) {
    this._container = e;
  }
  set widget(e) {
    this._widget = e;
  }
  dispose() {
    this._previewerDisposed = true;
    this._container = null;
    this._widget = null;
  }
  getProcessedEvents() {
    return [RoomEngineToWidgetEvent.REQUEST_FRIEND_FURNITURE_ENGRAVING];
  }
  processEvent(e) {
    if (!(this.disposed || e == null))
      switch (e.type) {
        case RoomEngineToWidgetEvent.REQUEST_FRIEND_FURNITURE_ENGRAVING: {
          let t = e;
          let r = this._container?.roomEngine?.getRoomObject(t.roomId, t.objectId, t.category);
          if (r != null) {
            let a = r.getModel();
            if (a != null) {
              let s = new StringArrayStuffData();
              s.initializeFromRoomObjectModel(a);
              this._widget?.open(
                r.getId(),
                a.getNumber(RoomObjectVariableEnum.FURNITURE_FRIENDFURNI_ENGRAVING_TYPE),
                s,
              );
            }
          }
          break;
        }
      }
  }
  update() {}
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(e) {
    return null;
  }
};
