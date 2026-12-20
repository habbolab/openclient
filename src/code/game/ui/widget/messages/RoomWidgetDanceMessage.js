var RoomWidgetDanceMessage = class RoomWidgetDanceMessage extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetDanceMessage");
  }
  static NORMAL_STYLE = 0;
  static WIDGET_MESSAGE_DANCE = "RWCM_MESSAGE_DANCE";
  static CLUB_STYLE = [2, 3, 4];
  _style;
  constructor(style) {
    super(RoomWidgetDanceMessage.WIDGET_MESSAGE_DANCE);
    this._style = style;
  }
  get style() {
    return this._style;
  }
};
