var FriendRequestData = class {
  static {
    __name(this, "FriendRequestData");
  }
  requestId;
  requesterName;
  requesterUserId;
  figureString;
  constructor(e) {
    this.requestId = e.readInteger();
    this.requesterName = e.readString();
    this.figureString = e.readString();
    this.requesterUserId = this.requestId;
  }
};
