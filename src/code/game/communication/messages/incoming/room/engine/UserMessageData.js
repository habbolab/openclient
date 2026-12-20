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
  constructor(roomIndex) {
    this._roomIndex = roomIndex;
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
  get name() {
    return this._name;
  }
  set name(name) {
    if (!this._readOnly) {
      this._name = name;
    }
  }
  get userType() {
    return this._userType;
  }
  set userType(userType) {
    if (!this._readOnly) {
      this._userType = userType;
    }
  }
  get sex() {
    return this._sex;
  }
  set sex(sex) {
    if (!this._readOnly) {
      this._sex = sex;
    }
  }
  get figure() {
    return this._figure;
  }
  set figure(figure) {
    if (!this._readOnly) {
      this._figure = figure;
    }
  }
  get custom() {
    return this._custom;
  }
  set custom(custom) {
    if (!this._readOnly) {
      this._custom = custom;
    }
  }
  get achievementScore() {
    return this._achievementScore;
  }
  set achievementScore(achievementScore) {
    if (!this._readOnly) {
      this._achievementScore = achievementScore;
    }
  }
  get collectibles() {
    return this._wornCollectibles;
  }
  set collectibles(wornCollectibles) {
    if (!this._readOnly) {
      this._wornCollectibles = wornCollectibles;
    }
  }
  get badgesRank() {
    return this._badgesRank;
  }
  set badgesRank(badgesRank) {
    if (!this._readOnly) {
      this._badgesRank = badgesRank;
    }
  }
  get webID() {
    return this._webID;
  }
  set webID(webID) {
    if (!this._readOnly) {
      this._webID = webID;
    }
  }
  get _r4bf070f206f77c() {
    return this._rcbbe95b3676e8a;
  }
  set _r4bf070f206f77c(rcbbe95b3676e8a) {
    if (!this._readOnly) {
      this._rcbbe95b3676e8a = rcbbe95b3676e8a;
    }
  }
  get groupID() {
    return this._groupID;
  }
  set groupID(groupID) {
    if (!this._readOnly) {
      this._groupID = groupID;
    }
  }
  get groupStatus() {
    return this._groupStatus;
  }
  set groupStatus(groupStatus) {
    if (!this._readOnly) {
      this._groupStatus = groupStatus;
    }
  }
  get groupName() {
    return this._groupName;
  }
  set groupName(groupName) {
    if (!this._readOnly) {
      this._groupName = groupName;
    }
  }
  get subType() {
    return this._subType;
  }
  set subType(subType) {
    if (!this._readOnly) {
      this._subType = subType;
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
  get rarityLevel() {
    return this._rarityLevel;
  }
  set rarityLevel(rarityLevel) {
    if (!this._readOnly) {
      this._rarityLevel = rarityLevel;
    }
  }
  get hasSaddle() {
    return this._hasSaddle;
  }
  set hasSaddle(hasSaddle) {
    if (!this._readOnly) {
      this._hasSaddle = hasSaddle;
    }
  }
  get isRiding() {
    return this._isRiding;
  }
  set isRiding(isRiding) {
    if (!this._readOnly) {
      this._isRiding = isRiding;
    }
  }
  get canBreed() {
    return this._canBreed;
  }
  set canBreed(canBreed) {
    if (!this._readOnly) {
      this._canBreed = canBreed;
    }
  }
  get canHarvest() {
    return this._canHarvest;
  }
  set canHarvest(canHarvest) {
    if (!this._readOnly) {
      this._canHarvest = canHarvest;
    }
  }
  get canRevive() {
    return this._canRevive;
  }
  set canRevive(canRevive) {
    if (!this._readOnly) {
      this._canRevive = canRevive;
    }
  }
  get hasBreedingPermission() {
    return this._hasBreedingPermission;
  }
  set hasBreedingPermission(hasBreedingPermission) {
    if (!this._readOnly) {
      this._hasBreedingPermission = hasBreedingPermission;
    }
  }
  get petLevel() {
    return this._petLevel;
  }
  set petLevel(petLevel) {
    if (!this._readOnly) {
      this._petLevel = petLevel;
    }
  }
  get petPosture() {
    return this._petPosture;
  }
  set petPosture(petPosture) {
    if (!this._readOnly) {
      this._petPosture = petPosture;
    }
  }
  get botSkills() {
    return this._botSkills;
  }
  set botSkills(botSkills) {
    this._botSkills = botSkills;
  }
  get isModerator() {
    return this._isModerator;
  }
  set isModerator(isModerator) {
    if (!this._readOnly) {
      this._isModerator = isModerator;
    }
  }
};
