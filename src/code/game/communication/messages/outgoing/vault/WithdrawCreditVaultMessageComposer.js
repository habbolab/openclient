var WithdrawCreditVaultMessageComposer = class {
  static {
    __name(this, "WithdrawCreditVaultMessageComposer");
  }
  _data = [];
  get disposed() {
    return this._data === null;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
