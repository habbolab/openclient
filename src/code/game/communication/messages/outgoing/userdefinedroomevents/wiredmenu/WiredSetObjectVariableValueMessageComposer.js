var WiredSetObjectVariableValueMessageComposer = class {
  static {
    __name(this, "WiredSetObjectVariableValueMessageComposer");
  }
  static ACTION_SET_VALUE = 0;
  static ACTION_CREATE = 1;
  static ACTION_DELETE = 2;
  _data = [];
  constructor(variableTarget, objectId, variableId, value, action) {
    this._data.push(variableTarget);
    this._data.push(objectId);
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
