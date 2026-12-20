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
  avatarImageReady(figure) {
    if (figure === this.stuffData.getValue(3)) {
      let avatarImage = this.widget.engravingWidgetHandler.container?.avatarRenderManager_?.createAvatarImage(
        this.stuffData.getValue(3),
        AvatarScaleType.LARGE,
        null,
        this,
      );
      this.setAvatarImage("avatar_left", avatarImage?.getCroppedImage(AvatarSetType.FULL) ?? null);
    }
    if (figure === this.stuffData.getValue(4)) {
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
  setAvatarImage(elementName, bitmapData) {
    let childByName = this._window?.findChildByName(elementName);
    FriendFurniEngravingView.setElementImage(childByName, bitmapData, 0, 0, 0);
  }
  destroyWindow() {
    this._window?.dispose();
    this._window = null;
  }
  windowProc = __name((windowEvent, windowModel) => {
    if (windowEvent.type === WindowMouseEvent.CLICK && windowModel.name === "header_button_close") {
      this.widget.close(this.widget.stuffId);
    }
  }, "windowProc");
  static setElementImage(windowModel, bitmapData, heightOverride = 0, offsetX = 0, offsetY = 0) {
    if (bitmapData == null || windowModel == null || windowModel.disposed) return;
    let height = heightOverride > 0 ? heightOverride : windowModel.height;
    let x = (windowModel.width - bitmapData.width) / 2 + offsetX;
    let y = (height - bitmapData.height) / 2 + offsetY;
    if (windowModel.bitmap !== void 0) {
      let f = windowModel;
      if (f.bitmap == null || heightOverride > 0) {
        f.bitmap = new BitmapData(windowModel.width, height, true, 0);
      }
      f.bitmap.fillRect(f.bitmap.rect, 0);
      f.bitmap.copyPixels(bitmapData, bitmapData.rect, new FlashPoint(x, y), null, null, false);
      windowModel.invalidate();
    } else if (windowModel.setDisplayObject !== void 0) {
      let f = windowModel;
      let bitmap = new Bitmap();
      bitmap.bitmapData = bitmapData;
      f.setDisplayObject(bitmap);
    }
  }
};
