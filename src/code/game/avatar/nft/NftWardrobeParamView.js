var NftWardrobeParamView = class {
  static {
    __name(this, "NftWardrobeParamView");
  }
  _model;
  _container;
  _avatarInfoText;
  constructor(e) {
    this._model = e;
    this._container = e.controller.view.collectiblesAvatarInfoContainer;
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
  updateView(e) {
    if (e == null) {
      this._container.visible = false;
      return;
    }
    if (this._avatarInfoText != null) {
      this._avatarInfoText.text = `${this.getLocalizedCollectionName(e.contractKey) ?? ""} #${e.id}`;
      this._avatarInfoText.textColor = this.getCollectionTextColor(e.contractKey);
    }
    this._container.visible = true;
  }
  getLocalizedCollectionName(e) {
    let t = null;
    switch (e) {
      case NftOutfit.collectionAvatar:
        t = "wardrobe.token.avatar.name";
        break;
      case NftOutfit.collectionClothes:
        t = "wardrobe.token.clothing.name";
        break;
      case NftOutfit.collectionGenesis:
        t = "wardrobe.token.crafted_avatar.name";
        break;
      default:
        return null;
    }
    return this._model?.controller.manager.localization?.getLocalization(t) ?? null;
  }
  getCollectionTextColor(e) {
    switch (e) {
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
