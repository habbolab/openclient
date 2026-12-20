var RoomSessionConfirmPetBreedingResultEvent = class RoomSessionConfirmPetBreedingResultEvent extends RoomSessionEvent {
  constructor(roomSession, breedingNestStuffId, result, s = false, o = false) {
    super(RoomSessionConfirmPetBreedingResultEvent.CONFIRM_PET_BREEDING_RESULT, roomSession, s, o);
    this._breedingNestStuffId = breedingNestStuffId;
    this._result = result;
  }
  static {
    __name(this, "RoomSessionConfirmPetBreedingResultEvent");
  }
  static CONFIRM_PET_BREEDING_RESULT = "RSPFUE_CONFIRM_PET_BREEDING_RESULT";
  get breedingNestStuffId() {
    return this._breedingNestStuffId;
  }
  get result() {
    return this._result;
  }
};
