var HabboEpicPopupView = class extends AbstractView {
  static {
    __name(this, "HabboEpicPopupView");
  }
  _activeFrame = null;
  constructor(e, t, assetLibraryCollection) {
    super(e, t, assetLibraryCollection);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboCommunicationManager(), (communicationManager) => {
        this._communicationManager = communicationManager;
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
    let content = this.assets.getAssetByName("epic_popup_frame_xml")?.content;
    let r = content != null ? this._windowManager?.buildFromXML(content) : null;
    if (r == null) return;
    let childByName = r.findChildByName("content_static_bitmap");
    if (childByName != null) {
      childByName.assetUri = e;
    }
    r.procedure = (s, o) => {
      this.windowProc(s, o);
    };
    r.center();
    this._activeFrame = r;
  }
  onEpicPopupMessageEvent(epicPopupMessageEvent) {
    this.showPopup(epicPopupMessageEvent.getParser().imageUri);
  }
  windowProc(windowEvent, windowModel) {
    if (!(this._activeFrame == null || windowEvent.type !== WindowMouseEvent.CLICK))
      switch (windowModel.name) {
        case "close_button":
        case "header_button_close":
          this._activeFrame.dispose();
          this._activeFrame = null;
          break;
      }
  }
};
