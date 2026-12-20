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
        let widgetEvent = event;
        if (widgetEvent == null || this._container?.roomEngine == null) return;
        let roomObject = this._container.roomEngine.getRoomObject(
          widgetEvent.roomId,
          widgetEvent.objectId,
          widgetEvent.category,
        );
        if (roomObject == null) return;
        let model = roomObject.getModel();
        if (model == null) return;
        let internalLink =
          model
            .getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA)
            ?.getValue(FurnitureInternalLinkHandler.INTERNAL_LINK_KEY) ?? null;
        if (internalLink == null || internalLink.length === 0) {
          internalLink = model.getString(RoomObjectVariableEnum.FURNITURE_INTERNAL_LINK);
        }
        if (internalLink != null && internalLink.length > 0) {
          this._container.roomEngine.context.createLinkEvent(internalLink);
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
