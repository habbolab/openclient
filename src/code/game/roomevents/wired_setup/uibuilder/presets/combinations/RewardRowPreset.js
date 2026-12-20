var RewardRowPreset = class extends WiredUIPreset {
  static {
    __name(this, "RewardRowPreset");
  }
  _listViewPreset;
  _mainWindow;
  _badgeCheckbox;
  _codeInput;
  _probabilityInput;
  _probabilityVisible = true;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset() {
    this._badgeCheckbox = this._presetWiredStyle.createCheckboxView();
    this._codeInput = this._presetManager.createTextInput(
      new TextInputParam("", 100, null, -1, null, true, "Product code or badge code"),
    );
    this._probabilityInput = this._presetManager.createTextInput(
      new TextInputParam(
        "",
        3,
        null,
        50,
        "0-9",
        true,
        "Chance to get this reward. Value should be a number between 1 and 100",
      ),
    );
    this._probabilityInput.disabled = !this._probabilityVisible;
    this._listViewPreset = this._presetManager.createSimpleListView(
      false,
      [this.wrapWindow(this._badgeCheckbox, true), this._codeInput, this._probabilityInput],
      false,
    );
    this._listViewPreset.spacing = this._presetWiredStyle.genericHorizontalSpacing;
    this._mainWindow = this._presetManager.createLayout("container_view");
    this._mainWindow.addChild(this._listViewPreset.window);
  }
  get code() {
    return this._codeInput.text;
  }
  set code(code) {
    this._codeInput.text = code ?? "";
  }
  get probabilityText() {
    return this._probabilityInput.text;
  }
  set probabilityText(probabilityText) {
    this._probabilityInput.text = probabilityText ?? "";
  }
  get isBadge() {
    return this._badgeCheckbox.isSelected;
  }
  set isBadge(isBadge) {
    RoomEventsUtil.select(this._badgeCheckbox, isBadge);
  }
  clear() {
    this.code = "";
    this.probabilityText = "";
    this.isBadge = false;
  }
  setProbabilityVisible(probabilityVisible) {
    this._probabilityVisible = probabilityVisible;
    this._probabilityInput.disabled = !this._probabilityVisible;
  }
  resizeToWidth(expectedWidth) {
    super.resizeToWidth(expectedWidth);
    this._mainWindow.width = expectedWidth;
    this._listViewPreset.resizeToWidth(expectedWidth);
    this._mainWindow.height = this._listViewPreset.window.height;
  }
  get window() {
    return this._mainWindow;
  }
  get childPresets() {
    return [this._listViewPreset];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._mainWindow.dispose();
      this._mainWindow = null;
      this._listViewPreset = null;
      this._badgeCheckbox = null;
      this._codeInput = null;
      this._probabilityInput = null;
    }
  }
};
