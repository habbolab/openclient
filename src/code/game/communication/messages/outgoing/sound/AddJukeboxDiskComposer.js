var AddJukeboxDiskComposer = class {
  static {
    __name(this, "AddJukeboxDiskComposer");
  }
  _array = [];
  constructor(diskId, slotNumber) {
    this._array.push(diskId);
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
