var RoomObjectAvatarMutedUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(isMuted = false) {
    super();
    this._isMuted = isMuted;
  }
  static {
    __name(this, "RoomObjectAvatarMutedUpdateMessage");
  }
  get isMuted() {
    return this._isMuted;
  }
};
