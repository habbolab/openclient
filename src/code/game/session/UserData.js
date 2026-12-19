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
  constructor(e) {
    this._roomObjectId = e;
  }
  get roomObjectId() {
    return this._roomObjectId;
  }
  get name() {
    return this._isBlocked ? "" : this._name;
  }
  set name(e) {
    this._name = e;
  }
  get custom() {
    return this._isBlocked ? "" : this._custom;
  }
  set custom(e) {
    this._custom = e;
  }
  get achievementScore() {
    return this._isBlocked ? 0 : this._achievementScore;
  }
  set achievementScore(e) {
    this._achievementScore = e;
  }
  get collectibles() {
    return this._isBlocked ? null : this._wornCollectibles;
  }
  set collectibles(e) {
    this._wornCollectibles = e;
  }
  get badgesRank() {
    return this._isBlocked ? -1 : this._badgesRank;
  }
  set badgesRank(e) {
    this._badgesRank = e;
  }
  get type() {
    return this._type;
  }
  set type(e) {
    this._type = e;
  }
  get figure() {
    return this._isBlocked ? "" : this._figure;
  }
  set figure(e) {
    this._figure = e;
  }
  get sex() {
    return this._isBlocked ? UserMessageData.SEX_MALE : this._sex;
  }
  set sex(e) {
    this._sex = e;
  }
  get groupID() {
    return this._isBlocked ? "" : this._groupID;
  }
  set groupID(e) {
    this._groupID = e;
  }
  get groupStatus() {
    return this._isBlocked ? 0 : this._groupStatus;
  }
  set groupStatus(e) {
    this._groupStatus = e;
  }
  get groupName() {
    return this._isBlocked ? "" : this._groupName;
  }
  set groupName(e) {
    this._groupName = e;
  }
  get webID() {
    return this._webID;
  }
  set webID(e) {
    this._webID = e;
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
  get petLevel() {
    return this._petLevel;
  }
  set petLevel(e) {
    this._petLevel = e;
  }
  get rarityLevel() {
    return this._rarityLevel;
  }
  set rarityLevel(e) {
    this._rarityLevel = e;
  }
  get hasSaddle() {
    return this._hasSaddle;
  }
  set hasSaddle(e) {
    this._hasSaddle = e;
  }
  get isRiding() {
    return this._isRiding;
  }
  set isRiding(e) {
    this._isRiding = e;
  }
  get canBreed() {
    return this._canBreed;
  }
  set canBreed(e) {
    this._canBreed = e;
  }
  get canHarvest() {
    return this._canHarvest;
  }
  set canHarvest(e) {
    this._canHarvest = e;
  }
  get canRevive() {
    return this._canRevive;
  }
  set canRevive(e) {
    this._canRevive = e;
  }
  get hasBreedingPermission() {
    return this._hasBreedingPermission;
  }
  set hasBreedingPermission(e) {
    this._hasBreedingPermission = e;
  }
  get botSkills() {
    return this._botSkills;
  }
  set botSkills(e) {
    this._botSkills = e;
  }
  get botSkillData() {
    return this._botSkillData;
  }
  set botSkillData(e) {
    this._botSkillData = e;
  }
  get isModerator() {
    return this._isModerator;
  }
  set isModerator(e) {
    this._isModerator = e;
  }
  get isBlocked() {
    return this._isBlocked;
  }
  set isBlocked(e) {
    this._isBlocked = e;
  }
};
