var SetSoundSettingsComposer = class {
  static {
    __name(this, "SetSoundSettingsComposer");
  }
  _array = [];
  constructor(traxVolume, furniVolume, genericVolume, masterVolume = -1) {
    this._array.push(genericVolume, furniVolume, traxVolume);
    if (masterVolume >= 0) {
      this._array.push(masterVolume);
    }
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};
