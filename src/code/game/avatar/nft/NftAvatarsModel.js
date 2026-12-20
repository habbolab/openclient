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
    for (let e of this._nftAvatars) e.dispose();
    this._nftAvatars = [];
    this._selectedNftOutfit = null;
    super.dispose();
  }
  selectNftAvatar(e) {
    let t = this._nftAvatars[e] ?? null;
    if (t != null) {
      if (t.figure === "") return;
      this._controller?.setNftOutfit(t);
      this._controller?.loadAvatarInEditor(t.figure, t.gender, this._controller.clubMemberLevel);
    }
    this._selectedNftOutfit?.view.toggleActive(false);
    this._selectedNftOutfit = t;
    this._selectedNftOutfit?.view.toggleActive(true);
    this._nftWardrobeParamView?.updateView(t);
  }
  getNftAvatarByTokenId(e) {
    for (let t of this._nftAvatars) if (t.tokenId === e) return t;
    return null;
  }
  get nftAvatars() {
    return this._nftAvatars;
  }
  switchCategory(e = "") {}
  getCategoryData(e) {
    return null;
  }
  selectPart(e, t) {}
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
  onUserNftWardrobeMessage = __name((e) => {
    for (let t of this._nftAvatars) t.dispose();
    this._nftAvatars = [];
    for (let t of e.getParser().nftAvatars)
      this._nftAvatars.push(new NftOutfit(this.controller, t.id, t.figureString, t.gender, t.tokenId, t.contractKey));
    this._view?.update();
  }, "onUserNftWardrobeMessage");
};
