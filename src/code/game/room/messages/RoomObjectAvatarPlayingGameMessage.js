var RoomObjectAvatarPlayingGameMessage = class extends RoomObjectUpdateStateMessage {
  constructor(isPlayingGame = false) {
    super();
    this._isPlayingGame = isPlayingGame;
  }
  static {
    __name(this, "RoomObjectAvatarPlayingGameMessage");
  }
  get isPlayingGame() {
    return this._isPlayingGame;
  }
};
