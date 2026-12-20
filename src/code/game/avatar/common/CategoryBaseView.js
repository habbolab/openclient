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
  showPalettes(e, t) {
    this._model?.controller.view.gridView.showPalettes(t);
  }
  updateGridView(e) {
    this._model?.controller.view.gridView.initFromList(this._model, e);
  }
  activateTab(e) {
    let childByTag = this._window?.findChildByName(e)?.findChildByTag("BITMAP");
    TabUtils.setElementImage(childByTag, true);
  }
  inactivateTab(e) {
    let childByTag = this._window?.findChildByName(e)?.findChildByTag("BITMAP");
    TabUtils.setElementImage(childByTag, false);
  }
};
