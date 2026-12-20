var VideoDisplayWidgetBase = class extends RoomWidgetBase {
  static {
    __name(this, "VideoDisplayWidgetBase");
  }
  _window = null;
  _roomObject = null;
  constructor(handler, windowManager, assets, localizations) {
    super(handler, windowManager, assets, localizations);
  }
  get mainWindow() {
    return this._window;
  }
  showDisplayWindow(roomObject, message = null) {
    this._roomObject = roomObject;
    this.createWindow();
    if (this._window != null) {
      this.showPlaybackUnsupported(message);
      this._window.visible = true;
      this._window.center();
      this._window.activate();
    }
  }
  hide(roomObject) {
    if (this._roomObject === roomObject) {
      this._window?.dispose();
      this._window = null;
      this._roomObject = null;
    }
  }
  dispose() {
    if (!this.disposed) {
      this.hide(this._roomObject);
      super.dispose();
    }
  }
  createWindow() {
    if (this._window != null) return;
    let assetByName = this.assets?.getAssetByName(this.assetName);
    if (assetByName?.content != null) {
      this._window = this.windowManager?.buildFromXML(assetByName.content);
      if (this._window != null) {
        this._window.procedure = this.windowProcedure;
        this._window.caption = this.displayCaption;
      }
    }
  }
  showPlaybackUnsupported(message) {
    if (this._window == null) return;
    let videoWrapper = this._window.findChildByName("video_wrapper");
    let noVideosLabel = this._window.findChildByName("no_videos_label");
    let videoIdEditor = this._window.findChildByName("video_id_editor");
    let videoIdField = this._window.findChildByName("video_id");
    let playlists = this._window.findChildByName("playlists");
    let rightPane = this._window.findChildByName("right_pane");
    let previousButton = this._window.findChildByName("playlist_prev");
    let nextButton = this._window.findChildByName("playlist_next");
    if (videoWrapper != null) {
      videoWrapper.visible = false;
    }
    if (noVideosLabel != null) {
      noVideosLabel.visible = true;
      noVideosLabel.text =
        message == null
          ? `${this.displayCaption} playback is not supported in this client yet.`
          : `${this.displayCaption} playback is not supported in this client yet.
${message}`;
    }
    if (playlists != null) for (; playlists.numListItems > 0;) playlists.removeListItemAt(0)?.dispose();
    previousButton?.disable();
    nextButton?.disable();
    if (rightPane != null && this.assetName === "video_viewer_xml") {
      rightPane.visible = false;
      let videoBackground = this._window.findChildByName("video_background");
      if (videoBackground != null) {
        videoBackground.width = this._window.width - 20;
      }
    }
    if (videoIdEditor != null) {
      videoIdEditor.visible = message != null;
    }
    if (videoIdField != null) {
      videoIdField.caption = message ?? "";
      videoIdField.disable();
    }
  }
  windowProcedure = __name((windowMouseEvent, target) => {
    if (!(windowMouseEvent.type !== WindowMouseEvent.CLICK || this._roomObject == null)) {
      if (target.name === "header_button_close") {
        this.hide(this._roomObject);
      }
    }
  }, "windowProcedure");
};
