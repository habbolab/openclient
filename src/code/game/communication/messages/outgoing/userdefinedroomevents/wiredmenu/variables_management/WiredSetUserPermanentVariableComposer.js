var WiredSetUserPermanentVariableComposer = class {
  static {
    __name(this, "WiredSetUserPermanentVariableComposer");
  }
  _data = [];
  constructor(entityType, entityId, variableId, value, action) {
    this._data.push(entityType);
    this._data.push(entityId);
    this._data.push(variableId);
    this._data.push(value);
    this._data.push(action);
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
