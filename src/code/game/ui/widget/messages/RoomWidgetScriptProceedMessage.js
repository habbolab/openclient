var RoomWidgetScriptProceedMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetScriptProceedMessage");
  }
  static ANSWER = "RWPM_ANSWER";
  constructor(type) {
    super(type);
  }
};
