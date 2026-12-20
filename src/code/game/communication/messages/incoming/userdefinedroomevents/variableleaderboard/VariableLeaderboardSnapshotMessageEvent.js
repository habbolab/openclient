var VariableLeaderboardSnapshotMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "VariableLeaderboardSnapshotMessageEvent");
  }
  constructor(callback) {
    super(callback, VariableLeaderboardSnapshotMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: VariableLeaderboardSnapshotMessageParser });
  }
};
