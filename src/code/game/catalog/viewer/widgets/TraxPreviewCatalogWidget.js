var TraxPreviewCatalogWidget = class extends CatalogWidget {
  constructor(widgetWindow, soundManager) {
    super(widgetWindow);
    this._soundManager = soundManager;
    this._listenButton = this._window?.findChildByName("listen");
    if (this._listenButton != null) {
      this._listenButton.addEventListener(WindowMouseEvent.CLICK, this.onClickPlay);
      this._listenButton.disable();
    }
  }
  static {
    __name(this, "TraxPreviewCatalogWidget");
  }
  _listenButton = null;
  _previewSongId = -1;
  init() {
    return !super.init() || (this.page?.offers.length ?? 0) === 0
      ? false
      : (this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProduct), true);
  }
  dispose() {
    if (this._listenButton != null) {
      this._listenButton.removeEventListener(WindowMouseEvent.CLICK, this.onClickPlay);
    }
    this._soundManager?.musicController?.stop(HabboMusicPrioritiesEnum.PRIORITY_PURCHASE_PREVIEW);
    this._soundManager = null;
    this._listenButton = null;
    super.dispose();
  }
  closed() {
    super.closed();
    this._soundManager?.musicController?.stop(HabboMusicPrioritiesEnum.PRIORITY_PURCHASE_PREVIEW);
  }
  onSelectProduct = __name((event) => {
    if (event.offer == null) return;
    let product = event.offer.product;
    let hasPreviewSong = false;
    if (product != null && product.extraParam.length > 0) {
      this._previewSongId = Number.parseInt(product.extraParam, 10);
      hasPreviewSong = true;
    }
    if (this._listenButton != null) {
      if (hasPreviewSong) {
        this._listenButton.enable();
      } else {
        this._listenButton.disable();
      }
    }
  }, "onSelectProduct");
  onClickPlay = __name((event) => {
    if (this._soundManager?.musicController != null) {
      this.forceNoFadeoutOnPlayingSong(HabboMusicPrioritiesEnum.PRIORITY_ROOM_PLAYLIST);
      this.forceNoFadeoutOnPlayingSong(HabboMusicPrioritiesEnum.PRIORITY_PURCHASE_PREVIEW);
      this._soundManager.musicController.playSong(
        this._previewSongId,
        HabboMusicPrioritiesEnum.PRIORITY_PURCHASE_PREVIEW,
        15,
        40,
        0,
        2,
      );
    }
  }, "onClickPlay");
  forceNoFadeoutOnPlayingSong(priority) {
    let songIdPlayingAtPriority = this._soundManager?.musicController?.getSongIdPlayingAtPriority(priority) ?? -1;
    if (songIdPlayingAtPriority === -1) return;
    let songInfo = this._soundManager?.musicController?.getSongInfo(songIdPlayingAtPriority);
    if (songInfo?.soundObject != null) {
      songInfo.soundObject.fadeOutSeconds = 0;
    }
  }
};
