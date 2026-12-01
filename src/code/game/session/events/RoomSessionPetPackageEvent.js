var RoomSessionPetPackageEvent = class extends RoomSessionEvent {
  constructor(t, r, a, s, o, d, c = false, f = false) {
    super(t, r, c, f);
    this._objectId = a;
    this._figureData = s;
    this._nameValidationStatus = o;
    this._nameValidationInfo = d;
  }
  static {
    __name(this, "RoomSessionPetPackageEvent");
  }
  static ROOM_SESSION_OPEN_PET_PACKAGE_REQUESTED = "RSOPPE_OPEN_PET_PACKAGE_REQUESTED";
  static ROOM_SESSION_OPEN_PET_PACKAGE_RESULT = "RSOPPE_OPEN_PET_PACKAGE_RESULT";
  get objectId() {
    return this._objectId;
  }
  get figureData() {
    return this._figureData;
  }
  get nameValidationStatus() {
    return this._nameValidationStatus;
  }
  get nameValidationInfo() {
    return this._nameValidationInfo;
  }
};
