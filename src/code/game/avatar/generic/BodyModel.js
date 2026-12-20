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
  switchCategory(categoryId = "") {
    this._view?.switchCategory(categoryId);
  }
  selectColor(categoryId, colorIndex, paletteIndex) {
    let value = this._categories?.getValue(categoryId) ?? null;
    if (value == null) return;
    value.selectColorIndex(colorIndex, paletteIndex);
    if (value.getSelectedColor(paletteIndex)?.isDisabledForWearing) {
      this._controller?.openHabboClubAdWindow();
      return;
    }
    this._controller?.figureData.savePartSetColourId(categoryId, value.getSelectedColorIds() ?? [], true);
    this.updateSelectionsFromFigure(AvatarFigurePartType.HEAD);
  }
  avatarImageReady(figureString) {
    let faceCategoryData = this.getFaceCategoryData();
    if (faceCategoryData != null) {
      this.updateIconImage(faceCategoryData, figureString);
    }
  }
  updateSelectionsFromFigure(categoryId) {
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
  updateIconImage(categoryData, figureString = null) {
    for (let part of categoryData.parts)
      if (part.partSet != null) {
        let figureStringWithFace = this._controller?.figureData.getFigureStringWithFace(part.id) ?? "";
        if (figureString == null || figureString === figureStringWithFace) {
          let avatarImage =
            this._controller?.manager.avatarRenderManager_.createAvatarImage(
              figureStringWithFace,
              AvatarScaleType.LARGE,
              null,
              this,
            ) ?? null;
          part.iconImage = avatarImage?.getCroppedImage(AvatarSetType.HEAD) ?? null;
          avatarImage?.dispose();
        }
      }
  }
};
