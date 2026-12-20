var HabboEpicPopupView = class extends AbstractView {
  static {
    __name(this, "HabboEpicPopupView");
  }
  _activeFrame = null;
  constructor(context, flags, assetLibraryCollection) {
    super(context, flags, assetLibraryCollection);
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
      new EpicPopupMessageEvent((event) => {
        this.onEpicPopupMessageEvent(event);
      }),
    );
  }
  showPopup(imageUri) {
    this._activeFrame?.dispose();
    let content = this.assets.getAssetByName("epic_popup_frame_xml")?.content;
    let frame = content != null ? this._windowManager?.buildFromXML(content) : null;
    if (frame == null) return;
    let contentStaticBitmap = frame.findChildByName("content_static_bitmap");
    if (contentStaticBitmap != null) {
      contentStaticBitmap.assetUri = imageUri;
    }
    frame.procedure = (windowEvent, windowModel) => {
      this.windowProc(windowEvent, windowModel);
    };
    frame.center();
    this._activeFrame = frame;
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
