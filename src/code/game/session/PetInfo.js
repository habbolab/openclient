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
  set petId(petId) {
    this._petId = petId;
  }
  get level() {
    return this._level;
  }
  set level(level) {
    this._level = level;
  }
  get levelMax() {
    return this._levelMax;
  }
  set levelMax(levelMax) {
    this._levelMax = levelMax;
  }
  get experience() {
    return this._experience;
  }
  set experience(experience) {
    this._experience = experience;
  }
  get experienceMax() {
    return this._experienceMax;
  }
  set experienceMax(experienceMax) {
    this._experienceMax = experienceMax;
  }
  get energy() {
    return this._energy;
  }
  set energy(energy) {
    this._energy = energy;
  }
  get energyMax() {
    return this._energyMax;
  }
  set energyMax(energyMax) {
    this._energyMax = energyMax;
  }
  get nutrition() {
    return this._nutrition;
  }
  set nutrition(nutrition) {
    this._nutrition = nutrition;
  }
  get nutritionMax() {
    return this._nutritionMax;
  }
  set nutritionMax(nutritionMax) {
    this._nutritionMax = nutritionMax;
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
  get respect() {
    return this._respect;
  }
  set respect(respect) {
    this._respect = respect;
  }
  get age() {
    return this._age;
  }
  set age(age) {
    this._age = age;
  }
  get breedId() {
    return this._breedId;
  }
  set breedId(breedId) {
    this._breedId = breedId;
  }
  get hasFreeSaddle() {
    return this._hasFreeSaddle;
  }
  set hasFreeSaddle(hasFreeSaddle) {
    this._hasFreeSaddle = hasFreeSaddle;
  }
  get isRiding() {
    return this._isRiding;
  }
  set isRiding(isRiding) {
    this._isRiding = isRiding;
  }
  get skillTresholds() {
    return this._skillTresholds;
  }
  set skillTresholds(skillTresholds) {
    this._skillTresholds = skillTresholds;
  }
  get accessRights() {
    return this._accessRights;
  }
  set accessRights(accessRights) {
    this._accessRights = accessRights;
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
  get maxWellBeingSeconds() {
    return this._maxWellBeingSeconds;
  }
  set maxWellBeingSeconds(maxWellBeingSeconds) {
    this._maxWellBeingSeconds = maxWellBeingSeconds;
  }
  get remainingWellBeingSeconds() {
    return this._remainingWellBeingSeconds;
  }
  set remainingWellBeingSeconds(remainingWellBeingSeconds) {
    this._remainingWellBeingSeconds = remainingWellBeingSeconds;
  }
  get remainingGrowingSeconds() {
    return this._remainingGrowingSeconds;
  }
  set remainingGrowingSeconds(remainingGrowingSeconds) {
    this._remainingGrowingSeconds = remainingGrowingSeconds;
  }
  get rarityLevel() {
    return this._rarityLevel;
  }
  set rarityLevel(rarityLevel) {
    this._rarityLevel = rarityLevel;
  }
  get hasBreedingPermission() {
    return this._hasBreedingPermission;
  }
  set hasBreedingPermission(hasBreedingPermission) {
    this._hasBreedingPermission = hasBreedingPermission;
  }
  get adultLevel() {
    return this._adultLevel;
  }
};
