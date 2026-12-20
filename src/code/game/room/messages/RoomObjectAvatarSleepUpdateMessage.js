var RoomObjectAvatarSleepUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(isSleeping = false) {
    super();
    this._isSleeping = isSleeping;
  }
  static {
    __name(this, "RoomObjectAvatarSleepUpdateMessage");
  }
  get isSleeping() {
    return this._isSleeping;
  }
};
