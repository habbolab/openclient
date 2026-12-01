var RoomSessionConfirmPetBreedingResultEvent = class RoomSessionConfirmPetBreedingResultEvent extends RoomSessionEvent {
  constructor(t, r, a, s = false, o = false) {
    super(RoomSessionConfirmPetBreedingResultEvent.CONFIRM_PET_BREEDING_RESULT, t, s, o);
    this._breedingNestStuffId = r;
    this._result = a;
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
