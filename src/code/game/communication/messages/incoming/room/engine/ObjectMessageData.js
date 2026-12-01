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
  constructor(e) {
    this._id = e;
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
  set x(e) {
    if (!this._readOnly) {
      this._x = e;
    }
  }
  get y() {
    return this._y;
  }
  set y(e) {
    if (!this._readOnly) {
      this._y = e;
    }
  }
  get z() {
    return this._z;
  }
  set z(e) {
    if (!this._readOnly) {
      this._z = e;
    }
  }
  get dir() {
    return this._dir;
  }
  set dir(e) {
    if (!this._readOnly) {
      this._dir = e;
    }
  }
  get sizeX() {
    return this._sizeX;
  }
  set sizeX(e) {
    if (!this._readOnly) {
      this._sizeX = e;
    }
  }
  get sizeY() {
    return this._sizeY;
  }
  set sizeY(e) {
    if (!this._readOnly) {
      this._sizeY = e;
    }
  }
  get sizeZ() {
    return this._sizeZ;
  }
  set sizeZ(e) {
    if (!this._readOnly) {
      this._sizeZ = e;
    }
  }
  get type() {
    return this._type;
  }
  set type(e) {
    if (!this._readOnly) {
      this._type = e;
    }
  }
  get state() {
    return this._state;
  }
  set state(e) {
    if (!this._readOnly) {
      this._state = e;
    }
  }
  get data() {
    return this._data;
  }
  set data(e) {
    if (!this._readOnly) {
      this._data = e;
    }
  }
  get staticClass() {
    return this._staticClass;
  }
  set staticClass(e) {
    if (!this._readOnly) {
      this._staticClass = e;
    }
  }
  get extra() {
    return this._extra;
  }
  set extra(e) {
    if (!this._readOnly) {
      this._extra = e;
    }
  }
  get expiryTime() {
    return this._expiryTime;
  }
  set expiryTime(e) {
    if (!this._readOnly) {
      this._expiryTime = e;
    }
  }
  get usagePolicy() {
    return this._usagePolicy;
  }
  set usagePolicy(e) {
    this._usagePolicy = e;
  }
  get ownerId() {
    return this._ownerId;
  }
  set ownerId(e) {
    this._ownerId = e;
  }
  get ownerName() {
    return this._ownerName;
  }
  set ownerName(e) {
    this._ownerName = e;
  }
  get trustedSender() {
    return this._trustedSender;
  }
  set trustedSender(e) {
    this._trustedSender = e;
  }
};
