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
      let rightAvatarImage = this.widget.engravingWidgetHandler.container?.avatarRenderManager_?.createAvatarImage(
        this.stuffData.getValue(4),
        AvatarScaleType.LARGE,
        null,
        this,
      );
      if (avatarImage != null && !avatarImage.isPlaceholder()) {
        this.setAvatarImage("avatar_left", avatarImage.getCroppedImage(AvatarSetType.FULL));
      }
      if (rightAvatarImage != null && !rightAvatarImage.isPlaceholder()) {
        rightAvatarImage.setDirection(AvatarSetType.FULL, 4);
        this.setAvatarImage("avatar_right", rightAvatarImage.getCroppedImage(AvatarSetType.FULL));
      }
    }
  }
  setAvatarImage(elementName, bitmapData) {
    let imageElement = this._window?.findChildByName(elementName);
    FriendFurniEngravingView.setElementImage(imageElement, bitmapData, 0, 0, 0);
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
      let bitmapWindow = windowModel;
      if (bitmapWindow.bitmap == null || heightOverride > 0) {
        bitmapWindow.bitmap = new BitmapData(windowModel.width, height, true, 0);
      }
      bitmapWindow.bitmap.fillRect(bitmapWindow.bitmap.rect, 0);
      bitmapWindow.bitmap.copyPixels(bitmapData, bitmapData.rect, new FlashPoint(x, y), null, null, false);
      windowModel.invalidate();
    } else if (windowModel.setDisplayObject !== void 0) {
      let displayWindow = windowModel;
      let bitmap = new Bitmap();
      bitmap.bitmapData = bitmapData;
      displayWindow.setDisplayObject(bitmap);
    }
  }
};
