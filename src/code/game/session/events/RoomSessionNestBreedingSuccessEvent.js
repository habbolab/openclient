var RoomSessionNestBreedingSuccessEvent = class RoomSessionNestBreedingSuccessEvent extends RoomSessionEvent {
  constructor(roomSession, petId, rarityCategory, openLandingPage = false, bubbles = false) {
    super(RoomSessionNestBreedingSuccessEvent.NEST_BREEDING_SUCCESS, roomSession, openLandingPage, bubbles);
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
