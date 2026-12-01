var RoomWidgetPetInfoUpdateEvent = class RoomWidgetPetInfoUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(t, r, a, s, o, d, c, f, l, b, _ = false, u = false) {
    super(RoomWidgetPetInfoUpdateEvent.PET_INFO, _, u);
    this._petType = t;
    this._petRace = r;
    this._name = a;
    this._id = s;
    this._image = o;
    this._isOwnPet = d;
    this._ownerId = c;
    this._ownerName = f;
    this._roomIndex = l;
    this._breedId = b;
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
  set level(t) {
    this._level = t;
  }
  set levelMax(t) {
    this._levelMax = t;
  }
  set experience(t) {
    this._experience = t;
  }
  set experienceMax(t) {
    this._experienceMax = t;
  }
  set energy(t) {
    this._energy = t;
  }
  set energyMax(t) {
    this._energyMax = t;
  }
  set nutrition(t) {
    this._nutrition = t;
  }
  set nutritionMax(t) {
    this._nutritionMax = t;
  }
  set petRespectLeft(t) {
    this._petRespectLeft = t;
  }
  set canRemovePet(t) {
    this._canRemovePet = t;
  }
  set petRespect(t) {
    this._petRespect = t;
  }
  set age(t) {
    this._age = t;
  }
  set hasFreeSaddle(t) {
    this._hasFreeSaddle = t;
  }
  set isRiding(t) {
    this._isRiding = t;
  }
  set canBreed(t) {
    this._canBreed = t;
  }
  set skillTresholds(t) {
    this._skillTresholds = t;
  }
  set accessRights(t) {
    this._accessRights = t;
  }
  set canHarvest(t) {
    this._canHarvest = t;
  }
  set canRevive(t) {
    this._canRevive = t;
  }
  set rarityLevel(t) {
    this._rarityLevel = t;
  }
  set maxWellBeingSeconds(t) {
    this._maxWellBeingSeconds = t;
  }
  set remainingWellBeingSeconds(t) {
    this._remainingWellBeingSeconds = t;
  }
  set remainingGrowingSeconds(t) {
    this._remainingGrowingSeconds = t;
  }
  set hasBreedingPermission(t) {
    this._hasBreedingPermission = t;
  }
};
