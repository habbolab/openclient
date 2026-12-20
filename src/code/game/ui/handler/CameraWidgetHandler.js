var CameraWidgetHandler = class {
  constructor(roomDesktop) {
    this._roomDesktop = roomDesktop;
    this._messageEvents = [
      new CameraStorageUrlMessageEvent(this.onCameraStorageUrlEvent),
      new CameraPurchaseOKMessageEvent(this.onPurchaseOK),
      new CameraPublishStatusMessageEvent(this.onPublishStatus),
      new CompetitionStatusMessageEvent(this.onCompetitionStatus),
      new InitCameraMessageEvent(this._initCameraEvent),
      new ConfigurationItemStatesMessageEvent((event) => {
        if (event instanceof ConfigurationItemStatesMessageEvent && event.getParser().isHanditemControlBlocked) {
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
  set roomDesktop(roomDesktop) {
    this._roomDesktop = roomDesktop;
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
  set widget(widget) {
    this._widget = widget;
  }
  get containerRef() {
    return this._container;
  }
  set container(container) {
    if (this._container?.toolbar != null) {
      this._container.toolbar.events?.removeEventListener?.(HabboToolbarEvent.CAMERA_TOGGLE, this.onCameraRequested);
    }
    this.unregisterLinkEventTracker();
    for (let messageEvent of this._messageEvents) this._container?.connection?.removeMessageEvent(messageEvent);
    this._container = container;
    if (this._container?.toolbar != null) {
      this._container.toolbar.events?.addEventListener?.(HabboToolbarEvent.CAMERA_TOGGLE, this.onCameraRequested);
    }
    this.registerLinkEventTracker();
    for (let messageEvent of this._messageEvents) this._container?.connection?.addMessageEvent(messageEvent);
  }
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(roomWidgetMessage) {
    return null;
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(event) {}
  update() {}
  dispose() {
    if (!this._disposed) {
      this.container = null;
      for (let messageEvent of this._messageEvents) messageEvent.dispose();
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
  linkReceived(link) {
    let linkParts = link.split("/");
    if (!(linkParts.length < 2)) {
      if (linkParts[1] === "open") {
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
  openCamera(iconName) {
    if (this._container?.toolbar == null || !this._container.sessionDataManager?.isPerkAllowed(PerkEnum.CAMERA)) return;
    let habboToolbarEvent = new HabboToolbarEvent(HabboToolbarEvent.CAMERA_TOGGLE);
    habboToolbarEvent.iconName = iconName;
    this._container.toolbar.events.dispatchEvent?.(habboToolbarEvent);
  }
  _initCameraEvent = __name((event) => {
    let parser = event.getParser();
    this._creditPrice = parser.getCreditPrice();
    this._ducketPrice = parser.getDucketPrice();
    this._publishDucketPrice = parser.getPublishDucketPrice();
  }, "_initCameraEvent");
  onPurchaseOK = __name((event) => {
    this._widget?.purchaseSuccessful();
  }, "onPurchaseOK");
  onPublishStatus = __name((event) => {
    this._widget?.publishingStatus(event);
  }, "onPublishStatus");
  onCompetitionStatus = __name((event) => {
    this._widget?.competitionStatus(event);
  }, "onCompetitionStatus");
  onCameraStorageUrlEvent = __name((event) => {
    let url = event.getParser().url;
    this._widget?.setRenderedPhotoUrl(url);
  }, "onCameraStorageUrlEvent");
  onCameraRequested = __name((event) => {
    let toolbarEvent = event;
    if (toolbarEvent?.type === HabboToolbarEvent.CAMERA_TOGGLE && toolbarEvent.iconName != null) {
      this._widget?.startTakingPhoto(toolbarEvent.iconName);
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
  sendPhotoData(renderRoomMessageComposer) {
    this._container?.connection?.send(renderRoomMessageComposer);
  }
};
