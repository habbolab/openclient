var RoomObjectAvatarDanceUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t = 0) {
    super();
    this._danceStyle = t;
  }
  static {
    __name(this, "RoomObjectAvatarDanceUpdateMessage");
  }
  get danceStyle() {
    return this._danceStyle;
  }
};
