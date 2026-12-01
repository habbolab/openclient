var WiredUserVariablesElement = class {
  static {
    __name(this, "WiredUserVariablesElement");
  }
  _entityId;
  _entityName;
  _entityType;
  _storage;
  constructor(e) {
    this._entityType = e.readInteger();
    this._entityId = e.readInteger();
    this._entityName = e.readString();
    this._storage = new WiredVariableStorageParameter(e);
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
