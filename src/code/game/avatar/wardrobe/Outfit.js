var Outfit = class Outfit {
  static {
    __name(this, "Outfit");
  }
  _controller;
  _figure;
  _gender;
  _view;
  _previewerDisposed = false;
  constructor(e, t, r) {
    this._controller = e;
    this._view = new OutfitView(e.manager.windowManager, e.manager.assets, t !== "");
    this._figure = t;
    this._gender = Outfit.normalizeGender(r);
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
    let e = this._controller;
    if (e == null) return;
    let t = e.manager.getBoolean("zoom.enabled");
    let r = e.manager.avatarRenderManager_.createAvatarImage(
      this.figure,
      t ? AvatarScaleType.LARGE : AvatarScaleType.SMALL,
      this._gender,
      this,
    );
    if (r == null) return;
    r.setDirection(AvatarSetType.FULL, FigureDataView.PREVIEW_AVATAR_DIRECTION);
    let a = r.getImage(AvatarSetType.FULL, true, t ? 0.5 : 1);
    if (a != null) {
      this._view?.update(a);
      a.dispose();
    }
    r.dispose();
  }
  avatarImageReady(e) {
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
  static normalizeGender(e) {
    switch (e) {
      case FigureData.MALE:
      case "m":
      case "M":
        return FigureData.MALE;
      case FigureData.FEMALE:
      case "f":
      case "F":
        return FigureData.FEMALE;
      default:
        return e;
    }
  }
};
