var RoomWidgetMessage = class {
  static {
    __name(this, "RoomWidgetMessage");
  }
  static WIDGET_MESSAGE_TEST = "RWM_MESSAGE_TEST";
  _type;
  constructor(e) {
    this._type = e;
  }
  get type() {
    return this._type;
  }
};
