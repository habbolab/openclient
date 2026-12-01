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
  constructor(e) {
    this._transactionId = e.readLong();
    this._flatId = e.readInteger();
    this._transactionType = e.readInteger();
    this._transactionDefinitionInfo = e.readString();
    this._userId = e.readInteger();
    this._userName = e.readString();
    this._timestamp = e.readLong();
    this._readableTimestamp = e.readString();
    this._chestCount = e.readInteger();
    this._withdrawFurniCount = e.readInteger();
    this._depositFurniCount = e.readInteger();
    this._withdrawCoinsCount = e.readInteger();
    this._depositCoinsCount = e.readInteger();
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
