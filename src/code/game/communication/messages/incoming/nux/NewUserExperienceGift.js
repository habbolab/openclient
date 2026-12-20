var NewUserExperienceGift = class {
  static {
    __name(this, "NewUserExperienceGift");
  }
  _productOfferList;
  _thumbnailUrl;
  constructor(wrapper) {
    this._thumbnailUrl = wrapper.readString() || null;
    this._productOfferList = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._productOfferList.push(new NewUserExperienceGiftProduct(wrapper));
  }
  get productOfferList() {
    return this._productOfferList;
  }
  get thumbnailUrl() {
    return this._thumbnailUrl;
  }
};
