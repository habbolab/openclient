var RoomWidgetScriptProceedMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetScriptProceedMessage");
  }
  static ANSWER = "RWPM_ANSWER";
  constructor(e) {
    super(e);
  }
};
