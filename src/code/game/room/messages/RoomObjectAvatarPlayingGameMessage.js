var RoomObjectAvatarPlayingGameMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t = false) {
    super();
    this._isPlayingGame = t;
  }
  static {
    __name(this, "RoomObjectAvatarPlayingGameMessage");
  }
  get isPlayingGame() {
    return this._isPlayingGame;
  }
};
