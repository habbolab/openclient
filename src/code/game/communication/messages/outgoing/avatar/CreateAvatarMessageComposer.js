var GetAvatarRosterMessageComposer = class {
  static {
    __name(this, "GetAvatarRosterMessageComposer");
  }
  getMessageArray() {
    return [];
  }
  dispose() {}
};
var CreateAvatarMessageComposer = class {
  static {
    __name(this, "CreateAvatarMessageComposer");
  }
  constructor(name, gender, figure, roomType, isProfilePublic, requestId) {
    this._name = name;
    this._gender = gender;
    this._figure = figure;
    this._roomType = roomType;
    this._isProfilePublic = isProfilePublic;
    this._requestId = requestId;
  }
  getMessageArray() {
    return [this._name, this._gender, this._figure, this._roomType, this._isProfilePublic, this._requestId];
  }
  dispose() {}
};
var SwitchAvatarMessageComposer = class {
  static {
    __name(this, "SwitchAvatarMessageComposer");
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
