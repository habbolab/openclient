var MakePrivateOfferMessageComposer = class extends MakeOfferMessageComposer {
  static {
    __name(this, "MakePrivateOfferMessageComposer");
  }
  constructor(price, itemType, itemRefs, offerFriendId) {
    super(price, itemType, itemRefs);
    this._offerFriendId = offerFriendId;
  }
  getMessageArray() {
    return [...super.getMessageArray(), this._offerFriendId];
  }
};
