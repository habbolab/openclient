var RoomWidgetConfirmPetBreedingEvent = class RoomWidgetConfirmPetBreedingEvent extends RoomWidgetUpdateEvent {
  constructor(t, r, a, s, o, d = false, c = false) {
    super(RoomWidgetConfirmPetBreedingEvent.CONFIRM_PET_BREEDING, d, c);
    this._nestId = t;
    this._pet1 = r;
    this._pet2 = a;
    this._rarityCategories = s;
    this._resultPetTypeId = o;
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
