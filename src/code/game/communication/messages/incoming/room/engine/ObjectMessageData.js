var ObjectMessageData = class {
  static {
    __name(this, "ObjectMessageData");
  }
  _id;
  _x = 0;
  _y = 0;
  _z = 0;
  _dir = 0;
  _sizeX = 0;
  _sizeY = 0;
  _sizeZ = 0;
  _type = 0;
  _extra = -1;
  _state = 0;
  _data = new LegacyStuffData();
  _expiryTime = 0;
  _usagePolicy = 0;
  _ownerId = 0;
  _ownerName = "";
  _staticClass = null;
  _readOnly = false;
  _trustedSender = false;
  constructor(id) {
    this._id = id;
  }
  setReadOnly() {
    this._readOnly = true;
  }
  get id() {
    return this._id;
  }
  get x() {
    return this._x;
  }
  set x(x) {
    if (!this._readOnly) {
      this._x = x;
    }
  }
  get y() {
    return this._y;
  }
  set y(y) {
    if (!this._readOnly) {
      this._y = y;
    }
  }
  get z() {
    return this._z;
  }
  set z(z) {
    if (!this._readOnly) {
      this._z = z;
    }
  }
  get dir() {
    return this._dir;
  }
  set dir(dir) {
    if (!this._readOnly) {
      this._dir = dir;
    }
  }
  get sizeX() {
    return this._sizeX;
  }
  set sizeX(sizeX) {
    if (!this._readOnly) {
      this._sizeX = sizeX;
    }
  }
  get sizeY() {
    return this._sizeY;
  }
  set sizeY(sizeY) {
    if (!this._readOnly) {
      this._sizeY = sizeY;
    }
  }
  get sizeZ() {
    return this._sizeZ;
  }
  set sizeZ(sizeZ) {
    if (!this._readOnly) {
      this._sizeZ = sizeZ;
    }
  }
  get type() {
    return this._type;
  }
  set type(type) {
    if (!this._readOnly) {
      this._type = type;
    }
  }
  get state() {
    return this._state;
  }
  set state(state) {
    if (!this._readOnly) {
      this._state = state;
    }
  }
  get data() {
    return this._data;
  }
  set data(data) {
    if (!this._readOnly) {
      this._data = data;
    }
  }
  get staticClass() {
    return this._staticClass;
  }
  set staticClass(staticClass) {
    if (!this._readOnly) {
      this._staticClass = staticClass;
    }
  }
  get extra() {
    return this._extra;
  }
  set extra(extra) {
    if (!this._readOnly) {
      this._extra = extra;
    }
  }
  get expiryTime() {
    return this._expiryTime;
  }
  set expiryTime(expiryTime) {
    if (!this._readOnly) {
      this._expiryTime = expiryTime;
    }
  }
  get usagePolicy() {
    return this._usagePolicy;
  }
  set usagePolicy(usagePolicy) {
    this._usagePolicy = usagePolicy;
  }
  get ownerId() {
    return this._ownerId;
  }
  set ownerId(ownerId) {
    this._ownerId = ownerId;
  }
  get ownerName() {
    return this._ownerName;
  }
  set ownerName(ownerName) {
    this._ownerName = ownerName;
  }
  get trustedSender() {
    return this._trustedSender;
  }
  set trustedSender(trustedSender) {
    this._trustedSender = trustedSender;
  }
};
