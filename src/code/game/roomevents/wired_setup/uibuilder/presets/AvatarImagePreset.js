var AvatarImagePreset = class extends WiredUIPreset {
  static {
    __name(this, "AvatarImagePreset");
  }
  _container;
  _avatarWidget = null;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset() {
    this._container = this._presetManager.createLayout("avatar_image_view");
    let avatarImage = this._container.findChildByName("avatar_image");
    if (avatarImage != null) {
      this._avatarWidget = avatarImage.widget;
    }
  }
  set figure(figure) {
    if (this._avatarWidget != null) {
      this._avatarWidget.figure = figure;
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
