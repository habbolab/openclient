var RoomObjectAvatarSelectedMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t) {
    super();
    this._selected = t;
  }
  static {
    __name(this, "RoomObjectAvatarSelectedMessage");
  }
  get selected() {
    return this._selected;
  }
};
