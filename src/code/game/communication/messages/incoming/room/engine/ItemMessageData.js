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
  constructor(e, t, r) {
    this._id = e;
    this._type = t;
    this._isOldFormat = r;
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
  set wallX(e) {
    if (!this._readOnly) {
      this._wallX = e;
    }
  }
  get wallY() {
    return this._wallY;
  }
  set wallY(e) {
    if (!this._readOnly) {
      this._wallY = e;
    }
  }
  get localX() {
    return this._localX;
  }
  set localX(e) {
    if (!this._readOnly) {
      this._localX = e;
    }
  }
  get localY() {
    return this._localY;
  }
  set localY(e) {
    if (!this._readOnly) {
      this._localY = e;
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
  get usagePolicy() {
    return this._usagePolicy;
  }
  set usagePolicy(e) {
    if (!this._readOnly) {
      this._usagePolicy = e;
    }
  }
  get ownerId() {
    return this._ownerId;
  }
  set ownerId(e) {
    if (!this._readOnly) {
      this._ownerId = e;
    }
  }
  get ownerName() {
    return this._ownerName;
  }
  set ownerName(e) {
    if (!this._readOnly) {
      this._ownerName = e;
    }
  }
  get secondsToExpiration() {
    return this._secondsToExpiration;
  }
  set secondsToExpiration(e) {
    if (!this._readOnly) {
      this._secondsToExpiration = e;
    }
  }
};
