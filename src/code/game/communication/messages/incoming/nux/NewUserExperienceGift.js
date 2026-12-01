var NewUserExperienceGift = class {
  static {
    __name(this, "NewUserExperienceGift");
  }
  _productOfferList;
  _thumbnailUrl;
  constructor(e) {
    this._thumbnailUrl = e.readString() || null;
    this._productOfferList = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._productOfferList.push(new NewUserExperienceGiftProduct(e));
  }
  get productOfferList() {
    return this._productOfferList;
  }
  get thumbnailUrl() {
    return this._thumbnailUrl;
  }
};
