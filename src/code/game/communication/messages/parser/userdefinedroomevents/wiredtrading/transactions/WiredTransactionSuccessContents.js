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
  constructor(internalId, wrapper) {
    this._internalId = internalId;
    this._transactionSuccessTypeId = wrapper.readInteger();
    let openByDefault = false;
    if (
      this._transactionSuccessTypeId === WiredTransactionSuccessContents.SUCCESS_TYPE_REWARD &&
      wrapper.bytesAvailable > 0
    ) {
      this._rewardContents = TradeRequirementRule.readFromMessage(wrapper);
      this._rewardText = wrapper.readString();
      openByDefault = wrapper.readBoolean();
    }
    this._openByDefault = openByDefault;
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
