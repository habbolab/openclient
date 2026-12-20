var RoomObjectAvatarDanceUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(danceStyle = 0) {
    super();
    this._danceStyle = danceStyle;
  }
  static {
    __name(this, "RoomObjectAvatarDanceUpdateMessage");
  }
  get danceStyle() {
    return this._danceStyle;
  }
};
