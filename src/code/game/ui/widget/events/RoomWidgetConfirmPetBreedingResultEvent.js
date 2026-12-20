var RoomWidgetConfirmPetBreedingResultEvent = class RoomWidgetConfirmPetBreedingResultEvent extends RoomWidgetUpdateEvent {
  constructor(breedingNestStuffId, result, bubbles = false, cancelable = false) {
    super(RoomWidgetConfirmPetBreedingResultEvent.CONFIRM_PET_BREEDING_RESULT, bubbles, cancelable);
    this._breedingNestStuffId = breedingNestStuffId;
    this._result = result;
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
