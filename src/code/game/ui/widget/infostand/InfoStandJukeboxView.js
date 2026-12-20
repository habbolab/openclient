var InfoStandJukeboxView = class extends InfoStandFurniView {
  static {
    __name(this, "InfoStandJukeboxView");
  }
  _songId = -1;
  _songName = "";
  _songAuthor = "";
  constructor(widget, windowName) {
    super(widget, windowName);
  }
  updateSongInfo(roomWidgetSongUpdateEvent) {
    if (roomWidgetSongUpdateEvent.type === RoomWidgetSongUpdateEvent.SONG_PLAYING_CHANGED) {
      this._songId = roomWidgetSongUpdateEvent.songId;
    }
    if (roomWidgetSongUpdateEvent.songId === this._songId) {
      this._songName = roomWidgetSongUpdateEvent.songName;
      this._songAuthor = roomWidgetSongUpdateEvent.songAuthor;
      this.updateNowPlaying(this._songId >= 0);
    }
  }
  createWindow(windowName) {
    let jukeboxView = this._widget?.assets?.getAssetByName("jukebox_view");
    this._window = this._widget?.windowManager?.buildFromXML(jukeboxView?.content);
    if (this._window == null) throw new Error("Failed to construct window from XML!");
    this._border = this._window.getListItemByName("info_border");
    this._buttons = this._window.getListItemByName("button_list");
    this._infostandElementList = this._border?.findChildByName("infostand_element_list");
    this._window.name = windowName;
    this._widget?.mainContainer.addChild(this._window);
    this._border?.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    if (this._buttons != null)
      for (let i = 0; i < this._buttons.numListItems; i++)
        this._buttons.getListItemAt(i)?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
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
    let ownerRegion = this._infostandElementList?.getListItemByName("owner_region");
    ownerRegion?.addEventListener(WindowMouseEvent.CLICK, this.onOwnerRegion);
    ownerRegion?.addEventListener(WindowMouseEvent.OVER, this.onOwnerRegion);
    ownerRegion?.addEventListener(WindowMouseEvent.OUT, this.onOwnerRegion);
  }
  setIconBitmapAsset(elementName, assetName) {
    let childByName = this._border?.findChildByName(elementName);
    let content = this._widget?.assets?.getAssetByName(assetName)?.content;
    if (childByName != null && content != null) {
      childByName.bitmap = content.clone();
    }
  }
  set nowPlayingTrackName(trackName) {
    let trackNameText = this._infostandElementList
      ?.getListItemByName("trackname_container")
      ?.getChildByName("track_name_text");
    if (trackNameText != null) {
      trackNameText.text = trackName;
      trackNameText.visible = true;
      trackNameText.height = trackNameText.textHeight + 5;
    }
  }
  set nowPlayingAuthorName(authorName) {
    let trackCreatorText = this._infostandElementList
      ?.getListItemByName("creatorname_container")
      ?.getChildByName("track_creator_text");
    if (trackCreatorText != null) {
      trackCreatorText.text = authorName;
      trackCreatorText.visible = true;
      trackCreatorText.height = trackCreatorText.textHeight + 5;
    }
  }
  updateNowPlaying(isPlaying) {
    let nowPlayingText = this._infostandElementList?.getListItemByName("now_playing_text");
    if (nowPlayingText != null) {
      nowPlayingText.text = isPlaying
        ? (this._widget?.localizations?.getLocalization("infostand.jukebox.text.now.playing") ?? "")
        : (this._widget?.localizations?.getLocalization("infostand.jukebox.text.not.playing") ?? "");
    }
    if (isPlaying) {
      this.nowPlayingTrackName = this._songName;
      this.nowPlayingAuthorName = this._songAuthor;
    } else {
      this.nowPlayingTrackName = "";
      this.nowPlayingAuthorName = "";
    }
    this.updateWindow();
  }
};
