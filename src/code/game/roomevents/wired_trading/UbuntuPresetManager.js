var UbuntuPresetManager = class extends PresetManager {
  static {
    __name(this, "UbuntuPresetManager");
  }
  _wiredStyle;
  constructor(userDefinedRoomEvents) {
    super(userDefinedRoomEvents);
    this._wiredStyle = userDefinedRoomEvents.wiredCtrl.getStyleByName(UbuntuWiredStyle.NAME);
  }
  get wiredStyle() {
    return this._wiredStyle;
  }
};
