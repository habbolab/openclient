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
  constructor(e = false, t = false) {
    super(RoomWidgetPetBreedingEvent.PET_BREEDING, e, t);
  }
  get state() {
    return this._state;
  }
  set state(e) {
    this._state = e;
  }
  get ownPetId() {
    return this._ownPetId;
  }
  set ownPetId(e) {
    this._ownPetId = e;
  }
  get otherPetId() {
    return this._otherPetId;
  }
  set otherPetId(e) {
    this._otherPetId = e;
  }
};
