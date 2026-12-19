var SearchGroupsMessageComposer = class {
  static {
    __name(this, "SearchGroupsMessageComposer");
  }
  _data;
  constructor(e, t, r, a, s) {
    this._data = [e | 0, t | 0, r | 0, a | 0, s];
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = null;
  }
};
