var ExternalImageWidgetHandler = class {
  static {
    __name(this, "ExternalImageWidgetHandler");
  }
  _disposed = false;
  _container = null;
  _widget = null;
  set container(e) {
    this._container = e;
  }
  get container() {
    return this._container;
  }
  set widget(e) {
    this._widget = e;
  }
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(e) {
    return null;
  }
  getProcessedEvents() {
    return [RoomEngineUseProductEvent.USE_PRODUCT_FROM_INVENTORY];
  }
  processEvent(e) {
    if (this._container?.roomEngine == null) return;
    if (e instanceof RoomEngineUseProductEvent && e.type === RoomEngineUseProductEvent.USE_PRODUCT_FROM_INVENTORY) {
      this._widget?.showWithFurniID(e.objectId);
    }
    let t = e;
    if (t == null) return;
    let r = this._container.roomEngine.getRoomObject(t.roomId, t.objectId, t.category);
    switch (e.type) {
      case RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET:
        if (r != null) {
          this._widget?.showWithRoomObject(r);
        }
        break;
      case RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET:
        this._widget?.hide();
        break;
    }
  }
  deleteCard(e) {
    this._container?.roomEngine?.deleteRoomObject(e, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
  }
  isRoomOwner() {
    return this._container?.roomSession?.isRoomOwner ?? false;
  }
  hasRightsToRemove() {
    return (this._container?.roomSession?.roomControllerLevel ?? 0) >= RoomControllerLevelEnum.ROOM_OWNER;
  }
  sendMessage(e) {
    this._container?.connection?.send(e);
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
