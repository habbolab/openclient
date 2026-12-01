var AcceptFriendFailureData = class {
  static {
    __name(this, "AcceptFriendFailureData");
  }
  senderId;
  errorCode;
  constructor(e) {
    this.senderId = e.readInteger();
    this.errorCode = e.readInteger();
  }
};
