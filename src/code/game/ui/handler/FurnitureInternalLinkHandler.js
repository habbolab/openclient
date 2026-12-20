var FurnitureInternalLinkHandler = class FurnitureInternalLinkHandler {
  static {
    __name(this, "FurnitureInternalLinkHandler");
  }
  static INTERNAL_LINK_KEY = "internalLink";
  _container = null;
  get type() {
    return RoomWidgetEnum.INTERNAL_LINK;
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
    return [RoomEngineToWidgetEvent.REQUEST_INTERNAL_LINK];
  }
  processEvent(event) {
    switch (event.type) {
      case RoomEngineToWidgetEvent.REQUEST_INTERNAL_LINK: {
        let t = event;
        if (t == null || this._container?.roomEngine == null) return;
        let roomObject = this._container.roomEngine.getRoomObject(t.roomId, t.objectId, t.category);
        if (roomObject == null) return;
        let model = roomObject.getModel();
        if (model == null) return;
        let o =
          model
            .getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA)
            ?.getValue(FurnitureInternalLinkHandler.INTERNAL_LINK_KEY) ?? null;
        if (o == null || o.length === 0) {
          o = model.getString(RoomObjectVariableEnum.FURNITURE_INTERNAL_LINK);
        }
        if (o != null && o.length > 0) {
          this._container.roomEngine.context.createLinkEvent(o);
        }
        break;
      }
    }
  }
  update() {}
  dispose() {
    this._container = null;
  }
  get disposed() {
    return this._container == null;
  }
};
