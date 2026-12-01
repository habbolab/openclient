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
  parse(e) {
    this._requirement = new TradeRequirement(e);
    this._showRequirementsImmediate = e.readBoolean();
    this._overridePreviousTrade = e.readBoolean();
    this._timeoutSeconds = e.readInteger();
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
