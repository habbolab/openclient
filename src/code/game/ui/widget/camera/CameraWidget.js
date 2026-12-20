var CameraWidget = class extends RoomWidgetBase {
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, host, localizationManager, component) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this._component = component;
    this.handler.widget = this;
    this._viewFinder = new CameraViewFinder(this);
    this.roomEngine?.events.addEventListener?.(RoomEngineEvent.ROOM_DISPOSED, this.onRoomDisposed);
    this.roomEngine?.events.addEventListener?.(RoomEngineEvent.ROOM_ZOOMED, this.onRoomZoomed);
    this.handler.sendInitCameraMessage();
    this.handler.roomDesktop?.questEngine?.ensureAchievementsInitialized();
  }
  static {
    __name(this, "CameraWidget");
  }
  _viewFinder;
  _photoLab = null;
  get catalog() {
    return this._component?.catalog ?? null;
  }
  get component() {
    return this._component;
  }
  get container() {
    return this.handler.containerRef;
  }
  get handler() {
    return this._widgetHandler;
  }
  get roomEngine() {
    return this.container?.roomEngine ?? null;
  }
  dispose() {
    if (!this.disposed) {
      this.roomEngine?.events.removeEventListener?.(RoomEngineEvent.ROOM_DISPOSED, this.onRoomDisposed);
      this.roomEngine?.events.removeEventListener?.(RoomEngineEvent.ROOM_ZOOMED, this.onRoomZoomed);
      this._viewFinder?.dispose();
      this._viewFinder = null;
      this._photoLab?.dispose();
      this._photoLab = null;
      this._component = null;
      super.dispose();
    }
  }
  startTakingPhoto(trigger) {
    if (this.container?.roomSession?.isHanditemControlBlocked) {
      this.windowManager?.alert("${camera.interface.title}", "${camera.alert.disabled_in_room}", 0, null);
      return;
    }
    if (
      this.roomEngine != null &&
      (this.roomEngine.getRoomCanvasScale() < 1 || this.roomEngine.getRoomCanvasIsFlipped())
    ) {
      this.windowManager?.alert(
        this.localizations?.getLocalization("camera.zoom.missing.header", "camera.zoom.missing.header") ?? "",
        this.localizations?.getLocalization("camera.zoom.missing.body", "camera.zoom.missing.body") ?? "",
        0,
        null,
      );
      return;
    }
    if (this._component?.getProperty("camera.effects.enabled") === "true") {
      CameraPhotoLab.preloadEffects(
        this._component.context.configuration?.getProperty("image.library.url") ?? "",
        this._component.getProperty("camera.available.effects"),
        this.localizations,
      );
    }
    this._photoLab?.dispose();
    this._photoLab = null;
    this._viewFinder?.toggleVisible(trigger);
  }
  getXmlWindow(assetName, layer = 1) {
    let asset = null;
    try {
      asset = this.assets?.getAssetByName(`${assetName}_xml`) ?? this.assets?.getAssetByName(assetName) ?? null;
      let xmlAsset = asset;
      return this.windowManager?.buildFromXML(xmlAsset?.content, layer) ?? null;
    } catch (error) {
      throw (
        ErrorReportStorage.addDebugData("HabboRoomUI", `Failed to build window ${assetName}_xml, ${String(asset)}`),
        error
      );
    }
  }
  snapShotRoomCanvas(bitmapData, matrix, smoothing) {
    let roomSession = this.container?.roomSession;
    return roomSession == null
      ? false
      : (this.roomEngine?.snapshotRoomCanvasToBitmap(
          roomSession.roomId,
          this.container?.getFirstCanvasId() ?? 0,
          bitmapData,
          matrix,
          smoothing,
        ) ?? false);
  }
  triggetCameraShutterSound() {
    this.container?.soundManager?.playSound(HabboSoundTypesEnum.CAMERA_SHUTTER);
  }
  editPhoto(bitmapData) {
    this._photoLab = new CameraPhotoLab(this);
    this._photoLab.openPhotoLab(bitmapData);
  }
  changeCaptionFieldText(caption, showPhotoLab = false) {
    this._photoLab?.setCaptionText(caption);
    if (showPhotoLab) {
      this._photoLab?.show();
      this._photoLab?.closePurchaseConfirmation();
    }
  }
  getViewPort() {
    return this._viewFinder?.getViewPort() ?? new FlashRectangle(0, 0, 0, 0);
  }
  purchaseSuccessful() {
    this._photoLab?.animatePurchaseIconToToolbar();
  }
  setRenderedPhotoUrl(url) {
    this._photoLab?.setRenderedPhotoUrl(url);
  }
  publishingStatus(cameraPublishStatusMessageEvent) {
    this._photoLab?.publishingStatus(cameraPublishStatusMessageEvent);
  }
  competitionStatus(competitionStatusMessageEvent) {
    this._photoLab?.competitionStatus(competitionStatusMessageEvent);
  }
  sendPhotoData() {
    let renderRoomMessage = this._viewFinder?.getRenderRoomMessage() ?? null;
    return renderRoomMessage == null
      ? false
      : (this._photoLab && renderRoomMessage.addEffectData(this._photoLab.getEffectDataJson()),
        this._photoLab && renderRoomMessage.setZoom(this._photoLab.getZoom()),
        renderRoomMessage.compressData(),
        renderRoomMessage.isSendable() ? (this.handler.sendPhotoData(renderRoomMessage), true) : false);
  }
  release() {
    super.release();
    this.handler.roomDesktop = null;
  }
  reuse(roomDesktop) {
    super.reuse(roomDesktop);
    this.handler.roomDesktop = roomDesktop;
  }
  onRoomDisposed = __name((event) => {
    this.hide();
  }, "onRoomDisposed");
  onRoomZoomed = __name((event) => {
    if (
      this.roomEngine != null &&
      (this.roomEngine.getRoomCanvasScale() < 1 || this.roomEngine.getRoomCanvasIsFlipped())
    ) {
      this.hide();
    }
  }, "onRoomZoomed");
  hide() {
    this._viewFinder?.hide();
    this._photoLab?.dispose();
    this._photoLab = null;
  }
};
