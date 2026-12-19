var UserMessageData = class UserMessageData {
  static {
    __name(this, "UserMessageData");
  }
  static SEX_MALE = "M";
  static SEX_FEMALE = "F";
  _roomIndex;
  _x = 0;
  _y = 0;
  _z = 0;
  _dir = 0;
  _name = "";
  _userType = 0;
  _sex = "";
  _figure = "";
  _custom = "";
  _achievementScore = 0;
  _badgesRank = -1;
  _wornCollectibles = null;
  _webID = 0;
  static _rfab19b1ad74680 = 0;
  static _read5a1b42a25bf = 1;
  static _r094155ca4c5f55 = 2;
  static _rff487f12ac727e = 3;
  _rcbbe95b3676e8a = UserMessageData._rfab19b1ad74680;
  _groupID = "";
  _groupStatus = 0;
  _groupName = "";
  _subType = "";
  _ownerId = 0;
  _ownerName = "";
  _rarityLevel = 0;
  _hasSaddle = false;
  _isRiding = false;
  _canBreed = false;
  _canHarvest = false;
  _canRevive = false;
  _hasBreedingPermission = false;
  _petLevel = 0;
  _petPosture = "";
  _botSkills = null;
  _isModerator = false;
  _readOnly = false;
  constructor(e) {
    this._roomIndex = e;
  }
  setReadOnly() {
    this._readOnly = true;
  }
  get roomIndex() {
    return this._roomIndex;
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
  get name() {
    return this._name;
  }
  set name(e) {
    if (!this._readOnly) {
      this._name = e;
    }
  }
  get userType() {
    return this._userType;
  }
  set userType(e) {
    if (!this._readOnly) {
      this._userType = e;
    }
  }
  get sex() {
    return this._sex;
  }
  set sex(e) {
    if (!this._readOnly) {
      this._sex = e;
    }
  }
  get figure() {
    return this._figure;
  }
  set figure(e) {
    if (!this._readOnly) {
      this._figure = e;
    }
  }
  get custom() {
    return this._custom;
  }
  set custom(e) {
    if (!this._readOnly) {
      this._custom = e;
    }
  }
  get achievementScore() {
    return this._achievementScore;
  }
  set achievementScore(e) {
    if (!this._readOnly) {
      this._achievementScore = e;
    }
  }
  get collectibles() {
    return this._wornCollectibles;
  }
  set collectibles(e) {
    if (!this._readOnly) {
      this._wornCollectibles = e;
    }
  }
  get badgesRank() {
    return this._badgesRank;
  }
  set badgesRank(e) {
    if (!this._readOnly) {
      this._badgesRank = e;
    }
  }
  get webID() {
    return this._webID;
  }
  set webID(e) {
    if (!this._readOnly) {
      this._webID = e;
    }
  }
  get _r4bf070f206f77c() {
    return this._rcbbe95b3676e8a;
  }
  set _r4bf070f206f77c(e) {
    if (!this._readOnly) {
      this._rcbbe95b3676e8a = e;
    }
  }
  get groupID() {
    return this._groupID;
  }
  set groupID(e) {
    if (!this._readOnly) {
      this._groupID = e;
    }
  }
  get groupStatus() {
    return this._groupStatus;
  }
  set groupStatus(e) {
    if (!this._readOnly) {
      this._groupStatus = e;
    }
  }
  get groupName() {
    return this._groupName;
  }
  set groupName(e) {
    if (!this._readOnly) {
      this._groupName = e;
    }
  }
  get subType() {
    return this._subType;
  }
  set subType(e) {
    if (!this._readOnly) {
      this._subType = e;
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
  get rarityLevel() {
    return this._rarityLevel;
  }
  set rarityLevel(e) {
    if (!this._readOnly) {
      this._rarityLevel = e;
    }
  }
  get hasSaddle() {
    return this._hasSaddle;
  }
  set hasSaddle(e) {
    if (!this._readOnly) {
      this._hasSaddle = e;
    }
  }
  get isRiding() {
    return this._isRiding;
  }
  set isRiding(e) {
    if (!this._readOnly) {
      this._isRiding = e;
    }
  }
  get canBreed() {
    return this._canBreed;
  }
  set canBreed(e) {
    if (!this._readOnly) {
      this._canBreed = e;
    }
  }
  get canHarvest() {
    return this._canHarvest;
  }
  set canHarvest(e) {
    if (!this._readOnly) {
      this._canHarvest = e;
    }
  }
  get canRevive() {
    return this._canRevive;
  }
  set canRevive(e) {
    if (!this._readOnly) {
      this._canRevive = e;
    }
  }
  get hasBreedingPermission() {
    return this._hasBreedingPermission;
  }
  set hasBreedingPermission(e) {
    if (!this._readOnly) {
      this._hasBreedingPermission = e;
    }
  }
  get petLevel() {
    return this._petLevel;
  }
  set petLevel(e) {
    if (!this._readOnly) {
      this._petLevel = e;
    }
  }
  get petPosture() {
    return this._petPosture;
  }
  set petPosture(e) {
    if (!this._readOnly) {
      this._petPosture = e;
    }
  }
  get botSkills() {
    return this._botSkills;
  }
  set botSkills(e) {
    this._botSkills = e;
  }
  get isModerator() {
    return this._isModerator;
  }
  set isModerator(e) {
    if (!this._readOnly) {
      this._isModerator = e;
    }
  }
};
