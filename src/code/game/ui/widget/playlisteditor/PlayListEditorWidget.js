var PlayListEditorWidget = class PlayListEditorWidget extends RoomWidgetBase {
  constructor(t, r, a, s = null, o = null, d = null, c = null) {
    super(t, r, s, o);
    this._soundManager = a;
    this._configuration = d;
    this._catalog = c;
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
  registerUpdateEvents(t) {
    if (t != null) {
      t.addEventListener?.(RoomWidgetPlayListEditorEvent.SHOW_PLAYLIST_EDITOR, this.onShowPlayListEditorEvent);
      t.addEventListener?.(RoomWidgetPlayListEditorEvent.HIDE_PLAYLIST_EDITOR, this.onHidePlayListEditorEvent);
      t.addEventListener?.(RoomWidgetPlayListEditorEvent.INVENTORY_UPDATED, this.onInventoryUpdatedEvent);
      t.addEventListener?.(
        RoomWidgetPlayListEditorEvent.SONG_DISK_INVENTORY_UPDATED,
        this.onSongDiskInventoryUpdatedEvent,
      );
      t.addEventListener?.(RoomWidgetPlayListEditorEvent.PLAY_LIST_UPDATED, this.onPlayListUpdatedEvent);
      t.addEventListener?.(RoomWidgetPlayListEditorEvent.PLAY_LIST_FULL, this.onPlayListFullEvent);
      t.addEventListener?.(
        RoomWidgetPlayListEditorNowPlayingEvent.NOW_PLAYING_SONG_CHANGED,
        this.onNowPlayingChangedEvent,
      );
      t.addEventListener?.(RoomWidgetPlayListEditorNowPlayingEvent.USER_PLAY_SONG, this.onNowPlayingChangedEvent);
      t.addEventListener?.(RoomWidgetPlayListEditorNowPlayingEvent.USER_STOP_SONG, this.onNowPlayingChangedEvent);
      super.registerUpdateEvents(t);
    }
  }
  unregisterUpdateEvents(t) {
    if (t != null) {
      t.removeEventListener?.(RoomWidgetPlayListEditorEvent.SHOW_PLAYLIST_EDITOR, this.onShowPlayListEditorEvent);
      t.removeEventListener?.(RoomWidgetPlayListEditorEvent.HIDE_PLAYLIST_EDITOR, this.onHidePlayListEditorEvent);
      t.removeEventListener?.(RoomWidgetPlayListEditorEvent.INVENTORY_UPDATED, this.onInventoryUpdatedEvent);
      t.removeEventListener?.(
        RoomWidgetPlayListEditorEvent.SONG_DISK_INVENTORY_UPDATED,
        this.onSongDiskInventoryUpdatedEvent,
      );
      t.removeEventListener?.(RoomWidgetPlayListEditorEvent.PLAY_LIST_UPDATED, this.onPlayListUpdatedEvent);
      t.removeEventListener?.(RoomWidgetPlayListEditorEvent.PLAY_LIST_FULL, this.onPlayListFullEvent);
      t.removeEventListener?.(
        RoomWidgetPlayListEditorNowPlayingEvent.NOW_PLAYING_SONG_CHANGED,
        this.onNowPlayingChangedEvent,
      );
      t.removeEventListener?.(RoomWidgetPlayListEditorNowPlayingEvent.USER_PLAY_SONG, this.onNowPlayingChangedEvent);
      t.removeEventListener?.(RoomWidgetPlayListEditorNowPlayingEvent.USER_STOP_SONG, this.onNowPlayingChangedEvent);
    }
  }
  getDiskColorTransformFromSongData(t) {
    let r = 0;
    let a = 0;
    let s = 0;
    for (let o = 0; o < t.length; o++)
      switch (o % 3) {
        case 0:
          r += t.charCodeAt(o) * 37;
          break;
        case 1:
          a += t.charCodeAt(o) * 37;
          break;
        case 2:
          s += t.charCodeAt(o) * 37;
          break;
      }
    r = (r % PlayListEditorWidget.DISK_COLOR_RED_RANGE) + PlayListEditorWidget.DISK_COLOR_RED_MIN;
    a = (a % PlayListEditorWidget.DISK_COLOR_GREEN_RANGE) + PlayListEditorWidget.DISK_COLOR_GREEN_MIN;
    s = (s % PlayListEditorWidget.DISK_COLOR_BLUE_RANGE) + PlayListEditorWidget.DISK_COLOR_BLUE_MIN;
    return new ColorTransform(r / 255, a / 255, s / 255);
  }
  sendAddToPlayListMessage(t) {
    let r = this._soundManager?.musicController?.getRoomItemPlaylist();
    if (r != null) {
      let a = new RoomWidgetPlayListModificationMessage(
        RoomWidgetPlayListModificationMessage.ADD_TO_PLAYLIST,
        r.length,
        t,
      );
      this.messageListener?.processWidgetMessage(a);
    }
  }
  sendRemoveFromPlayListMessage(t) {
    let r = new RoomWidgetPlayListModificationMessage(RoomWidgetPlayListModificationMessage.REMOVE_FROM_PLAYLIST, t);
    this.messageListener?.processWidgetMessage(r);
  }
  sendTogglePlayPauseStateMessage() {
    let t = 0;
    if (this._mainWindow?.playListEditorView != null) {
      t =
        this._mainWindow.playListEditorView.selectedItemIndex !== -1
          ? this._mainWindow.playListEditorView.selectedItemIndex
          : 0;
    }
    let r = new RoomWidgetPlayListPlayStateMessage(
      RoomWidgetPlayListPlayStateMessage.TOGGLE_PLAY_PAUSE,
      this._furniId,
      t,
    );
    this.messageListener?.processWidgetMessage(r);
  }
  playUserSong(t) {
    let r = this._soundManager?.musicController;
    let a = r?.getSongIdPlayingAtPriority(HabboMusicPrioritiesEnum.PRIORITY_ROOM_PLAYLIST) ?? -1;
    if (a !== -1) {
      let s = r?.getSongInfo(a);
      if (s?.soundObject != null) {
        s.soundObject.fadeOutSeconds = 0;
      }
    }
    r?.playSong(t, HabboMusicPrioritiesEnum.PRIORITY_SONG_PLAY, 0, 0, 0, 0);
  }
  stopUserSong() {
    this._soundManager?.musicController?.stop(HabboMusicPrioritiesEnum.PRIORITY_SONG_PLAY);
  }
  getImageGalleryAssetBitmap(t) {
    return this.assets?.getAssetByName(t)?.content?.clone() ?? null;
  }
  retrieveWidgetImage(t) {
    let r = this._configuration?.getProperty("image.library.playlist.url") ?? "";
    this.assets
      ?.loadAssetFromFile(t, new URLRequest(`${r}${t}.gif`), "image/gif")
      ?.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onWidgetImageReady);
  }
  openSongDiskShopCataloguePage() {
    let t = new RoomWidgetPlayListUserActionMessage(RoomWidgetPlayListUserActionMessage.OPEN_CATALOGUE_BUTTON_PRESSED);
    this.messageListener?.processWidgetMessage(t);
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
      let r = t.target;
      if (r != null) {
        this._mainWindow?.refreshLoadableAsset(r.assetName);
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
