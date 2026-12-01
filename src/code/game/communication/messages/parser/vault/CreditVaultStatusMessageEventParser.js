var CreditVaultStatusMessageEventParser = class {
  static {
    __name(this, "CreditVaultStatusMessageEventParser");
  }
  _isUnlocked = false;
  _totalBalance = 0;
  _withdrawBalance = 0;
  get isUnlocked() {
    return this._isUnlocked;
  }
  get totalBalance() {
    return this._totalBalance;
  }
  get withdrawBalance() {
    return this._withdrawBalance;
  }
  flush() {
    this._isUnlocked = false;
    this._totalBalance = 0;
    this._withdrawBalance = 0;
    return true;
  }
  parse(e) {
    this._isUnlocked = e.readBoolean();
    this._totalBalance = e.readInteger();
    this._withdrawBalance = e.readInteger();
    return true;
  }
};
