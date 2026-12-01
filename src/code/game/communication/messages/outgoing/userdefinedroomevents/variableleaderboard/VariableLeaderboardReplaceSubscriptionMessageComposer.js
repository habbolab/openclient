var VariableLeaderboardReplaceSubscriptionMessageComposer = class {
  static {
    __name(this, "VariableLeaderboardReplaceSubscriptionMessageComposer");
  }
  _array = [];
  constructor(e, t, r, a) {
    e |= 0;
    t |= 0;
    if (a == null || a.length > 2) throw new ArgumentError("Invalid Variable leaderboard chunk indices");
    if (a.length === 0 && (e !== 0 || t !== 0 || r !== "0"))
      throw new ArgumentError("Only the room-open request may omit chunk indices");
    if (a.length > 0 && (a[0] < 0 || (a.length === 2 && (a[1] < 0 || a[0] === a[1]))))
      throw new ArgumentError("Variable leaderboard chunk indices must be distinct and nonnegative");
    this._array.push(e, t, r, a.length);
    for (let s of a) this._array.push(s | 0);
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return this._array == null;
  }
};
