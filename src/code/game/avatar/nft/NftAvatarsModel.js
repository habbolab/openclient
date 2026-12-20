var NftAvatarsModel = class extends CategoryBaseModel {
  static {
    __name(this, "NftAvatarsModel");
  }
  _nftAvatars = [];
  _userNftWardrobeMessageEvent = null;
  _nftWardrobeParamView = null;
  _selectedNftOutfit = null;
  constructor(avatarEditor) {
    super(avatarEditor);
    this.requestNftAvatars(avatarEditor);
  }
  dispose() {
    if (this._userNftWardrobeMessageEvent != null) {
      this.controller.manager.communication?.removeHabboConnectionMessageEvent(this._userNftWardrobeMessageEvent);
      this._userNftWardrobeMessageEvent = null;
    }
    this._nftWardrobeParamView?.dispose();
    this._nftWardrobeParamView = null;
    for (let nftAvatar of this._nftAvatars) nftAvatar.dispose();
    this._nftAvatars = [];
    this._selectedNftOutfit = null;
    super.dispose();
  }
  selectNftAvatar(index) {
    let nftAvatar = this._nftAvatars[index] ?? null;
    if (nftAvatar != null) {
      if (nftAvatar.figure === "") return;
      this._controller?.setNftOutfit(nftAvatar);
      this._controller?.loadAvatarInEditor(nftAvatar.figure, nftAvatar.gender, this._controller.clubMemberLevel);
    }
    this._selectedNftOutfit?.view.toggleActive(false);
    this._selectedNftOutfit = nftAvatar;
    this._selectedNftOutfit?.view.toggleActive(true);
    this._nftWardrobeParamView?.updateView(nftAvatar);
  }
  getNftAvatarByTokenId(tokenId) {
    for (let nftAvatar of this._nftAvatars) if (nftAvatar.tokenId === tokenId) return nftAvatar;
    return null;
  }
  get nftAvatars() {
    return this._nftAvatars;
  }
  switchCategory(categoryId = "") {}
  getCategoryData(categoryId) {
    return null;
  }
  selectPart(categoryId, partIndex) {}
  init() {
    if (this._view == null) {
      this._view = new NftAvatarsView(this);
      this._nftWardrobeParamView = new NftWardrobeParamView(this);
    }
    this._view.init();
    this._isInitialized = true;
  }
  requestNftAvatars(avatarEditor) {
    let communication = avatarEditor.manager.communication;
    if (communication != null) {
      this._userNftWardrobeMessageEvent = new UserNftWardrobeMessageEvent(this.onUserNftWardrobeMessage);
      communication.addHabboConnectionMessageEvent(this._userNftWardrobeMessageEvent);
      communication.connection?.send(new GetUserNftWardrobeMessageComposer());
    }
  }
  onUserNftWardrobeMessage = __name((message) => {
    for (let nftAvatar of this._nftAvatars) nftAvatar.dispose();
    this._nftAvatars = [];
    for (let nftAvatarData of message.getParser().nftAvatars)
      this._nftAvatars.push(
        new NftOutfit(
          this.controller,
          nftAvatarData.id,
          nftAvatarData.figureString,
          nftAvatarData.gender,
          nftAvatarData.tokenId,
          nftAvatarData.contractKey,
        ),
      );
    this._view?.update();
  }, "onUserNftWardrobeMessage");
};
