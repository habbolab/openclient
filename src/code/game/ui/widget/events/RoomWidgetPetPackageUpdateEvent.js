var RoomWidgetPetPackageUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, r, a, s, o, d, c = false, f = false) {
    super(t, c, f);
    this._objectId = r;
    this._image = a;
    this._nameValidationStatus = s;
    this._nameValidationInfo = o;
    this._typeId = d;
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
