var InfoStandPetData = class {
  static {
    __name(this, "InfoStandPetData");
  }
  _level = 0;
  _levelMax = 0;
  _experience = 0;
  _experienceMax = 0;
  _energy = 0;
  _energyMax = 0;
  _nutrition = 0;
  _nutritionMax = 0;
  _petRespect = 0;
  _name = "";
  _petId = -1;
  _type = 0;
  _race = 0;
  _image = null;
  _isOwnPet = false;
  _canRevive = false;
  _ownerId = 0;
  _ownerName = "";
  _canRemovePet = false;
  _roomIndex = 0;
  _age = 0;
  _breedId = 0;
  _skillTresholds = [];
  _accessRights = 0;
  _rarityLevel = 0;
  _hasBreedingPermission = false;
  _maxWellBeingSeconds = 0;
  _remainingWellBeingSeconds = 0;
  _remainingGrowingSeconds = 0;
  get name() {
    return this._name;
  }
  get id() {
    return this._petId;
  }
  get type() {
    return this._type;
  }
  get race() {
    return this._race;
  }
  get image() {
    return this._image;
  }
  get isOwnPet() {
    return this._isOwnPet;
  }
  get canRevive() {
    return this._canRevive;
  }
  get ownerId() {
    return this._ownerId;
  }
  get ownerName() {
    return this._ownerName;
  }
  get canRemovePet() {
    return this._canRemovePet;
  }
  get age() {
    return this._age;
  }
  get breedId() {
    return this._breedId;
  }
  get skillTresholds() {
    return this._skillTresholds;
  }
  get accessRights() {
    return this._accessRights;
  }
  get level() {
    return this._level;
  }
  get levelMax() {
    return this._levelMax;
  }
  get experience() {
    return this._experience;
  }
  get experienceMax() {
    return this._experienceMax;
  }
  get energy() {
    return this._energy;
  }
  get energyMax() {
    return this._energyMax;
  }
  get nutrition() {
    return this._nutrition;
  }
  get nutritionMax() {
    return this._nutritionMax;
  }
  get petRespect() {
    return this._petRespect;
  }
  get roomIndex() {
    return this._roomIndex;
  }
  get rarityLevel() {
    return this._rarityLevel;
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
  get hasBreedingPermission() {
    return this._hasBreedingPermission;
  }
  setData(e) {
    this._name = e.name;
    this._petId = e.id;
    this._type = e.petType;
    this._race = e.petRace;
    this._image = e.image;
    this._isOwnPet = e.isOwnPet;
    this._canRevive = e.canRevive;
    this._ownerId = e.ownerId;
    this._ownerName = e.ownerName;
    this._canRemovePet = e.canRemovePet;
    this._level = e.level;
    this._levelMax = e.levelMax;
    this._experience = e.experience;
    this._experienceMax = e.experienceMax;
    this._energy = e.energy;
    this._energyMax = e.energyMax;
    this._nutrition = e.nutrition;
    this._nutritionMax = e.nutritionMax;
    this._petRespect = e.petRespect;
    this._roomIndex = e.roomIndex;
    this._age = e.age;
    this._breedId = e.breedId;
    this._skillTresholds = e.skillTresholds;
    this._accessRights = e.accessRights;
    this._maxWellBeingSeconds = e.maxWellBeingSeconds;
    this._remainingWellBeingSeconds = e.remainingWellBeingSeconds;
    this._remainingGrowingSeconds = e.remainingGrowingSeconds;
    this._rarityLevel = e.rarityLevel;
    this._hasBreedingPermission = e.hasBreedingPermission;
  }
};
