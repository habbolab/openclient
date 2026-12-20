var VariableLeaderboardChunkUpdateMessageParser = class {
  static {
    __name(this, "VariableLeaderboardChunkUpdateMessageParser");
  }
  _overlayInstanceId = 0;
  _queryRevision = 0;
  _selectedVariableId = null;
  _chunkIndex = 0;
  _totalCount = 0;
  _rows = null;
  _valid = false;
  flush() {
    this._overlayInstanceId = 0;
    this._queryRevision = 0;
    this._selectedVariableId = null;
    this._chunkIndex = 0;
    this._totalCount = 0;
    this._rows = [];
    this._valid = false;
    return true;
  }
  parse(wrapper) {
    this._valid = false;
    this._overlayInstanceId = wrapper.readInteger();
    this._queryRevision = wrapper.readInteger();
    this._selectedVariableId = wrapper.readString();
    this._chunkIndex = wrapper.readInteger();
    this._totalCount = wrapper.readInteger();
    let rowCount = wrapper.readInteger();
    if (this._totalCount < 0 || rowCount < 0 || rowCount > 50) return false;
    for (let i = 0; i < rowCount; i++) this._rows.push(VariableLeaderboardRowData.fromMessage(wrapper));
    this._valid = true;
    return true;
  }
  get valid() {
    return this._valid;
  }
  get overlayInstanceId() {
    return this._overlayInstanceId;
  }
  get queryRevision() {
    return this._queryRevision;
  }
  get selectedVariableId() {
    return this._selectedVariableId;
  }
  get chunkIndex() {
    return this._chunkIndex;
  }
  get totalCount() {
    return this._totalCount;
  }
  get rows() {
    return this._rows.slice();
  }
};
