var BodyModel = class extends CategoryBaseModel {
  static {
    __name(this, "BodyModel");
  }
  constructor(e) {
    super(e);
  }
  init() {
    super.init();
    this.initCategory(AvatarFigurePartType.HEAD);
    this._isInitialized = true;
    if (this._view == null) {
      this._view = new BodyView(this);
      this._view.init();
    }
  }
  switchCategory(e = "") {
    this._view?.switchCategory(e);
  }
  selectColor(e, t, r) {
    let a = this._categories?.getValue(e) ?? null;
    if (a == null) return;
    a.selectColorIndex(t, r);
    if (a.getSelectedColor(r)?.isDisabledForWearing) {
      this._controller?.openHabboClubAdWindow();
      return;
    }
    this._controller?.figureData.savePartSetColourId(e, a.getSelectedColorIds() ?? [], true);
    this.updateSelectionsFromFigure(AvatarFigurePartType.HEAD);
  }
  avatarImageReady(e) {
    let t = this.getFaceCategoryData();
    if (t != null) {
      this.updateIconImage(t, e);
    }
  }
  updateSelectionsFromFigure(e) {
    let t = this.getFaceCategoryData();
    if (t != null) {
      this.updateIconImage(t);
    }
  }
  getFaceCategoryData() {
    let e = this._categories?.getValue(AvatarFigurePartType.HEAD) ?? null;
    return e == null || this._controller == null
      ? null
      : (e.selectPartId(this._controller.figureData.getPartSetId(AvatarFigurePartType.HEAD)),
        e.selectColorIds(this._controller.figureData.getColourIds(AvatarFigurePartType.HEAD)),
        e);
  }
  updateIconImage(e, t = null) {
    for (let r of e.parts)
      if (r.partSet != null) {
        let a = this._controller?.figureData.getFigureStringWithFace(r.id) ?? "";
        if (t == null || t === a) {
          let s =
            this._controller?.manager.avatarRenderManager_.createAvatarImage(a, AvatarScaleType.LARGE, null, this) ??
            null;
          r.iconImage = s?.getCroppedImage(AvatarSetType.HEAD) ?? null;
          s?.dispose();
        }
      }
  }
};
