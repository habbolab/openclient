var PetInfoMessageParser = class {
  static {
    __name(this, "PetInfoMessageParser");
  }
  _petId = -1;
  _name = "";
  _level = 0;
  _maxLevel = 0;
  _experience = 0;
  _energy = 0;
  _nutrition = 0;
  _experienceRequiredToLevel = 0;
  _maxEnergy = 0;
  _maxNutrition = 0;
  _respect = 0;
  _ownerId = 0;
  _ownerName = "";
  _age = 0;
  _breedId = 0;
  _hasFreeSaddle = false;
  _isRiding = false;
  _canBreed = false;
  _canHarvest = false;
  _canRevive = false;
  _maxWellBeingSeconds = 0;
  _remainingWellBeingSeconds = 0;
  _remainingGrowingSeconds = 0;
  _skillTresholds = [];
  _accessRights = 0;
  _rarityLevel = 0;
  _hasBreedingPermission = false;
  get petId() {
    return this._petId;
  }
  get name() {
    return this._name;
  }
  get level() {
    return this._level;
  }
  get maxLevel() {
    return this._maxLevel;
  }
  get experience() {
    return this._experience;
  }
  get energy() {
    return this._energy;
  }
  get nutrition() {
    return this._nutrition;
  }
  get experienceRequiredToLevel() {
    return this._experienceRequiredToLevel;
  }
  get maxEnergy() {
    return this._maxEnergy;
  }
  get maxNutrition() {
    return this._maxNutrition;
  }
  get respect() {
    return this._respect;
  }
  get ownerId() {
    return this._ownerId;
  }
  get ownerName() {
    return this._ownerName;
  }
  get age() {
    return this._age;
  }
  get breedId() {
    return this._breedId;
  }
  get hasFreeSaddle() {
    return this._hasFreeSaddle;
  }
  get isRiding() {
    return this._isRiding;
  }
  get canBreed() {
    return this._canBreed;
  }
  get canHarvest() {
    return this._canHarvest;
  }
  get canRevive() {
    return this._canRevive;
  }
  get maxWellBeingSeconds() {
    return this._maxWellBeingSeconds;
  }
  get remainingWellBeingSeconds() {
    return this._remainingWellBeingSeconds;
  }
  get remainingGrowingSeconds() {
    return this._remainingGrowingSeconds;
  }
  get skillTresholds() {
    return this._skillTresholds;
  }
  get accessRights() {
    return this._accessRights;
  }
  get rarityLevel() {
    return this._rarityLevel;
  }
  get hasBreedingPermission() {
    return this._hasBreedingPermission;
  }
  flush() {
    this._petId = -1;
    this._skillTresholds = [];
    return true;
  }
  parse(e) {
    if (!e) return false;
    this._petId = e.readInteger();
    this._name = e.readString();
    this._level = e.readInteger();
    this._maxLevel = e.readInteger();
    this._experience = e.readInteger();
    this._experienceRequiredToLevel = e.readInteger();
    this._energy = e.readInteger();
    this._maxEnergy = e.readInteger();
    this._nutrition = e.readInteger();
    this._maxNutrition = e.readInteger();
    this._respect = e.readInteger();
    this._ownerId = e.readInteger();
    this._age = e.readInteger();
    this._ownerName = e.readString();
    this._breedId = e.readInteger();
    this._hasFreeSaddle = e.readBoolean();
    this._isRiding = e.readBoolean();
    let t = e.readInteger();
    this._skillTresholds = [];
    for (let r = 0; r < t; r++) this._skillTresholds.push(e.readInteger());
    this._skillTresholds.sort((r, a) => r - a);
    this._accessRights = e.readInteger();
    this._canBreed = e.readBoolean();
    this._canHarvest = e.readBoolean();
    this._canRevive = e.readBoolean();
    this._rarityLevel = e.readInteger();
    this._maxWellBeingSeconds = e.readInteger();
    this._remainingWellBeingSeconds = e.readInteger();
    this._remainingGrowingSeconds = e.readInteger();
    this._hasBreedingPermission = e.readBoolean();
    return true;
  }
};
