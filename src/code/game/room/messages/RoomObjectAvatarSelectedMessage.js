var RoomObjectAvatarSelectedMessage = class extends RoomObjectUpdateStateMessage {
  constructor(selected) {
    super();
    this._selected = selected;
  }
  static {
    __name(this, "RoomObjectAvatarSelectedMessage");
  }
  get selected() {
    return this._selected;
  }
};
