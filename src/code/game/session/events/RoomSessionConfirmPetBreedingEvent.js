var RoomSessionConfirmPetBreedingEvent = class RoomSessionConfirmPetBreedingEvent extends RoomSessionEvent {
  constructor(t, r, a, s, o, d, c = false, f = false) {
    super(RoomSessionConfirmPetBreedingEvent.CONFIRM_PET_BREEDING, t, c, f);
    this._nestId = r;
    this._pet1 = a;
    this._pet2 = s;
    this._rarityCategories = o;
    this._resultPetTypeId = d;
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
