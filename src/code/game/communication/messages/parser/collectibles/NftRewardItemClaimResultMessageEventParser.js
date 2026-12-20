var NftRewardItemClaimResultMessageEventParser = class {
  static {
    __name(this, "NftRewardItemClaimResultMessageEventParser");
  }
  _collectionId = "";
  _walletAddress = "";
  _success = false;
  get collectionId() {
    return this._collectionId;
  }
  get walletAddress() {
    return this._walletAddress;
  }
  get success() {
    return this._success;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._collectionId = wrapper.readString();
    this._walletAddress = wrapper.readString();
    this._success = wrapper.readBoolean();
    return true;
  }
};
