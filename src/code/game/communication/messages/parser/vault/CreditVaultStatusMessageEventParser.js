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
  parse(wrapper) {
    this._isUnlocked = wrapper.readBoolean();
    this._totalBalance = wrapper.readInteger();
    this._withdrawBalance = wrapper.readInteger();
    return true;
  }
};
