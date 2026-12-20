var ModerationManager = class extends Component {
  static {
    __name(this, "ModerationManager");
  }
  _startPanel;
  _windowTracker;
  _initMsg = null;
  _currentFlatId = 0;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this._startPanel = new StartPanelCtrl(this);
    this._windowTracker = new WindowTracker();
    context.attachComponent(new NewModerationTool(context, flags, assetLibraryCollection), [
      new IIDNewModerationTool(),
    ]);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(new IIDHabboCommunicationManager(), (communication) => {
        this._communication = communication;
      }),
      new ComponentDependency(new IIDSessionDataManager(), (sessionDataManager) => {
        this._sessionDataManager = sessionDataManager;
      }),
      new ComponentDependency(new IIDHabboNavigator(), (navigator) => {
        this._navigator = navigator;
      }),
      new ComponentDependency(new IIDHabboSoundManager(), (soundManager) => {
        this._soundManager = soundManager;
      }),
      new ComponentDependency(new IIDHabboTracking(), (tracking) => {
        this._tracking = tracking;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localizationManager) => {
        IssueCategoryNames.setLocalizationManager(localizationManager);
      }),
      new ComponentDependency(new IIDHabboFriendBar(), (friendBar) => {
        this._friendBar = friendBar;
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
  userSelected(userId, userName) {
    this._startPanel.userSelected(userId, userName);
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
  set initMsg(initMsg) {
    this._initMsg = initMsg;
  }
  set currentFlatId(currentFlatId) {
    this._currentFlatId = currentFlatId;
  }
  set cfhTopics(cfhTopics) {
    this._issueManager?.setCfhTopics(cfhTopics);
  }
  getXmlWindow(assetName, suffix = "_xml", layer = 1) {
    try {
      let asset = this.assets.getAssetByName(assetName + suffix);
      return asset != null ? (this._windowManager?.buildFromXML(asset.content, layer) ?? null) : null;
    } catch {
      return null;
    }
  }
  openHkPage(propertyKey, path) {
    HabboWebTools.navigateToURL(this.getProperty(propertyKey) + path, "housekeeping");
  }
  goToRoom(roomId) {
    this._navigator?.goToPrivateRoom(roomId);
  }
  openThread(groupId, threadId) {
    this.context.createLinkEvent(`groupforum/${groupId}/${threadId}`);
  }
  openThreadMessage(groupId, threadId, messageId) {
    this.context.createLinkEvent(`groupforum/${groupId}/${threadId}/${messageId}`);
  }
  logEvent(action, type) {
    this._tracking?.trackEventLog("Moderation", type, action);
  }
  trackGoogle(action, value = -1) {
    this._tracking?.trackGoogle("moderationManager", action, value);
  }
};
