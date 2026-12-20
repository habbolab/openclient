var RemoveJukeboxDiskComposer = class {
  static {
    __name(this, "RemoveJukeboxDiskComposer");
  }
  _array = [];
  constructor(slotNumber) {
    this._array.push(slotNumber);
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
