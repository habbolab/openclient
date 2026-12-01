var CommunityVoteReceivedParser = class {
  static {
    __name(this, "CommunityVoteReceivedParser");
  }
  _acknowledged = false;
  get acknowledged() {
    return this._acknowledged;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._acknowledged = e.readBoolean();
    return true;
  }
};
