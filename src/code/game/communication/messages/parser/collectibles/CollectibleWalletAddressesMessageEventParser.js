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
  parse(wrapper) {
    this._stardustWalletAddress = wrapper.readString();
    this._walletAddresses = [];
    if (this._stardustWalletAddress !== "") {
      this._walletAddresses.push(this._stardustWalletAddress);
    }
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._walletAddresses.push(wrapper.readString());
    return true;
  }
};
