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
  constructor(e, t, r, a = false) {
    this._model = t;
    this._window = e;
    this._partColor = r;
    this._isDisabledForWearing = a;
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
  set isSelected(e) {
    this._isSelected = e;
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
  onMouseOut = __name((e) => {
    if (this._border != null) {
      this._border.assetUri = this._isSelected
        ? AvatarEditorGridColorItem.SELECTED_ASSET
        : AvatarEditorGridColorItem.UNSELECTED_ASSET;
    }
  }, "onMouseOut");
  onMouseOver = __name((e) => {
    if (this._border != null) {
      this._border.assetUri = AvatarEditorGridColorItem.SELECTED_ASSET;
    }
  }, "onMouseOver");
  setupColor() {
    let t = this._model?.controller.manager.windowManager.assets.getAssetByName(
      AvatarEditorGridColorItem.COLORIZATION_ASSET,
    )?.content;
    let r = this._window?.findChildByTag("COLOR_IMAGE");
    if (t == null || r == null || this._partColor == null) return;
    let a = this._partColor.colorTransform;
    if (a == null) return;
    let s = t.clone();
    r.bitmap = new BitmapData(s.width, s.height, true, 0);
    s.colorTransform(s.rect, a);
    r.bitmap.copyPixels(s, s.rect, new FlashPoint(0, 0));
    s.dispose();
  }
  updateThumbData() {
    if (this._window == null || this._window.disposed) return;
    if (this._border != null) {
      this._border.assetUri = AvatarEditorGridColorItem.SELECTED_ASSET;
    }
    let e = this._window.findChildByTag("CLUB_ICON");
    if (e != null) {
      e.visible = (this._partColor?.clubLevel ?? 0) > 0;
    }
  }
};
