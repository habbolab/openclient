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
  static statusAsString(status) {
    return RelationshipStatusEnum._asString[status] ?? RelationshipStatusEnum._asString[RelationshipStatusEnum.NONE];
  }
  static stringAsStatus(statusName) {
    for (let status of RelationshipStatusEnum.displayableStatuses)
      if (RelationshipStatusEnum.statusAsString(status) === statusName) return status;
    return RelationshipStatusEnum.NONE;
  }
};
