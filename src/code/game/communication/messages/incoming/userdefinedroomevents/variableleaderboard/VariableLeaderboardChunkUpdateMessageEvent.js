var VariableLeaderboardChunkUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "VariableLeaderboardChunkUpdateMessageEvent");
  }
  constructor(callback) {
    super(callback, VariableLeaderboardChunkUpdateMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: VariableLeaderboardChunkUpdateMessageParser });
  }
};
