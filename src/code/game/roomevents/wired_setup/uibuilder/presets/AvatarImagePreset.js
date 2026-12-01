var AvatarImagePreset = class extends WiredUIPreset {
  static {
    __name(this, "AvatarImagePreset");
  }
  _container;
  _avatarWidget = null;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset() {
    this._container = this._presetManager.createLayout("avatar_image_view");
    let e = this._container.findChildByName("avatar_image");
    if (e != null) {
      this._avatarWidget = e.widget;
    }
  }
  set figure(e) {
    if (this._avatarWidget != null) {
      this._avatarWidget.figure = e;
    }
  }
  get figure() {
    return this._avatarWidget == null ? "" : this._avatarWidget.figure;
  }
  get window() {
    return this._container;
  }
  hasStaticWidth() {
    return true;
  }
  get staticWidth() {
    return this._container.width;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._avatarWidget = null;
    }
  }
};
