var PlayListEditorItem = class PlayListEditorItem {
  constructor(e, t, r, a) {
    this._widget = e;
    this._colorTransform = a;
    this.createWindow();
    this.setIconState(PlayListEditorItem.ICON_STATE_NORMAL);
    this.deselect();
    this.trackName = t;
    this.trackAuthor = r;
    this.diskColor = a;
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
    let e = this._window?.getChildByName("background");
    let t = this._window?.getChildByName("action_buttons");
    let r = this._window?.getChildByName("selected");
    if (e != null) {
      e.color = PlayListEditorItem.BG_COLOR_SELECTED;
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
      e.color = PlayListEditorItem.BG_COLOR_UNSELECTED;
    }
    if (t != null) {
      t.visible = false;
    }
    if (r != null) {
      r.visible = false;
    }
  }
  setIconState(e) {
    switch (e) {
      case PlayListEditorItem.ICON_STATE_NORMAL:
        this.diskColor = this._colorTransform;
        break;
      case PlayListEditorItem.ICON_STATE_PLAYING: {
        let r = this._widget.assets?.getAssetByName("icon_notes_small")?.content;
        if (r != null) {
          this.diskIconBitmap = r.clone();
        }
        break;
      }
    }
  }
  set diskColor(e) {
    let r = this._widget.assets?.getAssetByName("icon_cd_small")?.content;
    if (r == null) return;
    let a = r.clone();
    a.colorTransform(r.rect, e);
    this.diskIconBitmap = a;
  }
  set trackName(e) {
    let t = this._window?.getChildByName("song_title_text");
    if (t != null) {
      t.text = e;
    }
  }
  set trackAuthor(e) {
    let t = this._window?.getChildByName("song_author_text");
    if (t != null) {
      t.text = e;
    }
  }
  createWindow() {
    let e = this._widget.assets?.getAssetByName("playlisteditor_playlist_item");
    if (e?.content == null) throw new Error("Failed to construct window from XML!");
    this._window = this._widget.windowManager?.buildFromXML(e.content);
    if (this._window == null) throw new Error("Failed to construct window from XML!");
    let r = this._widget.assets?.getAssetByName("icon_arrow_left")?.content;
    if (r != null) {
      this.buttonRemoveBitmap = r;
    }
    this.assignAssetByNameToElement("jb_icon_disc", this._window.getChildByName("song_name_icon_bitmap"));
    this.assignAssetByNameToElement("jb_icon_composer", this._window.getChildByName("author_name_icon_bitmap"));
    let a = this._window.getChildByName("action_buttons");
    if (a != null) {
      a = a.getChildByName("button_border");
      if (a != null) {
        this._removeButton = a.getChildByName("button_remove_from_playlist");
      }
    }
  }
  set diskIconBitmap(e) {
    let t = this._window?.getChildByName("disk_image");
    if (t != null) {
      t.bitmap = e;
    }
  }
  set buttonRemoveBitmap(e) {
    let s = this._window
      ?.getChildByName("action_buttons")
      ?.getChildByName("button_border")
      ?.getChildByName("button_remove_from_playlist")
      ?.getChildByName("button_remove_from_playlist_image");
    if (s != null) {
      s.bitmap = e.clone();
      s.width = e.width;
      s.height = e.height;
    }
  }
  assignAssetByNameToElement(e, t) {
    let a = this._widget.assets?.getAssetByName(e)?.content;
    if (t != null && a != null) {
      t.bitmap = a.clone();
    }
  }
};
