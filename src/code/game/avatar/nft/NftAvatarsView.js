var NftAvatarsView = class {
  static {
    __name(this, "NftAvatarsView");
  }
  _window = null;
  _model;
  _nftAvatarsGrid = null;
  constructor(model) {
    this._model = model;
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
      let window = e.view.window;
      this._nftAvatarsGrid?.addGridItem(window);
      window.procedure = this.nftAvatarsEventProc;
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
    let gridItemIndex = this._nftAvatarsGrid?.getGridItemIndex(t.parent ?? t) ?? -1;
    if (gridItemIndex >= 0) {
      this._model?.selectNftAvatar(gridItemIndex);
    }
  }, "nftAvatarsEventProc");
};
