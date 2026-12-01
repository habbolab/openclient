var RoomSessionNestBreedingSuccessEvent = class RoomSessionNestBreedingSuccessEvent extends RoomSessionEvent {
  constructor(t, r, a, s = false, o = false) {
    super(RoomSessionNestBreedingSuccessEvent.NEST_BREEDING_SUCCESS, t, s, o);
    this._petId = r;
    this._rarityCategory = a;
  }
  static {
    __name(this, "RoomSessionNestBreedingSuccessEvent");
  }
  static NEST_BREEDING_SUCCESS = "RSPFUE_NEST_BREEDING_SUCCESS";
  get rarityCategory() {
    return this._rarityCategory;
  }
  get petId() {
    return this._petId;
  }
};
