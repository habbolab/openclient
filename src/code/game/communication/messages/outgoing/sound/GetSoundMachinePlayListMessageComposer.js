var GetSoundMachinePlayListMessageComposer = class {
  static {
    __name(this, "GetSoundMachinePlayListMessageComposer");
  }
  _array = [];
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
