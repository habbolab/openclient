var ModerationManager = class extends Component {
  static {
    __name(this, "ModerationManager");
  }
  _startPanel;
  _windowTracker;
  _initMsg = null;
  _currentFlatId = 0;
  constructor(e, t = 0, r = null) {
    super(e, t, r);
    this._startPanel = new StartPanelCtrl(this);
    this._windowTracker = new WindowTracker();
    e.attachComponent(new NewModerationTool(e, t, r), [new IIDNewModerationTool()]);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboWindowManager(), (e) => {
        this._windowManager = e;
      }),
      new ComponentDependency(new IIDHabboCommunicationManager(), (e) => {
        this._communication = e;
      }),
      new ComponentDependency(new IIDSessionDataManager(), (e) => {
        this._sessionDataManager = e;
      }),
      new ComponentDependency(new IIDHabboNavigator(), (e) => {
        this._navigator = e;
      }),
      new ComponentDependency(new IIDHabboSoundManager(), (e) => {
        this._soundManager = e;
      }),
      new ComponentDependency(new IIDHabboTracking(), (e) => {
        this._tracking = e;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (e) => {
        IssueCategoryNames.setLocalizationManager(e);
      }),
      new ComponentDependency(new IIDHabboFriendBar(), (e) => {
        this._friendBar = e;
      }),
    ]);
  }
  initComponent() {
    if ((this.flags & HabboComponentFlags.ROOM_VIEWER_MODE) === 0) {
      this._messageHandler = new ModerationMessageHandler(this);
      this._issueManager = new IssueManager(this);
    }
  }
  dispose() {
    if (!this.disposed) {
      this._startPanel.dispose();
      this._issueManager = null;
      this._messageHandler = null;
      super.dispose();
    }
  }
  userSelected(e, t) {
    this._startPanel.userSelected(e, t);
  }
  get windowManager() {
    return this._windowManager;
  }
  get sessionDataManager() {
    return this._sessionDataManager;
  }
  get issueManager() {
    return this._issueManager;
  }
  get connection() {
    return this._communication?.connection ?? null;
  }
  get startPanel() {
    return this._startPanel;
  }
  get initMsg() {
    return this._initMsg;
  }
  get messageHandler() {
    return this._messageHandler;
  }
  get windowTracker() {
    return this._windowTracker;
  }
  get currentFlatId() {
    return this._currentFlatId;
  }
  get soundManager() {
    return this._soundManager;
  }
  get isModerator() {
    return this._sessionDataManager?.hasSecurity(SecurityLevelEnum.MODERATOR) ?? false;
  }
  set initMsg(e) {
    this._initMsg = e;
  }
  set currentFlatId(e) {
    this._currentFlatId = e;
  }
  set cfhTopics(e) {
    this._issueManager?.setCfhTopics(e);
  }
  getXmlWindow(e, t = "_xml", r = 1) {
    try {
      let s = this.assets.getAssetByName(e + t);
      return s != null ? (this._windowManager?.buildFromXML(s.content, r) ?? null) : null;
    } catch {
      return null;
    }
  }
  openHkPage(e, t) {
    HabboWebTools.navigateToURL(this.getProperty(e) + t, "housekeeping");
  }
  goToRoom(e) {
    this._navigator?.goToPrivateRoom(e);
  }
  openThread(e, t) {
    this.context.createLinkEvent(`groupforum/${e}/${t}`);
  }
  openThreadMessage(e, t, r) {
    this.context.createLinkEvent(`groupforum/${e}/${t}/${r}`);
  }
  logEvent(e, t) {
    this._tracking?.trackEventLog("Moderation", t, e);
  }
  trackGoogle(e, t = -1) {
    this._tracking?.trackGoogle("moderationManager", e, t);
  }
};
