var MiniIconDropdownPreset = class extends WiredUIPreset {
  static {
    __name(this, "MiniIconDropdownPreset");
  }
  _container;
  _button;
  _dropdown;
  setupPreset(dropdownParam, assetName, toolTipCaption) {
    this._container = this._presetManager.createLayout("container_view");
    this._dropdown = this._presetManager.createDropdown(dropdownParam);
    this._button = this._presetManager.createMiniAssetIconButtonPreset(assetName, toolTipCaption, this.onButtonClicked);
    this._container.addChild(this._dropdown.window);
    this._container.addChild(this._button.window);
    this._container.width = this._button.window.width;
    this._container.height = this._button.window.height;
    this._dropdown.window.x = this._container.width - this._dropdown.staticWidth;
    this._dropdown.window.y = this._container.height;
    this._dropdown.visible = false;
  }
  onButtonClicked = __name(() => {
    this._dropdown.requestOpen();
    this._dropdown.visible = false;
  }, "onButtonClicked");
  get selectedId() {
    return this._dropdown.selectedId;
  }
  set selectedId(selectedId) {
    this._dropdown.selectedId = selectedId | 0;
  }
  set assetName(assetName) {
    this._button.assetName = assetName;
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
  get childPresets() {
    return [this._button, this._dropdown];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._button = null;
      this._dropdown = null;
    }
  }
};
