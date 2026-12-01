var NftAvatarsView = class {
  static {
    __name(this, "NftAvatarsView");
  }
  _window = null;
  _model;
  _nftAvatarsGrid = null;
  constructor(e) {
    this._model = e;
  }
  init() {
    this._nftAvatarsGrid?.removeGridItems();
    if (this._window == null) {
      this._window = this._model?.controller.view.getCategoryContainer(AvatarEditorFigureCategory.NFT_FIGURES);
      this._nftAvatarsGrid = this._window?.findChildByName("nfts");
      if (this._window != null) {
        this._window.visible = false;
      }
    }
    this.update();
  }
  dispose() {
    this._nftAvatarsGrid?.removeGridItems();
    this._nftAvatarsGrid = null;
    this._window = null;
    this._model = null;
  }
  update() {
    this._nftAvatarsGrid?.removeGridItems();
    for (let e of this._model?.nftAvatars ?? []) {
      let t = e.view.window;
      this._nftAvatarsGrid?.addGridItem(t);
      t.procedure = this.nftAvatarsEventProc;
    }
  }
  getWindowContainer() {
    return this._window;
  }
  switchCategory(e) {}
  showPalettes(e, t) {}
  reset() {}
  nftAvatarsEventProc = __name((e, t = null) => {
    t ??= e.target;
    if (e.type !== WindowMouseEvent.CLICK || t == null) return;
    let r = this._nftAvatarsGrid?.getGridItemIndex(t.parent ?? t) ?? -1;
    if (r >= 0) {
      this._model?.selectNftAvatar(r);
    }
  }, "nftAvatarsEventProc");
};
