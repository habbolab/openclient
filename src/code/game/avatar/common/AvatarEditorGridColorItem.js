var AvatarEditorGridColorItem = class AvatarEditorGridColorItem {
  static {
    __name(this, "AvatarEditorGridColorItem");
  }
  static SELECTED_ASSET = "avatar_editor_editor_clr_13x21_3";
  static UNSELECTED_ASSET = "avatar_editor_editor_clr_13x21_1";
  static COLORIZATION_ASSET = "avatar_editor_editor_clr_13x21_2";
  _model;
  _window;
  _partColor;
  _isSelected = false;
  _border;
  _isDisabledForWearing;
  constructor(window, model, partColor, isDisabledForWearing = false) {
    this._model = model;
    this._window = window;
    this._partColor = partColor;
    this._isDisabledForWearing = isDisabledForWearing;
    this._border = this._window.findChildByTag("BORDER");
    this.setupColor();
    this.updateThumbData();
    this._window.addEventListener?.(WindowMouseEvent.OVER, this.onMouseOver);
    this._window.addEventListener?.(WindowMouseEvent.OUT, this.onMouseOut);
  }
  dispose() {
    this._model = null;
    this._window?.dispose();
    this._window = null;
    this._partColor = null;
    this._border = null;
  }
  get view() {
    return this._window;
  }
  get isSelected() {
    return this._isSelected;
  }
  set isSelected(isSelected) {
    this._isSelected = isSelected;
    if (this._border != null) {
      this._border.assetUri = this._isSelected
        ? AvatarEditorGridColorItem.SELECTED_ASSET
        : AvatarEditorGridColorItem.UNSELECTED_ASSET;
    }
  }
  get partColor() {
    return this._partColor;
  }
  get isDisabledForWearing() {
    return this._isDisabledForWearing;
  }
  onMouseOut = __name((event) => {
    if (this._border != null) {
      this._border.assetUri = this._isSelected
        ? AvatarEditorGridColorItem.SELECTED_ASSET
        : AvatarEditorGridColorItem.UNSELECTED_ASSET;
    }
  }, "onMouseOut");
  onMouseOver = __name((event) => {
    if (this._border != null) {
      this._border.assetUri = AvatarEditorGridColorItem.SELECTED_ASSET;
    }
  }, "onMouseOver");
  setupColor() {
    let content = this._model?.controller.manager.windowManager.assets.getAssetByName(
      AvatarEditorGridColorItem.COLORIZATION_ASSET,
    )?.content;
    let childByTag = this._window?.findChildByTag("COLOR_IMAGE");
    if (content == null || childByTag == null || this._partColor == null) return;
    let colorTransform = this._partColor.colorTransform;
    if (colorTransform == null) return;
    let colorBitmap = content.clone();
    childByTag.bitmap = new BitmapData(colorBitmap.width, colorBitmap.height, true, 0);
    colorBitmap.colorTransform(colorBitmap.rect, colorTransform);
    childByTag.bitmap.copyPixels(colorBitmap, colorBitmap.rect, new FlashPoint(0, 0));
    colorBitmap.dispose();
  }
  updateThumbData() {
    if (this._window == null || this._window.disposed) return;
    if (this._border != null) {
      this._border.assetUri = AvatarEditorGridColorItem.SELECTED_ASSET;
    }
    let childByTag = this._window.findChildByTag("CLUB_ICON");
    if (childByTag != null) {
      childByTag.visible = (this._partColor?.clubLevel ?? 0) > 0;
    }
  }
};
