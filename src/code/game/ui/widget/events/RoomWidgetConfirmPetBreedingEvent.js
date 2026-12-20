var RoomWidgetConfirmPetBreedingEvent = class RoomWidgetConfirmPetBreedingEvent extends RoomWidgetUpdateEvent {
  constructor(nestId, pet1, pet2, rarityCategories, resultPetTypeId, bubbles = false, cancelable = false) {
    super(RoomWidgetConfirmPetBreedingEvent.CONFIRM_PET_BREEDING, bubbles, cancelable);
    this._nestId = nestId;
    this._pet1 = pet1;
    this._pet2 = pet2;
    this._rarityCategories = rarityCategories;
    this._resultPetTypeId = resultPetTypeId;
  }
  static {
    __name(this, "RoomWidgetConfirmPetBreedingEvent");
  }
  static CONFIRM_PET_BREEDING = "RWPPBE_CONFIRM_PET_BREEDING_";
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
