var RoomWidgetOpenPetPackageMessage = class extends RoomWidgetMessage {
  constructor(t, objectId, name) {
    super(t);
    this.objectId = objectId;
    this.name = name;
  }
  static {
    __name(this, "RoomWidgetOpenPetPackageMessage");
  }
  static WIDGET_MESSAGE_OPEN_PET_PACKAGE = "RWOPPM_OPEN_PET_PACKAGE";
};
