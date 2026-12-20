var FriendRequestData = class {
  static {
    __name(this, "FriendRequestData");
  }
  requestId;
  requesterName;
  requesterUserId;
  figureString;
  constructor(wrapper) {
    this.requestId = wrapper.readInteger();
    this.requesterName = wrapper.readString();
    this.figureString = wrapper.readString();
    this.requesterUserId = this.requestId;
  }
};
