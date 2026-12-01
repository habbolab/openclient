var InfoStandJukeboxView = class extends InfoStandFurniView {
  static {
    __name(this, "InfoStandJukeboxView");
  }
  _songId = -1;
  _songName = "";
  _songAuthor = "";
  constructor(e, t) {
    super(e, t);
  }
  updateSongInfo(e) {
    if (e.type === RoomWidgetSongUpdateEvent.SONG_PLAYING_CHANGED) {
      this._songId = e.songId;
    }
    if (e.songId === this._songId) {
      this._songName = e.songName;
      this._songAuthor = e.songAuthor;
      this.updateNowPlaying(this._songId >= 0);
    }
  }
  createWindow(e) {
    let t = this._widget?.assets?.getAssetByName("jukebox_view");
    this._window = this._widget?.windowManager?.buildFromXML(t?.content);
    if (this._window == null) throw new Error("Failed to construct window from XML!");
    this._border = this._window.getListItemByName("info_border");
    this._buttons = this._window.getListItemByName("button_list");
    this._infostandElementList = this._border?.findChildByName("infostand_element_list");
    this._window.name = e;
    this._widget?.mainContainer.addChild(this._window);
    this._border?.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    if (this._buttons != null)
      for (let s = 0; s < this._buttons.numListItems; s++)
        this._buttons.getListItemAt(s)?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    this._catalogButton = this._border?.findChildByTag("catalog") ?? null;
    this._catalogButton?.addEventListener(WindowMouseEvent.CLICK, this.onCatalogButtonClicked);
    this._rentButton = this._border?.findChildByName("rent_button") ?? null;
    this._rentButton?.addEventListener(WindowMouseEvent.CLICK, this.onRentButtonClicked);
    this._extendButton = this._border?.findChildByName("extend_button") ?? null;
    this._extendButton?.addEventListener(WindowMouseEvent.CLICK, this.onExtendButtonClicked);
    this._buyoutButton = this._border?.findChildByName("buyout_button") ?? null;
    this._buyoutButton?.addEventListener(WindowMouseEvent.CLICK, this.onBuyoutButtonClicked);
    this.setIconBitmapAsset("icon_disc", "jb_icon_disc");
    this.setIconBitmapAsset("icon_composer", "jb_icon_composer");
    let a = this._infostandElementList?.getListItemByName("owner_region");
    a?.addEventListener(WindowMouseEvent.CLICK, this.onOwnerRegion);
    a?.addEventListener(WindowMouseEvent.OVER, this.onOwnerRegion);
    a?.addEventListener(WindowMouseEvent.OUT, this.onOwnerRegion);
  }
  setIconBitmapAsset(e, t) {
    let r = this._border?.findChildByName(e);
    let s = this._widget?.assets?.getAssetByName(t)?.content;
    if (r != null && s != null) {
      r.bitmap = s.clone();
    }
  }
  set nowPlayingTrackName(e) {
    let r = this._infostandElementList?.getListItemByName("trackname_container")?.getChildByName("track_name_text");
    if (r != null) {
      r.text = e;
      r.visible = true;
      r.height = r.textHeight + 5;
    }
  }
  set nowPlayingAuthorName(e) {
    let r = this._infostandElementList
      ?.getListItemByName("creatorname_container")
      ?.getChildByName("track_creator_text");
    if (r != null) {
      r.text = e;
      r.visible = true;
      r.height = r.textHeight + 5;
    }
  }
  updateNowPlaying(e) {
    let t = this._infostandElementList?.getListItemByName("now_playing_text");
    if (t != null) {
      t.text = e
        ? (this._widget?.localizations?.getLocalization("infostand.jukebox.text.now.playing") ?? "")
        : (this._widget?.localizations?.getLocalization("infostand.jukebox.text.not.playing") ?? "");
    }
    if (e) {
      this.nowPlayingTrackName = this._songName;
      this.nowPlayingAuthorName = this._songAuthor;
    } else {
      this.nowPlayingTrackName = "";
      this.nowPlayingAuthorName = "";
    }
    this.updateWindow();
  }
};
