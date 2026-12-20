var VariableLeaderboardReplaceSubscriptionMessageComposer = class {
  static {
    __name(this, "VariableLeaderboardReplaceSubscriptionMessageComposer");
  }
  _array = [];
  constructor(overlayInstanceId, queryRevision, variableId, chunkIndices) {
    overlayInstanceId |= 0;
    queryRevision |= 0;
    if (chunkIndices == null || chunkIndices.length > 2)
      throw new ArgumentError("Invalid Variable leaderboard chunk indices");
    if (chunkIndices.length === 0 && (overlayInstanceId !== 0 || queryRevision !== 0 || variableId !== "0"))
      throw new ArgumentError("Only the room-open request may omit chunk indices");
    if (
      chunkIndices.length > 0 &&
      (chunkIndices[0] < 0 ||
        (chunkIndices.length === 2 && (chunkIndices[1] < 0 || chunkIndices[0] === chunkIndices[1])))
    )
      throw new ArgumentError("Variable leaderboard chunk indices must be distinct and nonnegative");
    this._array.push(overlayInstanceId, queryRevision, variableId, chunkIndices.length);
    for (let chunkIndex of chunkIndices) this._array.push(chunkIndex | 0);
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
