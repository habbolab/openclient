var RoomWidgetPetBreedingResultEvent = class RoomWidgetPetBreedingResultEvent extends RoomWidgetUpdateEvent {
  constructor(resultData, resultData2, a = false, s = false) {
    super(RoomWidgetPetBreedingResultEvent.PET_BREEDING_RESULT, a, s);
    this._resultData = resultData;
    this._resultData2 = resultData2;
  }
  static {
    __name(this, "RoomWidgetPetBreedingResultEvent");
  }
  static PET_BREEDING_RESULT = "RWPBRE_PET_BREEDING_RESULT";
  get resultData() {
    return this._resultData;
  }
  get resultData2() {
    return this._resultData2;
  }
};
