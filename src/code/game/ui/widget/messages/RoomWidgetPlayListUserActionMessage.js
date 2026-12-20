var RoomWidgetPlayListUserActionMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetPlayListUserActionMessage");
  }
  static OPEN_CATALOGUE_BUTTON_PRESSED = "RWPLUA_OPEN_CATALOGUE_BUTTON_PRESSED";
  constructor(type) {
    super(type);
  }
};
