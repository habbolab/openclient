var RoomSessionNestBreedingSuccessEvent = class RoomSessionNestBreedingSuccessEvent extends RoomSessionEvent {
  constructor(roomSession, petId, rarityCategory, s = false, o = false) {
    super(RoomSessionNestBreedingSuccessEvent.NEST_BREEDING_SUCCESS, roomSession, s, o);
    this._petId = petId;
    this._rarityCategory = rarityCategory;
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
