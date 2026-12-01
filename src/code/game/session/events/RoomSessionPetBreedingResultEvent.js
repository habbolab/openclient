var RoomSessionPetBreedingResultEvent = class RoomSessionPetBreedingResultEvent extends RoomSessionEvent {
  constructor(t, r, a, s = false, o = false) {
    super(RoomSessionPetBreedingResultEvent.PET_BREEDING_RESULT, t, s, o);
    this._resultData = r;
    this._otherResultData = a;
  }
  static {
    __name(this, "RoomSessionPetBreedingResultEvent");
  }
  static PET_BREEDING_RESULT = "RSPFUE_PET_BREEDING_RESULT";
  get resultData() {
    return this._resultData;
  }
  get otherResultData() {
    return this._otherResultData;
  }
};
