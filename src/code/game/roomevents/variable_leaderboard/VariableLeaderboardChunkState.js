var VariableLeaderboardChunkState = class {
  static {
    __name(this, "VariableLeaderboardChunkState");
  }
  _hasSuccessfulPayload = false;
  _rows = [];
  applyRows(e) {
    this._rows = e.slice();
    this._hasSuccessfulPayload = true;
  }
  get hasSuccessfulPayload() {
    return this._hasSuccessfulPayload;
  }
  rowAt(e) {
    e |= 0;
    return e >= 0 && e < this._rows.length ? this._rows[e] : null;
  }
};
