var RoomObjectSelectedMessage = class extends RoomObjectUpdateStateMessage {
  constructor(selected) {
    super();
    this._selected = selected;
  }
  static {
    __name(this, "RoomObjectSelectedMessage");
  }
  get selected() {
    return this._selected;
  }
};
