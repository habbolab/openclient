var RoomObjectAvatarMutedUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t = false) {
    super();
    this._isMuted = t;
  }
  static {
    __name(this, "RoomObjectAvatarMutedUpdateMessage");
  }
  get isMuted() {
    return this._isMuted;
  }
};
