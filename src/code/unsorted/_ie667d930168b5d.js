var _i13a16cf3c55209 = class {
  static {
    __name(this, "_i13a16cf3c55209");
  }
  getMessageArray() {
    return [];
  }
  dispose() {}
};
var _ie667d930168b5d = class {
  static {
    __name(this, "_ie667d930168b5d");
  }
  constructor(name, gender, figure, roomType, s, requestId) {
    this._name = name;
    this._gender = gender;
    this._figure = figure;
    this._roomType = roomType;
    this._r6698f9b753916b = s;
    this._requestId = requestId;
  }
  getMessageArray() {
    return [this._name, this._gender, this._figure, this._roomType, this._r6698f9b753916b, this._requestId];
  }
  dispose() {}
};
var _i8c84540d6367b3 = class {
  static {
    __name(this, "_i8c84540d6367b3");
  }
  constructor(requestId, avatarId) {
    this._requestId = requestId;
    this._avatarId = avatarId;
  }
  getMessageArray() {
    return [this._requestId, this._avatarId];
  }
  dispose() {}
};
