var WiredContractContentsMessageParser = class WiredContractContentsMessageParser {
  static {
    __name(this, "WiredContractContentsMessageParser");
  }
  static PAYMENT_MODE_ANY = 0;
  static PAYMENT_MODE_REQUIREMENTS = 1;
  static CONTRACT_TYPE_PAYMENT = 0;
  static CONTRACT_TYPE_REWARD = 2;
  static CONTRACT_TYPE_TRADE = 1;
  _contractId = 0;
  _contractType = 0;
  _definition = null;
  _layoutType = null;
  _paymentMode = 0;
  _receiveText = null;
  _rewardCategory = 0;
  _rewardText = null;
  _showDialog = false;
  flush() {
    this._contractId = 0;
    this._contractType = 0;
    this._definition = null;
    this._paymentMode = 0;
    this._receiveText = null;
    this._layoutType = null;
    this._rewardCategory = 0;
    this._showDialog = false;
    this._rewardText = null;
    return true;
  }
  parse(wrapper) {
    this._contractId = wrapper.readInteger();
    this._contractType = wrapper.readShort();
    this._definition = TradeRequirementRulesDefinition.readFromMessage(wrapper);
    if (this._contractType === WiredContractContentsMessageParser.CONTRACT_TYPE_PAYMENT) {
      this._paymentMode = wrapper.readShort();
      this._receiveText = wrapper.readString();
      this._layoutType = wrapper.readString();
    }
    if (this._contractType === WiredContractContentsMessageParser.CONTRACT_TYPE_REWARD) {
      this._rewardCategory = wrapper.readShort();
      this._showDialog = wrapper.readBoolean();
      this._rewardText = wrapper.readString();
    }
    return true;
  }
  get contractId() {
    return this._contractId;
  }
  get contractType() {
    return this._contractType;
  }
  get definition() {
    return this._definition;
  }
  get paymentMode() {
    return this._paymentMode;
  }
  get receiveText() {
    return this._receiveText;
  }
  get layoutType() {
    return this._layoutType;
  }
  get rewardCategory() {
    return this._rewardCategory;
  }
  get showDialog() {
    return this._showDialog;
  }
  get rewardText() {
    return this._rewardText;
  }
};
