var CreateFlatMessageComposer = class {
  static {
    __name(this, "CreateFlatMessageComposer");
  }
  _data = [];
  constructor(name, description, model, category, maxVisitors, tradeSetting) {
    this._data.push(name);
    this._data.push(description);
    this._data.push(model);
    this._data.push(category);
    this._data.push(maxVisitors);
    this._data.push(tradeSetting);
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
