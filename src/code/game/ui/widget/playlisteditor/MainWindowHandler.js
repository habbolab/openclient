var MainWindowHandler = class MainWindowHandler {
  constructor(e, t) {
    this._widget = e;
    this._musicController = t;
    let r = [
      PlayListEditorWidgetAssetsEnum.MY_MUSIC_TITLE_LOADABLE_ASSET,
      PlayListEditorWidgetAssetsEnum.PLAYLIST_TITLE_LOADABLE_ASSET,
      PlayListEditorWidgetAssetsEnum.PREVIEW_BACKGROUND_LOADABLE_ASSET,
      PlayListEditorWidgetAssetsEnum.GET_MORE_MUSIC_BACKGROUND_LOADABLE_ASSET,
      PlayListEditorWidgetAssetsEnum.ADD_SONGS_BACKGROUND_LOADABLE_ASSET,
    ];
    for (let a of r) {
      let s = this._widget.getImageGalleryAssetBitmap(a);
      if (s != null) {
        s.dispose();
      } else {
        this._widget.retrieveWidgetImage(a);
      }
    }
    this.createWindow();
    this._musicInventoryView = new MusicInventoryGridView(
      this._widget,
      this.getMusicInventoryGrid(),
      this._musicController,
    );
    this._playListEditorView = new PlayListEditorItemListView(this._widget, this.getPlayListEditorItemList());
    this._musicInventoryStatusView = new MusicInventoryStatusView(
      this._widget,
      this.getMusicInventoryStatusContainer(),
    );
    this._playListStatusView = new PlayListStatusView(this._widget, this.getPlayListStatusContainer());
    this.refreshLoadableAsset();
  }
  static {
    __name(this, "MainWindowHandler");
  }
  static SHOW_BUY_MORE_MUSIC_DISK_COUNT = 6;
  static MY_MUSIC_SHOW_SCROLLBAR_ITEM_COUNT_LIMIT = 9;
  static PLAYLIST_SHOW_SCROLLBAR_ITEM_COUNT_LIMIT = 5;
  _mainWindow = null;
  _myMusicBorder = null;
  _playlistBorder = null;
  _musicInventoryView = null;
  _playListEditorView = null;
  _musicInventoryStatusView = null;
  _playListStatusView = null;
  _musicInventoryScrollbar = null;
  _playlistScrollbar = null;
  get window() {
    return this._mainWindow;
  }
  get musicInventoryView() {
    return this._musicInventoryView;
  }
  get playListEditorView() {
    return this._playListEditorView;
  }
  destroy() {
    if (this._musicController != null) {
      this._musicController.stop(HabboMusicPrioritiesEnum.PRIORITY_SONG_PLAY);
    }
    this._musicController = null;
    this._musicInventoryView?.destroy();
    this._musicInventoryView = null;
    this._playListEditorView?.destroy();
    this._playListEditorView = null;
    this._playListStatusView?.destroy();
    this._playListStatusView = null;
    this._musicInventoryStatusView?.destroy();
    this._musicInventoryStatusView = null;
    this._mainWindow?.destroy();
    this._mainWindow = null;
    this._myMusicBorder = null;
    this._playlistBorder = null;
    this._musicInventoryScrollbar = null;
    this._playlistScrollbar = null;
  }
  hide() {
    if (this._mainWindow != null) {
      this._mainWindow.visible = false;
    }
    this._widget?.stopUserSong();
  }
  show() {
    this._musicController.requestUserSongDisks();
    let e = this._musicController.getRoomItemPlaylist();
    if (e != null) {
      e.requestPlayList();
      this.selectPlayListStatusViewByFurniPlayListState();
    }
    if (this._mainWindow != null) {
      this._mainWindow.visible = true;
    }
  }
  refreshLoadableAsset(e = "") {
    if (e === "" || e === PlayListEditorWidgetAssetsEnum.MY_MUSIC_TITLE_LOADABLE_ASSET) {
      this.assignWindowBitmapByAsset(
        this._myMusicBorder,
        "music_inventory_splash_image",
        PlayListEditorWidgetAssetsEnum.MY_MUSIC_TITLE_LOADABLE_ASSET,
      );
    }
    if (e === "" || e === PlayListEditorWidgetAssetsEnum.PLAYLIST_TITLE_LOADABLE_ASSET) {
      this.assignWindowBitmapByAsset(
        this._playlistBorder,
        "playlist_editor_splash_image",
        PlayListEditorWidgetAssetsEnum.PLAYLIST_TITLE_LOADABLE_ASSET,
      );
    }
    if (e === "" || e === PlayListEditorWidgetAssetsEnum.PREVIEW_BACKGROUND_LOADABLE_ASSET) {
      this._musicInventoryStatusView?.setPreviewPlayingBackgroundImage(
        this._widget.getImageGalleryAssetBitmap(PlayListEditorWidgetAssetsEnum.PREVIEW_BACKGROUND_LOADABLE_ASSET),
      );
    }
    if (e === "" || e === PlayListEditorWidgetAssetsEnum.GET_MORE_MUSIC_BACKGROUND_LOADABLE_ASSET) {
      this._musicInventoryStatusView?.setGetMoreMusicBackgroundImage(
        this._widget.getImageGalleryAssetBitmap(
          PlayListEditorWidgetAssetsEnum.GET_MORE_MUSIC_BACKGROUND_LOADABLE_ASSET,
        ),
      );
    }
    if (e === "" || e === PlayListEditorWidgetAssetsEnum.ADD_SONGS_BACKGROUND_LOADABLE_ASSET) {
      this._playListStatusView.addSongsBackgroundImage = this._widget.getImageGalleryAssetBitmap(
        PlayListEditorWidgetAssetsEnum.ADD_SONGS_BACKGROUND_LOADABLE_ASSET,
      );
    }
  }
  onPlayListUpdated() {
    this.updatePlaylistEditorView();
    this.selectPlayListStatusViewByFurniPlayListState();
    let e = this._musicController.getRoomItemPlaylist();
    if (e == null) return;
    let t = e.nowPlayingSongId;
    if (t !== -1) {
      let r = this._musicController.getSongInfo(t);
      this._playListStatusView.nowPlayingTrackName = r?.name ?? "";
      this._playListStatusView.nowPlayingAuthorName = r?.creator ?? "";
    }
    if (this._playlistScrollbar != null) {
      this._playlistScrollbar.visible = e.length > MainWindowHandler.PLAYLIST_SHOW_SCROLLBAR_ITEM_COUNT_LIMIT;
    }
  }
  onSongDiskInventoryReceived() {
    this._musicInventoryView?.refresh();
    this.selectMusicStatusViewByMusicState();
    if (this._musicInventoryScrollbar != null && this._musicInventoryView != null) {
      this._musicInventoryScrollbar.visible =
        this._musicInventoryView.itemCount > MainWindowHandler.MY_MUSIC_SHOW_SCROLLBAR_ITEM_COUNT_LIMIT;
    }
  }
  onNowPlayingChanged(e) {
    switch (e.type) {
      case RoomWidgetPlayListEditorNowPlayingEvent.NOW_PLAYING_SONG_CHANGED: {
        this.selectPlayListStatusViewByFurniPlayListState();
        this._playListEditorView?.setItemIndexPlaying(e.position);
        if (e.id !== -1) {
          let t = this._musicController.getSongInfo(e.id);
          this._playListStatusView.nowPlayingTrackName = t?.name ?? "";
          this._playListStatusView.nowPlayingAuthorName = t?.creator ?? "";
        }
        break;
      }
      case RoomWidgetPlayListEditorNowPlayingEvent.USER_PLAY_SONG: {
        this._musicInventoryView?.setPreviewIconToPause();
        let t = this._musicController.getSongInfo(e.id);
        this._musicInventoryStatusView.songName = t?.name ?? "";
        this._musicInventoryStatusView.songName = t?.name ?? "";
        this._musicInventoryStatusView.authorName = t?.creator ?? "";
        this.selectMusicStatusViewByMusicState();
        break;
      }
      case RoomWidgetPlayListEditorNowPlayingEvent.USER_STOP_SONG:
        this._musicInventoryView?.setPreviewIconToPlay();
        this.selectMusicStatusViewByMusicState();
        break;
    }
  }
  assignWindowBitmapByAsset(e, t, r) {
    let a = e?.getChildByName(t);
    let s = this._widget.getImageGalleryAssetBitmap(r);
    if (a != null && s != null) {
      a.bitmap = s;
      a.width = s.width;
      a.height = s.height;
    }
  }
  createWindow() {
    let e = this._widget.assets?.getAssetByName("playlisteditor_main_window");
    this._mainWindow = this._widget.windowManager?.buildFromXML(e?.content);
    if (this._mainWindow == null) throw new Error("Failed to construct window from XML!");
    this._mainWindow.position = new FlashPoint(80, 0);
    let t = this._mainWindow.getChildByName("content_area");
    if (t == null) throw new Error("Window is missing 'content_area' element");
    this._myMusicBorder = t.getChildByName("my_music_border");
    this._playlistBorder = t.getChildByName("playlist_border");
    if (this._myMusicBorder == null) throw new Error("Window content area is missing 'my_music_border' window element");
    if (this._playlistBorder == null)
      throw new Error("Window content area is missing 'playlist_border' window element");
    this._musicInventoryScrollbar = this._myMusicBorder.getChildByName("music_inventory_scrollbar");
    this._playlistScrollbar = this._playlistBorder.getChildByName("playlist_scrollbar");
    if (this._musicInventoryScrollbar == null)
      throw new Error("Window content area is missing 'music_inventory_scrollbar' window element");
    if (this._playlistScrollbar == null)
      throw new Error("Window content area is missing 'playlist_scrollbar' window element");
    this._mainWindow.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
  }
  getMusicInventoryGrid() {
    return this._myMusicBorder?.getChildByName("music_inventory_itemgrid");
  }
  getPlayListEditorItemList() {
    return this._playlistBorder?.getChildByName("playlist_editor_itemlist");
  }
  getMusicInventoryStatusContainer() {
    return this._myMusicBorder?.getChildByName("preview_play_container");
  }
  getPlayListStatusContainer() {
    return this._playlistBorder?.getChildByName("now_playing_container");
  }
  selectPlayListStatusViewByFurniPlayListState() {
    let e = this._musicController.getRoomItemPlaylist();
    if (e != null) {
      if (e.isPlaying) {
        this._playListStatusView?.selectView(PlayListStatusView.NOW_PLAYING);
      } else {
        if (e.length > 0) {
          this._playListStatusView?.selectView(PlayListStatusView.START_PLAYBACK);
        } else {
          this._playListStatusView?.selectView(PlayListStatusView.ADD_SONGS);
        }
      }
    }
  }
  selectMusicStatusViewByMusicState() {
    if (this.isPreviewPlaying()) {
      this._musicInventoryStatusView?.show();
      this._musicInventoryStatusView?.selectView(MusicInventoryStatusView.PREVIEW_PLAYING);
    } else {
      if (this._musicController.getSongDiskInventorySize() <= MainWindowHandler.SHOW_BUY_MORE_MUSIC_DISK_COUNT) {
        this._musicInventoryStatusView?.show();
        this._musicInventoryStatusView?.selectView(MusicInventoryStatusView.BUY_MORE);
      } else {
        this._musicInventoryStatusView?.hide();
      }
    }
  }
  updatePlaylistEditorView() {
    let e = this._musicController.getRoomItemPlaylist();
    let t = [];
    let r = -1;
    if (e != null) {
      for (let a = 0; a < e.length; a++) {
        let s = e.getEntry(a);
        if (s != null) {
          t.push(s);
        }
      }
      r = e.playPosition;
    }
    this._playListEditorView?.refresh(t, r);
  }
  onClose = __name((e) => {
    this.hide();
  }, "onClose");
  isPreviewPlaying() {
    return this._musicController.getSongIdPlayingAtPriority(HabboMusicPrioritiesEnum.PRIORITY_SONG_PLAY) !== -1;
  }
};
