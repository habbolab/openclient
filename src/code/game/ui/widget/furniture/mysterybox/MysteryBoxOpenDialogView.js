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
  imageReady(e, rewardBitmap) {
    if (e === this._pendingImageId) {
      this._pendingImageId = -1;
      this.rewardBitmap = rewardBitmap;
    }
  }
  imageFailed(e) {}
  onShowMysteryBoxWait = __name((e) => {
    this.showWaitWindow();
  }, "onShowMysteryBoxWait");
  onCancelMysteryBoxWait = __name((e) => {
    this.closeWindow();
  }, "onCancelMysteryBoxWait");
  onGotMysteryBoxPrize = __name((e) => {
    let t = ClassUtils.getParserAs(e, GotMysteryBoxPrizeMessageParser);
    if (t != null && t?.contentType != null) {
      this.showRewardWindow(t.contentType, t.classId);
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
    let t = this._object != null && (this._widget?.handler.container?.isOwnerOfFurniture(this._object) ?? false);
    let r = t ? "mysterybox.dialog.owner." : "mysterybox.dialog.other.";
    this._window.caption = `\${${r}title}`;
    this._window.findChildByName("subtitle_text").caption = `\${${r}subtitle}`;
    this._window.findChildByName("waiting_text").caption = `\${${r}waiting}`;
    this._window.findChildByName("cancel_button").caption = `\${${r}cancel}`;
    this._window.findChildByName("reward_base").assetUri = t ? "mysterybox_box_base" : "mysterybox_key_base";
    this._window.findChildByName("reward_overlay").assetUri = t ? "mysterybox_box_overlay" : "mysterybox_key_overlay";
    this._window.findChildByName("needed_base").assetUri = t ? "mysterybox_key_base" : "mysterybox_box_base";
    this._window.findChildByName("needed_overlay").assetUri = t ? "mysterybox_key_overlay" : "mysterybox_box_overlay";
    let sessionDataManager = this._widget?.handler.container?.sessionDataManager ?? null;
    let s = t ? (sessionDataManager?.mysteryBoxColor ?? "") : (sessionDataManager?.mysteryKeyColor ?? "");
    if (s === "") return;
    let o = MysteryBoxToolbarExtension.KEY_COLORS.get(s.toLowerCase()) ?? 0;
    this._window.findChildByName("reward_base").color = o;
    this._window.findChildByName("needed_base").color = o;
  }
  waitWindowProcedure = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK)
      switch (e.target?.name) {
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
  showRewardWindow(e, t) {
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
    let a = null;
    switch (e) {
      case ProductTypeEnum.PRODUCT_TYPE_STUFF:
        a =
          this._widget?.handler.container?.roomEngine?.getFurnitureImage(t, new Vector3d(90, 0, 0), 64, this, 0) ??
          null;
        break;
      case ProductTypeEnum.PRODUCT_TYPE_ITEM:
        a =
          this._widget?.handler.container?.roomEngine?.getWallItemImage(t, new Vector3d(90, 0, 0), 64, this, 0) ?? null;
        break;
      case ProductTypeEnum.PRODUCT_TYPE_EFFECT:
        this.rewardBitmap = this._widget?.handler.container?.catalog?.getPixelEffectIcon(t) ?? null;
        break;
      case ProductTypeEnum.PRODUCT_TYPE_CLUB:
        this.rewardBitmap = this._widget?.handler.container?.catalog?.getSubscriptionProductIcon(t) ?? null;
        break;
      default:
        return;
    }
    if (a != null) {
      if (a.data != null) {
        this.rewardBitmap = a.data;
      }
      this._pendingImageId = a.id;
    }
  }
  set rewardBitmap(bitmapData) {
    if (this._window == null || this._window.disposed || bitmapData == null) return;
    let childByName = this._window.findChildByName("reward_image");
    let childByName2 = this._window.findChildByName("bitmap_container");
    if (childByName != null && childByName2 != null) {
      childByName.bitmap = bitmapData;
      childByName2.width = bitmapData.width;
      childByName2.height = bitmapData.height;
      childByName2.width++;
    }
  }
  rewardWindowProcedure = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK)
      switch (e.target?.name) {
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
