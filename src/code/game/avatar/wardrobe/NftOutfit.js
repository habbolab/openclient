var NftOutfit = class NftOutfit extends Outfit {
  static {
    __name(this, "NftOutfit");
  }
  static collectionAvatar = "habbo:avatar";
  static collectionClothes = "habbo:clothes";
  static collectionGenesis = "habbo:avatar_genesis";
  _id;
  _tokenId;
  _contractKey;
  constructor(avatarEditor, id, figure, gender, tokenId, contractKey) {
    super(avatarEditor, figure, gender);
    this._id = id;
    this._tokenId = tokenId;
    this._contractKey = contractKey;
    this.initNftColors();
  }
  get id() {
    return this._id;
  }
  get tokenId() {
    return this._tokenId;
  }
  get contractKey() {
    return this._contractKey;
  }
  initNftColors() {
    switch (this._contractKey) {
      case NftOutfit.collectionAvatar:
        this.view.setColors(4294928384, 4294936611, -1, -1);
        break;
      case NftOutfit.collectionClothes:
        this.view.setColors(4288715443, 4289965509, -1, -1);
        break;
      case NftOutfit.collectionGenesis:
        this.view.setColors(4280129447, 4282165689, 4287901875, 4289219523);
        break;
      default:
        this.view.setColors(4294967295, 4294967295, -1, -1);
        break;
    }
  }
};
