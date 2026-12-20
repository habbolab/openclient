var SetSoundSettingsComposer = class {
  static {
    __name(this, "SetSoundSettingsComposer");
  }
  _array = [];
  constructor(traxVolume, furniVolume, genericVolume, a = -1) {
    this._array.push(genericVolume, furniVolume, traxVolume);
    if (a >= 0) {
      this._array.push(a);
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
