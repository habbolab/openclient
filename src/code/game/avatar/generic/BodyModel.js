var BodyModel = class extends CategoryBaseModel {
  static {
    __name(this, "BodyModel");
  }
  constructor(avatarEditor) {
    super(avatarEditor);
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
    let value = this._categories?.getValue(e) ?? null;
    if (value == null) return;
    value.selectColorIndex(t, r);
    if (value.getSelectedColor(r)?.isDisabledForWearing) {
      this._controller?.openHabboClubAdWindow();
      return;
    }
    this._controller?.figureData.savePartSetColourId(e, value.getSelectedColorIds() ?? [], true);
    this.updateSelectionsFromFigure(AvatarFigurePartType.HEAD);
  }
  avatarImageReady(e) {
    let faceCategoryData = this.getFaceCategoryData();
    if (faceCategoryData != null) {
      this.updateIconImage(faceCategoryData, e);
    }
  }
  updateSelectionsFromFigure(e) {
    let faceCategoryData = this.getFaceCategoryData();
    if (faceCategoryData != null) {
      this.updateIconImage(faceCategoryData);
    }
  }
  getFaceCategoryData() {
    let value = this._categories?.getValue(AvatarFigurePartType.HEAD) ?? null;
    return value == null || this._controller == null
      ? null
      : (value.selectPartId(this._controller.figureData.getPartSetId(AvatarFigurePartType.HEAD)),
        value.selectColorIds(this._controller.figureData.getColourIds(AvatarFigurePartType.HEAD)),
        value);
  }
  updateIconImage(categoryData, t = null) {
    for (let r of categoryData.parts)
      if (r.partSet != null) {
        let figureStringWithFace = this._controller?.figureData.getFigureStringWithFace(r.id) ?? "";
        if (t == null || t === figureStringWithFace) {
          let avatarImage =
            this._controller?.manager.avatarRenderManager_.createAvatarImage(
              figureStringWithFace,
              AvatarScaleType.LARGE,
              null,
              this,
            ) ?? null;
          r.iconImage = avatarImage?.getCroppedImage(AvatarSetType.HEAD) ?? null;
          avatarImage?.dispose();
        }
      }
  }
};
