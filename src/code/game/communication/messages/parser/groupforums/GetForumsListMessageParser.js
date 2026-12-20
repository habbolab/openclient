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
  parse(wrapper) {
    this._listCode = wrapper.readInteger();
    this._totalAmount = wrapper.readInteger();
    this._startIndex = wrapper.readInteger();
    this._amount = wrapper.readInteger();
    this._forums = [];
    for (let i = 0; i < this.amount; i++) this._forums.push(ForumData.readFromMessage(wrapper));
    return true;
  }
};
