var ToggleStaffPickMessageComposer = class {
  static {
    __name(this, "ToggleStaffPickMessageComposer");
  }
  _data = [];
  constructor(flatId, isStaffPick) {
    this._data.push(flatId);
    this._data.push(isStaffPick);
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
