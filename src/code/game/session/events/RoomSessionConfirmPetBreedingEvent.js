var RoomSessionConfirmPetBreedingEvent = class RoomSessionConfirmPetBreedingEvent extends RoomSessionEvent {
  constructor(
    roomSession,
    nestId,
    pet1,
    pet2,
    rarityCategories,
    resultPetTypeId,
    openLandingPage = false,
    bubbles = false,
  ) {
    super(RoomSessionConfirmPetBreedingEvent.CONFIRM_PET_BREEDING, roomSession, openLandingPage, bubbles);
    this._nestId = nestId;
    this._pet1 = pet1;
    this._pet2 = pet2;
    this._rarityCategories = rarityCategories;
    this._resultPetTypeId = resultPetTypeId;
  }
  static {
    __name(this, "RoomSessionConfirmPetBreedingEvent");
  }
  static CONFIRM_PET_BREEDING = "RSPFUE_CONFIRM_PET_BREEDING";
  get rarityCategories() {
    return this._rarityCategories;
  }
  get nestId() {
    return this._nestId;
  }
  get pet1() {
    return this._pet1;
  }
  get pet2() {
    return this._pet2;
  }
  get resultPetTypeId() {
    return this._resultPetTypeId;
  }
};
