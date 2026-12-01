var FriendFurniEngravingView = class FriendFurniEngravingView {
  static {
    __name(this, "FriendFurniEngravingView");
  }
  _stuffData;
  _widget;
  _window = null;
  _disposed = false;
  constructor(e, t) {
    this._widget = e;
    this._stuffData = t;
  }
  get stuffData() {
    return this._stuffData;
  }
  get widget() {
    return this._widget;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this.disposed) {
      this.destroyWindow();
      this._widget = null;
      this._stuffData = null;
      this._disposed = true;
    }
  }
  open() {
    this.createWindow();
  }
  close() {
    this.destroyWindow();
  }
  assetName() {
    throw new Error("Must implement in concrete view!");
  }
  avatarImageReady(e) {
    if (e === this.stuffData.getValue(3)) {
      let t = this.widget.engravingWidgetHandler.container?.avatarRenderManager_?.createAvatarImage(
        this.stuffData.getValue(3),
        AvatarScaleType.LARGE,
        null,
        this,
      );
      this.setAvatarImage("avatar_left", t?.getCroppedImage(AvatarSetType.FULL) ?? null);
    }
    if (e === this.stuffData.getValue(4)) {
      let t = this.widget.engravingWidgetHandler.container?.avatarRenderManager_?.createAvatarImage(
        this.stuffData.getValue(4),
        AvatarScaleType.LARGE,
        null,
        this,
      );
      t?.setDirection(AvatarSetType.FULL, 4);
      this.setAvatarImage("avatar_right", t?.getCroppedImage(AvatarSetType.FULL) ?? null);
    }
  }
  createWindow() {
    if (this._window == null) {
      this._window = this.widget.windowManager?.buildFromXML(
        this.widget.assets?.getAssetByName(this.assetName())?.content,
      );
      if (this._window == null) return;
      this._window.procedure = this.windowProc;
      this._window.center();
      this._window.findChildByName("name_left").caption = this.stuffData.getValue(1);
      this._window.findChildByName("name_right").caption = this.stuffData.getValue(2);
      this._window.findChildByName("date").caption = this.stuffData.getValue(5);
      let e = this.widget.engravingWidgetHandler.container?.avatarRenderManager_?.createAvatarImage(
        this.stuffData.getValue(3),
        AvatarScaleType.LARGE,
        null,
        this,
      );
      let t = this.widget.engravingWidgetHandler.container?.avatarRenderManager_?.createAvatarImage(
        this.stuffData.getValue(4),
        AvatarScaleType.LARGE,
        null,
        this,
      );
      if (e != null && !e.isPlaceholder()) {
        this.setAvatarImage("avatar_left", e.getCroppedImage(AvatarSetType.FULL));
      }
      if (t != null && !t.isPlaceholder()) {
        t.setDirection(AvatarSetType.FULL, 4);
        this.setAvatarImage("avatar_right", t.getCroppedImage(AvatarSetType.FULL));
      }
    }
  }
  setAvatarImage(e, t) {
    let r = this._window?.findChildByName(e);
    FriendFurniEngravingView.setElementImage(r, t, 0, 0, 0);
  }
  destroyWindow() {
    this._window?.dispose();
    this._window = null;
  }
  windowProc = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK && t.name === "header_button_close") {
      this.widget.close(this.widget.stuffId);
    }
  }, "windowProc");
  static setElementImage(e, t, r = 0, a = 0, s = 0) {
    if (t == null || e == null || e.disposed) return;
    let o = r > 0 ? r : e.height;
    let d = (e.width - t.width) / 2 + a;
    let c = (o - t.height) / 2 + s;
    if (e.bitmap !== void 0) {
      let f = e;
      if (f.bitmap == null || r > 0) {
        f.bitmap = new BitmapData(e.width, o, true, 0);
      }
      f.bitmap.fillRect(f.bitmap.rect, 0);
      f.bitmap.copyPixels(t, t.rect, new FlashPoint(d, c), null, null, false);
      e.invalidate();
    } else if (e.setDisplayObject !== void 0) {
      let f = e;
      let l = new Bitmap();
      l.bitmapData = t;
      f.setDisplayObject(l);
    }
  }
};
