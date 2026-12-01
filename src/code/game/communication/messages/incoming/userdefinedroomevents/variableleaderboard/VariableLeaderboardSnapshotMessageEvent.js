var VariableLeaderboardSnapshotMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "VariableLeaderboardSnapshotMessageEvent");
  }
  constructor(e) {
    super(e, VariableLeaderboardSnapshotMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: VariableLeaderboardSnapshotMessageParser });
  }
};
