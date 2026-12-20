var RelationshipStatusInfo = class {
  static {
    __name(this, "RelationshipStatusInfo");
  }
  relationshipStatusType;
  friendCount;
  randomFriendId;
  randomFriendName;
  randomFriendFigure;
  constructor(wrapper) {
    this.relationshipStatusType = wrapper.readInteger();
    this.friendCount = wrapper.readInteger();
    this.randomFriendId = wrapper.readInteger();
    this.randomFriendName = wrapper.readString();
    this.randomFriendFigure = wrapper.readString();
  }
};
