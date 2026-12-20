var RoomSessionPetPackageEvent = class extends RoomSessionEvent {
  constructor(
    type,
    roomSession,
    objectId,
    figureData,
    nameValidationStatus,
    nameValidationInfo,
    openLandingPage = false,
    bubbles = false,
  ) {
    super(type, roomSession, openLandingPage, bubbles);
    this._objectId = objectId;
    this._figureData = figureData;
    this._nameValidationStatus = nameValidationStatus;
    this._nameValidationInfo = nameValidationInfo;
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
