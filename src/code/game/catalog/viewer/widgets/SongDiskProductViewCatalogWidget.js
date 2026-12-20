var SongDiskProductViewCatalogWidget = class extends ProductViewCatalogWidget {
  constructor(window, catalogComponent) {
    super(window, catalogComponent);
    this._catalogComponent = catalogComponent;
    this._listenButton = this._window?.findChildByName("listen");
    this._songLengthText = this._window?.findChildByName("ctlg_song_length") ?? null;
    if (this._listenButton != null) {
      this._listenButton.addEventListener(WindowMouseEvent.CLICK, this.onClickPlay);
      this._listenButton.disable();
    }
    this._playPreviewContainer = this._window?.findChildByName("playPreviewContainer");
    if (this._playPreviewContainer != null) {
      this._playPreviewContainer.visible = false;
    }
    this._catalogComponent?.soundManager?.events.addEventListener?.(
      SongInfoReceivedEvent.TRAX_SONG_INFO_RECEIVED,
      this.onSongInfoReceivedEvent,
    );
    if (this._catalogComponent?.connection != null) {
      this._officialSongIdListener = new OfficialSongIdMessageEvent(this.onOfficialSongIdMessageEvent);
      this._catalogComponent.connection.addMessageEvent(this._officialSongIdListener);
    }
  }
  static {
    __name(this, "SongDiskProductViewCatalogWidget");
  }
  _playPreviewContainer = null;
  _listenButton = null;
  _songLengthText = null;
  _previewSongId = -1;
  _officialSongId = "";
  _officialSongIdListener = null;
  init() {
    return !super.init() || (this.page?.offers.length ?? 0) === 0
      ? false
      : (this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProduct), true);
  }
  dispose() {
    if (this._listenButton != null) {
      this._listenButton.removeEventListener(WindowMouseEvent.CLICK, this.onClickPlay);
    }
    this._catalogComponent?.soundManager?.musicController?.stop(HabboMusicPrioritiesEnum.PRIORITY_PURCHASE_PREVIEW);
    this._catalogComponent?.soundManager?.events.removeEventListener?.(
      SongInfoReceivedEvent.TRAX_SONG_INFO_RECEIVED,
      this.onSongInfoReceivedEvent,
    );
    if (this._officialSongIdListener != null) {
      this._catalogComponent?.connection?.removeMessageEvent(this._officialSongIdListener);
      this._officialSongIdListener = null;
    }
    this._listenButton = null;
    this._playPreviewContainer = null;
    this._songLengthText = null;
    this._catalogComponent = null;
    super.dispose();
  }
  closed() {
    super.closed();
    this._catalogComponent?.soundManager?.musicController?.stop(HabboMusicPrioritiesEnum.PRIORITY_PURCHASE_PREVIEW);
  }
  onClickPlay = __name((event) => {
    let musicController = this._catalogComponent?.soundManager?.musicController;
    if (musicController != null) {
      this.forceNoFadeoutOnPlayingSong(HabboMusicPrioritiesEnum.PRIORITY_ROOM_PLAYLIST);
      this.forceNoFadeoutOnPlayingSong(HabboMusicPrioritiesEnum.PRIORITY_PURCHASE_PREVIEW);
      musicController.playSong(this._previewSongId, HabboMusicPrioritiesEnum.PRIORITY_PURCHASE_PREVIEW, 15, 40, 0.5, 2);
    }
  }, "onClickPlay");
  forceNoFadeoutOnPlayingSong(priority) {
    let musicController = this._catalogComponent?.soundManager?.musicController;
    let songIdPlayingAtPriority = musicController?.getSongIdPlayingAtPriority(priority) ?? -1;
    if (songIdPlayingAtPriority === -1) return;
    let songInfo = musicController?.getSongInfo(songIdPlayingAtPriority);
    if (songInfo?.soundObject != null) {
      songInfo.soundObject.fadeOutSeconds = 0;
    }
  }
  onSelectProduct = __name((event) => {
    if (event.offer == null) return;
    let product = event.offer.product;
    if (product != null && product.extraParam.length > 0) {
      this._previewSongId = Number.parseInt(product.extraParam) | 0;
      if (this._previewSongId === 0) {
        this._officialSongId = product.extraParam;
        this._catalogComponent?.connection?.send(new GetOfficialSongIdMessageComposer(this._officialSongId));
      }
      if (this._playPreviewContainer != null) {
        this._playPreviewContainer.visible = true;
      }
    } else {
      this._previewSongId = -1;
    }
    this.updateView();
  }, "onSelectProduct");
  updateView() {
    let hasSongLength = false;
    let songLength = this.getSongLength();
    if (songLength >= 0) {
      let minutes = `${Math.floor(songLength / 60)}`;
      let seconds = songLength % 60;
      let secondsText = seconds < 10 ? `0${seconds}` : `${seconds}`;
      this._catalogComponent?.localization?.registerParameter("catalog.song.length", "min", minutes);
      let caption =
        this._catalogComponent?.localization?.registerParameter("catalog.song.length", "sec", secondsText) ?? "";
      hasSongLength = true;
      if (this._songLengthText != null) {
        this._songLengthText.caption = caption;
      }
    } else if (this._songLengthText != null) {
      this._songLengthText.caption = "";
    }
    if (this._listenButton != null) {
      if (hasSongLength) {
        this._listenButton.enable();
      } else {
        this._listenButton.disable();
      }
    }
  }
  getSongLength() {
    let musicController = this._catalogComponent?.soundManager?.musicController;
    let songInfo = musicController?.getSongInfo(this._previewSongId);
    return songInfo != null
      ? Math.floor(songInfo.length / 1e3)
      : (musicController?.requestSongInfoWithoutSamples(this._previewSongId), -1);
  }
  onSongInfoReceivedEvent = __name((event) => {
    if (event.id === this._previewSongId) {
      this.updateView();
    }
  }, "onSongInfoReceivedEvent");
  onOfficialSongIdMessageEvent = __name((event) => {
    let parser = event.getParser();
    if (parser.officialSongId === this._officialSongId) {
      this._previewSongId = parser.songId;
      this.updateView();
    }
  }, "onOfficialSongIdMessageEvent");
};
