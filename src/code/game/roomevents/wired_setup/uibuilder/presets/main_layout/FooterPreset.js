var FooterPreset = class extends WiredUIPreset {
  static {
    __name(this, "FooterPreset");
  }
  _container;
  _splitter;
  _buttons;
  _saveButton;
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(onSave, onCancel) {
    this._container = this._presetManager.createLayout("vertical_list_view");
    this._splitter = this._presetManager.createSplitter();
    this._saveButton = this._presetManager.createButton(this.loc("wiredfurni.ready"), onSave);
    let button = this._presetManager.createButton(this.loc("cancel"), onCancel);
    this._buttons = this._presetManager.createButtonRow([this._saveButton, button]);
    this._buttons.window.x = this._presetWiredStyle.sectionLeftRightMargin;
    this._container.spacing = this._presetWiredStyle.sectionSpacing;
    this._container.addListItem(this._splitter.window);
    this._container.addListItem(this._buttons.window);
  }
  set saveButtonDisabled(disabled) {
    this._saveButton.disabled = disabled;
  }
  set saveButtonCaption(caption) {
    if (this._saveButton != null && this._saveButton.window != null) {
      this._saveButton.window.caption = caption;
    }
  }
  get window() {
    return this._container;
  }
  set splitterVisible(visible) {
    this._splitter.visible = visible;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._container.width = width;
    this._splitter.resizeToWidth(width);
    this._buttons.resizeToWidth(width - this._presetWiredStyle.sectionLeftRightMargin * 2);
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
