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
  parse(wrapper) {
    this._acknowledged = wrapper.readBoolean();
    return true;
  }
};
