var RoomWidgetGetSettingsMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetGetSettingsMessage");
  }
  static GET_SETTINGS = "RWGSM_GET_SETTINGS";
  constructor(type) {
    super(type);
  }
};
