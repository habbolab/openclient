var WiredUserPermanentVariablesList = class {
  static {
    __name(this, "WiredUserPermanentVariablesList");
  }
  _entityFigure;
  _entityId;
  _entityName;
  _entityType;
  _ownerFigure;
  _ownerId;
  _ownerName;
  _variableIds;
  _variableStorage;
  constructor(wrapper) {
    this._entityType = wrapper.readInteger();
    this._entityId = wrapper.readInteger();
    this._entityName = wrapper.readString();
    this._entityFigure = wrapper.readString();
    let t = 0;
    let r = "";
    let a = "";
    if (this._entityType !== RoomObjectTypeEnum.OBJECT_TYPE_USER) {
      t = wrapper.readInteger();
      r = wrapper.readString();
      a = wrapper.readString();
    }
    this._ownerId = t;
    this._ownerName = r;
    this._ownerFigure = a;
    this._variableStorage = [];
    this._variableIds = new Map();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let wiredVariableStorageParameter = new WiredVariableStorageParameter(wrapper, true);
      this._variableStorage.push(wiredVariableStorageParameter);
      if (wiredVariableStorageParameter.variableId !== null) {
        this._variableIds.set(wiredVariableStorageParameter.variableId, true);
      }
    }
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
  get entityFigure() {
    return this._entityFigure;
  }
  get ownerId() {
    return this._ownerId;
  }
  get ownerName() {
    return this._ownerName;
  }
  get ownerFigure() {
    return this._ownerFigure;
  }
  get variableStorage() {
    return this._variableStorage;
  }
  get variableIds() {
    return this._variableIds;
  }
};
