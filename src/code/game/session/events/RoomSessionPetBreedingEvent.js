var RoomSessionPetBreedingEvent = class RoomSessionPetBreedingEvent extends RoomSessionEvent {
  constructor(roomSession, state, ownPetId, otherPetId, openLandingPage = false, bubbles = false) {
    super(RoomSessionPetBreedingEvent.PET_BREEDING, roomSession, openLandingPage, bubbles);
    this._state = state;
    this._ownPetId = ownPetId;
    this._otherPetId = otherPetId;
  }
  static {
    __name(this, "RoomSessionPetBreedingEvent");
  }
  static PET_BREEDING = "RSPFUE_PET_BREEDING";
  get state() {
    return this._state;
  }
  get ownPetId() {
    return this._ownPetId;
  }
  get otherPetId() {
    return this._otherPetId;
  }
};
