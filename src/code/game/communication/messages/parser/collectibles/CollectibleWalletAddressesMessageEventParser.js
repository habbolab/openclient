var CollectibleWalletAddressesMessageEventParser = class {
  static {
    __name(this, "CollectibleWalletAddressesMessageEventParser");
  }
  _stardustWalletAddress = null;
  _walletAddresses = [];
  get walletAddresses() {
    return this._walletAddresses;
  }
  get stardustWalletAddress() {
    return this._stardustWalletAddress;
  }
  flush() {
    this._stardustWalletAddress = null;
    this._walletAddresses = [];
    return true;
  }
  parse(e) {
    this._stardustWalletAddress = e.readString();
    this._walletAddresses = [];
    if (this._stardustWalletAddress !== "") {
      this._walletAddresses.push(this._stardustWalletAddress);
    }
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._walletAddresses.push(e.readString());
    return true;
  }
};
