var PlayListStatusView = class PlayListStatusView {
  constructor(widget, container) {
    this._widget = widget;
    this._container = container;
    this.createWindows();
  }
  static {
    __name(this, "PlayListStatusView");
  }
  static ADD_SONGS = "PLSV_ADD_SONGS";
  static START_PLAYBACK = "PLSV_START_PLAYBACK";
  static NOW_PLAYING = "PLSV_NOW_PLAYING";
  _windows = new HabboMap();
  _currentView = "";
  destroy() {
    for (let e of this._windows.getValues()) e.destroy();
    this._windows.dispose();
  }
  selectView(currentView) {
    if (this._container.numChildren > 0) {
      this._container.removeChildAt(0);
    }
    let value = this._windows.getValue(currentView) ?? null;
    if (value != null) {
      this._container.addChildAt(value, 0);
      this._currentView = currentView;
    }
  }
  set nowPlayingTrackName(e) {
    if (this._currentView !== PlayListStatusView.NOW_PLAYING) return;
    let childByName = (this._windows.getValue(this._currentView) ?? null)?.getChildByName("now_playing_track_name");
    if (childByName != null) {
      childByName.text = e;
    }
  }
  set nowPlayingAuthorName(e) {
    if (this._currentView !== PlayListStatusView.NOW_PLAYING) return;
    let childByName = (this._windows.getValue(this._currentView) ?? null)?.getChildByName("now_playing_author_name");
    if (childByName != null) {
      childByName.text = e;
    }
  }
  set addSongsBackgroundImage(bitmapData) {
    if (bitmapData == null) return;
    let childByName = (this._windows.getValue(PlayListStatusView.ADD_SONGS) ?? null)?.getChildByName(
      "background_image",
    );
    if (childByName != null) {
      childByName.bitmap = bitmapData.clone();
      childByName.width = bitmapData.width;
      childByName.height = bitmapData.height;
    }
  }
  createWindows() {
    let e = this._widget.assets?.getAssetByName("playlisteditor_playlist_subwindow_add_songs");
    let t = this._widget.windowManager?.buildFromXML(e?.content);
    if (t != null) {
      this._windows.add(PlayListStatusView.ADD_SONGS, t);
    }
    e = this._widget.assets?.getAssetByName("playlisteditor_playlist_subwindow_play_now");
    t = this._widget.windowManager?.buildFromXML(e?.content);
    if (t != null) {
      this._windows.add(PlayListStatusView.START_PLAYBACK, t);
      t.getChildByName("play_now_button")?.addEventListener(WindowMouseEvent.CLICK, this.onPlayPauseClicked);
    }
    e = this._widget.assets?.getAssetByName("playlisteditor_playlist_subwindow_nowplaying");
    t = this._widget.windowManager?.buildFromXML(e?.content);
    if (t != null) {
      this._windows.add(PlayListStatusView.NOW_PLAYING, t);
      let childByName = t.getChildByName("button_pause");
      childByName?.addEventListener(WindowMouseEvent.CLICK, this.onPlayPauseClicked);
      this.assignAssetToElement("icon_pause_large", childByName?.getChildByName("pause_image"));
      this.assignAssetToElement("jb_icon_disc", t.getChildByName("song_name_icon_bitmap"));
      this.assignAssetToElement("jb_icon_composer", t.getChildByName("author_name_icon_bitmap"));
    }
  }
  assignAssetToElement(e, bitmapWrapperController) {
    let content = this._widget.assets?.getAssetByName(e)?.content;
    if (bitmapWrapperController != null && content != null) {
      bitmapWrapperController.bitmap = content.clone();
    }
  }
  onPlayPauseClicked = __name((e) => {
    this._widget.sendTogglePlayPauseStateMessage();
  }, "onPlayPauseClicked");
};
