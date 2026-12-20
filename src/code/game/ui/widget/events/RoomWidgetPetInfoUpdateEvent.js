var RoomWidgetPetInfoUpdateEvent = class RoomWidgetPetInfoUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(
    petType,
    petRace,
    name,
    id,
    image,
    isOwnPet,
    ownerId,
    ownerName,
    roomIndex,
    breedId,
    bubbles = false,
    cancelable = false,
  ) {
    super(RoomWidgetPetInfoUpdateEvent.PET_INFO, bubbles, cancelable);
    this._petType = petType;
    this._petRace = petRace;
    this._name = name;
    this._id = id;
    this._image = image;
    this._isOwnPet = isOwnPet;
    this._ownerId = ownerId;
    this._ownerName = ownerName;
    this._roomIndex = roomIndex;
    this._breedId = breedId;
  }
  static {
    __name(this, "RoomWidgetPetInfoUpdateEvent");
  }
  static PET_INFO = "RWPIUE_PET_INFO";
  _level;
  _levelMax;
  _experience;
  _experienceMax;
  _energy;
  _energyMax;
  _nutrition;
  _nutritionMax;
  _petRespectLeft;
  _petRespect;
  _age;
  _canRemovePet;
  _hasFreeSaddle;
  _isRiding;
  _canBreed;
  _skillTresholds;
  _accessRights;
  _canHarvest;
  _canRevive;
  _rarityLevel;
  _maxWellBeingSeconds;
  _remainingWellBeingSeconds;
  _remainingGrowingSeconds;
  _hasBreedingPermission;
  get name() {
    return this._name;
  }
  get image() {
    return this._image;
  }
  get id() {
    return this._id;
  }
  get petType() {
    return this._petType;
  }
  get petRace() {
    return this._petRace;
  }
  get isOwnPet() {
    return this._isOwnPet;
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
  get roomIndex() {
    return this._roomIndex;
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
  get petRespectLeft() {
    return this._petRespectLeft;
  }
  get petRespect() {
    return this._petRespect;
  }
  get canHarvest() {
    return this._canHarvest;
  }
  get canRevive() {
    return this._canRevive;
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
  set level(level) {
    this._level = level;
  }
  set levelMax(levelMax) {
    this._levelMax = levelMax;
  }
  set experience(experience) {
    this._experience = experience;
  }
  set experienceMax(experienceMax) {
    this._experienceMax = experienceMax;
  }
  set energy(energy) {
    this._energy = energy;
  }
  set energyMax(energyMax) {
    this._energyMax = energyMax;
  }
  set nutrition(nutrition) {
    this._nutrition = nutrition;
  }
  set nutritionMax(nutritionMax) {
    this._nutritionMax = nutritionMax;
  }
  set petRespectLeft(petRespectLeft) {
    this._petRespectLeft = petRespectLeft;
  }
  set canRemovePet(canRemovePet) {
    this._canRemovePet = canRemovePet;
  }
  set petRespect(petRespect) {
    this._petRespect = petRespect;
  }
  set age(age) {
    this._age = age;
  }
  set hasFreeSaddle(hasFreeSaddle) {
    this._hasFreeSaddle = hasFreeSaddle;
  }
  set isRiding(isRiding) {
    this._isRiding = isRiding;
  }
  set canBreed(canBreed) {
    this._canBreed = canBreed;
  }
  set skillTresholds(skillTresholds) {
    this._skillTresholds = skillTresholds;
  }
  set accessRights(accessRights) {
    this._accessRights = accessRights;
  }
  set canHarvest(canHarvest) {
    this._canHarvest = canHarvest;
  }
  set canRevive(canRevive) {
    this._canRevive = canRevive;
  }
  set rarityLevel(rarityLevel) {
    this._rarityLevel = rarityLevel;
  }
  set maxWellBeingSeconds(maxWellBeingSeconds) {
    this._maxWellBeingSeconds = maxWellBeingSeconds;
  }
  set remainingWellBeingSeconds(remainingWellBeingSeconds) {
    this._remainingWellBeingSeconds = remainingWellBeingSeconds;
  }
  set remainingGrowingSeconds(remainingGrowingSeconds) {
    this._remainingGrowingSeconds = remainingGrowingSeconds;
  }
  set hasBreedingPermission(hasBreedingPermission) {
    this._hasBreedingPermission = hasBreedingPermission;
  }
};
