var FriendFurniEngravingView = class FriendFurniEngravingView {
  static {
    __name(this, "FriendFurniEngravingView");
  }
  _stuffData;
  _widget;
  _window = null;
  _disposed = false;
  constructor(widget, stuffData) {
    this._widget = widget;
    this._stuffData = stuffData;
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
      let avatarImage = this.widget.engravingWidgetHandler.container?.avatarRenderManager_?.createAvatarImage(
        this.stuffData.getValue(3),
        AvatarScaleType.LARGE,
        null,
        this,
      );
      this.setAvatarImage("avatar_left", avatarImage?.getCroppedImage(AvatarSetType.FULL) ?? null);
    }
    if (e === this.stuffData.getValue(4)) {
      let avatarImage = this.widget.engravingWidgetHandler.container?.avatarRenderManager_?.createAvatarImage(
        this.stuffData.getValue(4),
        AvatarScaleType.LARGE,
        null,
        this,
      );
      avatarImage?.setDirection(AvatarSetType.FULL, 4);
      this.setAvatarImage("avatar_right", avatarImage?.getCroppedImage(AvatarSetType.FULL) ?? null);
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
      let avatarImage = this.widget.engravingWidgetHandler.container?.avatarRenderManager_?.createAvatarImage(
        this.stuffData.getValue(3),
        AvatarScaleType.LARGE,
        null,
        this,
      );
      let avatarImage2 = this.widget.engravingWidgetHandler.container?.avatarRenderManager_?.createAvatarImage(
        this.stuffData.getValue(4),
        AvatarScaleType.LARGE,
        null,
        this,
      );
      if (avatarImage != null && !avatarImage.isPlaceholder()) {
        this.setAvatarImage("avatar_left", avatarImage.getCroppedImage(AvatarSetType.FULL));
      }
      if (avatarImage2 != null && !avatarImage2.isPlaceholder()) {
        avatarImage2.setDirection(AvatarSetType.FULL, 4);
        this.setAvatarImage("avatar_right", avatarImage2.getCroppedImage(AvatarSetType.FULL));
      }
    }
  }
  setAvatarImage(e, bitmapData) {
    let childByName = this._window?.findChildByName(e);
    FriendFurniEngravingView.setElementImage(childByName, bitmapData, 0, 0, 0);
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
  static setElementImage(windowModel, bitmapData, r = 0, a = 0, s = 0) {
    if (bitmapData == null || windowModel == null || windowModel.disposed) return;
    let o = r > 0 ? r : windowModel.height;
    let d = (windowModel.width - bitmapData.width) / 2 + a;
    let c = (o - bitmapData.height) / 2 + s;
    if (windowModel.bitmap !== void 0) {
      let f = windowModel;
      if (f.bitmap == null || r > 0) {
        f.bitmap = new BitmapData(windowModel.width, o, true, 0);
      }
      f.bitmap.fillRect(f.bitmap.rect, 0);
      f.bitmap.copyPixels(bitmapData, bitmapData.rect, new FlashPoint(d, c), null, null, false);
      windowModel.invalidate();
    } else if (windowModel.setDisplayObject !== void 0) {
      let f = windowModel;
      let bitmap = new Bitmap();
      bitmap.bitmapData = bitmapData;
      f.setDisplayObject(bitmap);
    }
  }
};
