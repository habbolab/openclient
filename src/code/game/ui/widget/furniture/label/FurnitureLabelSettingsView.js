var FurnitureLabelSettingsView = class FurnitureLabelSettingsView {
  constructor(widget, handler) {
    this._widget = widget;
    this._handler = handler;
    this._window = widget.windowManager.buildFromXML(
      xmlFactory(String(widget.assets.getAssetByName("furniture_label_settings_xml").content)),
    );
    this._window.procedure = this.windowProcedure;
    this.colorDropdown.populate(
      ["blue", "teal", "green", "gold", "orange", "red", "purple", "charcoal"].map((colorName) =>
        this.localize(
          "widget.furniture_label.settings.color." + colorName,
          colorName[0].toUpperCase() + colorName.slice(1),
        ),
      ),
    );
    this.visibilityDropdown.populate([
      this.localize("widget.furniture_label.settings.visibility.everyone", "Everyone"),
      this.localize("widget.furniture_label.settings.visibility.wired", "Users with Wired inspection rights"),
    ]);
    this.colorDropdown.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onColorSelected);
    this.visibilityDropdown.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onVisibilitySelected);
    this._window.center();
    this._window.visible = false;
  }
  static {
    __name(this, "FurnitureLabelSettingsView");
  }
  static COLORS = [4278912, 2651759, 4157508, 8416562, 8409402, 8404554, 6834048, 5592405];
  _disposed = false;
  _window;
  _furnitureId = 0;
  get disposed() {
    return this._disposed;
  }
  open(furnitureId, furnitureLabelData) {
    this._furnitureId = furnitureId | 0;
    let index = FurnitureLabelSettingsView.COLORS.indexOf(furnitureLabelData.bubbleColor);
    this.colorDropdown.selection = index < 0 ? 0 : index;
    this.visibilityDropdown.selection =
      furnitureLabelData.visibility === FurnitureLabelData.VISIBILITY_EVERYONE ? 0 : 1;
    this.alwaysOpenCheckbox.isSelected = furnitureLabelData.alwaysOpen;
    this.updateColorPreview();
    this.updateAlwaysOpenAvailability();
    this._window.visible = true;
    this._window.activate();
  }
  close() {
    this._window.visible = false;
  }
  save() {
    let colorIndex = this.colorDropdown.selection;
    if (colorIndex < 0 || colorIndex >= FurnitureLabelSettingsView.COLORS.length) {
      colorIndex = 0;
    }
    let visibility =
      this.visibilityDropdown.selection === 0
        ? FurnitureLabelData.VISIBILITY_EVERYONE
        : FurnitureLabelData.VISIBILITY_WIRED_INSPECTORS;
    this._handler.saveLabelSettings(
      this._furnitureId,
      FurnitureLabelSettingsView.COLORS[colorIndex],
      visibility,
      visibility === FurnitureLabelData.VISIBILITY_EVERYONE && this.alwaysOpenCheckbox.isSelected,
    );
    this.close();
  }
  updateColorPreview() {
    let selection = this.colorDropdown.selection;
    this.colorPreview.color =
      FurnitureLabelSettingsView.COLORS[
        selection < 0 || selection >= FurnitureLabelSettingsView.COLORS.length ? 0 : selection
      ];
  }
  updateAlwaysOpenAvailability() {
    WindowUtils.disableSection(this.alwaysOpenSection, this.visibilityDropdown.selection !== 0);
  }
  onColorSelected = __name((event) => {
    this.updateColorPreview();
  }, "onColorSelected");
  onVisibilitySelected = __name((event) => {
    this.updateAlwaysOpenAvailability();
  }, "onVisibilitySelected");
  windowProcedure = __name((windowEvent, windowModel) => {
    if (windowEvent.type === WindowMouseEvent.CLICK)
      switch (windowModel.name) {
        case "header_button_close":
        case "cancel_button":
          this.close();
          break;
        case "save_button":
          this.save();
          break;
      }
  }, "windowProcedure");
  localize(key, defaultText) {
    return this._widget.localizations.getLocalization(key, defaultText);
  }
  get colorDropdown() {
    return this._window.findChildByName("color_dropdown");
  }
  get colorPreview() {
    return this._window.findChildByName("color_preview");
  }
  get visibilityDropdown() {
    return this._window.findChildByName("visibility_dropdown");
  }
  get alwaysOpenSection() {
    return this._window.findChildByName("always_open_section");
  }
  get alwaysOpenCheckbox() {
    return this._window.findChildByName("always_open_checkbox");
  }
  dispose() {
    if (!this._disposed) {
      this.colorDropdown.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onColorSelected);
      this.visibilityDropdown.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onVisibilitySelected);
      this._window.procedure = null;
      this._window.dispose();
      this._window = null;
      this._handler = null;
      this._widget = null;
      this._disposed = true;
    }
  }
};
