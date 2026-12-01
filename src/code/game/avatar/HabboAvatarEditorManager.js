var HabboAvatarEditorManager = class HabboAvatarEditorManager extends Component {
  static {
    __name(this, "HabboAvatarEditorManager");
  }
  static SETUP_WITHOUT_INVENTORY = 1;
  static SETUP_WITHOUT_CATALOG = 2;
  static SETUP_WITHOUT_COMMUNICATION = 3;
  static GENERIC = AvatarEditorFigureCategory.GENERIC;
  _editors = new Map();
  constructor(e, t = 0, r = null) {
    super(e, t, r);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboWindowManager(), (e) => {
        this._windowManager = e;
      }),
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (e) => {
          this._communication = e;
        },
        (this.flags & HabboAvatarEditorManager.SETUP_WITHOUT_COMMUNICATION) === 0,
      ),
      new ComponentDependency(
        new IIDAvatarRenderManager(),
        (e) => {
          this._avatarRenderManager = e;
        },
        true,
        [{ type: AvatarRenderEvent.AVATAR_RENDER_READY, callback: this.onAvatarRendererReady.bind(this) }],
      ),
      new ComponentDependency(
        new IIDHabboInventory(),
        (e) => {
          this._inventory = e;
        },
        (this.flags & HabboAvatarEditorManager.SETUP_WITHOUT_INVENTORY) === 0,
      ),
      new ComponentDependency(new IIDCoreLocalizationManager(), (e) => {
        this._localization = e;
      }),
      new ComponentDependency(new IIDHabboConfigurationManager(), null, true, [
        { type: FlashEvent.COMPLETE, callback: this.onConfigurationComplete.bind(this) },
      ]),
      new ComponentDependency(
        new IIDHabboCatalog(),
        (e) => {
          this._catalog = e;
        },
        (this.flags & HabboAvatarEditorManager.SETUP_WITHOUT_CATALOG) === 0,
      ),
      new ComponentDependency(new IIDSessionDataManager(), (e) => {
        this._sessionData = e;
      }),
      new ComponentDependency(
        new IIDHabboRoomUI(),
        (e) => {
          this._roomUI = e;
        },
        false,
      ),
    ]);
  }
  initComponent() {
    this.context.addLinkEventTracker(this);
    if (this._communication != null) {
      this._handler = new AvatarEditorMessageHandler(this, this._communication);
      this._paidNameChangeView = new PaidNameChangeView(this, this._communication);
    }
  }
  dispose() {
    this.context.removeLinkEventTracker(this);
    for (let e of this._editors.values()) e.dispose();
    this._editors.clear();
    this._paidNameChangeView?.dispose();
    this._paidNameChangeView = null;
    this._handler?.dispose();
    this._handler = null;
    this._windowManager = null;
    this._avatarRenderManager = null;
    this._inventory = null;
    this._localization = null;
    this._communication = null;
    this._catalog = null;
    this._sessionData = null;
    this._roomUI = null;
    super.dispose();
  }
  openEditor(e, t, r = null, a = false, s = null, o = HabboAvatarEditorManager.GENERIC) {
    let d = this._editors.get(e) ?? null;
    if (d == null) {
      d = new HabboAvatarEditor(e, this);
      this._editors.set(e, d);
    }
    return d.openWindow(t, r, a, s, o ?? HabboAvatarEditorManager.GENERIC);
  }
  embedEditorToContext(e, t, r = null, a = null, s = false, o = false) {
    this._editors.get(e)?.dispose();
    let d = new HabboAvatarEditor(e, this, o);
    this._editors.set(e, d);
    d.embedToContext(t, r, a, s);
    return true;
  }
  loadAvatarInEditor(e, t, r, a = 0) {
    this._editors.get(e)?.loadAvatarInEditor(t, r, a);
  }
  loadOwnAvatarInEditor(e) {
    let t = this._editors.get(e) ?? null;
    if (t != null && this._sessionData != null) {
      t.loadAvatarInEditor(this._sessionData.figure, this._sessionData.gender, this._sessionData.clubLevel);
    }
  }
  close(e) {
    let t = this._editors.get(e) ?? null;
    if (t != null)
      switch (
        (e !== AvatarEditorInstanceId.DEV_TOOL_EDITOR &&
          (t.figureData.avatarEffectType = this._inventory?.getLastActivatedEffect() ?? -1),
        e)
      ) {
        case AvatarEditorInstanceId.OWN_AVATAR_EDITOR:
          t.hide();
          break;
        case AvatarEditorInstanceId.FURNITURE_AVATAR_EDITOR:
          t.hide();
          t.dispose();
          this._editors.delete(e);
          break;
        case AvatarEditorInstanceId.BOT_EDITOR:
          break;
        default:
          t.dispose();
          this._editors.delete(e);
          break;
      }
  }
  getEditor(e) {
    return this._editors.get(e) ?? null;
  }
  get localization() {
    return this._localization;
  }
  get windowManager() {
    if (this._windowManager == null) throw new Error("Window manager is not available.");
    return this._windowManager;
  }
  get avatarRenderManager_() {
    if (this._avatarRenderManager == null) throw new Error("Avatar render manager is not available.");
    return this._avatarRenderManager;
  }
  get communication() {
    return this._communication;
  }
  get handler() {
    return this._handler;
  }
  get catalog() {
    return this._catalog;
  }
  get sessionData() {
    return this._sessionData;
  }
  get inventory() {
    return this._inventory;
  }
  get roomUI() {
    return this._roomUI;
  }
  get roomDesktop() {
    return this._roomUI?.desktop ?? null;
  }
  get paidNameChangeAvailable() {
    return this._paidNameChangeView?.available ?? false;
  }
  openPaidNameChange() {
    this._paidNameChangeView?.open();
  }
  get linkPattern() {
    return "avatareditor/";
  }
  linkReceived(e) {
    let t = e.split("/");
    if (!(t.length < 2))
      switch (t[1]) {
        case "namechange":
          this.openPaidNameChange();
          break;
        case "open":
          this.openEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR, null, null, true);
          this.loadOwnAvatarInEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR);
          break;
      }
  }
  onConfigurationComplete(e) {}
  onAvatarRendererReady(e) {
    this.events.dispatchEvent?.(new FlashEvent(AvatarEditorEvent.AVATAR_EDITOR_READY));
  }
};
