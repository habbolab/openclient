var VideoDisplayWidgetBase = class extends RoomWidgetBase {
  static {
    __name(this, "VideoDisplayWidgetBase");
  }
  _window = null;
  _roomObject = null;
  constructor(e, t, r, a) {
    super(e, t, r, a);
  }
  get mainWindow() {
    return this._window;
  }
  showDisplayWindow(roomObject, t = null) {
    this._roomObject = roomObject;
    this.createWindow();
    if (this._window != null) {
      this.showPlaybackUnsupported(t);
      this._window.visible = true;
      this._window.center();
      this._window.activate();
    }
  }
  hide(e) {
    if (this._roomObject === e) {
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
  showPlaybackUnsupported(e) {
    if (this._window == null) return;
    let childByName = this._window.findChildByName("video_wrapper");
    let childByName2 = this._window.findChildByName("no_videos_label");
    let childByName3 = this._window.findChildByName("video_id_editor");
    let s = this._window.findChildByName("video_id");
    let o = this._window.findChildByName("playlists");
    let d = this._window.findChildByName("right_pane");
    let c = this._window.findChildByName("playlist_prev");
    let f = this._window.findChildByName("playlist_next");
    if (childByName != null) {
      childByName.visible = false;
    }
    if (childByName2 != null) {
      childByName2.visible = true;
      childByName2.text =
        e == null
          ? `${this.displayCaption} playback is not supported in this client yet.`
          : `${this.displayCaption} playback is not supported in this client yet.
${e}`;
    }
    if (o != null) for (; o.numListItems > 0;) o.removeListItemAt(0)?.dispose();
    c?.disable();
    f?.disable();
    if (d != null && this.assetName === "video_viewer_xml") {
      d.visible = false;
      let childByName = this._window.findChildByName("video_background");
      if (childByName != null) {
        childByName.width = this._window.width - 20;
      }
    }
    if (childByName3 != null) {
      childByName3.visible = e != null;
    }
    if (s != null) {
      s.caption = e ?? "";
      s.disable();
    }
  }
  windowProcedure = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._roomObject == null)) {
      if (t.name === "header_button_close") {
        this.hide(this._roomObject);
      }
    }
  }, "windowProcedure");
};
