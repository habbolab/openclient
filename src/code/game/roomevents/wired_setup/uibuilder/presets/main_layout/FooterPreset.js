var FooterPreset = class extends WiredUIPreset {
  static {
    __name(this, "FooterPreset");
  }
  _container;
  _splitter;
  _buttons;
  _saveButton;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t) {
    this._container = this._presetManager.createLayout("vertical_list_view");
    this._splitter = this._presetManager.createSplitter();
    this._saveButton = this._presetManager.createButton(this.loc("wiredfurni.ready"), e);
    let button = this._presetManager.createButton(this.loc("cancel"), t);
    this._buttons = this._presetManager.createButtonRow([this._saveButton, button]);
    this._buttons.window.x = this._presetWiredStyle.sectionLeftRightMargin;
    this._container.spacing = this._presetWiredStyle.sectionSpacing;
    this._container.addListItem(this._splitter.window);
    this._container.addListItem(this._buttons.window);
  }
  set saveButtonDisabled(e) {
    this._saveButton.disabled = e;
  }
  set saveButtonCaption(e) {
    if (this._saveButton != null && this._saveButton.window != null) {
      this._saveButton.window.caption = e;
    }
  }
  get window() {
    return this._container;
  }
  set splitterVisible(e) {
    this._splitter.visible = e;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._container.width = e;
    this._splitter.resizeToWidth(e);
    this._buttons.resizeToWidth(e - this._presetWiredStyle.sectionLeftRightMargin * 2);
  }
  get childPresets() {
    return [this._splitter, this._buttons];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._splitter = null;
      this._buttons = null;
      this._saveButton = null;
    }
  }
};
