var RoomSessionPetBreedingResultEvent = class RoomSessionPetBreedingResultEvent extends RoomSessionEvent {
  constructor(roomSession, resultData, otherResultData, openLandingPage = false, bubbles = false) {
    super(RoomSessionPetBreedingResultEvent.PET_BREEDING_RESULT, roomSession, openLandingPage, bubbles);
    this._resultData = resultData;
    this._otherResultData = otherResultData;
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
