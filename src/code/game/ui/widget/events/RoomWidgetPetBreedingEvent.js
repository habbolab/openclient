var RoomWidgetPetBreedingEvent = class RoomWidgetPetBreedingEvent extends RoomWidgetUpdateEvent {
  static {
    __name(this, "RoomWidgetPetBreedingEvent");
  }
  static TYPE_START = 0;
  static TYPE_CANCEL = 1;
  static TYPE_ACCEPT = 2;
  static TYPE_REQUEST = 3;
  static PET_BREEDING = "RWPPBE_PET_BREEDING_";
  _state;
  _ownPetId;
  _otherPetId;
  constructor(bubbles = false, cancelable = false) {
    super(RoomWidgetPetBreedingEvent.PET_BREEDING, bubbles, cancelable);
  }
  get state() {
    return this._state;
  }
  set state(state) {
    this._state = state;
  }
  get ownPetId() {
    return this._ownPetId;
  }
  set ownPetId(ownPetId) {
    this._ownPetId = ownPetId;
  }
  get otherPetId() {
    return this._otherPetId;
  }
  set otherPetId(otherPetId) {
    this._otherPetId = otherPetId;
  }
};
