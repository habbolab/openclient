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
  parse(e) {
    this._collectionId = e.readString();
    this._walletAddress = e.readString();
    this._success = e.readBoolean();
    return true;
  }
};
