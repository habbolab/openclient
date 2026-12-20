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
  constructor(wrapper) {
    this._inventoryId = wrapper.readInteger();
    this._lockState = wrapper.readInteger();
    this._transactionId = wrapper.readLong();
    this._type = ChestItemType.readFromMessage(wrapper);
    this._groupable = wrapper.readBoolean();
    this._specialType = wrapper.readInteger();
    this._stuffData = ObjectDataParser.parseStuffData(wrapper);
    this._extra = this._type.isWallItem ? 0 : wrapper.readInteger();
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
