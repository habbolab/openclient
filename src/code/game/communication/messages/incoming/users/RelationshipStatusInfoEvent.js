var RelationshipStatusInfoEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RelationshipStatusInfoEvent");
  }
  constructor(callback) {
    super(callback, RelationshipStatusInfoMessageParser);
  }
  get userId() {
    return this._parser.userId;
  }
  get relationshipStatusMap() {
    return this._parser.relationshipStatusMap;
  }
};
