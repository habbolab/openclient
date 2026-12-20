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
    let ownerId = 0;
    let ownerName = "";
    let ownerFigure = "";
    if (this._entityType !== RoomObjectTypeEnum.OBJECT_TYPE_USER) {
      ownerId = wrapper.readInteger();
      ownerName = wrapper.readString();
      ownerFigure = wrapper.readString();
    }
    this._ownerId = ownerId;
    this._ownerName = ownerName;
    this._ownerFigure = ownerFigure;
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
