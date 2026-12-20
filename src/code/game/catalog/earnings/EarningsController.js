var EarningsController = class extends Component {
  static {
    __name(this, "EarningsController");
  }
  _view = null;
  _isFirstRewardStatus = true;
  _showingIndicator = false;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (communicationManager) => {
          this._communicationManager = communicationManager;
        },
        true,
      ),
      new ComponentDependency(new IIDSessionDataManager(), (sessionDataManager) => {
        this._sessionDataManager = sessionDataManager;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localizationManager) => {
        this._localizationManager = localizationManager;
      }),
      new ComponentDependency(new IIDHabboNotifications(), (notifications) => {
        this._notifications = notifications;
      }),
      new ComponentDependency(new IIDHabboCatalog(), (catalog) => {
        this._catalog = catalog;
      }),
      new ComponentDependency(new IIDHabboToolbar(), (toolbar) => {
        this._toolbar = toolbar;
      }),
    ]);
  }
  initComponent() {
    this._messageEvents = [];
    this.addMessageEvent(new IncomeRewardStatusMessageEvent((event) => this.onIncomeRewardStatusMessageEvent(event)));
    this.addMessageEvent(
      new IncomeRewardClaimResponseMessageEvent((event) => this.onIncomeRewardClaimResponseMessageEvent(event)),
    );
    this.addMessageEvent(new IncomeRewardNotificationMessageEvent(() => this.onIncomeRewardNotificationMessageEvent()));
    this.context.addLinkEventTracker(this);
  }
  get linkPattern() {
    return "habboUI/";
  }
  linkReceived(link) {
    let parts = link.split("/");
    if (!(parts.length < 3)) {
      if (parts[1] === "open" && parts[2] === "vault") {
        this.showEarnings();
      }
    }
  }
  get showingIndicator() {
    return this._showingIndicator;
  }
  get windowManager() {
    return this._windowManager;
  }
  get catalog() {
    return this._catalog;
  }
  openCatalogue() {
    this.context.createLinkEvent("catalog/open");
  }
  withdrawVaultCredits() {
    this._sessionDataManager?.withdrawCreditVault();
  }
  claimReward(rewardCategory) {
    this._sessionDataManager?.claimReward(rewardCategory);
  }
  removeView() {
    this._view?.dispose();
    this._view = null;
  }
  dispose() {
    if (!this.disposed) {
      if (this._messageEvents != null && this._communicationManager != null)
        for (let messageEvent of this._messageEvents)
          this._communicationManager.removeHabboConnectionMessageEvent(messageEvent);
      this.removeView();
      this._messageEvents = null;
      this._communicationManager = null;
      this._localizationManager = null;
      this._sessionDataManager = null;
      this._windowManager = null;
      this._notifications = null;
      this._catalog = null;
      this._toolbar = null;
      super.dispose();
    }
  }
  addMessageEvent(messageEvent) {
    if (this._communicationManager != null) {
      this._messageEvents?.push(this._communicationManager.addHabboConnectionMessageEvent(messageEvent));
    }
  }
  onIncomeRewardStatusMessageEvent = __name((event) => {
    let parser = ClassUtils.getParserAs(event, IncomeRewardStatusMessageEventParser);
    if (
      parser != null &&
      parser != null &&
      (this._view?.onIncomeRewardDataReceived(parser.data ?? []), !!this._isFirstRewardStatus)
    ) {
      this._isFirstRewardStatus = false;
      for (let reward of parser.data)
        if (reward.rewardType !== 0 && reward.amount > 0) {
          this._showingIndicator = true;
          break;
        }
      if (this._showingIndicator) {
        this._toolbar?.refreshPurseAreaIndicators();
      }
    }
  }, "onIncomeRewardStatusMessageEvent");
  onIncomeRewardClaimResponseMessageEvent = __name((event) => {
    let parser = ClassUtils.getParserAs(event, IncomeRewardClaimResponseMessageEventParser);
    if (parser != null && parser != null) {
      this._view?.onIncomeRewardClaimResponse(parser.rewardCategory, parser.result);
    }
  }, "onIncomeRewardClaimResponseMessageEvent");
  onIncomeRewardNotificationMessageEvent = __name(() => {
    this._notifications?.addItem("${notification.earning.new}", NotificationType.EARNING, null, "habboUI/open/vault");
    if (this._view != null && !this._view.disposed) {
      this._sessionDataManager?.getIncomeRewardStatus();
      return;
    }
    this._showingIndicator = true;
    this._toolbar?.refreshPurseAreaIndicators();
  }, "onIncomeRewardNotificationMessageEvent");
  showEarnings() {
    if (this._showingIndicator) {
      this._showingIndicator = false;
      this._toolbar?.refreshPurseAreaIndicators();
    }
    this._sessionDataManager?.getIncomeRewardStatus();
    if (this._view == null || this._view.disposed) {
      if (this._windowManager == null) return;
      this._view = new EarningsView(this, this._windowManager);
    }
  }
};
