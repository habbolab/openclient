var HabboEpicPopupView = class extends AbstractView {
  static {
    __name(this, "HabboEpicPopupView");
  }
  _activeFrame = null;
  constructor(e, t, r) {
    super(e, t, r);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboCommunicationManager(), (e) => {
        this._communicationManager = e;
      }),
    ]);
  }
  dispose() {
    this._activeFrame?.dispose();
    this._activeFrame = null;
    super.dispose();
  }
  initComponent() {
    this._communicationManager?.addHabboConnectionMessageEvent(
      new EpicPopupMessageEvent((e) => {
        this.onEpicPopupMessageEvent(e);
      }),
    );
  }
  showPopup(e) {
    this._activeFrame?.dispose();
    let t = this.assets.getAssetByName("epic_popup_frame_xml")?.content;
    let r = t != null ? this._windowManager?.buildFromXML(t) : null;
    if (r == null) return;
    let a = r.findChildByName("content_static_bitmap");
    if (a != null) {
      a.assetUri = e;
    }
    r.procedure = (s, o) => {
      this.windowProc(s, o);
    };
    r.center();
    this._activeFrame = r;
  }
  onEpicPopupMessageEvent(e) {
    this.showPopup(e.getParser().imageUri);
  }
  windowProc(e, t) {
    if (!(this._activeFrame == null || e.type !== WindowMouseEvent.CLICK))
      switch (t.name) {
        case "close_button":
        case "header_button_close":
          this._activeFrame.dispose();
          this._activeFrame = null;
          break;
      }
  }
};
