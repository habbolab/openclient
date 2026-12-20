var VariableLeaderboardChunkState = class {
  static {
    __name(this, "VariableLeaderboardChunkState");
  }
  _hasSuccessfulPayload = false;
  _rows = [];
  applyRows(rows) {
    this._rows = rows.slice();
    this._hasSuccessfulPayload = true;
  }
  get hasSuccessfulPayload() {
    return this._hasSuccessfulPayload;
  }
  rowAt(index) {
    index |= 0;
    return index >= 0 && index < this._rows.length ? this._rows[index] : null;
  }
};
