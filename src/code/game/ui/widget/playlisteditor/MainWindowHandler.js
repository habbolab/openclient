var MainWindowHandler = class MainWindowHandler {
  constructor(widget, musicController) {
    this._widget = widget;
    this._musicController = musicController;
    let loadableAssets = [
      PlayListEditorWidgetAssetsEnum.MY_MUSIC_TITLE_LOADABLE_ASSET,
      PlayListEditorWidgetAssetsEnum.PLAYLIST_TITLE_LOADABLE_ASSET,
      PlayListEditorWidgetAssetsEnum.PREVIEW_BACKGROUND_LOADABLE_ASSET,
      PlayListEditorWidgetAssetsEnum.GET_MORE_MUSIC_BACKGROUND_LOADABLE_ASSET,
      PlayListEditorWidgetAssetsEnum.ADD_SONGS_BACKGROUND_LOADABLE_ASSET,
    ];
    for (let assetName of loadableAssets) {
      let imageGalleryAssetBitmap = this._widget.getImageGalleryAssetBitmap(assetName);
      if (imageGalleryAssetBitmap != null) {
        imageGalleryAssetBitmap.dispose();
      } else {
        this._widget.retrieveWidgetImage(assetName);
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
    let roomItemPlaylist = this._musicController.getRoomItemPlaylist();
    if (roomItemPlaylist != null) {
      roomItemPlaylist.requestPlayList();
      this.selectPlayListStatusViewByFurniPlayListState();
    }
    if (this._mainWindow != null) {
      this._mainWindow.visible = true;
    }
  }
  refreshLoadableAsset(assetName = "") {
    if (assetName === "" || assetName === PlayListEditorWidgetAssetsEnum.MY_MUSIC_TITLE_LOADABLE_ASSET) {
      this.assignWindowBitmapByAsset(
        this._myMusicBorder,
        "music_inventory_splash_image",
        PlayListEditorWidgetAssetsEnum.MY_MUSIC_TITLE_LOADABLE_ASSET,
      );
    }
    if (assetName === "" || assetName === PlayListEditorWidgetAssetsEnum.PLAYLIST_TITLE_LOADABLE_ASSET) {
      this.assignWindowBitmapByAsset(
        this._playlistBorder,
        "playlist_editor_splash_image",
        PlayListEditorWidgetAssetsEnum.PLAYLIST_TITLE_LOADABLE_ASSET,
      );
    }
    if (assetName === "" || assetName === PlayListEditorWidgetAssetsEnum.PREVIEW_BACKGROUND_LOADABLE_ASSET) {
      this._musicInventoryStatusView?.setPreviewPlayingBackgroundImage(
        this._widget.getImageGalleryAssetBitmap(PlayListEditorWidgetAssetsEnum.PREVIEW_BACKGROUND_LOADABLE_ASSET),
      );
    }
    if (assetName === "" || assetName === PlayListEditorWidgetAssetsEnum.GET_MORE_MUSIC_BACKGROUND_LOADABLE_ASSET) {
      this._musicInventoryStatusView?.setGetMoreMusicBackgroundImage(
        this._widget.getImageGalleryAssetBitmap(
          PlayListEditorWidgetAssetsEnum.GET_MORE_MUSIC_BACKGROUND_LOADABLE_ASSET,
        ),
      );
    }
    if (assetName === "" || assetName === PlayListEditorWidgetAssetsEnum.ADD_SONGS_BACKGROUND_LOADABLE_ASSET) {
      this._playListStatusView.addSongsBackgroundImage = this._widget.getImageGalleryAssetBitmap(
        PlayListEditorWidgetAssetsEnum.ADD_SONGS_BACKGROUND_LOADABLE_ASSET,
      );
    }
  }
  onPlayListUpdated() {
    this.updatePlaylistEditorView();
    this.selectPlayListStatusViewByFurniPlayListState();
    let roomItemPlaylist = this._musicController.getRoomItemPlaylist();
    if (roomItemPlaylist == null) return;
    let nowPlayingSongId = roomItemPlaylist.nowPlayingSongId;
    if (nowPlayingSongId !== -1) {
      let songInfo = this._musicController.getSongInfo(nowPlayingSongId);
      this._playListStatusView.nowPlayingTrackName = songInfo?.name ?? "";
      this._playListStatusView.nowPlayingAuthorName = songInfo?.creator ?? "";
    }
    if (this._playlistScrollbar != null) {
      this._playlistScrollbar.visible =
        roomItemPlaylist.length > MainWindowHandler.PLAYLIST_SHOW_SCROLLBAR_ITEM_COUNT_LIMIT;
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
  onNowPlayingChanged(roomWidgetPlayListEditorNowPlayingEvent) {
    switch (roomWidgetPlayListEditorNowPlayingEvent.type) {
      case RoomWidgetPlayListEditorNowPlayingEvent.NOW_PLAYING_SONG_CHANGED: {
        this.selectPlayListStatusViewByFurniPlayListState();
        this._playListEditorView?.setItemIndexPlaying(roomWidgetPlayListEditorNowPlayingEvent.position);
        if (roomWidgetPlayListEditorNowPlayingEvent.id !== -1) {
          let songInfo = this._musicController.getSongInfo(roomWidgetPlayListEditorNowPlayingEvent.id);
          this._playListStatusView.nowPlayingTrackName = songInfo?.name ?? "";
          this._playListStatusView.nowPlayingAuthorName = songInfo?.creator ?? "";
        }
        break;
      }
      case RoomWidgetPlayListEditorNowPlayingEvent.USER_PLAY_SONG: {
        this._musicInventoryView?.setPreviewIconToPause();
        let songInfo = this._musicController.getSongInfo(roomWidgetPlayListEditorNowPlayingEvent.id);
        this._musicInventoryStatusView.songName = songInfo?.name ?? "";
        this._musicInventoryStatusView.songName = songInfo?.name ?? "";
        this._musicInventoryStatusView.authorName = songInfo?.creator ?? "";
        this.selectMusicStatusViewByMusicState();
        break;
      }
      case RoomWidgetPlayListEditorNowPlayingEvent.USER_STOP_SONG:
        this._musicInventoryView?.setPreviewIconToPlay();
        this.selectMusicStatusViewByMusicState();
        break;
    }
  }
  assignWindowBitmapByAsset(border, childName, assetName) {
    let childByName = border?.getChildByName(childName);
    let imageGalleryAssetBitmap = this._widget.getImageGalleryAssetBitmap(assetName);
    if (childByName != null && imageGalleryAssetBitmap != null) {
      childByName.bitmap = imageGalleryAssetBitmap;
      childByName.width = imageGalleryAssetBitmap.width;
      childByName.height = imageGalleryAssetBitmap.height;
    }
  }
  createWindow() {
    let playlisteditorMainWindow = this._widget.assets?.getAssetByName("playlisteditor_main_window");
    this._mainWindow = this._widget.windowManager?.buildFromXML(playlisteditorMainWindow?.content);
    if (this._mainWindow == null) throw new Error("Failed to construct window from XML!");
    this._mainWindow.position = new FlashPoint(80, 0);
    let contentArea = this._mainWindow.getChildByName("content_area");
    if (contentArea == null) throw new Error("Window is missing 'content_area' element");
    this._myMusicBorder = contentArea.getChildByName("my_music_border");
    this._playlistBorder = contentArea.getChildByName("playlist_border");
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
    let roomItemPlaylist = this._musicController.getRoomItemPlaylist();
    if (roomItemPlaylist != null) {
      if (roomItemPlaylist.isPlaying) {
        this._playListStatusView?.selectView(PlayListStatusView.NOW_PLAYING);
      } else {
        if (roomItemPlaylist.length > 0) {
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
    let roomItemPlaylist = this._musicController.getRoomItemPlaylist();
    let entries = [];
    let playPosition = -1;
    if (roomItemPlaylist != null) {
      for (let i = 0; i < roomItemPlaylist.length; i++) {
        let entry = roomItemPlaylist.getEntry(i);
        if (entry != null) {
          entries.push(entry);
        }
      }
      playPosition = roomItemPlaylist.playPosition;
    }
    this._playListEditorView?.refresh(entries, playPosition);
  }
  onClose = __name((event) => {
    this.hide();
  }, "onClose");
  isPreviewPlaying() {
    return this._musicController.getSongIdPlayingAtPriority(HabboMusicPrioritiesEnum.PRIORITY_SONG_PLAY) !== -1;
  }
};
