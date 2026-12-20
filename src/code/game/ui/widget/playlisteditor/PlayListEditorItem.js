var PlayListEditorItem = class PlayListEditorItem {
  constructor(widget, trackName, trackAuthor, colorTransform) {
    this._widget = widget;
    this._colorTransform = colorTransform;
    this.createWindow();
    this.setIconState(PlayListEditorItem.ICON_STATE_NORMAL);
    this.deselect();
    this.trackName = trackName;
    this.trackAuthor = trackAuthor;
    this.diskColor = colorTransform;
  }
  static {
    __name(this, "PlayListEditorItem");
  }
  static ICON_STATE_NORMAL = "PLEI_ICON_STATE_NORMAL";
  static ICON_STATE_PLAYING = "PLEI_ICON_STATE_PLAYING";
  static BG_COLOR_SELECTED = 14283002;
  static BG_COLOR_UNSELECTED = 15856113;
  _window = null;
  _removeButton = null;
  get window() {
    return this._window;
  }
  get removeButton() {
    return this._removeButton;
  }
  select() {
    let background = this._window?.getChildByName("background");
    let actionButtons = this._window?.getChildByName("action_buttons");
    let selected = this._window?.getChildByName("selected");
    if (background != null) {
      background.color = PlayListEditorItem.BG_COLOR_SELECTED;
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
      background.color = PlayListEditorItem.BG_COLOR_UNSELECTED;
    }
    if (actionButtons != null) {
      actionButtons.visible = false;
    }
    if (selected != null) {
      selected.visible = false;
    }
  }
  setIconState(iconState) {
    switch (iconState) {
      case PlayListEditorItem.ICON_STATE_NORMAL:
        this.diskColor = this._colorTransform;
        break;
      case PlayListEditorItem.ICON_STATE_PLAYING: {
        let content = this._widget.assets?.getAssetByName("icon_notes_small")?.content;
        if (content != null) {
          this.diskIconBitmap = content.clone();
        }
        break;
      }
    }
  }
  set diskColor(colorTransform) {
    let content = this._widget.assets?.getAssetByName("icon_cd_small")?.content;
    if (content == null) return;
    let diskBitmap = content.clone();
    diskBitmap.colorTransform(content.rect, colorTransform);
    this.diskIconBitmap = diskBitmap;
  }
  set trackName(trackName) {
    let songTitleText = this._window?.getChildByName("song_title_text");
    if (songTitleText != null) {
      songTitleText.text = trackName;
    }
  }
  set trackAuthor(trackAuthor) {
    let songAuthorText = this._window?.getChildByName("song_author_text");
    if (songAuthorText != null) {
      songAuthorText.text = trackAuthor;
    }
  }
  createWindow() {
    let playlisteditorPlaylistItem = this._widget.assets?.getAssetByName("playlisteditor_playlist_item");
    if (playlisteditorPlaylistItem?.content == null) throw new Error("Failed to construct window from XML!");
    this._window = this._widget.windowManager?.buildFromXML(playlisteditorPlaylistItem.content);
    if (this._window == null) throw new Error("Failed to construct window from XML!");
    let content = this._widget.assets?.getAssetByName("icon_arrow_left")?.content;
    if (content != null) {
      this.buttonRemoveBitmap = content;
    }
    this.assignAssetByNameToElement("jb_icon_disc", this._window.getChildByName("song_name_icon_bitmap"));
    this.assignAssetByNameToElement("jb_icon_composer", this._window.getChildByName("author_name_icon_bitmap"));
    let buttonContainer = this._window.getChildByName("action_buttons");
    if (buttonContainer != null) {
      buttonContainer = buttonContainer.getChildByName("button_border");
      if (buttonContainer != null) {
        this._removeButton = buttonContainer.getChildByName("button_remove_from_playlist");
      }
    }
  }
  set diskIconBitmap(bitmapData) {
    let diskImage = this._window?.getChildByName("disk_image");
    if (diskImage != null) {
      diskImage.bitmap = bitmapData;
    }
  }
  set buttonRemoveBitmap(bitmapData) {
    let removeFromPlaylistImage = this._window
      ?.getChildByName("action_buttons")
      ?.getChildByName("button_border")
      ?.getChildByName("button_remove_from_playlist")
      ?.getChildByName("button_remove_from_playlist_image");
    if (removeFromPlaylistImage != null) {
      removeFromPlaylistImage.bitmap = bitmapData.clone();
      removeFromPlaylistImage.width = bitmapData.width;
      removeFromPlaylistImage.height = bitmapData.height;
    }
  }
  assignAssetByNameToElement(assetName, bitmapWrapperController) {
    let content = this._widget.assets?.getAssetByName(assetName)?.content;
    if (bitmapWrapperController != null && content != null) {
      bitmapWrapperController.bitmap = content.clone();
    }
  }
};
