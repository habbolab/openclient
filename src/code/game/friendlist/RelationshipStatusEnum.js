var RelationshipStatusEnum = class RelationshipStatusEnum {
  static {
    __name(this, "RelationshipStatusEnum");
  }
  static BOBBA = 3;
  static HEART = 1;
  static NONE = 0;
  static SMILE = 2;
  static _asString = ["none", "heart", "smile", "bobba"];
  static get displayableStatuses() {
    return [RelationshipStatusEnum.HEART, RelationshipStatusEnum.SMILE, RelationshipStatusEnum.BOBBA];
  }
  static statusAsString(e) {
    return RelationshipStatusEnum._asString[e] ?? RelationshipStatusEnum._asString[RelationshipStatusEnum.NONE];
  }
  static stringAsStatus(e) {
    for (let t of RelationshipStatusEnum.displayableStatuses)
      if (RelationshipStatusEnum.statusAsString(t) === e) return t;
    return RelationshipStatusEnum.NONE;
  }
};
