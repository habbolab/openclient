var FurnitureInternalLinkHandler = class FurnitureInternalLinkHandler {
  static {
    __name(this, "FurnitureInternalLinkHandler");
  }
  static INTERNAL_LINK_KEY = "internalLink";
  _container = null;
  get type() {
    return RoomWidgetEnum.INTERNAL_LINK;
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
    return [RoomEngineToWidgetEvent.REQUEST_INTERNAL_LINK];
  }
  processEvent(e) {
    switch (e.type) {
      case RoomEngineToWidgetEvent.REQUEST_INTERNAL_LINK: {
        let t = e;
        if (t == null || this._container?.roomEngine == null) return;
        let r = this._container.roomEngine.getRoomObject(t.roomId, t.objectId, t.category);
        if (r == null) return;
        let a = r.getModel();
        if (a == null) return;
        let o =
          a
            .getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA)
            ?.getValue(FurnitureInternalLinkHandler.INTERNAL_LINK_KEY) ?? null;
        if (o == null || o.length === 0) {
          o = a.getString(RoomObjectVariableEnum.FURNITURE_INTERNAL_LINK);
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
