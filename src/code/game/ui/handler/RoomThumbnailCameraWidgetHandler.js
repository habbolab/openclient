var RoomThumbnailCameraWidgetHandler = class {
  constructor(roomDesktop) {
    this._roomDesktop = roomDesktop;
  }
  static {
    __name(this, "RoomThumbnailCameraWidgetHandler");
  }
  _container = null;
  _widget = null;
  _thumbnailStatusEvent = null;
  _disposed = false;
  get type() {
    return RoomWidgetEnum.ROOM_THUMBNAIL_CAMERA;
  }
  get roomDesktop() {
    return this._roomDesktop;
  }
  set roomDesktop(roomDesktop) {
    this._roomDesktop = roomDesktop;
  }
  get disposed() {
    return this._disposed;
  }
  set widget(widget) {
    this._widget = widget;
  }
  set container(container) {
    if (this._container?.connection != null && this._thumbnailStatusEvent != null) {
      this._container.connection.removeMessageEvent(this._thumbnailStatusEvent);
    }
    this._container = container;
    this._thumbnailStatusEvent = new ThumbnailStatusMessageEvent(this.onThumbnailStatus);
    this._container?.connection?.addMessageEvent(this._thumbnailStatusEvent);
  }
  get containerRef() {
    return this._container;
  }
  getProcessedEvents() {
    return [];
  }
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(roomWidgetMessage) {
    return null;
  }
  processEvent(event) {}
  update() {}
  dispose() {
    if (!this._disposed) {
      if (this._container?.connection != null && this._thumbnailStatusEvent != null) {
        this._container.connection.removeMessageEvent(this._thumbnailStatusEvent);
      }
      this._disposed = true;
      this._container = null;
      this._roomDesktop = null;
      this._widget = null;
      this._thumbnailStatusEvent = null;
    }
  }
  collectPhotoData(roomId) {
    return this._roomDesktop?.roomEngine?.getRenderRoomMessage(roomId, this._roomDesktop.roomBackgroundColor, true);
  }
  sendPhotoData(renderRoomThumbnailMessageComposer) {
    this._container?.connection?.send(renderRoomThumbnailMessageComposer);
  }
  onThumbnailStatus = __name((thumbnailStatusEvent) => {
    let parser = thumbnailStatusEvent.getParser();
    this._widget?.destroy();
    if (parser.isOk()) {
      // patch 046-room-thumbnail-refresh
      if (this._container?.roomSession != null) {
        this._container.windowManager?.resourceManager?.removeAsset(
          `${this._container.config?.getProperty("navigator.thumbnail.url_base") ?? ""}${this._container.roomSession.roomId}.png`,
        );
      }
      // end patch 046-room-thumbnail-refresh
      this._container?.windowManager?.alert(
        "${navigator.thumbnail.camera.title}",
        "${navigator.thumbnail.camera.success}",
        HabboAlertDialogFlag.BUTTON_OK,
        null,
      );
    } else {
      if (parser.isRenderLimitHit()) {
        this._container?.windowManager?.alert(
          "${generic.alert.title}",
          "${camera.render.count.info}",
          HabboAlertDialogFlag.NULL,
          null,
        );
      }
    }
  }, "onThumbnailStatus");
};
