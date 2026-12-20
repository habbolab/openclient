var MysteryBoxOpenDialogView = class {
  constructor(widget) {
    this._widget = widget;
    this._showMysteryBoxWaitEvent = new ShowMysteryBoxWaitMessageEvent(this.onShowMysteryBoxWait);
    this._cancelMysteryBoxWaitEvent = new CancelMysteryBoxWaitMessageEvent(this.onCancelMysteryBoxWait);
    this._gotMysteryBoxPrizeEvent = new GotMysteryBoxPrizeMessageEvent(this.onGotMysteryBoxPrize);
    let connection = this.connection;
    if (connection != null) {
      connection.addMessageEvent(this._showMysteryBoxWaitEvent);
      connection.addMessageEvent(this._cancelMysteryBoxWaitEvent);
      connection.addMessageEvent(this._gotMysteryBoxPrizeEvent);
    }
  }
  static {
    __name(this, "MysteryBoxOpenDialogView");
  }
  _disposed = false;
  _modalDialog = null;
  _window = null;
  _object = null;
  _pendingImageId = -1;
  _showMysteryBoxWaitEvent;
  _cancelMysteryBoxWaitEvent;
  _gotMysteryBoxPrizeEvent;
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (this._disposed) return;
    this.closeWindow();
    let connection = this.connection;
    if (connection != null) {
      if (this._showMysteryBoxWaitEvent != null) {
        connection.removeMessageEvent(this._showMysteryBoxWaitEvent);
      }
      if (this._cancelMysteryBoxWaitEvent != null) {
        connection.removeMessageEvent(this._cancelMysteryBoxWaitEvent);
      }
      if (this._gotMysteryBoxPrizeEvent != null) {
        connection.removeMessageEvent(this._gotMysteryBoxPrizeEvent);
      }
    }
    this._showMysteryBoxWaitEvent = null;
    this._cancelMysteryBoxWaitEvent = null;
    this._gotMysteryBoxPrizeEvent = null;
    this._object = null;
    this._widget = null;
    this._disposed = true;
  }
  startOpenFlow(object) {
    this._object = object;
    if (object != null) {
      this.connection?.send(new UseFurnitureMessageComposer(object.getId()));
    }
  }
  imageReady(imageId, rewardBitmap) {
    if (imageId === this._pendingImageId) {
      this._pendingImageId = -1;
      this.rewardBitmap = rewardBitmap;
    }
  }
  imageFailed(imageId) {}
  onShowMysteryBoxWait = __name((event) => {
    this.showWaitWindow();
  }, "onShowMysteryBoxWait");
  onCancelMysteryBoxWait = __name((event) => {
    this.closeWindow();
  }, "onCancelMysteryBoxWait");
  onGotMysteryBoxPrize = __name((messageEvent) => {
    let parser = ClassUtils.getParserAs(messageEvent, GotMysteryBoxPrizeMessageParser);
    if (parser != null && parser?.contentType != null) {
      this.showRewardWindow(parser.contentType, parser.classId);
    }
  }, "onGotMysteryBoxPrize");
  showWaitWindow() {
    this.closeWindow();
    let content = this._widget?.assets?.getAssetByName("mystery_box_open_dialog")?.content;
    if (
      content == null ||
      ((this._modalDialog = this._widget?.handler.container?.windowManager?.buildModalDialogFromXML(content) ?? null),
      (this._window = this._modalDialog?.rootWindow),
      this._window == null)
    )
      return;
    this._window.procedure = this.waitWindowProcedure;
    let isOwner = this._object != null && (this._widget?.handler.container?.isOwnerOfFurniture(this._object) ?? false);
    let localizationPrefix = isOwner ? "mysterybox.dialog.owner." : "mysterybox.dialog.other.";
    this._window.caption = `\${${localizationPrefix}title}`;
    this._window.findChildByName("subtitle_text").caption = `\${${localizationPrefix}subtitle}`;
    this._window.findChildByName("waiting_text").caption = `\${${localizationPrefix}waiting}`;
    this._window.findChildByName("cancel_button").caption = `\${${localizationPrefix}cancel}`;
    this._window.findChildByName("reward_base").assetUri = isOwner ? "mysterybox_box_base" : "mysterybox_key_base";
    this._window.findChildByName("reward_overlay").assetUri = isOwner
      ? "mysterybox_box_overlay"
      : "mysterybox_key_overlay";
    this._window.findChildByName("needed_base").assetUri = isOwner ? "mysterybox_key_base" : "mysterybox_box_base";
    this._window.findChildByName("needed_overlay").assetUri = isOwner
      ? "mysterybox_key_overlay"
      : "mysterybox_box_overlay";
    let sessionDataManager = this._widget?.handler.container?.sessionDataManager ?? null;
    let colorName = isOwner ? (sessionDataManager?.mysteryBoxColor ?? "") : (sessionDataManager?.mysteryKeyColor ?? "");
    if (colorName === "") return;
    let color = MysteryBoxToolbarExtension.KEY_COLORS.get(colorName.toLowerCase()) ?? 0;
    this._window.findChildByName("reward_base").color = color;
    this._window.findChildByName("needed_base").color = color;
  }
  waitWindowProcedure = __name((windowEvent, windowModel) => {
    if (windowEvent.type === WindowMouseEvent.CLICK)
      switch (windowEvent.target?.name) {
        case "header_button_close":
        case "cancel_button":
          this.closeWindow();
          if (this._object != null) {
            this.connection?.send(
              new MysteryBoxWaitingCanceledMessageComposer(
                this._widget?.handler.container?.getFurnitureOwnerId(this._object) ?? 0,
              ),
            );
          }
          break;
      }
  }, "waitWindowProcedure");
  showRewardWindow(productType, classId) {
    this.closeWindow();
    let content = this._widget?.assets?.getAssetByName("mystery_box_reward")?.content;
    if (
      content == null ||
      ((this._modalDialog = this._widget?.handler.container?.windowManager?.buildModalDialogFromXML(content) ?? null),
      (this._window = this._modalDialog?.rootWindow),
      this._window == null)
    )
      return;
    this._window.procedure = this.rewardWindowProcedure;
    this._pendingImageId = -1;
    let imageResult = null;
    switch (productType) {
      case ProductTypeEnum.PRODUCT_TYPE_STUFF:
        imageResult =
          this._widget?.handler.container?.roomEngine?.getFurnitureImage(
            classId,
            new Vector3d(90, 0, 0),
            64,
            this,
            0,
          ) ?? null;
        break;
      case ProductTypeEnum.PRODUCT_TYPE_ITEM:
        imageResult =
          this._widget?.handler.container?.roomEngine?.getWallItemImage(classId, new Vector3d(90, 0, 0), 64, this, 0) ??
          null;
        break;
      case ProductTypeEnum.PRODUCT_TYPE_EFFECT:
        this.rewardBitmap = this._widget?.handler.container?.catalog?.getPixelEffectIcon(classId) ?? null;
        break;
      case ProductTypeEnum.PRODUCT_TYPE_CLUB:
        this.rewardBitmap = this._widget?.handler.container?.catalog?.getSubscriptionProductIcon(classId) ?? null;
        break;
      default:
        return;
    }
    if (imageResult != null) {
      if (imageResult.data != null) {
        this.rewardBitmap = imageResult.data;
      }
      this._pendingImageId = imageResult.id;
    }
  }
  set rewardBitmap(bitmapData) {
    if (this._window == null || this._window.disposed || bitmapData == null) return;
    let rewardImage = this._window.findChildByName("reward_image");
    let bitmapContainer = this._window.findChildByName("bitmap_container");
    if (rewardImage != null && bitmapContainer != null) {
      rewardImage.bitmap = bitmapData;
      bitmapContainer.width = bitmapData.width;
      bitmapContainer.height = bitmapData.height;
      bitmapContainer.width++;
    }
  }
  rewardWindowProcedure = __name((windowEvent, windowModel) => {
    if (windowEvent.type === WindowMouseEvent.CLICK)
      switch (windowEvent.target?.name) {
        case "header_button_close":
        case "close_button":
          this.closeWindow();
          break;
      }
  }, "rewardWindowProcedure");
  closeWindow() {
    if (this._modalDialog != null && !this._modalDialog.disposed) {
      this._window = null;
      this._modalDialog.dispose();
      this._modalDialog = null;
    }
  }
  get connection() {
    return this._widget?.handler.container?.connection ?? null;
  }
};
