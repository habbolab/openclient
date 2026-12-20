var FriendsListFragmentMessageParser = class {
  static {
    __name(this, "FriendsListFragmentMessageParser");
  }
  _totalFragments = 0;
  _fragmentNo = 0;
  _friendFragment = [];
  get totalFragments() {
    return this._totalFragments;
  }
  get fragmentNo() {
    return this._fragmentNo;
  }
  get friendFragment() {
    return this._friendFragment;
  }
  parse(wrapper) {
    this._totalFragments = wrapper.readInteger();
    this._fragmentNo = wrapper.readInteger();
    this._friendFragment = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._friendFragment.push(new FriendData(wrapper));
    return true;
  }
  flush() {
    this._friendFragment = [];
    return true;
  }
};
