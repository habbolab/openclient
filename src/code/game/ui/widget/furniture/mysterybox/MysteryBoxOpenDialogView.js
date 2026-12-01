var MysteryBoxOpenDialogView = class {
  constructor(e) {
    this._widget = e;
    this._showMysteryBoxWaitEvent = new ShowMysteryBoxWaitMessageEvent(this.onShowMysteryBoxWait);
    this._cancelMysteryBoxWaitEvent = new CancelMysteryBoxWaitMessageEvent(this.onCancelMysteryBoxWait);
    this._gotMysteryBoxPrizeEvent = new GotMysteryBoxPrizeMessageEvent(this.onGotMysteryBoxPrize);
    let t = this.connection;
    if (t != null) {
      t.addMessageEvent(this._showMysteryBoxWaitEvent);
      t.addMessageEvent(this._cancelMysteryBoxWaitEvent);
      t.addMessageEvent(this._gotMysteryBoxPrizeEvent);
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
    let e = this.connection;
    if (e != null) {
      if (this._showMysteryBoxWaitEvent != null) {
        e.removeMessageEvent(this._showMysteryBoxWaitEvent);
      }
      if (this._cancelMysteryBoxWaitEvent != null) {
        e.removeMessageEvent(this._cancelMysteryBoxWaitEvent);
      }
      if (this._gotMysteryBoxPrizeEvent != null) {
        e.removeMessageEvent(this._gotMysteryBoxPrizeEvent);
      }
    }
    this._showMysteryBoxWaitEvent = null;
    this._cancelMysteryBoxWaitEvent = null;
    this._gotMysteryBoxPrizeEvent = null;
    this._object = null;
    this._widget = null;
    this._disposed = true;
  }
  startOpenFlow(e) {
    this._object = e;
    if (e != null) {
      this.connection?.send(new UseFurnitureMessageComposer(e.getId()));
    }
  }
  imageReady(e, t) {
    if (e === this._pendingImageId) {
      this._pendingImageId = -1;
      this.rewardBitmap = t;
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
    let e = this._widget?.assets?.getAssetByName("mystery_box_open_dialog")?.content;
    if (
      e == null ||
      ((this._modalDialog = this._widget?.handler.container?.windowManager?.buildModalDialogFromXML(e) ?? null),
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
    let a = this._widget?.handler.container?.sessionDataManager ?? null;
    let s = t ? (a?.mysteryBoxColor ?? "") : (a?.mysteryKeyColor ?? "");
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
    let r = this._widget?.assets?.getAssetByName("mystery_box_reward")?.content;
    if (
      r == null ||
      ((this._modalDialog = this._widget?.handler.container?.windowManager?.buildModalDialogFromXML(r) ?? null),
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
  set rewardBitmap(e) {
    if (this._window == null || this._window.disposed || e == null) return;
    let t = this._window.findChildByName("reward_image");
    let r = this._window.findChildByName("bitmap_container");
    if (t != null && r != null) {
      t.bitmap = e;
      r.width = e.width;
      r.height = e.height;
      r.width++;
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
