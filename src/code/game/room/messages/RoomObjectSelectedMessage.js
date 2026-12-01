var RoomObjectSelectedMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t) {
    super();
    this._selected = t;
  }
  static {
    __name(this, "RoomObjectSelectedMessage");
  }
  get selected() {
    return this._selected;
  }
};
