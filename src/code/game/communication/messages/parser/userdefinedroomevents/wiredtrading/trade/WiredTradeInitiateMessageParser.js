var WiredTradeInitiateMessageParser = class {
  static {
    __name(this, "WiredTradeInitiateMessageParser");
  }
  _overridePreviousTrade = false;
  _requirement = null;
  _showRequirementsImmediate = false;
  _timeoutSeconds = 0;
  flush() {
    this._requirement = null;
    this._showRequirementsImmediate = false;
    this._overridePreviousTrade = false;
    this._timeoutSeconds = 0;
    return true;
  }
  parse(wrapper) {
    this._requirement = new TradeRequirement(wrapper);
    this._showRequirementsImmediate = wrapper.readBoolean();
    this._overridePreviousTrade = wrapper.readBoolean();
    this._timeoutSeconds = wrapper.readInteger();
    return true;
  }
  get requirement() {
    return this._requirement;
  }
  get showRequirementsImmediate() {
    return this._showRequirementsImmediate;
  }
  get overridePreviousTrade() {
    return this._overridePreviousTrade;
  }
  get timeoutSeconds() {
    return this._timeoutSeconds;
  }
};
