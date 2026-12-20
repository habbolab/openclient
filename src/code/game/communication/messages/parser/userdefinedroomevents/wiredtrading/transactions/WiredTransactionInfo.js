var WiredTransactionInfo = class {
  static {
    __name(this, "WiredTransactionInfo");
  }
  static TRANSACTION_STATUS_COMPLETED = 2;
  static STATUS_CANCELLED = 3;
  static TRANSACTION_STATUS_EXPIRED = 4;
  static TRANSACTION_STATUS_PENDING = 0;
  static STATUS_ACCEPTED = 1;
  _chestCount;
  _depositCoinsCount;
  _depositFurniCount;
  _flatId;
  _readableTimestamp;
  _timestamp;
  _transactionDefinitionInfo;
  _transactionId;
  _transactionType;
  _userId;
  _userName;
  _withdrawCoinsCount;
  _withdrawFurniCount;
  constructor(wrapper) {
    this._transactionId = wrapper.readLong();
    this._flatId = wrapper.readInteger();
    this._transactionType = wrapper.readInteger();
    this._transactionDefinitionInfo = wrapper.readString();
    this._userId = wrapper.readInteger();
    this._userName = wrapper.readString();
    this._timestamp = wrapper.readLong();
    this._readableTimestamp = wrapper.readString();
    this._chestCount = wrapper.readInteger();
    this._withdrawFurniCount = wrapper.readInteger();
    this._depositFurniCount = wrapper.readInteger();
    this._withdrawCoinsCount = wrapper.readInteger();
    this._depositCoinsCount = wrapper.readInteger();
  }
  get transactionId() {
    return this._transactionId;
  }
  get flatId() {
    return this._flatId;
  }
  get transactionType() {
    return this._transactionType;
  }
  get transactionDefinitionInfo() {
    return this._transactionDefinitionInfo;
  }
  get userId() {
    return this._userId;
  }
  get userName() {
    return this._userName;
  }
  get timestamp() {
    return this._timestamp;
  }
  get readableTimestamp() {
    return this._readableTimestamp;
  }
  get chestCount() {
    return this._chestCount;
  }
  get withdrawFurniCount() {
    return this._withdrawFurniCount;
  }
  get depositFurniCount() {
    return this._depositFurniCount;
  }
  get withdrawCoinsCount() {
    return this._withdrawCoinsCount;
  }
  get depositCoinsCount() {
    return this._depositCoinsCount;
  }
};
