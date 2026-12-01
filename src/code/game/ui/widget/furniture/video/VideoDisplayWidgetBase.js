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
  showDisplayWindow(e, t = null) {
    this._roomObject = e;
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
    let e = this.assets?.getAssetByName(this.assetName);
    if (e?.content != null) {
      this._window = this.windowManager?.buildFromXML(e.content);
      if (this._window != null) {
        this._window.procedure = this.windowProcedure;
        this._window.caption = this.displayCaption;
      }
    }
  }
  showPlaybackUnsupported(e) {
    if (this._window == null) return;
    let t = this._window.findChildByName("video_wrapper");
    let r = this._window.findChildByName("no_videos_label");
    let a = this._window.findChildByName("video_id_editor");
    let s = this._window.findChildByName("video_id");
    let o = this._window.findChildByName("playlists");
    let d = this._window.findChildByName("right_pane");
    let c = this._window.findChildByName("playlist_prev");
    let f = this._window.findChildByName("playlist_next");
    if (t != null) {
      t.visible = false;
    }
    if (r != null) {
      r.visible = true;
      r.text =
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
      let l = this._window.findChildByName("video_background");
      if (l != null) {
        l.width = this._window.width - 20;
      }
    }
    if (a != null) {
      a.visible = e != null;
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
