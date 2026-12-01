var MusicInventoryGridItem = class MusicInventoryGridItem {
  constructor(e, t, r, a, s) {
    this._widget = e;
    this._gridItemDiskId = t;
    this._songId = r;
    this.createWindow();
    this.deselect();
    if (a != null && s != null) {
      this.trackName = a;
      this.diskColor = s;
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
  update(e, t, r) {
    if (e === this._songId) {
      this.trackName = t;
      this.diskColor = r;
    }
  }
  destroy() {
    this._window?.destroy();
    this._window = null;
    this._toPlayListButton = null;
  }
  select() {
    let e = this._window?.getChildByName("background");
    let t = this._window?.getChildByName("action_buttons");
    let r = this._window?.getChildByName("selected");
    if (e != null) {
      e.color = MusicInventoryGridItem.BG_COLOR_SELECTED;
    }
    if (t != null) {
      t.visible = true;
    }
    if (r != null) {
      r.visible = true;
    }
  }
  deselect() {
    let e = this._window?.getChildByName("background");
    let t = this._window?.getChildByName("action_buttons");
    let r = this._window?.getChildByName("selected");
    if (e != null) {
      e.color = MusicInventoryGridItem.BG_COLOR_UNSELECTED;
    }
    if (t != null) {
      t.visible = false;
    }
    if (r != null) {
      r.visible = false;
    }
  }
  set diskColor(e) {
    let r = this._widget.assets?.getAssetByName("icon_cd_big")?.content;
    if (r == null) return;
    let a = r.clone();
    a.colorTransform(r.rect, e);
    this.diskIconBitmap = a;
  }
  set playButtonState(e) {
    let t = "icon_play";
    if (e === MusicInventoryGridItem.BUTTON_STATE_PAUSE) {
      t = "icon_pause";
    } else {
      if (e === MusicInventoryGridItem.BUTTON_STATE_DOWNLOAD) {
        t = "icon_download";
      }
    }
    let a = this._widget.assets?.getAssetByName(t)?.content;
    if (a != null) {
      this.buttonPlayPauseBitmap = a;
    }
    this._playButtonState = e;
  }
  set trackName(e) {
    let t = this._window?.getChildByName("song_title_text");
    if (t != null) {
      t.text = e;
    }
  }
  createWindow() {
    let e = this._widget.assets?.getAssetByName("playlisteditor_music_inventory_item");
    if (e?.content == null) throw new Error("Failed to construct window from XML!");
    this._window = this._widget.windowManager?.buildFromXML(e.content);
    if (this._window == null) throw new Error("Failed to construct window from XML!");
    let t = this._window.getChildByName("action_buttons");
    if (t != null) {
      this._toPlayListButton = t.getChildByName("button_to_playlist");
    }
    this.assignAssetByNameToElement("title_fader", this._window.getChildByName("title_fader_bitmap"));
    let a = this._widget.assets?.getAssetByName("icon_arrow")?.content;
    if (a != null) {
      this.buttonToPlaylistBitmap = a;
    }
    this.playButtonState = MusicInventoryGridItem.BUTTON_STATE_PLAY;
  }
  set diskIconBitmap(e) {
    let t = this._window?.getChildByName("disk_image");
    if (t != null) {
      t.bitmap = e;
    }
  }
  set buttonToPlaylistBitmap(e) {
    this.assignBitmapDataToButton("button_to_playlist", "image_button_to_playlist", e);
  }
  set buttonPlayPauseBitmap(e) {
    this.assignBitmapDataToButton("button_play_pause", "image_button_play_pause", e);
  }
  assignBitmapDataToButton(e, t, r) {
    let o = this._window?.getChildByName("action_buttons")?.getChildByName(e)?.getChildByName(t);
    if (o != null) {
      o.bitmap = r.clone();
      o.width = r.width;
      o.height = r.height;
    }
  }
  assignAssetByNameToElement(e, t) {
    let a = this._widget.assets?.getAssetByName(e)?.content;
    if (t != null && a != null) {
      t.bitmap = a.clone();
    }
  }
};
