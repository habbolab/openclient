var InfoStandSongDiskView = class extends InfoStandFurniView {
  static {
    __name(this, "InfoStandSongDiskView");
  }
  _songId = -1;
  constructor(widget, windowName) {
    super(widget, windowName);
  }
  update(roomWidgetFurniInfoUpdateEvent) {
    super.update(roomWidgetFurniInfoUpdateEvent);
    this._songId = this.getSongIdFromExtraParam(roomWidgetFurniInfoUpdateEvent.extraParam);
  }
  updateSongInfo(roomWidgetSongUpdateEvent) {
    if (
      roomWidgetSongUpdateEvent.type === RoomWidgetSongUpdateEvent.SONG_DATA_RECEIVED &&
      roomWidgetSongUpdateEvent.songId === this._songId
    ) {
      this.trackName = roomWidgetSongUpdateEvent.songName;
      this.authorName = roomWidgetSongUpdateEvent.songAuthor;
    }
  }
  createWindow(windowName) {
    let songdiskView = this._widget?.assets?.getAssetByName("songdisk_view");
    this._window = this._widget?.windowManager?.buildFromXML(songdiskView?.content);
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
  set trackName(trackName) {
    let trackNameText = this._infostandElementList
      ?.getListItemByName("trackname_container")
      ?.getChildByName("track_name_text");
    if (trackNameText != null) {
      trackNameText.text = trackName;
      trackNameText.visible = true;
      trackNameText.height = trackNameText.textHeight + 5;
      this.updateWindow();
    }
  }
  set authorName(authorName) {
    let trackCreatorText = this._infostandElementList
      ?.getListItemByName("creatorname_container")
      ?.getChildByName("track_creator_text");
    if (trackCreatorText != null) {
      trackCreatorText.text = authorName;
      trackCreatorText.visible = true;
      trackCreatorText.height = trackCreatorText.textHeight + 5;
      this.updateWindow();
    }
  }
  getSongIdFromExtraParam(extraParam) {
    if (extraParam != null) {
      let songIdText = extraParam.substr(
        RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_SONGDISK.length,
        extraParam.length,
      );
      return Number.parseInt(songIdText, 10);
    }
    return -1;
  }
};
