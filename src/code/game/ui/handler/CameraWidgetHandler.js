var CameraWidgetHandler = class {
  constructor(e) {
    this._roomDesktop = e;
    this._messageEvents = [
      new CameraStorageUrlMessageEvent(this.onCameraStorageUrlEvent),
      new CameraPurchaseOKMessageEvent(this.onPurchaseOK),
      new CameraPublishStatusMessageEvent(this.onPublishStatus),
      new CompetitionStatusMessageEvent(this.onCompetitionStatus),
      new InitCameraMessageEvent(this._initCameraEvent),
      new ConfigurationItemStatesMessageEvent((t) => {
        if (t instanceof ConfigurationItemStatesMessageEvent && t.getParser().isHanditemControlBlocked) {
          this._widget?.hide();
        }
      }),
    ];
  }
  static {
    __name(this, "CameraWidgetHandler");
  }
  _disposed = false;
  _container = null;
  _linkTrackerComponent = null;
  _widget = null;
  _messageEvents;
  _creditPrice = 999;
  _ducketPrice = 999;
  _publishDucketPrice = 999;
  get type() {
    return RoomWidgetEnum.CAMERA;
  }
  get disposed() {
    return this._disposed;
  }
  get roomDesktop() {
    return this._roomDesktop;
  }
  set roomDesktop(e) {
    this._roomDesktop = e;
  }
  get creditPrice() {
    return this._creditPrice;
  }
  get ducketPrice() {
    return this._ducketPrice;
  }
  get publishDucketPrice() {
    return this._publishDucketPrice;
  }
  set widget(e) {
    this._widget = e;
  }
  get containerRef() {
    return this._container;
  }
  set container(e) {
    if (this._container?.toolbar != null) {
      this._container.toolbar.events?.removeEventListener?.(HabboToolbarEvent.CAMERA_TOGGLE, this.onCameraRequested);
    }
    this.unregisterLinkEventTracker();
    for (let t of this._messageEvents) this._container?.connection?.removeMessageEvent(t);
    this._container = e;
    if (this._container?.toolbar != null) {
      this._container.toolbar.events?.addEventListener?.(HabboToolbarEvent.CAMERA_TOGGLE, this.onCameraRequested);
    }
    this.registerLinkEventTracker();
    for (let t of this._messageEvents) this._container?.connection?.addMessageEvent(t);
  }
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(e) {
    return null;
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(e) {}
  update() {}
  dispose() {
    if (!this._disposed) {
      this.container = null;
      for (let e of this._messageEvents) e.dispose();
      this._messageEvents.length = 0;
      this._disposed = true;
      this._container = null;
      this._roomDesktop = null;
      this._widget = null;
    }
  }
  sendInitCameraMessage() {
    if (this._container?.sessionDataManager?.isPerkAllowed(PerkEnum.CAMERA)) {
      this._container.connection?.send(new RequestCameraConfigurationMessageComposer());
    }
  }
  get linkPattern() {
    return "camera/";
  }
  linkReceived(e) {
    let t = e.split("/");
    if (!(t.length < 2)) {
      if (t[1] === "open") {
        this.openCamera(HabboToolbarEvent.CAMERA_LAUNCH_ORIGIN_CHAT);
      }
    }
  }
  registerLinkEventTracker() {
    if (this._container?.windowManager != null) {
      this._linkTrackerComponent =
        this._container.windowManager instanceof Component ? this._container.windowManager : null;
      this._linkTrackerComponent?.context.addLinkEventTracker(this);
    }
  }
  unregisterLinkEventTracker() {
    if (this._linkTrackerComponent != null) {
      this._linkTrackerComponent.context.removeLinkEventTracker(this);
      this._linkTrackerComponent = null;
    }
  }
  openCamera(e) {
    if (this._container?.toolbar == null || !this._container.sessionDataManager?.isPerkAllowed(PerkEnum.CAMERA)) return;
    let t = new HabboToolbarEvent(HabboToolbarEvent.CAMERA_TOGGLE);
    t.iconName = e;
    this._container.toolbar.events.dispatchEvent?.(t);
  }
  _initCameraEvent = __name((e) => {
    let r = e.getParser();
    this._creditPrice = r.getCreditPrice();
    this._ducketPrice = r.getDucketPrice();
    this._publishDucketPrice = r.getPublishDucketPrice();
  }, "_initCameraEvent");
  onPurchaseOK = __name((e) => {
    this._widget?.purchaseSuccessful();
  }, "onPurchaseOK");
  onPublishStatus = __name((e) => {
    this._widget?.publishingStatus(e);
  }, "onPublishStatus");
  onCompetitionStatus = __name((e) => {
    this._widget?.competitionStatus(e);
  }, "onCompetitionStatus");
  onCameraStorageUrlEvent = __name((e) => {
    let r = e.getParser().url;
    this._widget?.setRenderedPhotoUrl(r);
  }, "onCameraStorageUrlEvent");
  onCameraRequested = __name((e) => {
    let t = e;
    if (t?.type === HabboToolbarEvent.CAMERA_TOGGLE && t.iconName != null) {
      this._widget?.startTakingPhoto(t.iconName);
    }
  }, "onCameraRequested");
  confirmPhotoPurchase() {
    this._container?.connection?.send(new PurchasePhotoMessageComposer());
  }
  confirmPhotoPublish() {
    this._container?.connection?.send(new PublishPhotoMessageComposer());
  }
  confirmPhotoCompetitionSubmit() {
    this._container?.connection?.send(new PhotoCompetitionMessageComposer());
  }
  collectPhotoData() {
    return this._roomDesktop == null
      ? null
      : this._roomDesktop.roomEngine?.getRenderRoomMessage(
          this._widget?.getViewPort() ?? new FlashRectangle(),
          this._roomDesktop.roomBackgroundColor,
        );
  }
  sendPhotoData(e) {
    this._container?.connection?.send(e);
  }
};
