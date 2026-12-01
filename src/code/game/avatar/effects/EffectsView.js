var EffectsView = class extends CategoryBaseView {
  static {
    __name(this, "EffectsView");
  }
  constructor(e) {
    super(e);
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
  switchCategory(e) {
    if (!(this._window == null || this._window.disposed)) {
      this._currentCategoryId = e === "" ? this._currentCategoryId : e;
      if (!this._isInitialized) {
        this.init();
      }
      this.updateGridView(this._currentCategoryId);
    }
  }
  updateSelectionVisual(e, t, r) {
    this._model?.controller.view.effectsGridView?.updateSelection_(t, r);
  }
  getGridIndex(e) {
    return this._model?.controller.view.effectsGridView?.getGridIndex(e) ?? -1;
  }
  updateGridView(e) {
    this._model?.controller.view.effectsGridView.initFromList(this._model, e);
  }
};
