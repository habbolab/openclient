var NftWardrobeParamView = class {
  static {
    __name(this, "NftWardrobeParamView");
  }
  _model;
  _container;
  _avatarInfoText;
  constructor(model) {
    this._model = model;
    this._container = model.controller.view.collectiblesAvatarInfoContainer;
    this._avatarInfoText = this._container.findChildByName("avatar_info_text");
    this.updateView(null);
  }
  dispose() {
    this._model = null;
    this._avatarInfoText = null;
  }
  get disposed() {
    return this._model == null;
  }
  updateView(nftOutfit) {
    if (nftOutfit == null) {
      this._container.visible = false;
      return;
    }
    if (this._avatarInfoText != null) {
      this._avatarInfoText.text = `${this.getLocalizedCollectionName(nftOutfit.contractKey) ?? ""} #${nftOutfit.id}`;
      this._avatarInfoText.textColor = this.getCollectionTextColor(nftOutfit.contractKey);
    }
    this._container.visible = true;
  }
  getLocalizedCollectionName(contractKey) {
    let localizationKey = null;
    switch (contractKey) {
      case NftOutfit.collectionAvatar:
        localizationKey = "wardrobe.token.avatar.name";
        break;
      case NftOutfit.collectionClothes:
        localizationKey = "wardrobe.token.clothing.name";
        break;
      case NftOutfit.collectionGenesis:
        localizationKey = "wardrobe.token.crafted_avatar.name";
        break;
      default:
        return null;
    }
    return this._model?.controller.manager.localization?.getLocalization(localizationKey) ?? null;
  }
  getCollectionTextColor(contractKey) {
    switch (contractKey) {
      case NftOutfit.collectionAvatar:
        return 4294936611;
      case NftOutfit.collectionClothes:
        return 4289965509;
      case NftOutfit.collectionGenesis:
        return 4279945953;
      default:
        return 4294967295;
    }
  }
};
