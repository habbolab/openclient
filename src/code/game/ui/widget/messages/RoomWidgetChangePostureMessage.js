var RoomWidgetChangePostureMessage = class RoomWidgetChangePostureMessage extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetChangePostureMessage");
  }
  static POSTURE_SIT = 1;
  static POSTURE_STAND = 0;
  static WIDGET_MESSAGE_CHANGE_POSTURE = "RWCPM_MESSAGE_CHANGE_POSTURE";
  _posture;
  constructor(e) {
    super(RoomWidgetChangePostureMessage.WIDGET_MESSAGE_CHANGE_POSTURE);
    this._posture = e;
  }
  get posture() {
    return this._posture;
  }
};
