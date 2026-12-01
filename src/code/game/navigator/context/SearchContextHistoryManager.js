var SearchContextHistoryManager = class {
  static {
    __name(this, "SearchContextHistoryManager");
  }
  _searchContextHistory = [];
  _browsingOffset = -1;
  constructor(e) {}
  addSearchContextAtCurrentOffset(e) {
    if (this._searchContextHistory.length > this._browsingOffset + 1) {
      this._searchContextHistory.splice(
        this._browsingOffset + 1,
        this._searchContextHistory.length - this._browsingOffset,
      );
    }
    this._searchContextHistory.push(e);
    return ++this._browsingOffset;
  }
  getPreviousSearchContextAndGoBack() {
    return this.hasPrevious ? this._searchContextHistory[--this._browsingOffset] : null;
  }
  getNextSearchContextAndMoveForward() {
    return this.hasNext ? this._searchContextHistory[++this._browsingOffset] : null;
  }
  get hasNext() {
    return this._browsingOffset + 1 < this._searchContextHistory.length;
  }
  get hasPrevious() {
    return this._browsingOffset > 0 && this._searchContextHistory.length > 0;
  }
  toString() {
    let e = "history: [";
    for (let t = 0; t < this._searchContextHistory.length; t++) {
      e += this._searchContextHistory[t].toString();
      if (t < this._searchContextHistory.length - 1) {
        e += ",";
      }
    }
    e += `] browsing offset: ${this._browsingOffset}`;
    return e;
  }
};
