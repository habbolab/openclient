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
  parse(wrapper) {
    if (!wrapper) return false;
    this._petId = wrapper.readInteger();
    this._name = wrapper.readString();
    this._level = wrapper.readInteger();
    this._maxLevel = wrapper.readInteger();
    this._experience = wrapper.readInteger();
    this._experienceRequiredToLevel = wrapper.readInteger();
    this._energy = wrapper.readInteger();
    this._maxEnergy = wrapper.readInteger();
    this._nutrition = wrapper.readInteger();
    this._maxNutrition = wrapper.readInteger();
    this._respect = wrapper.readInteger();
    this._ownerId = wrapper.readInteger();
    this._age = wrapper.readInteger();
    this._ownerName = wrapper.readString();
    this._breedId = wrapper.readInteger();
    this._hasFreeSaddle = wrapper.readBoolean();
    this._isRiding = wrapper.readBoolean();
    let count = wrapper.readInteger();
    this._skillTresholds = [];
    for (let i = 0; i < count; i++) this._skillTresholds.push(wrapper.readInteger());
    this._skillTresholds.sort((left, right) => left - right);
    this._accessRights = wrapper.readInteger();
    this._canBreed = wrapper.readBoolean();
    this._canHarvest = wrapper.readBoolean();
    this._canRevive = wrapper.readBoolean();
    this._rarityLevel = wrapper.readInteger();
    this._maxWellBeingSeconds = wrapper.readInteger();
    this._remainingWellBeingSeconds = wrapper.readInteger();
    this._remainingGrowingSeconds = wrapper.readInteger();
    this._hasBreedingPermission = wrapper.readBoolean();
    return true;
  }
};
