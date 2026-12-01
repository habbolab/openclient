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
  constructor(e, t, r, a, s, o, d, c = Number.NaN, f = -1, l = 0, b = 0, _ = "", u = true, p = true, m = -1) {
    this._id = e;
    this._typeId = t;
    this._type = r;
    this._loc.assign(a);
    this._dir.assign(s);
    this._state = o;
    this._data = d;
    this._extra = c;
    this._expiryTime = f;
    this._usagePolicy = l;
    this._ownerId = b;
    this._ownerName = _;
    this._synchronized = u;
    this._realRoomObject = p;
    this._sizeZ = m;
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
