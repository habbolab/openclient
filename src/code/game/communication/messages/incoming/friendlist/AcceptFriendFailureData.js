var AcceptFriendFailureData = class {
  static {
    __name(this, "AcceptFriendFailureData");
  }
  senderId;
  errorCode;
  constructor(wrapper) {
    this.senderId = wrapper.readInteger();
    this.errorCode = wrapper.readInteger();
  }
};
