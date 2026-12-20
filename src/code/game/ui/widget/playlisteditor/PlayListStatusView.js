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
    for (let subWindow of this._windows.getValues()) subWindow.destroy();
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
  set nowPlayingTrackName(trackName) {
    if (this._currentView !== PlayListStatusView.NOW_PLAYING) return;
    let nowPlayingTrackName = (this._windows.getValue(this._currentView) ?? null)?.getChildByName(
      "now_playing_track_name",
    );
    if (nowPlayingTrackName != null) {
      nowPlayingTrackName.text = trackName;
    }
  }
  set nowPlayingAuthorName(authorName) {
    if (this._currentView !== PlayListStatusView.NOW_PLAYING) return;
    let nowPlayingAuthorName = (this._windows.getValue(this._currentView) ?? null)?.getChildByName(
      "now_playing_author_name",
    );
    if (nowPlayingAuthorName != null) {
      nowPlayingAuthorName.text = authorName;
    }
  }
  set addSongsBackgroundImage(bitmapData) {
    if (bitmapData == null) return;
    let backgroundImage = (this._windows.getValue(PlayListStatusView.ADD_SONGS) ?? null)?.getChildByName(
      "background_image",
    );
    if (backgroundImage != null) {
      backgroundImage.bitmap = bitmapData.clone();
      backgroundImage.width = bitmapData.width;
      backgroundImage.height = bitmapData.height;
    }
  }
  createWindows() {
    let asset = this._widget.assets?.getAssetByName("playlisteditor_playlist_subwindow_add_songs");
    let subWindow = this._widget.windowManager?.buildFromXML(asset?.content);
    if (subWindow != null) {
      this._windows.add(PlayListStatusView.ADD_SONGS, subWindow);
    }
    asset = this._widget.assets?.getAssetByName("playlisteditor_playlist_subwindow_play_now");
    subWindow = this._widget.windowManager?.buildFromXML(asset?.content);
    if (subWindow != null) {
      this._windows.add(PlayListStatusView.START_PLAYBACK, subWindow);
      subWindow.getChildByName("play_now_button")?.addEventListener(WindowMouseEvent.CLICK, this.onPlayPauseClicked);
    }
    asset = this._widget.assets?.getAssetByName("playlisteditor_playlist_subwindow_nowplaying");
    subWindow = this._widget.windowManager?.buildFromXML(asset?.content);
    if (subWindow != null) {
      this._windows.add(PlayListStatusView.NOW_PLAYING, subWindow);
      let buttonPause = subWindow.getChildByName("button_pause");
      buttonPause?.addEventListener(WindowMouseEvent.CLICK, this.onPlayPauseClicked);
      this.assignAssetToElement("icon_pause_large", buttonPause?.getChildByName("pause_image"));
      this.assignAssetToElement("jb_icon_disc", subWindow.getChildByName("song_name_icon_bitmap"));
      this.assignAssetToElement("jb_icon_composer", subWindow.getChildByName("author_name_icon_bitmap"));
    }
  }
  assignAssetToElement(assetName, bitmapWrapperController) {
    let content = this._widget.assets?.getAssetByName(assetName)?.content;
    if (bitmapWrapperController != null && content != null) {
      bitmapWrapperController.bitmap = content.clone();
    }
  }
  onPlayPauseClicked = __name((event) => {
    this._widget.sendTogglePlayPauseStateMessage();
  }, "onPlayPauseClicked");
};
