var RoomSessionPetBreedingEvent = class RoomSessionPetBreedingEvent extends RoomSessionEvent {
  constructor(t, r, a, s, o = false, d = false) {
    super(RoomSessionPetBreedingEvent.PET_BREEDING, t, o, d);
    this._state = r;
    this._ownPetId = a;
    this._otherPetId = s;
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
