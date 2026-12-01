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
  parse(e) {
    this._totalFragments = e.readInteger();
    this._fragmentNo = e.readInteger();
    this._friendFragment = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._friendFragment.push(new FriendData(e));
    return true;
  }
  flush() {
    this._friendFragment = [];
    return true;
  }
};
