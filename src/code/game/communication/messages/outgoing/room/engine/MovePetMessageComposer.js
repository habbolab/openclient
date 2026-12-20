var MovePetMessageComposer = class {
  static {
    __name(this, "MovePetMessageComposer");
  }
  _data = [];
  constructor(petId, x, y, direction) {
    this._data.push(petId);
    this._data.push(x);
    this._data.push(y);
    this._data.push(direction);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
