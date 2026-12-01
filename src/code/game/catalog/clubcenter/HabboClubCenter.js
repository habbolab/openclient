var HabboClubCenter = class HabboClubCenter extends Component {
  static {
    __name(this, "HabboClubCenter");
  }
  static USE_FAKE_DATA = false;
  static DATA_UPDATE_INTERVAL_MSEC = 1e4;
  _videoAvailablePending = false;
  _view = null;
  _specialInfoBubble = null;
  _data = null;
  _lastDataUpdateTime = -HabboClubCenter.DATA_UPDATE_INTERVAL_MSEC;
  _dataRequestPending = false;
  _badgeId = null;
  _giftsAvailable = 0;
  _badgeFragments = null;
  constructor(e, t = 0, r = null) {
    super(e, t, r);
  }
  get dependencies() {
    return [
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (e) => {
          this._communicationManager = e;
        },
        true,
      ),
      new ComponentDependency(
        new IIDSessionDataManager(),
        (e) => {
          this._sessionDataManager = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDAvatarRenderManager(),
        (e) => {
          this._avatarRenderManager = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboWindowManager(),
        (e) => {
          this._windowManager = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboLocalizationManager(),
        (e) => {
          this._localizationManager = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboCatalog(),
        (e) => {
          this._catalog = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboToolbar(),
        (e) => {
          this._toolbar = e;
        },
        false,
      ),
    ];
  }
  initComponent() {
    this._messageEvents = [];
    this.addMessageEvent(new ClubGiftInfoEvent((e) => this.onClubGiftInfo(e)));
    this.addMessageEvent(new ScrSendKickbackInfoMessageEvent((e) => this.onKickbackInfoMessageEvent(e)));
    this.addMessageEvent(new BadgesEvent((e) => this.onBadges(e)));
    this.context.addLinkEventTracker(this);
    if (this.getBoolean("offers.enabled") && this.getBoolean("offers.habboclub.enabled")) {
      this._offerCenter = this.catalog?.getOfferCenter(this) ?? null;
    }
  }
  dispose() {
    if (this._messageEvents != null && this._communicationManager != null)
      for (let e of this._messageEvents) this._communicationManager.removeHabboConnectionMessageEvent(e);
    this._sessionDataManager?.events.removeEventListener?.(BadgeImageReadyEvent.BADGE_READY, this.onBadgeReady);
    this._offerCenter = null;
    this.removeView();
    this._data = null;
    this._messageEvents = [];
    super.dispose();
  }
  get linkPattern() {
    return "habboUI/";
  }
  linkReceived(e) {
    let t = e.split("/");
    if (!(t.length < 3)) {
      if (t[1] === "open" && t[2] === "hccenter") {
        this.showClubCenter();
      }
    }
  }
  get localization() {
    return this.catalog?.localization ?? null;
  }
  get avatarRenderManager_() {
    return this._avatarRenderManager;
  }
  get offerCenter() {
    return this._offerCenter;
  }
  get stage() {
    return this.context.displayObjectContainer_?.stage ?? null;
  }
  resolveClubStatus() {
    let e = this.getPurse();
    return (e?.clubDays ?? 0) > 0
      ? ClubStatus.ACTIVE
      : (e?.pastClubDays ?? 0) > 0 || (e?.pastVipDays ?? 0) > 0
        ? ClubStatus.EXPIRED
        : ClubStatus.NONE;
  }
  openPurchasePage() {
    this.catalog?.openCatalogPage(CatalogPageName.CATALOG_PAGE_CLUB, CatalogType.NORMAL);
  }
  openClubGiftPage() {
    this.catalog?.openCatalogPage(CatalogPageName.CATALOG_PAGE_CLUB_GIFTS, CatalogType.NORMAL);
  }
  showPaydayBreakdownView() {
    if (this._specialInfoBubble != null) {
      this.removeBreakdown();
      return;
    }
    this._specialInfoBubble = new ClubSpecialInfoBubbleView(
      this,
      this._windowManager,
      this._data,
      this._view?.getSpecialCalloutAnchor() ?? null,
    );
  }
  openPaydayHelpPage() {
    this.context.createLinkEvent("habbopages/hcpayday");
  }
  openHelpPage() {
    this.context.createLinkEvent("habbopages/habboclub");
  }
  processHotelLink(e) {
    this.context.createLinkEvent(e);
  }
  isKickbackEnabled() {
    let e = this.getProperty("hccenter.activity.enabled");
    return e === "" ? true : e === "1" || e === "true";
  }
  getOffers() {
    this._catalog?.getHabboClubOffers(ClubOfferRequestSourceEnum.SOURCE_QUICK_BUY_VIP_DIALOG);
  }
  indicateRewards() {}
  indicateVideoAvailable(e) {
    if (this._view != null) {
      this._view.setVideoOfferButtonVisibility(e, this._offerCenter != null && !this._offerCenter.showingVideo);
    } else {
      this._videoAvailablePending = e;
    }
  }
  removeView() {
    this._view?.dispose();
    this._view = null;
    this.removeBreakdown();
    this._dataRequestPending = false;
  }
  removeBreakdown() {
    this._specialInfoBubble?.dispose();
    this._specialInfoBubble = null;
  }
  get catalog() {
    return this._catalog;
  }
  showClubCenter() {
    if (this._view == null && this._windowManager != null && this._sessionDataManager != null) {
      this._view = new ClubCenterView(this, this._windowManager, this._sessionDataManager.figure);
    }
    if (this.updateNeeded()) {
      this.updateData();
    } else {
      this.populate();
    }
    if (this._offerCenter != null && this._view != null && this._videoAvailablePending) {
      this._videoAvailablePending = false;
      this.indicateVideoAvailable(true);
    }
  }
  addMessageEvent(e) {
    if (this._communicationManager != null) {
      this._messageEvents.push(this._communicationManager.addHabboConnectionMessageEvent(e));
    }
  }
  onKickbackInfoMessageEvent = __name((e) => {
    let t = ClassUtils.getParserAs(e, ScrSendKickbackInfoMessageParser);
    if (t != null) {
      this._data = t.data;
      this._dataRequestPending = false;
      this._lastDataUpdateTime = Date.now();
      this.populate();
    }
  }, "onKickbackInfoMessageEvent");
  onClubGiftInfo = __name((e) => {
    let t = e.getParser();
    if (t != null) {
      this._giftsAvailable = t.giftsAvailable;
      this.populate();
    }
  }, "onClubGiftInfo");
  onBadgeReady = __name((e) => {
    if (!(e.badgeId !== this._badgeId || this._sessionDataManager == null)) {
      this._sessionDataManager.events.removeEventListener?.(BadgeImageReadyEvent.BADGE_READY, this.onBadgeReady);
      this.populate();
    }
  }, "onBadgeReady");
  onBadges = __name((e) => {
    let t = ClassUtils.getParserAs(e, BadgesParser);
    if (t == null) return;
    if (this._badgeFragments == null) {
      this._badgeFragments = new Array(t.totalFragments).fill(null);
    }
    let r = new HabboMap();
    if (t.currentFragment != null) {
      r.concatenate(t.currentFragment);
    }
    let a = this.addMessageFragment(r, t.totalFragments, t.fragmentNo, this._badgeFragments);
    if (a != null) {
      this._badgeFragments = null;
      this._badgeId = BadgeResolver.resolveClubBadgeId(a.getKeys());
    }
  }, "onBadges");
  updateNeeded() {
    return (
      !this._dataRequestPending && Date.now() - this._lastDataUpdateTime > HabboClubCenter.DATA_UPDATE_INTERVAL_MSEC
    );
  }
  updateData() {
    this._dataRequestPending = true;
    this._communicationManager?.connection.send(new GetBadgesComposer());
    this._communicationManager?.connection.send(new GetClubGiftMessageComposer());
    if (!HabboClubCenter.USE_FAKE_DATA) {
      this._communicationManager?.connection.send(new ScrGetKickbackInfoMessageComposer());
      return;
    }
    this._data = {
      currentHcStreak: 0,
      firstSubscriptionDate: "",
      kickbackPercentage: 0,
      totalCreditsMissed: 0,
      totalCreditsRewarded: 0,
      totalCreditsSpent: 0,
      creditRewardForStreakBonus: 0,
      creditRewardForMonthlySpent: 0,
      timeUntilPayday: 0,
    };
    this.populate();
  }
  populate() {
    if (this._view != null) {
      this._view.dataReceived(
        this._data,
        this.getPurse(),
        this._giftsAvailable,
        BadgeResolver.resolveBadgeBitmap(this._badgeId, this.onBadgeReady, this._sessionDataManager),
      );
    }
  }
  getPurse() {
    return this.catalog?.getPurse() ?? null;
  }
  addMessageFragment(e, t, r, a) {
    if (t === 1) return e;
    a[r] = e;
    for (let o of a) if (o == null) return null;
    let s = new HabboMap();
    for (let o of a)
      if (o != null) {
        s.concatenate(o);
        o.dispose();
      }
    return s;
  }
};
