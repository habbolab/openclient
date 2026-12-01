var MakePrivateOfferMessageComposer = class extends MakeOfferMessageComposer {
  static {
    __name(this, "MakePrivateOfferMessageComposer");
  }
  constructor(e, t, r, a) {
    super(e, t, r);
    this._offerFriendId = a;
  }
  getMessageArray() {
    return [...super.getMessageArray(), this._offerFriendId];
  }
};
