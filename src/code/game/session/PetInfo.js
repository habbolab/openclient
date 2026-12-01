var PetInfo = class {
  static {
    __name(this, "PetInfo");
  }
  _petId = 0;
  _level = 0;
  _levelMax = 0;
  _experience = 0;
  _experienceMax = 0;
  _energy = 0;
  _energyMax = 0;
  _nutrition = 0;
  _nutritionMax = 0;
  _ownerId = 0;
  _ownerName = "";
  _respect = 0;
  _age = 0;
  _breedId = 0;
  _hasFreeSaddle = false;
  _isRiding = false;
  _canBreed = false;
  _skillTresholds = [];
  _accessRights = 0;
  _canHarvest = false;
  _canRevive = false;
  _maxWellBeingSeconds = 0;
  _remainingWellBeingSeconds = 0;
  _remainingGrowingSeconds = 0;
  _rarityLevel = 0;
  _hasBreedingPermission = false;
  _adultLevel = 7;
  get petId() {
    return this._petId;
  }
  set petId(e) {
    this._petId = e;
  }
  get level() {
    return this._level;
  }
  set level(e) {
    this._level = e;
  }
  get levelMax() {
    return this._levelMax;
  }
  set levelMax(e) {
    this._levelMax = e;
  }
  get experience() {
    return this._experience;
  }
  set experience(e) {
    this._experience = e;
  }
  get experienceMax() {
    return this._experienceMax;
  }
  set experienceMax(e) {
    this._experienceMax = e;
  }
  get energy() {
    return this._energy;
  }
  set energy(e) {
    this._energy = e;
  }
  get energyMax() {
    return this._energyMax;
  }
  set energyMax(e) {
    this._energyMax = e;
  }
  get nutrition() {
    return this._nutrition;
  }
  set nutrition(e) {
    this._nutrition = e;
  }
  get nutritionMax() {
    return this._nutritionMax;
  }
  set nutritionMax(e) {
    this._nutritionMax = e;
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
  get respect() {
    return this._respect;
  }
  set respect(e) {
    this._respect = e;
  }
  get age() {
    return this._age;
  }
  set age(e) {
    this._age = e;
  }
  get breedId() {
    return this._breedId;
  }
  set breedId(e) {
    this._breedId = e;
  }
  get hasFreeSaddle() {
    return this._hasFreeSaddle;
  }
  set hasFreeSaddle(e) {
    this._hasFreeSaddle = e;
  }
  get isRiding() {
    return this._isRiding;
  }
  set isRiding(e) {
    this._isRiding = e;
  }
  get skillTresholds() {
    return this._skillTresholds;
  }
  set skillTresholds(e) {
    this._skillTresholds = e;
  }
  get accessRights() {
    return this._accessRights;
  }
  set accessRights(e) {
    this._accessRights = e;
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
  get maxWellBeingSeconds() {
    return this._maxWellBeingSeconds;
  }
  set maxWellBeingSeconds(e) {
    this._maxWellBeingSeconds = e;
  }
  get remainingWellBeingSeconds() {
    return this._remainingWellBeingSeconds;
  }
  set remainingWellBeingSeconds(e) {
    this._remainingWellBeingSeconds = e;
  }
  get remainingGrowingSeconds() {
    return this._remainingGrowingSeconds;
  }
  set remainingGrowingSeconds(e) {
    this._remainingGrowingSeconds = e;
  }
  get rarityLevel() {
    return this._rarityLevel;
  }
  set rarityLevel(e) {
    this._rarityLevel = e;
  }
  get hasBreedingPermission() {
    return this._hasBreedingPermission;
  }
  set hasBreedingPermission(e) {
    this._hasBreedingPermission = e;
  }
  get adultLevel() {
    return this._adultLevel;
  }
};
