var SearchGroupsMessageComposer = class {
  static {
    __name(this, "SearchGroupsMessageComposer");
  }
  _data;
  constructor(requestId, searchType, chunkIndex, chunkSize, query) {
    this._data = [requestId | 0, searchType | 0, chunkIndex | 0, chunkSize | 0, query];
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = null;
  }
};
