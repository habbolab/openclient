var GetForumsListMessageParser = class {
  static {
    __name(this, "GetForumsListMessageParser");
  }
  _listCode = 0;
  _totalAmount = 0;
  _startIndex = 0;
  _amount = 0;
  _forums = null;
  get listCode() {
    return this._listCode;
  }
  get totalAmount() {
    return this._totalAmount;
  }
  get startIndex() {
    return this._startIndex;
  }
  get amount() {
    return this._amount;
  }
  get forums() {
    return this._forums;
  }
  flush() {
    this._forums = null;
    return true;
  }
  parse(e) {
    this._listCode = e.readInteger();
    this._totalAmount = e.readInteger();
    this._startIndex = e.readInteger();
    this._amount = e.readInteger();
    this._forums = [];
    for (let t = 0; t < this.amount; t++) this._forums.push(ForumData.readFromMessage(e));
    return true;
  }
};
