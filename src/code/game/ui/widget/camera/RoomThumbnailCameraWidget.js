var RoomThumbnailCameraWidget = class extends RoomWidgetBase {
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, host, localizationManager, component) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this._component = component;
    this.handler.widget = this;
    this.roomEngine?.events.addEventListener?.(RoomEngineEvent.ROOM_DISPOSED, this.onRoomDisposed);
    this.roomEngine?.events.addEventListener?.(RoomEngineEvent.ROOM_ZOOMED, this.onRoomZoomed);
    windowManagerComponent.context.addLinkEventTracker(this);
  }
  static {
    __name(this, "RoomThumbnailCameraWidget");
  }
  _window = null;
  _imageWrapper = null;
  dispose() {
    if (!this.disposed) {
      this.roomEngine?.events.removeEventListener?.(RoomEngineEvent.ROOM_DISPOSED, this.onRoomDisposed);
      this.roomEngine?.events.removeEventListener?.(RoomEngineEvent.ROOM_ZOOMED, this.onRoomZoomed);
      this.destroy();
      if (this.windowManager) {
        this.windowManager.context.removeLinkEventTracker(this);
      }
      this._component = null;
      super.dispose();
    }
  }
  get linkPattern() {
    return "roomThumbnailCamera";
  }
  get handler() {
    return this._widgetHandler;
  }
  get roomEngine() {
    return this.handler.containerRef?.roomEngine ?? null;
  }
  get viewPort() {
    let flashPoint = new FlashPoint(0, 0);
    this._imageWrapper?.getGlobalPosition(flashPoint);
    return new FlashRectangle(
      flashPoint.x,
      flashPoint.y,
      this._imageWrapper?.width ?? 0,
      this._imageWrapper?.height ?? 0,
    );
  }
  update(deltaTime) {
    if (this._window == null || this._imageWrapper == null) return;
    if (this._imageWrapper.bitmap == null) {
      this._imageWrapper.bitmap = new BitmapData(this._imageWrapper.width, this._imageWrapper.height, false, 0);
    }
    this._imageWrapper.bitmap.fillRect(
      this._imageWrapper.bitmap.rect,
      this.handler.roomDesktop?.roomBackgroundColor ?? 0,
    );
    let flashPoint = new FlashPoint(0, 0);
    this._imageWrapper.getGlobalPosition(flashPoint);
    let flashMatrix = new FlashMatrix();
    flashMatrix.translate(-flashPoint.x, -flashPoint.y);
    let roomSession = this.handler.containerRef?.roomSession;
    if (roomSession != null) {
      this.roomEngine?.snapshotRoomCanvasToBitmap(
        roomSession.roomId,
        this.handler.containerRef?.getFirstCanvasId() ?? 0,
        this._imageWrapper.bitmap,
        flashMatrix,
        false,
      );
      this._imageWrapper.invalidate();
    }
  }
  startTakingPhoto() {
    if (
      this.roomEngine != null &&
      (this.roomEngine.getRoomCanvasScale() < 1 || this.roomEngine.getRoomCanvasIsFlipped())
    ) {
      this.windowManager?.alert(
        "Camera only works on normal zoom!",
        "Return to normal zoom level and try again!",
        0,
        null,
      );
      return;
    }
    if (this._window == null) {
      this.createWindow();
    }
  }
  destroy() {
    if (this._window != null) {
      this._window.destroy();
      this._window = null;
      this._imageWrapper = null;
      this._component?.removeUpdateReceiver(this);
    }
  }
  triggetCameraShutterSound() {
    this.handler.containerRef?.soundManager?.playSound(HabboSoundTypesEnum.CAMERA_SHUTTER);
  }
  linkReceived(link) {
    let parts = link.split("/");
    if (parts.length >= 2 && parts[1] === "open") {
      this.startTakingPhoto();
    }
  }
  release() {
    super.release();
    this.handler.roomDesktop = null;
  }
  reuse(roomDesktop) {
    super.reuse(roomDesktop);
    this.handler.roomDesktop = roomDesktop;
  }
  createWindow() {
    this.destroy();
    let roomThumbnailCameraXml = this.assets?.getAssetByName("iro_room_thumbnail_camera_xml");
    this._window = this.windowManager?.buildFromXML(roomThumbnailCameraXml?.content);
    this._imageWrapper = this._window?.findChildByName("viewfinder");
    if (this._window != null) {
      this._window.procedure = this.windowProcedure;
      this._window.center();
      this._component?.registerUpdateReceiver(this, 10);
    }
  }
  onRoomDisposed = __name((event) => {
    this.destroy();
  }, "onRoomDisposed");
  onRoomZoomed = __name((event) => {
    if (
      this.roomEngine != null &&
      (this.roomEngine.getRoomCanvasScale() < 1 || this.roomEngine.getRoomCanvasIsFlipped())
    ) {
      this.destroy();
    }
  }, "onRoomZoomed");
  windowProcedure = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK)
      switch (target.name) {
        case "button_capture": {
          this.triggetCameraShutterSound();
          let renderRoomMessage = this.handler.collectPhotoData(this.viewPort);
          if (renderRoomMessage != null && renderRoomMessage.isSendable()) {
            this.handler.sendPhotoData(renderRoomMessage);
            this._window?.findChildByName("button_capture")?.disable();
            this._window?.findChildByName("button_cancel")?.disable();
            this._component?.removeUpdateReceiver(this);
          } else {
            this.windowManager?.alert("${generic.alert.title}", "${camera.alert.too_much_stuff}", 0, null);
          }
          return;
        }
        case "header_button_close":
        case "button_cancel":
          this.destroy();
          break;
      }
  }, "windowProcedure");
};
