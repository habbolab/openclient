var RoomWidgetOpenPetPackageMessage = class extends RoomWidgetMessage {
  constructor(type, objectId, name) {
    super(type);
    this.objectId = objectId;
    this.name = name;
  }
  static {
    __name(this, "RoomWidgetOpenPetPackageMessage");
  }
  static WIDGET_MESSAGE_OPEN_PET_PACKAGE = "RWOPPM_OPEN_PET_PACKAGE";
};
