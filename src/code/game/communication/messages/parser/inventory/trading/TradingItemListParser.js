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
  parse(wrapper) {
    this._firstUserID = wrapper.readInteger();
    this._firstUserItemArray = [];
    return !this.parseItemData(wrapper, this._firstUserItemArray) ||
      ((this._firstUserNumItems = wrapper.readInteger()),
      (this._firstUserNumCredits = wrapper.readInteger()),
      (this._secondUserID = wrapper.readInteger()),
      (this._secondUserItemArray = []),
      !this.parseItemData(wrapper, this._secondUserItemArray))
      ? false
      : ((this._secondUserNumItems = wrapper.readInteger()),
        (this._secondUserNumCredits = wrapper.readInteger()),
        true);
  }
  parseItemData(wrapper, items) {
    let remaining = wrapper.readInteger();
    for (; remaining > 0;) {
      items.push(new ItemDataStructure(wrapper));
      remaining--;
    }
    return true;
  }
};
