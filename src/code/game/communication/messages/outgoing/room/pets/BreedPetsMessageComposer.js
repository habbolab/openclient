var BreedPetsMessageComposer = class {
  static {
    __name(this, "BreedPetsMessageComposer");
  }
  static STATE_START = 0;
  static STATE_CANCEL = 1;
  static STATE_ACCEPT = 2;
  _data = [];
  constructor(state, requestWebId, targetWebId) {
    this._data.push(state);
    this._data.push(requestWebId);
    this._data.push(targetWebId);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
