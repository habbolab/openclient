var RoomWidgetOpenPetPackageMessage = class extends RoomWidgetMessage {
  constructor(t, r, a) {
    super(t);
    this.objectId = r;
    this.name = a;
  }
  static {
    __name(this, "RoomWidgetOpenPetPackageMessage");
  }
  static WIDGET_MESSAGE_OPEN_PET_PACKAGE = "RWOPPM_OPEN_PET_PACKAGE";
};
