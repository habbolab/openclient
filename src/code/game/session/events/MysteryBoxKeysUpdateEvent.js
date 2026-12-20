var MysteryBoxKeysUpdateEvent = class MysteryBoxKeysUpdateEvent extends FlashEvent {
  static {
    __name(this, "MysteryBoxKeysUpdateEvent");
  }
  static MYSTERY_BOX_KEYS_UPDATE = "mbke_update";
  _boxColor;
  _keyColor;
  constructor(boxColor, keyColor, r = false, a = false) {
    super(MysteryBoxKeysUpdateEvent.MYSTERY_BOX_KEYS_UPDATE, r, a);
    this._boxColor = boxColor;
    this._keyColor = keyColor;
  }
  get boxColor() {
    return this._boxColor;
  }
  get keyColor() {
    return this._keyColor;
  }
};
