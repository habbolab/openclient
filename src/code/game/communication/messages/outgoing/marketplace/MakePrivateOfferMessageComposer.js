var MakePrivateOfferMessageComposer = class extends MakeOfferMessageComposer {
  static {
    __name(this, "MakePrivateOfferMessageComposer");
  }
  constructor(e, t, r, offerFriendId) {
    super(e, t, r);
    this._offerFriendId = offerFriendId;
  }
  getMessageArray() {
    return [...super.getMessageArray(), this._offerFriendId];
  }
};
