var MusicInventoryGridItem = class MusicInventoryGridItem {
  constructor(widget, gridItemDiskId, songId, trackName, diskColor) {
    this._widget = widget;
    this._gridItemDiskId = gridItemDiskId;
    this._songId = songId;
    this.createWindow();
    this.deselect();
    if (trackName != null && diskColor != null) {
      this.trackName = trackName;
      this.diskColor = diskColor;
    }
  }
  static {
    __name(this, "MusicInventoryGridItem");
  }
  static BUTTON_STATE_PLAY = 0;
  static BUTTON_STATE_PAUSE = 1;
  static BUTTON_STATE_DOWNLOAD = 2;
  static BG_COLOR_SELECTED = 14612159;
  static BG_COLOR_UNSELECTED = 15856113;
  _window = null;
  _toPlayListButton = null;
  _playButtonState = MusicInventoryGridItem.BUTTON_STATE_PLAY;
  get window() {
    return this._window;
  }
  get diskId() {
    return this._gridItemDiskId;
  }
  get songId() {
    return this._songId;
  }
  get toPlayListButton() {
    return this._toPlayListButton;
  }
  get playButtonState() {
    return this._playButtonState;
  }
  update(songId, trackName, diskColor) {
    if (songId === this._songId) {
      this.trackName = trackName;
      this.diskColor = diskColor;
    }
  }
  destroy() {
    this._window?.destroy();
    this._window = null;
    this._toPlayListButton = null;
  }
  select() {
    let background = this._window?.getChildByName("background");
    let actionButtons = this._window?.getChildByName("action_buttons");
    let selected = this._window?.getChildByName("selected");
    if (background != null) {
      background.color = MusicInventoryGridItem.BG_COLOR_SELECTED;
    }
    if (actionButtons != null) {
      actionButtons.visible = true;
    }
    if (selected != null) {
      selected.visible = true;
    }
  }
  deselect() {
    let background = this._window?.getChildByName("background");
    let actionButtons = this._window?.getChildByName("action_buttons");
    let selected = this._window?.getChildByName("selected");
    if (background != null) {
      background.color = MusicInventoryGridItem.BG_COLOR_UNSELECTED;
    }
    if (actionButtons != null) {
      actionButtons.visible = false;
    }
    if (selected != null) {
      selected.visible = false;
    }
  }
  set diskColor(colorTransform) {
    let content = this._widget.assets?.getAssetByName("icon_cd_big")?.content;
    if (content == null) return;
    let diskBitmap = content.clone();
    diskBitmap.colorTransform(content.rect, colorTransform);
    this.diskIconBitmap = diskBitmap;
  }
  set playButtonState(playButtonState) {
    let assetName = "icon_play";
    if (playButtonState === MusicInventoryGridItem.BUTTON_STATE_PAUSE) {
      assetName = "icon_pause";
    } else {
      if (playButtonState === MusicInventoryGridItem.BUTTON_STATE_DOWNLOAD) {
        assetName = "icon_download";
      }
    }
    let content = this._widget.assets?.getAssetByName(assetName)?.content;
    if (content != null) {
      this.buttonPlayPauseBitmap = content;
    }
    this._playButtonState = playButtonState;
  }
  set trackName(trackName) {
    let songTitleText = this._window?.getChildByName("song_title_text");
    if (songTitleText != null) {
      songTitleText.text = trackName;
    }
  }
  createWindow() {
    let playlisteditorMusicInventoryItem = this._widget.assets?.getAssetByName("playlisteditor_music_inventory_item");
    if (playlisteditorMusicInventoryItem?.content == null) throw new Error("Failed to construct window from XML!");
    this._window = this._widget.windowManager?.buildFromXML(playlisteditorMusicInventoryItem.content);
    if (this._window == null) throw new Error("Failed to construct window from XML!");
    let actionButtons = this._window.getChildByName("action_buttons");
    if (actionButtons != null) {
      this._toPlayListButton = actionButtons.getChildByName("button_to_playlist");
    }
    this.assignAssetByNameToElement("title_fader", this._window.getChildByName("title_fader_bitmap"));
    let content = this._widget.assets?.getAssetByName("icon_arrow")?.content;
    if (content != null) {
      this.buttonToPlaylistBitmap = content;
    }
    this.playButtonState = MusicInventoryGridItem.BUTTON_STATE_PLAY;
  }
  set diskIconBitmap(bitmapData) {
    let diskImage = this._window?.getChildByName("disk_image");
    if (diskImage != null) {
      diskImage.bitmap = bitmapData;
    }
  }
  set buttonToPlaylistBitmap(bitmapData) {
    this.assignBitmapDataToButton("button_to_playlist", "image_button_to_playlist", bitmapData);
  }
  set buttonPlayPauseBitmap(bitmapData) {
    this.assignBitmapDataToButton("button_play_pause", "image_button_play_pause", bitmapData);
  }
  assignBitmapDataToButton(buttonName, imageName, bitmapData) {
    let childByName = this._window
      ?.getChildByName("action_buttons")
      ?.getChildByName(buttonName)
      ?.getChildByName(imageName);
    if (childByName != null) {
      childByName.bitmap = bitmapData.clone();
      childByName.width = bitmapData.width;
      childByName.height = bitmapData.height;
    }
  }
  assignAssetByNameToElement(assetName, bitmapWrapperController) {
    let content = this._widget.assets?.getAssetByName(assetName)?.content;
    if (bitmapWrapperController != null && content != null) {
      bitmapWrapperController.bitmap = content.clone();
    }
  }
};
