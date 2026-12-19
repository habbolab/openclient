var CameraWidget = class extends RoomWidgetBase {
  constructor(t, r, a, s, o, d) {
    super(t, r, a, o);
    this._component = d;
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
  startTakingPhoto(t) {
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
    this._viewFinder?.toggleVisible(t);
  }
  getXmlWindow(t, r = 1) {
    let a = null;
    try {
      a = this.assets?.getAssetByName(`${t}_xml`) ?? this.assets?.getAssetByName(t) ?? null;
      let s = a;
      return this.windowManager?.buildFromXML(s?.content, r) ?? null;
    } catch (s) {
      throw (ErrorReportStorage.addDebugData("HabboRoomUI", `Failed to build window ${t}_xml, ${String(a)}`), s);
    }
  }
  snapShotRoomCanvas(t, r, a) {
    let s = this.container?.roomSession;
    return s == null
      ? false
      : (this.roomEngine?.snapshotRoomCanvasToBitmap(s.roomId, this.container?.getFirstCanvasId() ?? 0, t, r, a) ??
          false);
  }
  triggetCameraShutterSound() {
    this.container?.soundManager?.playSound(HabboSoundTypesEnum.CAMERA_SHUTTER);
  }
  editPhoto(t) {
    this._photoLab = new CameraPhotoLab(this);
    this._photoLab.openPhotoLab(t);
  }
  changeCaptionFieldText(t, r = false) {
    this._photoLab?.setCaptionText(t);
    if (r) {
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
  setRenderedPhotoUrl(t) {
    this._photoLab?.setRenderedPhotoUrl(t);
  }
  publishingStatus(t) {
    this._photoLab?.publishingStatus(t);
  }
  competitionStatus(t) {
    this._photoLab?.competitionStatus(t);
  }
  sendPhotoData() {
    let t = this._viewFinder?.getRenderRoomMessage() ?? null;
    return t == null
      ? false
      : (this._photoLab && t.addEffectData(this._photoLab.getEffectDataJson()),
        this._photoLab && t.setZoom(this._photoLab.getZoom()),
        t.compressData(),
        t.isSendable() ? (this.handler.sendPhotoData(t), true) : false);
  }
  release() {
    super.release();
    this.handler.roomDesktop = null;
  }
  reuse(t) {
    super.reuse(t);
    this.handler.roomDesktop = t;
  }
  onRoomDisposed = __name((t) => {
    this.hide();
  }, "onRoomDisposed");
  onRoomZoomed = __name((t) => {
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
