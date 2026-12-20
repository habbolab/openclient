var RelationshipStatusInfoMessageParser = class {
  static {
    __name(this, "RelationshipStatusInfoMessageParser");
  }
  userId = 0;
  relationshipStatusMap = null;
  flush() {
    if (this.relationshipStatusMap) {
      this.relationshipStatusMap.dispose();
      this.relationshipStatusMap = null;
    }
    return true;
  }
  parse(wrapper) {
    this.userId = wrapper.readInteger();
    this.relationshipStatusMap = new HabboMap();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let relationshipStatusInfo = new RelationshipStatusInfo(wrapper);
      this.relationshipStatusMap.add(relationshipStatusInfo.relationshipStatusType, relationshipStatusInfo);
    }
    return true;
  }
};
