var EffectsView = class extends CategoryBaseView {
  static {
    __name(this, "EffectsView");
  }
  constructor(model) {
    super(model);
  }
  init() {
    if (this._window == null) {
      this._window = this._model?.controller.view.getCategoryContainer(AvatarEditorFigureCategory.EFFECTS);
      if (this._window != null) {
        this._window.visible = false;
      }
    }
    if (this._model != null && this._currentCategoryId === "") {
      this._model.switchCategory(EffectsModel.GRIDTYPE_EFFECTS);
    }
    this._isInitialized = true;
    this.updateGridView(this._currentCategoryId);
  }
  reset() {
    this.updateGridView(this._currentCategoryId);
    this._model?.selectPart(this._currentCategoryId, -1);
  }
  switchCategory(categoryId) {
    if (!(this._window == null || this._window.disposed)) {
      this._currentCategoryId = categoryId === "" ? this._currentCategoryId : categoryId;
      if (!this._isInitialized) {
        this.init();
      }
      this.updateGridView(this._currentCategoryId);
    }
  }
  updateSelectionVisual(categoryId, gridIndex, isSelected) {
    this._model?.controller.view.effectsGridView?.updateSelection_(gridIndex, isSelected);
  }
  getGridIndex(effectType) {
    return this._model?.controller.view.effectsGridView?.getGridIndex(effectType) ?? -1;
  }
  updateGridView(categoryId) {
    this._model?.controller.view.effectsGridView.initFromList(this._model, categoryId);
  }
};
