var RoomObjectAvatarSleepUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t = false) {
    super();
    this._isSleeping = t;
  }
  static {
    __name(this, "RoomObjectAvatarSleepUpdateMessage");
  }
  get isSleeping() {
    return this._isSleeping;
  }
};
