var ForumThreadsMessageParser = class {
  static {
    __name(this, "ForumThreadsMessageParser");
  }
  _groupId = -1;
  _startIndex = -1;
  _amount = -1;
  _threads = [];
  get groupId() {
    return this._groupId;
  }
  get startIndex() {
    return this._startIndex;
  }
  get amount() {
    return this._amount;
  }
  get threads() {
    return this._threads;
  }
  flush() {
    this._groupId = -1;
    this._startIndex = -1;
    this._amount = -1;
    this._threads = [];
    return true;
  }
  parse(wrapper) {
    this._groupId = wrapper.readInteger();
    this._startIndex = wrapper.readInteger();
    this._amount = wrapper.readInteger();
    for (let i = 0; i < this.amount; i++) this._threads.push(ThreadData.readFromMessage(wrapper));
    return true;
  }
};
