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
  constructor(e) {
    this._entityType = e.readInteger();
    this._entityId = e.readInteger();
    this._entityName = e.readString();
    this._entityFigure = e.readString();
    let t = 0;
    let r = "";
    let a = "";
    if (this._entityType !== RoomObjectTypeEnum.OBJECT_TYPE_USER) {
      t = e.readInteger();
      r = e.readString();
      a = e.readString();
    }
    this._ownerId = t;
    this._ownerName = r;
    this._ownerFigure = a;
    this._variableStorage = [];
    this._variableIds = new Map();
    let s = e.readInteger();
    for (let o = 0; o < s; o++) {
      let d = new WiredVariableStorageParameter(e, true);
      this._variableStorage.push(d);
      if (d.variableId !== null) {
        this._variableIds.set(d.variableId, true);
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
