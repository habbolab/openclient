var RelationshipStatusInfoEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RelationshipStatusInfoEvent");
  }
  constructor(e) {
    super(e, RelationshipStatusInfoMessageParser);
  }
  get userId() {
    return this._parser.userId;
  }
  get relationshipStatusMap() {
    return this._parser.relationshipStatusMap;
  }
};
