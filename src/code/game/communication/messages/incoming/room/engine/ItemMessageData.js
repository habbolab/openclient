var ItemMessageData = class {
  static {
    __name(this, "ItemMessageData");
  }
  _id;
  _isOldFormat;
  _wallX = 0;
  _wallY = 0;
  _localX = 0;
  _localY = 0;
  _y = 0;
  _z = 0;
  _dir = "";
  _type = 0;
  _state = 0;
  _data = "";
  _readOnly = false;
  _usagePolicy = 0;
  _ownerId = 0;
  _ownerName = "";
  _secondsToExpiration = 0;
  constructor(id, type, isOldFormat) {
    this._id = id;
    this._type = type;
    this._isOldFormat = isOldFormat;
  }
  setReadOnly() {
    this._readOnly = true;
  }
  get id() {
    return this._id;
  }
  get isOldFormat() {
    return this._isOldFormat;
  }
  get wallX() {
    return this._wallX;
  }
  set wallX(wallX) {
    if (!this._readOnly) {
      this._wallX = wallX;
    }
  }
  get wallY() {
    return this._wallY;
  }
  set wallY(wallY) {
    if (!this._readOnly) {
      this._wallY = wallY;
    }
  }
  get localX() {
    return this._localX;
  }
  set localX(localX) {
    if (!this._readOnly) {
      this._localX = localX;
    }
  }
  get localY() {
    return this._localY;
  }
  set localY(localY) {
    if (!this._readOnly) {
      this._localY = localY;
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
  get usagePolicy() {
    return this._usagePolicy;
  }
  set usagePolicy(usagePolicy) {
    if (!this._readOnly) {
      this._usagePolicy = usagePolicy;
    }
  }
  get ownerId() {
    return this._ownerId;
  }
  set ownerId(ownerId) {
    if (!this._readOnly) {
      this._ownerId = ownerId;
    }
  }
  get ownerName() {
    return this._ownerName;
  }
  set ownerName(ownerName) {
    if (!this._readOnly) {
      this._ownerName = ownerName;
    }
  }
  get secondsToExpiration() {
    return this._secondsToExpiration;
  }
  set secondsToExpiration(secondsToExpiration) {
    if (!this._readOnly) {
      this._secondsToExpiration = secondsToExpiration;
    }
  }
};
