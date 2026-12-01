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
  parse(e) {
    this.userId = e.readInteger();
    this.relationshipStatusMap = new HabboMap();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = new RelationshipStatusInfo(e);
      this.relationshipStatusMap.add(a.relationshipStatusType, a);
    }
    return true;
  }
};
