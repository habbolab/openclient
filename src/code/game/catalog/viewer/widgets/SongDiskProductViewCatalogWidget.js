var SongDiskProductViewCatalogWidget = class extends ProductViewCatalogWidget {
  constructor(t, r) {
    super(t, r);
    this._catalogComponent = r;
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
  onClickPlay = __name((t) => {
    let r = this._catalogComponent?.soundManager?.musicController;
    if (r != null) {
      this.forceNoFadeoutOnPlayingSong(HabboMusicPrioritiesEnum.PRIORITY_ROOM_PLAYLIST);
      this.forceNoFadeoutOnPlayingSong(HabboMusicPrioritiesEnum.PRIORITY_PURCHASE_PREVIEW);
      r.playSong(this._previewSongId, HabboMusicPrioritiesEnum.PRIORITY_PURCHASE_PREVIEW, 15, 40, 0.5, 2);
    }
  }, "onClickPlay");
  forceNoFadeoutOnPlayingSong(t) {
    let r = this._catalogComponent?.soundManager?.musicController;
    let a = r?.getSongIdPlayingAtPriority(t) ?? -1;
    if (a === -1) return;
    let s = r?.getSongInfo(a);
    if (s?.soundObject != null) {
      s.soundObject.fadeOutSeconds = 0;
    }
  }
  onSelectProduct = __name((t) => {
    if (t.offer == null) return;
    let r = t.offer.product;
    if (r != null && r.extraParam.length > 0) {
      this._previewSongId = Number.parseInt(r.extraParam) | 0;
      if (this._previewSongId === 0) {
        this._officialSongId = r.extraParam;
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
    let t = false;
    let r = this.getSongLength();
    if (r >= 0) {
      let a = `${Math.floor(r / 60)}`;
      let s = r % 60;
      let o = s < 10 ? `0${s}` : `${s}`;
      this._catalogComponent?.localization?.registerParameter("catalog.song.length", "min", a);
      let d = this._catalogComponent?.localization?.registerParameter("catalog.song.length", "sec", o) ?? "";
      t = true;
      if (this._songLengthText != null) {
        this._songLengthText.caption = d;
      }
    } else if (this._songLengthText != null) {
      this._songLengthText.caption = "";
    }
    if (this._listenButton != null) {
      if (t) {
        this._listenButton.enable();
      } else {
        this._listenButton.disable();
      }
    }
  }
  getSongLength() {
    let t = this._catalogComponent?.soundManager?.musicController;
    let r = t?.getSongInfo(this._previewSongId);
    return r != null ? Math.floor(r.length / 1e3) : (t?.requestSongInfoWithoutSamples(this._previewSongId), -1);
  }
  onSongInfoReceivedEvent = __name((t) => {
    if (t.id === this._previewSongId) {
      this.updateView();
    }
  }, "onSongInfoReceivedEvent");
  onOfficialSongIdMessageEvent = __name((t) => {
    let r = t.getParser();
    if (r.officialSongId === this._officialSongId) {
      this._previewSongId = r.songId;
      this.updateView();
    }
  }, "onOfficialSongIdMessageEvent");
};
