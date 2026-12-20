var RoomWidgetMessage = class {
  static {
    __name(this, "RoomWidgetMessage");
  }
  static WIDGET_MESSAGE_TEST = "RWM_MESSAGE_TEST";
  _type;
  constructor(type) {
    this._type = type;
  }
  get type() {
    return this._type;
  }
};
