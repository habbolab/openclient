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
    for (let nftAvatar of this._model?.nftAvatars ?? []) {
      let window = nftAvatar.view.window;
      this._nftAvatarsGrid?.addGridItem(window);
      window.procedure = this.nftAvatarsEventProc;
    }
  }
  getWindowContainer() {
    return this._window;
  }
  switchCategory(categoryId) {}
  showPalettes(categoryId, paletteIndex) {}
  reset() {}
  nftAvatarsEventProc = __name((event, target = null) => {
    target ??= event.target;
    if (event.type !== WindowMouseEvent.CLICK || target == null) return;
    let gridItemIndex = this._nftAvatarsGrid?.getGridItemIndex(target.parent ?? target) ?? -1;
    if (gridItemIndex >= 0) {
      this._model?.selectNftAvatar(gridItemIndex);
    }
  }, "nftAvatarsEventProc");
};
