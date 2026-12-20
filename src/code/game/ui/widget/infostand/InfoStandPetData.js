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
  setData(roomWidgetPetInfoUpdateEvent) {
    this._name = roomWidgetPetInfoUpdateEvent.name;
    this._petId = roomWidgetPetInfoUpdateEvent.id;
    this._type = roomWidgetPetInfoUpdateEvent.petType;
    this._race = roomWidgetPetInfoUpdateEvent.petRace;
    this._image = roomWidgetPetInfoUpdateEvent.image;
    this._isOwnPet = roomWidgetPetInfoUpdateEvent.isOwnPet;
    this._canRevive = roomWidgetPetInfoUpdateEvent.canRevive;
    this._ownerId = roomWidgetPetInfoUpdateEvent.ownerId;
    this._ownerName = roomWidgetPetInfoUpdateEvent.ownerName;
    this._canRemovePet = roomWidgetPetInfoUpdateEvent.canRemovePet;
    this._level = roomWidgetPetInfoUpdateEvent.level;
    this._levelMax = roomWidgetPetInfoUpdateEvent.levelMax;
    this._experience = roomWidgetPetInfoUpdateEvent.experience;
    this._experienceMax = roomWidgetPetInfoUpdateEvent.experienceMax;
    this._energy = roomWidgetPetInfoUpdateEvent.energy;
    this._energyMax = roomWidgetPetInfoUpdateEvent.energyMax;
    this._nutrition = roomWidgetPetInfoUpdateEvent.nutrition;
    this._nutritionMax = roomWidgetPetInfoUpdateEvent.nutritionMax;
    this._petRespect = roomWidgetPetInfoUpdateEvent.petRespect;
    this._roomIndex = roomWidgetPetInfoUpdateEvent.roomIndex;
    this._age = roomWidgetPetInfoUpdateEvent.age;
    this._breedId = roomWidgetPetInfoUpdateEvent.breedId;
    this._skillTresholds = roomWidgetPetInfoUpdateEvent.skillTresholds;
    this._accessRights = roomWidgetPetInfoUpdateEvent.accessRights;
    this._maxWellBeingSeconds = roomWidgetPetInfoUpdateEvent.maxWellBeingSeconds;
    this._remainingWellBeingSeconds = roomWidgetPetInfoUpdateEvent.remainingWellBeingSeconds;
    this._remainingGrowingSeconds = roomWidgetPetInfoUpdateEvent.remainingGrowingSeconds;
    this._rarityLevel = roomWidgetPetInfoUpdateEvent.rarityLevel;
    this._hasBreedingPermission = roomWidgetPetInfoUpdateEvent.hasBreedingPermission;
  }
};
