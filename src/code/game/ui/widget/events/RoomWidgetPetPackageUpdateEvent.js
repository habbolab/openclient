var RoomWidgetPetPackageUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(
    type,
    objectId,
    image,
    nameValidationStatus,
    nameValidationInfo,
    typeId,
    bubbles = false,
    cancelable = false,
  ) {
    super(type, bubbles, cancelable);
    this._objectId = objectId;
    this._image = image;
    this._nameValidationStatus = nameValidationStatus;
    this._nameValidationInfo = nameValidationInfo;
    this._typeId = typeId;
  }
  static {
    __name(this, "RoomWidgetPetPackageUpdateEvent");
  }
  static OPEN_PET_PACKAGE_REQUESTED = "RWOPPUE_OPEN_PET_PACKAGE_REQUESTED";
  static OPEN_PET_PACKAGE_RESULT = "RWOPPUE_OPEN_PET_PACKAGE_RESULT";
  static OPEN_PET_PACKAGE_UPDATE_PET_IMAGE = "RWOPPUE_OPEN_PET_PACKAGE_UPDATE_PET_IMAGE";
  get nameValidationStatus() {
    return this._nameValidationStatus;
  }
  get nameValidationInfo() {
    return this._nameValidationInfo;
  }
  get image() {
    return this._image;
  }
  get objectId() {
    return this._objectId;
  }
  get typeId() {
    return this._typeId;
  }
};
