var EarningsController = class extends Component {
  static {
    __name(this, "EarningsController");
  }
  _view = null;
  _isFirstRewardStatus = true;
  _showingIndicator = false;
  constructor(e, t = 0, r = null) {
    super(e, t, r);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (e) => {
          this._communicationManager = e;
        },
        true,
      ),
      new ComponentDependency(new IIDSessionDataManager(), (e) => {
        this._sessionDataManager = e;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (e) => {
        this._windowManager = e;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (e) => {
        this._localizationManager = e;
      }),
      new ComponentDependency(new IIDHabboNotifications(), (e) => {
        this._notifications = e;
      }),
      new ComponentDependency(new IIDHabboCatalog(), (e) => {
        this._catalog = e;
      }),
      new ComponentDependency(new IIDHabboToolbar(), (e) => {
        this._toolbar = e;
      }),
    ]);
  }
  initComponent() {
    this._messageEvents = [];
    this.addMessageEvent(new IncomeRewardStatusMessageEvent((e) => this.onIncomeRewardStatusMessageEvent(e)));
    this.addMessageEvent(
      new IncomeRewardClaimResponseMessageEvent((e) => this.onIncomeRewardClaimResponseMessageEvent(e)),
    );
    this.addMessageEvent(new IncomeRewardNotificationMessageEvent(() => this.onIncomeRewardNotificationMessageEvent()));
    this.context.addLinkEventTracker(this);
  }
  get linkPattern() {
    return "habboUI/";
  }
  linkReceived(e) {
    let t = e.split("/");
    if (!(t.length < 3)) {
      if (t[1] === "open" && t[2] === "vault") {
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
  claimReward(e) {
    this._sessionDataManager?.claimReward(e);
  }
  removeView() {
    this._view?.dispose();
    this._view = null;
  }
  dispose() {
    if (!this.disposed) {
      if (this._messageEvents != null && this._communicationManager != null)
        for (let e of this._messageEvents) this._communicationManager.removeHabboConnectionMessageEvent(e);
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
  addMessageEvent(e) {
    if (this._communicationManager != null) {
      this._messageEvents?.push(this._communicationManager.addHabboConnectionMessageEvent(e));
    }
  }
  onIncomeRewardStatusMessageEvent = __name((e) => {
    let t = ClassUtils.getParserAs(e, IncomeRewardStatusMessageEventParser);
    if (t != null && t != null && (this._view?.onIncomeRewardDataReceived(t.data ?? []), !!this._isFirstRewardStatus)) {
      this._isFirstRewardStatus = false;
      for (let r of t.data)
        if (r.rewardType !== 0 && r.amount > 0) {
          this._showingIndicator = true;
          break;
        }
      if (this._showingIndicator) {
        this._toolbar?.refreshPurseAreaIndicators();
      }
    }
  }, "onIncomeRewardStatusMessageEvent");
  onIncomeRewardClaimResponseMessageEvent = __name((e) => {
    let t = ClassUtils.getParserAs(e, IncomeRewardClaimResponseMessageEventParser);
    if (t != null && t != null) {
      this._view?.onIncomeRewardClaimResponse(t.rewardCategory, t.result);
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
