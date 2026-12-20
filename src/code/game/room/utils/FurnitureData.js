var FurnitureData = class {
  static {
    __name(this, "FurnitureData");
  }
  _id = 0;
  _typeId = 0;
  _type = null;
  _loc = new Vector3d();
  _dir = new Vector3d();
  _state = 0;
  _data = null;
  _extra = Number.NaN;
  _expiryTime = -1;
  _usagePolicy = 0;
  _ownerId = 0;
  _ownerName = "";
  _synchronized = true;
  _realRoomObject = true;
  _sizeZ;
  constructor(
    id,
    typeId,
    type,
    loc,
    dir,
    state,
    data,
    extra = Number.NaN,
    expiryTime = -1,
    usagePolicy = 0,
    ownerId = 0,
    ownerName = "",
    synchronized = true,
    realRoomObject = true,
    sizeZ = -1,
  ) {
    this._id = id;
    this._typeId = typeId;
    this._type = type;
    this._loc.assign(loc);
    this._dir.assign(dir);
    this._state = state;
    this._data = data;
    this._extra = extra;
    this._expiryTime = expiryTime;
    this._usagePolicy = usagePolicy;
    this._ownerId = ownerId;
    this._ownerName = ownerName;
    this._synchronized = synchronized;
    this._realRoomObject = realRoomObject;
    this._sizeZ = sizeZ;
  }
  get id() {
    return this._id;
  }
  get typeId() {
    return this._typeId;
  }
  get type() {
    return this._type;
  }
  get loc() {
    return this._loc;
  }
  get dir() {
    return this._dir;
  }
  get state() {
    return this._state;
  }
  get data() {
    return this._data;
  }
  get extra() {
    return this._extra;
  }
  get expiryTime() {
    return this._expiryTime;
  }
  get usagePolicy() {
    return this._usagePolicy;
  }
  get ownerId() {
    return this._ownerId;
  }
  get ownerName() {
    return this._ownerName;
  }
  get synchronized() {
    return this._synchronized;
  }
  get realRoomObject() {
    return this._realRoomObject;
  }
  get sizeZ() {
    return this._sizeZ;
  }
};
