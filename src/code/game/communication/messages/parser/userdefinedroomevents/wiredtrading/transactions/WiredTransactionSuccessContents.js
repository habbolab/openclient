var WiredTransactionSuccessContents = class WiredTransactionSuccessContents {
  static {
    __name(this, "WiredTransactionSuccessContents");
  }
  static SUCCESS_TYPE_REWARD = 2;
  _internalId;
  _openByDefault;
  _rewardContents = null;
  _rewardText = null;
  _transactionSuccessTypeId;
  constructor(e, t) {
    this._internalId = e;
    this._transactionSuccessTypeId = t.readInteger();
    let r = false;
    if (
      this._transactionSuccessTypeId === WiredTransactionSuccessContents.SUCCESS_TYPE_REWARD &&
      t.bytesAvailable > 0
    ) {
      this._rewardContents = TradeRequirementRule.readFromMessage(t);
      this._rewardText = t.readString();
      r = t.readBoolean();
    }
    this._openByDefault = r;
  }
  get internalId() {
    return this._internalId;
  }
  get transactionSuccessTypeId() {
    return this._transactionSuccessTypeId;
  }
  get rewardContents() {
    return this._rewardContents;
  }
  get rewardText() {
    return this._rewardText;
  }
  get openByDefault() {
    return this._openByDefault;
  }
};
