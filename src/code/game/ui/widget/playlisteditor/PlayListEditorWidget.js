var PlayListEditorWidget = class PlayListEditorWidget extends RoomWidgetBase {
  constructor(
    roomWidgetHandler,
    windowManagerComponent,
    soundManager,
    assetLibraryCollection = null,
    localizationManager = null,
    configuration = null,
    catalog = null,
  ) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this._soundManager = soundManager;
    this._configuration = configuration;
    this._catalog = catalog;
  }
  static {
    __name(this, "PlayListEditorWidget");
  }
  static DISK_COLOR_RED_MIN = 130;
  static DISK_COLOR_RED_RANGE = 100;
  static DISK_COLOR_GREEN_MIN = 130;
  static DISK_COLOR_GREEN_RANGE = 100;
  static DISK_COLOR_BLUE_MIN = 130;
  static DISK_COLOR_BLUE_RANGE = 100;
  _mainWindow = null;
  _furniId = 0;
  dispose() {
    if (!this.disposed) {
      this._mainWindow?.destroy();
      this._mainWindow = null;
      this._soundManager = null;
      super.dispose();
    }
  }
  get mainWindow() {
    return this._mainWindow?.window ?? null;
  }
  get mainWindowHandler() {
    return this._mainWindow;
  }
  registerUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.addEventListener?.(
        RoomWidgetPlayListEditorEvent.SHOW_PLAYLIST_EDITOR,
        this.onShowPlayListEditorEvent,
      );
      eventDispatcher.addEventListener?.(
        RoomWidgetPlayListEditorEvent.HIDE_PLAYLIST_EDITOR,
        this.onHidePlayListEditorEvent,
      );
      eventDispatcher.addEventListener?.(RoomWidgetPlayListEditorEvent.INVENTORY_UPDATED, this.onInventoryUpdatedEvent);
      eventDispatcher.addEventListener?.(
        RoomWidgetPlayListEditorEvent.SONG_DISK_INVENTORY_UPDATED,
        this.onSongDiskInventoryUpdatedEvent,
      );
      eventDispatcher.addEventListener?.(RoomWidgetPlayListEditorEvent.PLAY_LIST_UPDATED, this.onPlayListUpdatedEvent);
      eventDispatcher.addEventListener?.(RoomWidgetPlayListEditorEvent.PLAY_LIST_FULL, this.onPlayListFullEvent);
      eventDispatcher.addEventListener?.(
        RoomWidgetPlayListEditorNowPlayingEvent.NOW_PLAYING_SONG_CHANGED,
        this.onNowPlayingChangedEvent,
      );
      eventDispatcher.addEventListener?.(
        RoomWidgetPlayListEditorNowPlayingEvent.USER_PLAY_SONG,
        this.onNowPlayingChangedEvent,
      );
      eventDispatcher.addEventListener?.(
        RoomWidgetPlayListEditorNowPlayingEvent.USER_STOP_SONG,
        this.onNowPlayingChangedEvent,
      );
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.removeEventListener?.(
        RoomWidgetPlayListEditorEvent.SHOW_PLAYLIST_EDITOR,
        this.onShowPlayListEditorEvent,
      );
      eventDispatcher.removeEventListener?.(
        RoomWidgetPlayListEditorEvent.HIDE_PLAYLIST_EDITOR,
        this.onHidePlayListEditorEvent,
      );
      eventDispatcher.removeEventListener?.(
        RoomWidgetPlayListEditorEvent.INVENTORY_UPDATED,
        this.onInventoryUpdatedEvent,
      );
      eventDispatcher.removeEventListener?.(
        RoomWidgetPlayListEditorEvent.SONG_DISK_INVENTORY_UPDATED,
        this.onSongDiskInventoryUpdatedEvent,
      );
      eventDispatcher.removeEventListener?.(
        RoomWidgetPlayListEditorEvent.PLAY_LIST_UPDATED,
        this.onPlayListUpdatedEvent,
      );
      eventDispatcher.removeEventListener?.(RoomWidgetPlayListEditorEvent.PLAY_LIST_FULL, this.onPlayListFullEvent);
      eventDispatcher.removeEventListener?.(
        RoomWidgetPlayListEditorNowPlayingEvent.NOW_PLAYING_SONG_CHANGED,
        this.onNowPlayingChangedEvent,
      );
      eventDispatcher.removeEventListener?.(
        RoomWidgetPlayListEditorNowPlayingEvent.USER_PLAY_SONG,
        this.onNowPlayingChangedEvent,
      );
      eventDispatcher.removeEventListener?.(
        RoomWidgetPlayListEditorNowPlayingEvent.USER_STOP_SONG,
        this.onNowPlayingChangedEvent,
      );
    }
  }
  getDiskColorTransformFromSongData(songData) {
    let red = 0;
    let green = 0;
    let blue = 0;
    for (let i = 0; i < songData.length; i++)
      switch (i % 3) {
        case 0:
          red += songData.charCodeAt(i) * 37;
          break;
        case 1:
          green += songData.charCodeAt(i) * 37;
          break;
        case 2:
          blue += songData.charCodeAt(i) * 37;
          break;
      }
    red = (red % PlayListEditorWidget.DISK_COLOR_RED_RANGE) + PlayListEditorWidget.DISK_COLOR_RED_MIN;
    green = (green % PlayListEditorWidget.DISK_COLOR_GREEN_RANGE) + PlayListEditorWidget.DISK_COLOR_GREEN_MIN;
    blue = (blue % PlayListEditorWidget.DISK_COLOR_BLUE_RANGE) + PlayListEditorWidget.DISK_COLOR_BLUE_MIN;
    return new ColorTransform(red / 255, green / 255, blue / 255);
  }
  sendAddToPlayListMessage(diskId) {
    let roomItemPlaylist = this._soundManager?.musicController?.getRoomItemPlaylist();
    if (roomItemPlaylist != null) {
      let roomWidgetPlayListModificationMessage = new RoomWidgetPlayListModificationMessage(
        RoomWidgetPlayListModificationMessage.ADD_TO_PLAYLIST,
        roomItemPlaylist.length,
        diskId,
      );
      this.messageListener?.processWidgetMessage(roomWidgetPlayListModificationMessage);
    }
  }
  sendRemoveFromPlayListMessage(index) {
    let roomWidgetPlayListModificationMessage = new RoomWidgetPlayListModificationMessage(
      RoomWidgetPlayListModificationMessage.REMOVE_FROM_PLAYLIST,
      index,
    );
    this.messageListener?.processWidgetMessage(roomWidgetPlayListModificationMessage);
  }
  sendTogglePlayPauseStateMessage() {
    let position = 0;
    if (this._mainWindow?.playListEditorView != null) {
      position =
        this._mainWindow.playListEditorView.selectedItemIndex !== -1
          ? this._mainWindow.playListEditorView.selectedItemIndex
          : 0;
    }
    let roomWidgetPlayListPlayStateMessage = new RoomWidgetPlayListPlayStateMessage(
      RoomWidgetPlayListPlayStateMessage.TOGGLE_PLAY_PAUSE,
      this._furniId,
      position,
    );
    this.messageListener?.processWidgetMessage(roomWidgetPlayListPlayStateMessage);
  }
  playUserSong(songId) {
    let musicController = this._soundManager?.musicController;
    let songIdPlayingAtPriority =
      musicController?.getSongIdPlayingAtPriority(HabboMusicPrioritiesEnum.PRIORITY_ROOM_PLAYLIST) ?? -1;
    if (songIdPlayingAtPriority !== -1) {
      let songInfo = musicController?.getSongInfo(songIdPlayingAtPriority);
      if (songInfo?.soundObject != null) {
        songInfo.soundObject.fadeOutSeconds = 0;
      }
    }
    musicController?.playSong(songId, HabboMusicPrioritiesEnum.PRIORITY_SONG_PLAY, 0, 0, 0, 0);
  }
  stopUserSong() {
    this._soundManager?.musicController?.stop(HabboMusicPrioritiesEnum.PRIORITY_SONG_PLAY);
  }
  getImageGalleryAssetBitmap(assetName) {
    return this.assets?.getAssetByName(assetName)?.content?.clone() ?? null;
  }
  retrieveWidgetImage(assetName) {
    let property = this._configuration?.getProperty("image.library.playlist.url") ?? "";
    this.assets
      ?.loadAssetFromFile(assetName, new URLRequest(`${property}${assetName}.gif`), "image/gif")
      ?.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onWidgetImageReady);
  }
  openSongDiskShopCataloguePage() {
    let roomWidgetPlayListUserActionMessage = new RoomWidgetPlayListUserActionMessage(
      RoomWidgetPlayListUserActionMessage.OPEN_CATALOGUE_BUTTON_PRESSED,
    );
    this.messageListener?.processWidgetMessage(roomWidgetPlayListUserActionMessage);
    this._catalog?.openCatalogPage(CatalogPageName.CATALOG_PAGE_SONG_DISK_SHOP);
  }
  alertPlayListFull() {
    this.windowManager?.alert(
      "${playlist.editor.alert.playlist.full.title}",
      "${playlist.editor.alert.playlist.full}",
      0,
      this.alertHandler,
    );
  }
  alertHandler = __name((alert, event) => {
    alert.dispose();
  }, "alertHandler");
  onShowPlayListEditorEvent = __name((event) => {
    this._furniId = event.furniId;
    if (this._mainWindow == null && this._soundManager?.musicController != null) {
      this._mainWindow = new MainWindowHandler(this, this._soundManager.musicController);
      if (this._mainWindow.window != null) {
        this._mainWindow.window.visible = false;
      }
    }
    if (this._mainWindow?.window != null && !this._mainWindow.window.visible) {
      this._mainWindow.show();
      this._soundManager?.musicController?.requestUserSongDisks();
      this._soundManager?.musicController?.getRoomItemPlaylist()?.requestPlayList();
    }
  }, "onShowPlayListEditorEvent");
  onHidePlayListEditorEvent = __name((event) => {
    if (this._mainWindow?.window?.visible) {
      this._mainWindow.hide();
    }
  }, "onHidePlayListEditorEvent");
  onInventoryUpdatedEvent = __name((event) => {
    if (this._mainWindow?.window?.visible) {
      this._soundManager?.musicController?.requestUserSongDisks();
    }
  }, "onInventoryUpdatedEvent");
  onWidgetImageReady = __name((event) => {
    if (event.type === AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE) {
      let target = event.target;
      if (target != null) {
        this._mainWindow?.refreshLoadableAsset(target.assetName);
      }
    }
  }, "onWidgetImageReady");
  onSongDiskInventoryUpdatedEvent = __name((event) => {
    this._mainWindow?.onSongDiskInventoryReceived();
  }, "onSongDiskInventoryUpdatedEvent");
  onPlayListUpdatedEvent = __name((event) => {
    this._mainWindow?.onPlayListUpdated();
  }, "onPlayListUpdatedEvent");
  onPlayListFullEvent = __name((event) => {
    this.alertPlayListFull();
  }, "onPlayListFullEvent");
  onNowPlayingChangedEvent = __name((event) => {
    this._mainWindow?.onNowPlayingChanged(event);
  }, "onNowPlayingChangedEvent");
};
