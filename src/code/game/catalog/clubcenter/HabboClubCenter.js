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
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
  }
  get dependencies() {
    return [
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (communicationManager) => {
          this._communicationManager = communicationManager;
        },
        true,
      ),
      new ComponentDependency(
        new IIDSessionDataManager(),
        (sessionDataManager) => {
          this._sessionDataManager = sessionDataManager;
        },
        false,
      ),
      new ComponentDependency(
        new IIDAvatarRenderManager(),
        (avatarRenderManager) => {
          this._avatarRenderManager = avatarRenderManager;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboWindowManager(),
        (windowManager) => {
          this._windowManager = windowManager;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboLocalizationManager(),
        (localizationManager) => {
          this._localizationManager = localizationManager;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboCatalog(),
        (catalog) => {
          this._catalog = catalog;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboToolbar(),
        (toolbar) => {
          this._toolbar = toolbar;
        },
        false,
      ),
    ];
  }
  initComponent() {
    this._messageEvents = [];
    this.addMessageEvent(new ClubGiftInfoEvent((event) => this.onClubGiftInfo(event)));
    this.addMessageEvent(new ScrSendKickbackInfoMessageEvent((event) => this.onKickbackInfoMessageEvent(event)));
    this.addMessageEvent(new BadgesEvent((event) => this.onBadges(event)));
    this.context.addLinkEventTracker(this);
    if (this.getBoolean("offers.enabled") && this.getBoolean("offers.habboclub.enabled")) {
      this._offerCenter = this.catalog?.getOfferCenter(this) ?? null;
    }
  }
  dispose() {
    if (this._messageEvents != null && this._communicationManager != null)
      for (let messageEvent of this._messageEvents)
        this._communicationManager.removeHabboConnectionMessageEvent(messageEvent);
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
  linkReceived(link) {
    let parts = link.split("/");
    if (!(parts.length < 3)) {
      if (parts[1] === "open" && parts[2] === "hccenter") {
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
    let purse = this.getPurse();
    return (purse?.clubDays ?? 0) > 0
      ? ClubStatus.ACTIVE
      : (purse?.pastClubDays ?? 0) > 0 || (purse?.pastVipDays ?? 0) > 0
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
  processHotelLink(link) {
    this.context.createLinkEvent(link);
  }
  isKickbackEnabled() {
    let property = this.getProperty("hccenter.activity.enabled");
    return property === "" ? true : property === "1" || property === "true";
  }
  getOffers() {
    this._catalog?.getHabboClubOffers(ClubOfferRequestSourceEnum.SOURCE_QUICK_BUY_VIP_DIALOG);
  }
  indicateRewards() {}
  indicateVideoAvailable(videoAvailablePending) {
    if (this._view != null) {
      this._view.setVideoOfferButtonVisibility(
        videoAvailablePending,
        this._offerCenter != null && !this._offerCenter.showingVideo,
      );
    } else {
      this._videoAvailablePending = videoAvailablePending;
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
  addMessageEvent(messageEvent) {
    if (this._communicationManager != null) {
      this._messageEvents.push(this._communicationManager.addHabboConnectionMessageEvent(messageEvent));
    }
  }
  onKickbackInfoMessageEvent = __name((event) => {
    let parser = ClassUtils.getParserAs(event, ScrSendKickbackInfoMessageParser);
    if (parser != null) {
      this._data = parser.data;
      this._dataRequestPending = false;
      this._lastDataUpdateTime = Date.now();
      this.populate();
    }
  }, "onKickbackInfoMessageEvent");
  onClubGiftInfo = __name((event) => {
    let parser = event.getParser();
    if (parser != null) {
      this._giftsAvailable = parser.giftsAvailable;
      this.populate();
    }
  }, "onClubGiftInfo");
  onBadgeReady = __name((event) => {
    if (!(event.badgeId !== this._badgeId || this._sessionDataManager == null)) {
      this._sessionDataManager.events.removeEventListener?.(BadgeImageReadyEvent.BADGE_READY, this.onBadgeReady);
      this.populate();
    }
  }, "onBadgeReady");
  onBadges = __name((event) => {
    let parser = ClassUtils.getParserAs(event, BadgesParser);
    if (parser == null) return;
    if (this._badgeFragments == null) {
      this._badgeFragments = new Array(parser.totalFragments).fill(null);
    }
    let habboMap = new HabboMap();
    if (parser.currentFragment != null) {
      habboMap.concatenate(parser.currentFragment);
    }
    let badgeMap = this.addMessageFragment(habboMap, parser.totalFragments, parser.fragmentNo, this._badgeFragments);
    if (badgeMap != null) {
      this._badgeFragments = null;
      this._badgeId = BadgeResolver.resolveClubBadgeId(badgeMap.getKeys());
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
  addMessageFragment(map, totalFragments, fragmentNo, fragments) {
    if (totalFragments === 1) return map;
    fragments[fragmentNo] = map;
    for (let fragment of fragments) if (fragment == null) return null;
    let habboMap = new HabboMap();
    for (let fragment of fragments)
      if (fragment != null) {
        habboMap.concatenate(fragment);
        fragment.dispose();
      }
    return habboMap;
  }
};
