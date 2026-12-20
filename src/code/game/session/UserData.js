var UserData = class {
  static {
    __name(this, "UserData");
  }
  _roomObjectId;
  _name = "";
  _type = 0;
  _sex = "";
  _figure = "";
  _custom = "";
  _achievementScore = 0;
  _badgesRank = -1;
  _wornCollectibles = null;
  _webID = 0;
  _groupID = "";
  _r4bf070f206f77c = UserMessageData._rfab19b1ad74680;
  _groupStatus = 0;
  _groupName = "";
  _ownerId = 0;
  _ownerName = "";
  _petLevel = 0;
  _rarityLevel = 0;
  _hasSaddle = false;
  _isRiding = false;
  _canBreed = false;
  _canHarvest = false;
  _canRevive = false;
  _hasBreedingPermission = false;
  _botSkills = [];
  _botSkillData = null;
  _isModerator = false;
  _isBlocked = false;
  constructor(roomObjectId) {
    this._roomObjectId = roomObjectId;
  }
  get roomObjectId() {
    return this._roomObjectId;
  }
  get name() {
    return this._isBlocked ? "" : this._name;
  }
  set name(name) {
    this._name = name;
  }
  get custom() {
    return this._isBlocked ? "" : this._custom;
  }
  set custom(custom) {
    this._custom = custom;
  }
  get achievementScore() {
    return this._isBlocked ? 0 : this._achievementScore;
  }
  set achievementScore(achievementScore) {
    this._achievementScore = achievementScore;
  }
  get collectibles() {
    return this._isBlocked ? null : this._wornCollectibles;
  }
  set collectibles(wornCollectibles) {
    this._wornCollectibles = wornCollectibles;
  }
  get badgesRank() {
    return this._isBlocked ? -1 : this._badgesRank;
  }
  set badgesRank(badgesRank) {
    this._badgesRank = badgesRank;
  }
  get type() {
    return this._type;
  }
  set type(type) {
    this._type = type;
  }
  get figure() {
    return this._isBlocked ? "" : this._figure;
  }
  set figure(figure) {
    this._figure = figure;
  }
  get sex() {
    return this._isBlocked ? UserMessageData.SEX_MALE : this._sex;
  }
  set sex(sex) {
    this._sex = sex;
  }
  get groupID() {
    return this._isBlocked ? "" : this._groupID;
  }
  set groupID(groupID) {
    this._groupID = groupID;
  }
  get groupStatus() {
    return this._isBlocked ? 0 : this._groupStatus;
  }
  set groupStatus(groupStatus) {
    this._groupStatus = groupStatus;
  }
  get groupName() {
    return this._isBlocked ? "" : this._groupName;
  }
  set groupName(groupName) {
    this._groupName = groupName;
  }
  get webID() {
    return this._webID;
  }
  set webID(webID) {
    this._webID = webID;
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
  get petLevel() {
    return this._petLevel;
  }
  set petLevel(petLevel) {
    this._petLevel = petLevel;
  }
  get rarityLevel() {
    return this._rarityLevel;
  }
  set rarityLevel(rarityLevel) {
    this._rarityLevel = rarityLevel;
  }
  get hasSaddle() {
    return this._hasSaddle;
  }
  set hasSaddle(hasSaddle) {
    this._hasSaddle = hasSaddle;
  }
  get isRiding() {
    return this._isRiding;
  }
  set isRiding(isRiding) {
    this._isRiding = isRiding;
  }
  get canBreed() {
    return this._canBreed;
  }
  set canBreed(canBreed) {
    this._canBreed = canBreed;
  }
  get canHarvest() {
    return this._canHarvest;
  }
  set canHarvest(canHarvest) {
    this._canHarvest = canHarvest;
  }
  get canRevive() {
    return this._canRevive;
  }
  set canRevive(canRevive) {
    this._canRevive = canRevive;
  }
  get hasBreedingPermission() {
    return this._hasBreedingPermission;
  }
  set hasBreedingPermission(hasBreedingPermission) {
    this._hasBreedingPermission = hasBreedingPermission;
  }
  get botSkills() {
    return this._botSkills;
  }
  set botSkills(botSkills) {
    this._botSkills = botSkills;
  }
  get botSkillData() {
    return this._botSkillData;
  }
  set botSkillData(botSkillData) {
    this._botSkillData = botSkillData;
  }
  get isModerator() {
    return this._isModerator;
  }
  set isModerator(isModerator) {
    this._isModerator = isModerator;
  }
  get isBlocked() {
    return this._isBlocked;
  }
  set isBlocked(isBlocked) {
    this._isBlocked = isBlocked;
  }
};
