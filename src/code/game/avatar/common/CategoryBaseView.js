var CategoryBaseView = class {
  static {
    __name(this, "CategoryBaseView");
  }
  _window = null;
  _currentCategoryId = "";
  _currentTabName = "";
  _model;
  _isInitialized = false;
  constructor(model) {
    this._model = model;
  }
  dispose() {
    this._window?.dispose();
    this._window = null;
    this._model = null;
    this._isInitialized = false;
  }
  init() {}
  reset() {
    this._currentCategoryId = "";
    this._currentTabName = "";
    this._isInitialized = false;
  }
  getWindowContainer() {
    if (!this._isInitialized) {
      this.init();
    }
    return this._window;
  }
  showPalettes(categoryId, colorLayerCount) {
    this._model?.controller.view.gridView.showPalettes(colorLayerCount);
  }
  updateGridView(categoryId) {
    this._model?.controller.view.gridView.initFromList(this._model, categoryId);
  }
  activateTab(tabName) {
    let childByTag = this._window?.findChildByName(tabName)?.findChildByTag("BITMAP");
    TabUtils.setElementImage(childByTag, true);
  }
  inactivateTab(tabName) {
    let childByTag = this._window?.findChildByName(tabName)?.findChildByTag("BITMAP");
    TabUtils.setElementImage(childByTag, false);
  }
};
