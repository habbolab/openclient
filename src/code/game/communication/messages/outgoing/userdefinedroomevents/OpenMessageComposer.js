var OpenMessageComposer = class {
  static {
    __name(this, "OpenMessageComposer");
  }
  _data = [];
  constructor(furnitureId) {
    this._data.push(furnitureId);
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
