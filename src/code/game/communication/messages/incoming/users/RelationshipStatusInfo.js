var RelationshipStatusInfo = class {
  static {
    __name(this, "RelationshipStatusInfo");
  }
  relationshipStatusType;
  friendCount;
  randomFriendId;
  randomFriendName;
  randomFriendFigure;
  constructor(e) {
    this.relationshipStatusType = e.readInteger();
    this.friendCount = e.readInteger();
    this.randomFriendId = e.readInteger();
    this.randomFriendName = e.readString();
    this.randomFriendFigure = e.readString();
  }
};
