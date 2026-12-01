var TradingItemListParser = class {
  static {
    __name(this, "TradingItemListParser");
  }
  _firstUserID = -1;
  _firstUserItemArray = null;
  _firstUserNumCredits = 0;
  _firstUserNumItems = 0;
  _secondUserID = -1;
  _secondUserItemArray = null;
  _secondUserNumCredits = 0;
  _secondUserNumItems = 0;
  get firstUserID() {
    return this._firstUserID;
  }
  get firstUserItemArray() {
    return this._firstUserItemArray;
  }
  get firstUserNumItems() {
    return this._firstUserNumItems;
  }
  get firstUserNumCredits() {
    return this._firstUserNumCredits;
  }
  get secondUserID() {
    return this._secondUserID;
  }
  get secondUserItemArray() {
    return this._secondUserItemArray;
  }
  get secondUserNumItems() {
    return this._secondUserNumItems;
  }
  get secondUserNumCredits() {
    return this._secondUserNumCredits;
  }
  flush() {
    this._firstUserID = -1;
    this._firstUserItemArray = null;
    this._firstUserNumItems = 0;
    this._firstUserNumCredits = 0;
    this._secondUserID = -1;
    this._secondUserItemArray = null;
    this._secondUserNumItems = 0;
    this._secondUserNumCredits = 0;
    return true;
  }
  parse(e) {
    this._firstUserID = e.readInteger();
    this._firstUserItemArray = [];
    return !this.parseItemData(e, this._firstUserItemArray) ||
      ((this._firstUserNumItems = e.readInteger()),
      (this._firstUserNumCredits = e.readInteger()),
      (this._secondUserID = e.readInteger()),
      (this._secondUserItemArray = []),
      !this.parseItemData(e, this._secondUserItemArray))
      ? false
      : ((this._secondUserNumItems = e.readInteger()), (this._secondUserNumCredits = e.readInteger()), true);
  }
  parseItemData(e, t) {
    let r = e.readInteger();
    for (; r > 0;) {
      t.push(new ItemDataStructure(e));
      r--;
    }
    return true;
  }
};
