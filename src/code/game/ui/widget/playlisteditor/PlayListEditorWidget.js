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
  getDiskColorTransformFromSongData(t) {
    let r = 0;
    let a = 0;
    let s = 0;
    for (let i = 0; i < t.length; i++)
      switch (i % 3) {
        case 0:
          r += t.charCodeAt(i) * 37;
          break;
        case 1:
          a += t.charCodeAt(i) * 37;
          break;
        case 2:
          s += t.charCodeAt(i) * 37;
          break;
      }
    r = (r % PlayListEditorWidget.DISK_COLOR_RED_RANGE) + PlayListEditorWidget.DISK_COLOR_RED_MIN;
    a = (a % PlayListEditorWidget.DISK_COLOR_GREEN_RANGE) + PlayListEditorWidget.DISK_COLOR_GREEN_MIN;
    s = (s % PlayListEditorWidget.DISK_COLOR_BLUE_RANGE) + PlayListEditorWidget.DISK_COLOR_BLUE_MIN;
    return new ColorTransform(r / 255, a / 255, s / 255);
  }
  sendAddToPlayListMessage(t) {
    let roomItemPlaylist = this._soundManager?.musicController?.getRoomItemPlaylist();
    if (roomItemPlaylist != null) {
      let roomWidgetPlayListModificationMessage = new RoomWidgetPlayListModificationMessage(
        RoomWidgetPlayListModificationMessage.ADD_TO_PLAYLIST,
        roomItemPlaylist.length,
        t,
      );
      this.messageListener?.processWidgetMessage(roomWidgetPlayListModificationMessage);
    }
  }
  sendRemoveFromPlayListMessage(t) {
    let roomWidgetPlayListModificationMessage = new RoomWidgetPlayListModificationMessage(
      RoomWidgetPlayListModificationMessage.REMOVE_FROM_PLAYLIST,
      t,
    );
    this.messageListener?.processWidgetMessage(roomWidgetPlayListModificationMessage);
  }
  sendTogglePlayPauseStateMessage() {
    let t = 0;
    if (this._mainWindow?.playListEditorView != null) {
      t =
        this._mainWindow.playListEditorView.selectedItemIndex !== -1
          ? this._mainWindow.playListEditorView.selectedItemIndex
          : 0;
    }
    let roomWidgetPlayListPlayStateMessage = new RoomWidgetPlayListPlayStateMessage(
      RoomWidgetPlayListPlayStateMessage.TOGGLE_PLAY_PAUSE,
      this._furniId,
      t,
    );
    this.messageListener?.processWidgetMessage(roomWidgetPlayListPlayStateMessage);
  }
  playUserSong(t) {
    let musicController = this._soundManager?.musicController;
    let songIdPlayingAtPriority =
      musicController?.getSongIdPlayingAtPriority(HabboMusicPrioritiesEnum.PRIORITY_ROOM_PLAYLIST) ?? -1;
    if (songIdPlayingAtPriority !== -1) {
      let songInfo = musicController?.getSongInfo(songIdPlayingAtPriority);
      if (songInfo?.soundObject != null) {
        songInfo.soundObject.fadeOutSeconds = 0;
      }
    }
    musicController?.playSong(t, HabboMusicPrioritiesEnum.PRIORITY_SONG_PLAY, 0, 0, 0, 0);
  }
  stopUserSong() {
    this._soundManager?.musicController?.stop(HabboMusicPrioritiesEnum.PRIORITY_SONG_PLAY);
  }
  getImageGalleryAssetBitmap(t) {
    return this.assets?.getAssetByName(t)?.content?.clone() ?? null;
  }
  retrieveWidgetImage(t) {
    let property = this._configuration?.getProperty("image.library.playlist.url") ?? "";
    this.assets
      ?.loadAssetFromFile(t, new URLRequest(`${property}${t}.gif`), "image/gif")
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
  alertHandler = __name((t, r) => {
    t.dispose();
  }, "alertHandler");
  onShowPlayListEditorEvent = __name((t) => {
    this._furniId = t.furniId;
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
  onHidePlayListEditorEvent = __name((t) => {
    if (this._mainWindow?.window?.visible) {
      this._mainWindow.hide();
    }
  }, "onHidePlayListEditorEvent");
  onInventoryUpdatedEvent = __name((t) => {
    if (this._mainWindow?.window?.visible) {
      this._soundManager?.musicController?.requestUserSongDisks();
    }
  }, "onInventoryUpdatedEvent");
  onWidgetImageReady = __name((t) => {
    if (t.type === AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE) {
      let target = t.target;
      if (target != null) {
        this._mainWindow?.refreshLoadableAsset(target.assetName);
      }
    }
  }, "onWidgetImageReady");
  onSongDiskInventoryUpdatedEvent = __name((t) => {
    this._mainWindow?.onSongDiskInventoryReceived();
  }, "onSongDiskInventoryUpdatedEvent");
  onPlayListUpdatedEvent = __name((t) => {
    this._mainWindow?.onPlayListUpdated();
  }, "onPlayListUpdatedEvent");
  onPlayListFullEvent = __name((t) => {
    this.alertPlayListFull();
  }, "onPlayListFullEvent");
  onNowPlayingChangedEvent = __name((t) => {
    this._mainWindow?.onNowPlayingChanged(t);
  }, "onNowPlayingChangedEvent");
};
