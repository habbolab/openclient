var ExternalImageWidgetHandler = class {
  static {
    __name(this, "ExternalImageWidgetHandler");
  }
  _disposed = false;
  _container = null;
  _widget = null;
  set container(container) {
    this._container = container;
  }
  get container() {
    return this._container;
  }
  set widget(widget) {
    this._widget = widget;
  }
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(roomWidgetMessage) {
    return null;
  }
  getProcessedEvents() {
    return [RoomEngineUseProductEvent.USE_PRODUCT_FROM_INVENTORY];
  }
  processEvent(event) {
    if (this._container?.roomEngine == null) return;
    if (
      event instanceof RoomEngineUseProductEvent &&
      event.type === RoomEngineUseProductEvent.USE_PRODUCT_FROM_INVENTORY
    ) {
      this._widget?.showWithFurniID(event.objectId);
    }
    let roomEngineEvent = event;
    if (roomEngineEvent == null) return;
    let roomObject = this._container.roomEngine.getRoomObject(
      roomEngineEvent.roomId,
      roomEngineEvent.objectId,
      roomEngineEvent.category,
    );
    switch (event.type) {
      case RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET:
        if (roomObject != null) {
          this._widget?.showWithRoomObject(roomObject);
        }
        break;
      case RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET:
        this._widget?.hide();
        break;
    }
  }
  deleteCard(objectId) {
    this._container?.roomEngine?.deleteRoomObject(objectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
  }
  isRoomOwner() {
    return this._container?.roomSession?.isRoomOwner ?? false;
  }
  hasRightsToRemove() {
    return (this._container?.roomSession?.roomControllerLevel ?? 0) >= RoomControllerLevelEnum.ROOM_OWNER;
  }
  sendMessage(messageComposer) {
    this._container?.connection?.send(messageComposer);
  }
  update() {}
  dispose() {
    this._container = null;
    this._widget = null;
    this._disposed = true;
  }
  get disposed() {
    return this._disposed;
  }
  get type() {
    return RoomWidgetEnum.EXTERNAL_IMAGE;
  }
  get storiesImageUrlBase() {
    return this._container?.config?.getProperty("stories.image_url_base") ?? "";
  }
  get storiesImageShareUrl() {
    return this._container?.config?.getProperty("stories.image.sharing_url_base") ?? "";
  }
  get extraDataServiceUrl() {
    return this._container?.config?.getProperty("extra_data_service_url") ?? "";
  }
  isSelfieReportingEnabled() {
    return this._container?.config?.getProperty("stories.report.selfie.enabled") === "true";
  }
};
