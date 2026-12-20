var FurnitureLabelWidgetHandler = class {
  static {
    __name(this, "FurnitureLabelWidgetHandler");
  }
  _disposed = false;
  _container = null;
  _widget = null;
  get type() {
    return RoomWidgetEnum.FURNITURE_LABEL;
  }
  get disposed() {
    return this._disposed;
  }
  get container() {
    return this._container;
  }
  set container(container) {
    if (this._container !== container) {
      if (this._container != null) {
        this._container.wiredMenu?.events?.removeEventListener(
          WiredMenuEvent.PERMISSIONS_CHANGED,
          this.onPermissionsChanged,
        );
        this._container.removeUpdateListener(this);
      }
      this._container = container;
      if (this._container != null) {
        this._container.addUpdateListener(this);
        this._container.wiredMenu?.events?.addEventListener(
          WiredMenuEvent.PERMISSIONS_CHANGED,
          this.onPermissionsChanged,
        );
      }
      this._widget?.permissionsChanged(this.canRead, this.canModify);
    }
  }
  set widget(widget) {
    this._widget = widget;
    this._widget?.permissionsChanged(this.canRead, this.canModify);
  }
  get canRead() {
    return this._container?.wiredMenu?.hasReadPermission ?? false;
  }
  get canModify() {
    return this._container?.wiredMenu?.hasWritePermission ?? false;
  }
  saveLabel(furnitureId, text) {
    if (this.canModify) {
      this._container.connection.send(new SetFurnitureLabelDataMessageComposer(furnitureId, text));
    }
  }
  saveLabelSettings(furnitureId, color, visibility, alwaysOpen) {
    if (this.canModify) {
      this._container.connection.send(
        new SetFurnitureLabelSettingsMessageComposer(furnitureId, color, visibility, alwaysOpen),
      );
    }
  }
  getWidgetMessages() {
    return null;
  }
  processWidgetMessage(roomWidgetMessage) {
    return null;
  }
  getProcessedEvents() {
    return null;
  }
  processEvent(event) {}
  update() {
    this._widget?.updatePositions();
  }
  onPermissionsChanged = __name((event) => {
    this._widget?.permissionsChanged(this.canRead, this.canModify);
  }, "onPermissionsChanged");
  dispose() {
    if (!this._disposed) {
      if (this._container != null) {
        this._container.wiredMenu?.events?.removeEventListener(
          WiredMenuEvent.PERMISSIONS_CHANGED,
          this.onPermissionsChanged,
        );
        this._container.removeUpdateListener(this);
      }
      this._widget = null;
      this._container = null;
      this._disposed = true;
    }
  }
};
