var ChestStorage = class {
  static {
    __name(this, "ChestStorage");
  }
  static LOCK_STATE_UNLOCKED = 0;
  static LOCK_STATE_LOCKED = 1;
  static LOCK_STATE_IN_TRANSACTION = 2;
  static LOCK_STATE_IN_CONTRACT = 3;
  _inventoryId;
  _lockState;
  _transactionId;
  _type;
  _groupable;
  _specialType;
  _stuffData;
  _extra;
  constructor(e) {
    this._inventoryId = e.readInteger();
    this._lockState = e.readInteger();
    this._transactionId = e.readLong();
    this._type = ChestItemType.readFromMessage(e);
    this._groupable = e.readBoolean();
    this._specialType = e.readInteger();
    this._stuffData = ObjectDataParser.parseStuffData(e);
    this._extra = this._type.isWallItem ? 0 : e.readInteger();
  }
  get inventoryId() {
    return this._inventoryId;
  }
  get lockState() {
    return this._lockState;
  }
  get transactionId() {
    return this._transactionId;
  }
  get type() {
    return this._type;
  }
  get groupable() {
    return this._groupable;
  }
  get specialType() {
    return this._specialType;
  }
  get stuffData() {
    return this._stuffData;
  }
  get extra() {
    return this._extra;
  }
};
