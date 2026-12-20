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
  set container(container) {
    this._container = container;
  }
  set widget(widget) {
    this._widget = widget;
  }
  dispose() {
    this._previewerDisposed = true;
    this._container = null;
    this._widget = null;
  }
  getProcessedEvents() {
    return [RoomEngineToWidgetEvent.REQUEST_FRIEND_FURNITURE_ENGRAVING];
  }
  processEvent(event) {
    if (!(this.disposed || event == null))
      switch (event.type) {
        case RoomEngineToWidgetEvent.REQUEST_FRIEND_FURNITURE_ENGRAVING: {
          let roomEngineEvent = event;
          let roomObject = this._container?.roomEngine?.getRoomObject(
            roomEngineEvent.roomId,
            roomEngineEvent.objectId,
            roomEngineEvent.category,
          );
          if (roomObject != null) {
            let model = roomObject.getModel();
            if (model != null) {
              let stringArrayStuffData = new StringArrayStuffData();
              stringArrayStuffData.initializeFromRoomObjectModel(model);
              this._widget?.open(
                roomObject.getId(),
                model.getNumber(RoomObjectVariableEnum.FURNITURE_FRIENDFURNI_ENGRAVING_TYPE),
                stringArrayStuffData,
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
  processWidgetMessage(roomWidgetMessage) {
    return null;
  }
};
