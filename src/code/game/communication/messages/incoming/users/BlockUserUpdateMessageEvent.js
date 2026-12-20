var BlockUserUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BlockUserUpdateMessageEvent");
  }
  static BLOCKED = 1;
  static UNBLOCKED = 0;
  constructor(callback) {
    super(callback, BlockUserUpdateMessageParser);
  }
  get result() {
    return this._parser.result;
  }
  get userId() {
    return this._parser.userId;
  }
};
