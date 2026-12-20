var WiredGetUserPermanentVariablesComposer = class {
  static {
    __name(this, "WiredGetUserPermanentVariablesComposer");
  }
  _data = [];
  constructor(entityType, entityId) {
    this._data.push(entityType);
    this._data.push(entityId);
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
