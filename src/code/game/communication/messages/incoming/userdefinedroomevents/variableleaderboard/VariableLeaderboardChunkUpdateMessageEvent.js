var VariableLeaderboardChunkUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "VariableLeaderboardChunkUpdateMessageEvent");
  }
  constructor(e) {
    super(e, VariableLeaderboardChunkUpdateMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: VariableLeaderboardChunkUpdateMessageParser });
  }
};
