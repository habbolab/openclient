var HabboAvatarEditorManager = class HabboAvatarEditorManager extends Component {
  static {
    __name(this, "HabboAvatarEditorManager");
  }
  static SETUP_WITHOUT_INVENTORY = 1;
  static SETUP_WITHOUT_CATALOG = 2;
  static SETUP_WITHOUT_COMMUNICATION = 3;
  static GENERIC = AvatarEditorFigureCategory.GENERIC;
  _editors = new Map();
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (communication) => {
          this._communication = communication;
        },
        (this.flags & HabboAvatarEditorManager.SETUP_WITHOUT_COMMUNICATION) === 0,
      ),
      new ComponentDependency(
        new IIDAvatarRenderManager(),
        (avatarRenderManager) => {
          this._avatarRenderManager = avatarRenderManager;
        },
        true,
        [{ type: AvatarRenderEvent.AVATAR_RENDER_READY, callback: this.onAvatarRendererReady.bind(this) }],
      ),
      new ComponentDependency(
        new IIDHabboInventory(),
        (inventory) => {
          this._inventory = inventory;
        },
        (this.flags & HabboAvatarEditorManager.SETUP_WITHOUT_INVENTORY) === 0,
      ),
      new ComponentDependency(new IIDCoreLocalizationManager(), (localization) => {
        this._localization = localization;
      }),
      new ComponentDependency(new IIDHabboConfigurationManager(), null, true, [
        { type: FlashEvent.COMPLETE, callback: this.onConfigurationComplete.bind(this) },
      ]),
      new ComponentDependency(
        new IIDHabboCatalog(),
        (catalog) => {
          this._catalog = catalog;
        },
        (this.flags & HabboAvatarEditorManager.SETUP_WITHOUT_CATALOG) === 0,
      ),
      new ComponentDependency(new IIDSessionDataManager(), (sessionData) => {
        this._sessionData = sessionData;
      }),
      new ComponentDependency(
        new IIDHabboRoomUI(),
        (roomUI) => {
          this._roomUI = roomUI;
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
    for (let editor of this._editors.values()) editor.dispose();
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
  openEditor(
    instanceId,
    unknownIHabboAvatar2,
    allowedCategories = null,
    isSideContentEnabled = false,
    s = null,
    defaultCategory = HabboAvatarEditorManager.GENERIC,
  ) {
    let editor = this._editors.get(instanceId) ?? null;
    if (editor == null) {
      editor = new HabboAvatarEditor(instanceId, this);
      this._editors.set(instanceId, editor);
    }
    return editor.openWindow(
      unknownIHabboAvatar2,
      allowedCategories,
      isSideContentEnabled,
      s,
      defaultCategory ?? HabboAvatarEditorManager.GENERIC,
    );
  }
  embedEditorToContext(
    instanceId,
    t,
    unknownIHabboAvatar2 = null,
    allowedCategories = null,
    isSideContentEnabled = false,
    supportsSellableFurni = false,
  ) {
    this._editors.get(instanceId)?.dispose();
    let habboAvatarEditor = new HabboAvatarEditor(instanceId, this, supportsSellableFurni);
    this._editors.set(instanceId, habboAvatarEditor);
    habboAvatarEditor.embedToContext(t, unknownIHabboAvatar2, allowedCategories, isSideContentEnabled);
    return true;
  }
  loadAvatarInEditor(instanceId, figureString, gender, clubMemberLevel = 0) {
    this._editors.get(instanceId)?.loadAvatarInEditor(figureString, gender, clubMemberLevel);
  }
  loadOwnAvatarInEditor(instanceId) {
    let editor = this._editors.get(instanceId) ?? null;
    if (editor != null && this._sessionData != null) {
      editor.loadAvatarInEditor(this._sessionData.figure, this._sessionData.gender, this._sessionData.clubLevel);
    }
  }
  close(instanceId) {
    let editor = this._editors.get(instanceId) ?? null;
    if (editor != null)
      switch (
        (instanceId !== AvatarEditorInstanceId.DEV_TOOL_EDITOR &&
          (editor.figureData.avatarEffectType = this._inventory?.getLastActivatedEffect() ?? -1),
        instanceId)
      ) {
        case AvatarEditorInstanceId.OWN_AVATAR_EDITOR:
          editor.hide();
          break;
        case AvatarEditorInstanceId.FURNITURE_AVATAR_EDITOR:
          editor.hide();
          editor.dispose();
          this._editors.delete(instanceId);
          break;
        case AvatarEditorInstanceId.BOT_EDITOR:
          break;
        default:
          editor.dispose();
          this._editors.delete(instanceId);
          break;
      }
  }
  getEditor(instanceId) {
    return this._editors.get(instanceId) ?? null;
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
  linkReceived(link) {
    let linkParts = link.split("/");
    if (!(linkParts.length < 2))
      switch (linkParts[1]) {
        case "namechange":
          this.openPaidNameChange();
          break;
        case "open":
          this.openEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR, null, null, true);
          this.loadOwnAvatarInEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR);
          break;
      }
  }
  onConfigurationComplete(event) {}
  onAvatarRendererReady(event) {
    this.events.dispatchEvent?.(new FlashEvent(AvatarEditorEvent.AVATAR_EDITOR_READY));
  }
};
