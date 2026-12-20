var FurnitureLabelSettingsView = class FurnitureLabelSettingsView {
  constructor(widget, handler) {
    this._widget = widget;
    this._handler = handler;
    this._window = widget.windowManager.buildFromXML(
      xmlFactory(String(widget.assets.getAssetByName("furniture_label_settings_xml").content)),
    );
    this._window.procedure = this.windowProcedure;
    this.colorDropdown.populate(
      ["blue", "teal", "green", "gold", "orange", "red", "purple", "charcoal"].map((r) =>
        this.localize("widget.furniture_label.settings.color." + r, r[0].toUpperCase() + r.slice(1)),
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
  open(e, furnitureLabelData) {
    this._furnitureId = e | 0;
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
    let e = this.colorDropdown.selection;
    if (e < 0 || e >= FurnitureLabelSettingsView.COLORS.length) {
      e = 0;
    }
    let t =
      this.visibilityDropdown.selection === 0
        ? FurnitureLabelData.VISIBILITY_EVERYONE
        : FurnitureLabelData.VISIBILITY_WIRED_INSPECTORS;
    this._handler.saveLabelSettings(
      this._furnitureId,
      FurnitureLabelSettingsView.COLORS[e],
      t,
      t === FurnitureLabelData.VISIBILITY_EVERYONE && this.alwaysOpenCheckbox.isSelected,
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
  onColorSelected = __name((e) => {
    this.updateColorPreview();
  }, "onColorSelected");
  onVisibilitySelected = __name((e) => {
    this.updateAlwaysOpenAvailability();
  }, "onVisibilitySelected");
  windowProcedure = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
        case "header_button_close":
        case "cancel_button":
          this.close();
          break;
        case "save_button":
          this.save();
          break;
      }
  }, "windowProcedure");
  localize(e, t) {
    return this._widget.localizations.getLocalization(e, t);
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
