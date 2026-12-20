var WiredUserVariablesElement = class {
  static {
    __name(this, "WiredUserVariablesElement");
  }
  _entityId;
  _entityName;
  _entityType;
  _storage;
  constructor(wrapper) {
    this._entityType = wrapper.readInteger();
    this._entityId = wrapper.readInteger();
    this._entityName = wrapper.readString();
    this._storage = new WiredVariableStorageParameter(wrapper);
  }
  get entityType() {
    return this._entityType;
  }
  get entityId() {
    return this._entityId;
  }
  get entityName() {
    return this._entityName;
  }
  get storage() {
    return this._storage;
  }
};
