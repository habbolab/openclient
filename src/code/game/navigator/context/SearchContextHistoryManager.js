var SearchContextHistoryManager = class {
  static {
    __name(this, "SearchContextHistoryManager");
  }
  _searchContextHistory = [];
  _browsingOffset = -1;
  constructor(newNavigator) {}
  addSearchContextAtCurrentOffset(searchContext) {
    if (this._searchContextHistory.length > this._browsingOffset + 1) {
      this._searchContextHistory.splice(
        this._browsingOffset + 1,
        this._searchContextHistory.length - this._browsingOffset,
      );
    }
    this._searchContextHistory.push(searchContext);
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
    let text = "history: [";
    for (let i = 0; i < this._searchContextHistory.length; i++) {
      text += this._searchContextHistory[i].toString();
      if (i < this._searchContextHistory.length - 1) {
        text += ",";
      }
    }
    text += `] browsing offset: ${this._browsingOffset}`;
    return text;
  }
};
