var RoomWidgetConfirmPetBreedingResultEvent = class RoomWidgetConfirmPetBreedingResultEvent extends RoomWidgetUpdateEvent {
  constructor(t, r, a = false, s = false) {
    super(RoomWidgetConfirmPetBreedingResultEvent.CONFIRM_PET_BREEDING_RESULT, a, s);
    this._breedingNestStuffId = t;
    this._result = r;
  }
  static {
    __name(this, "RoomWidgetConfirmPetBreedingResultEvent");
  }
  static CONFIRM_PET_BREEDING_RESULT = "RWPPBE_CONFIRM_PET_BREEDING_RESULT";
  static SUCCESS = 0;
  static NO_NEST_FOUND = 1;
  static PETS_MISSING = 2;
  static INVALID_NAME = 3;
  get breedingNestStuffId() {
    return this._breedingNestStuffId;
  }
  get result() {
    return this._result;
  }
};
