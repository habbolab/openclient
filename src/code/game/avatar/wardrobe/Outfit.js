var Outfit = class Outfit {
  static {
    __name(this, "Outfit");
  }
  _controller;
  _figure;
  _gender;
  _view;
  _previewerDisposed = false;
  constructor(controller, figure, gender) {
    this._controller = controller;
    this._view = new OutfitView(controller.manager.windowManager, controller.manager.assets, figure !== "");
    this._figure = figure;
    this._gender = Outfit.normalizeGender(gender);
    this.update();
  }
  dispose() {
    this._view?.dispose();
    this._view = null;
    this._controller = null;
    this._figure = "";
    this._gender = FigureData.MALE;
    this._previewerDisposed = true;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  update() {
    let controller = this._controller;
    if (controller == null) return;
    let boolean = controller.manager.getBoolean("zoom.enabled");
    let avatarImage = controller.manager.avatarRenderManager_.createAvatarImage(
      this.figure,
      boolean ? AvatarScaleType.LARGE : AvatarScaleType.SMALL,
      this._gender,
      this,
    );
    if (avatarImage == null) return;
    avatarImage.setDirection(AvatarSetType.FULL, FigureDataView.PREVIEW_AVATAR_DIRECTION);
    let image = avatarImage.getImage(AvatarSetType.FULL, true, boolean ? 0.5 : 1);
    if (image != null) {
      this._view?.update(image);
      image.dispose();
    }
    avatarImage.dispose();
  }
  avatarImageReady(figure) {
    this.update();
  }
  get figure() {
    return this._figure;
  }
  get gender() {
    return this._gender;
  }
  get view() {
    if (this._view == null) throw new Error("Outfit view is not available.");
    return this._view;
  }
  static normalizeGender(gender) {
    switch (gender) {
      case FigureData.MALE:
      case "m":
      case "M":
        return FigureData.MALE;
      case FigureData.FEMALE:
      case "f":
      case "F":
        return FigureData.FEMALE;
      default:
        return gender;
    }
  }
};
