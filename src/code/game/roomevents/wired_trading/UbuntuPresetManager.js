var UbuntuPresetManager = class extends PresetManager {
  static {
    __name(this, "UbuntuPresetManager");
  }
  _wiredStyle;
  constructor(e) {
    super(e);
    this._wiredStyle = e.wiredCtrl.getStyleByName(UbuntuWiredStyle.NAME);
  }
  get wiredStyle() {
    return this._wiredStyle;
  }
};
