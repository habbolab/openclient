var HabboQuestEngine = class HabboQuestEngine extends Component {
  static {
    __name(this, "HabboQuestEngine");
  }
  static UPDATE_PRIORITY = 5;
  static TWINKLE_ANIMATION_START_TIME = 800;
  static TWINKLE_ANIMATION_OBJECT_COUNT = 15;
  static DELAY_BETWEEN_TWINKLE_STARTS = 300;
  static QUESTS_WITH_PROMPTS = ["MOVEITEM", "ENTEROTHERSROOM", "CHANGEFIGURE", "FINDLIFEGUARDTOWER", "SCRATCHAPET"];
  _windowManager = null;
  _communication = null;
  _localization = null;
  _configuration = null;
  _incomingMessages = null;
  _questController;
  _achievementController;
  _roomCompetitionController;
  _toolbar = null;
  _catalog = null;
  _navigator = null;
  _notifications = null;
  _sessionDataManager = null;
  _habboHelp = null;
  _tracking = null;
  _twinkleImages = null;
  _currentlyInRoom = false;
  _roomEngine = null;
  _isFirstLoginOfDay = false;
  _wired = null;
  _dailyTasksController;
  _rewardTrack;
  _achievementsResolutionController;
  _seasonalCalendarWindow;
  constructor(e, t = 0, r = null) {
    super(e, t, r);
    this._seasonalCalendarWindow = new MainWindow(this);
    this._questController = new QuestController(this, this._seasonalCalendarWindow);
    this._achievementController = new AchievementController(this);
    this._achievementsResolutionController = new AchievementsResolutionController(this);
    this._roomCompetitionController = new RoomCompetitionController(this);
    this.queueInterface(new IIDHabboCommunicationManager(), this.onCommunicationComponentInit);
    this.queueInterface(new IIDHabboWindowManager(), this.onWindowManagerReady);
    this.queueInterface(new IIDHabboLocalizationManager(), this.onLocalizationManagerReady);
    this.queueInterface(new IIDHabboConfigurationManager(), this.onConfigurationReady);
    this.queueInterface(new IIDHabboToolbar(), this.onToolbarReady);
    this.queueInterface(new IIDHabboCatalog(), this.onCatalogReady);
    this.queueInterface(new IIDHabboNotifications(), this.onNotificationsReady);
    this.queueInterface(new IIDHabboHelp(), this.onHabboHelpReady);
    this.queueInterface(new IIDHabboNewNavigator(), this.onHabboNavigatorReady);
    this.queueInterface(new IIDSessionDataManager(), this.onSessionDataManagerReady);
    this.queueInterface(new IIDRoomEngine(), this.onRoomEngineReady);
    this.queueInterface(new IIDHabboTracking(), this.onTrackingReady);
    this.queueInterface(new IIDHabboUserDefinedRoomEvents(), this.onWiredReady);
    this._dailyTasksController = new DailyTasksController(this, e, 0, r);
    e?.attachComponent(this._dailyTasksController, [new IIDDailyTasks()]);
    this._rewardTrack = new RewardTrackController(this, e, 0, r);
    e?.attachComponent(this._rewardTrack, [new IIDRewardTrackController()]);
    e?.addLinkEventTracker?.(this);
    this.registerUpdateReceiver(this, HabboQuestEngine.UPDATE_PRIORITY);
  }
  dispose() {
    if (!this.disposed) {
      this.removeUpdateReceiver(this);
      this.context.removeLinkEventTracker?.(this);
      this._toolbar?.events.removeEventListener?.(HabboToolbarEvent.TOOLBAR_CLICK, this.onHabboToolbarEvent);
      if (this._toolbar != null) {
        this._toolbar.release(new IIDHabboToolbar());
        this._toolbar = null;
      }
      if (this._catalog != null) {
        this._catalog.release(new IIDHabboCatalog());
        this._catalog = null;
      }
      if (this._notifications != null) {
        this._notifications.release(new IIDHabboNotifications());
        this._notifications = null;
      }
      if (this._wired != null) {
        this._wired.release(new IIDHabboUserDefinedRoomEvents());
        this._wired = null;
      }
      if (this._windowManager != null) {
        this._windowManager.release(new IIDHabboWindowManager());
        this._windowManager = null;
      }
      if (this._localization != null) {
        this._localization.release(new IIDHabboLocalizationManager());
        this._localization = null;
      }
      if (this._configuration != null) {
        this._configuration.release(new IIDHabboConfigurationManager());
        this._configuration = null;
      }
      if (this._communication != null) {
        this._communication.release(new IIDHabboCommunicationManager());
        this._communication = null;
      }
      if (this._sessionDataManager != null) {
        this._sessionDataManager.events.removeEventListener?.(BadgeImageReadyEvent.BADGE_READY, this.onBadgeImageReady);
        this._sessionDataManager.release(new IIDSessionDataManager());
        this._sessionDataManager = null;
      }
      this._incomingMessages?.dispose();
      this._incomingMessages = null;
      if (this._habboHelp != null) {
        this._habboHelp.release(new IIDHabboHelp());
        this._habboHelp = null;
      }
      if (this._navigator != null) {
        this._navigator.release(new IIDHabboNewNavigator());
        this._navigator = null;
      }
      if (this._tracking != null) {
        this._tracking.release(new IIDHabboTracking());
        this._tracking = null;
      }
      this._twinkleImages?.dispose();
      this._twinkleImages = null;
      if (this._roomEngine != null) {
        this._roomEngine.release(new IIDRoomEngine());
        this._roomEngine = null;
      }
      if (this._rewardTrack !== null) {
        this._rewardTrack.dispose();
        this._rewardTrack = null;
      }
      super.dispose();
    }
  }
  get communication() {
    return this._communication;
  }
  get habboHelp() {
    return this._habboHelp;
  }
  get windowManager() {
    return this.requireComponent(this._windowManager, "windowManager");
  }
  get localization() {
    return this.requireComponent(this._localization, "localization");
  }
  get questController() {
    return this._questController;
  }
  get roomCompetitionController() {
    return this._roomCompetitionController;
  }
  get achievementController() {
    return this._achievementController;
  }
  get achievementsResolutionController() {
    return this._achievementsResolutionController;
  }
  get toolbar() {
    return this._toolbar;
  }
  get roomEngine() {
    return this._roomEngine;
  }
  get catalog() {
    return this._catalog;
  }
  get tracking() {
    return this._tracking;
  }
  get wired() {
    return this._wired;
  }
  get notifications() {
    return this._notifications;
  }
  get sessionDataManager() {
    return this.requireComponent(this._sessionDataManager, "sessionDataManager");
  }
  get configuration() {
    return this._configuration;
  }
  get navigator() {
    return this._navigator;
  }
  openCatalog(e) {
    let t = e.catalogPageName;
    if (t !== "") {
      this._catalog?.openCatalogPage(t);
    } else {
      this._catalog?.openCatalogPage("");
    }
  }
  openNavigator(e) {
    let r = this.hasLocalizedValue(`${e.getQuestLocalizationKey()}.searchtag`)
      ? `${e.getQuestLocalizationKey()}.searchtag`
      : `${e.getCampaignLocalizationKey()}.searchtag`;
    let a = this._localization?.getLocalization(r) ?? "";
    this._navigator?.legacyNavigator?.performTagSearch(a);
  }
  hasQuestRoomsIds() {
    let e = this.getQuestRoomIds();
    return e != null && e !== "";
  }
  goToQuestRooms() {
    if (!this.hasQuestRoomsIds()) return;
    let e = (this.getQuestRoomIds() ?? "").split(",");
    if (e.length === 0) return;
    let t = Math.max(0, Math.min(e.length - 1, Math.floor(Math.random() * e.length)));
    let r = Number.parseInt(e[t], 10);
    this._navigator?.legacyNavigator?.goToPrivateRoom(r);
  }
  ensureAchievementsInitialized() {
    this._achievementController.ensureAchievementsInitialized();
  }
  getAchievementLevel(e, t) {
    return this._achievementController.getAchievementLevel(e, t);
  }
  showAchievements() {
    this._achievementController.show();
  }
  showQuests() {
    if (!this._questController.questsList.isVisible()) {
      this._questController.onToolbarClick();
    }
  }
  reenableRoomCompetitionWindow() {
    this._roomCompetitionController.dontShowAgain = false;
  }
  send(e) {
    this._communication?.connection.send(e);
  }
  get rewardTrack() {
    return this._rewardTrack;
  }
  onCommunicationComponentInit = __name((e = null, t = null) => {
    this._communication = t;
    this._incomingMessages = new QuestIncomingMessages(this);
  }, "onCommunicationComponentInit");
  onWindowManagerReady = __name((e = null, t = null) => {
    this._windowManager = t;
  }, "onWindowManagerReady");
  onLocalizationManagerReady = __name((e = null, t = null) => {
    this._localization = t;
  }, "onLocalizationManagerReady");
  onConfigurationReady = __name((e = null, t = null) => {
    if (t != null) {
      this._configuration = t;
    }
  }, "onConfigurationReady");
  onCatalogReady = __name((e = null, t = null) => {
    if (!this.disposed) {
      this._catalog = t;
    }
  }, "onCatalogReady");
  onNotificationsReady = __name((e = null, t = null) => {
    if (!this.disposed) {
      this._notifications = t;
    }
  }, "onNotificationsReady");
  onSessionDataManagerReady = __name((e = null, t = null) => {
    if (!this.disposed) {
      this._sessionDataManager = t;
      this._sessionDataManager?.events.addEventListener?.(BadgeImageReadyEvent.BADGE_READY, this.onBadgeImageReady);
    }
  }, "onSessionDataManagerReady");
  onHabboHelpReady = __name((e = null, t = null) => {
    if (!this.disposed) {
      this._habboHelp = t;
    }
  }, "onHabboHelpReady");
  onHabboNavigatorReady = __name((e = null, t = null) => {
    if (!this.disposed) {
      this._navigator = t;
    }
  }, "onHabboNavigatorReady");
  onRoomEngineReady = __name((e = null, t = null) => {
    if (!this.disposed) {
      this._roomEngine = t;
    }
  }, "onRoomEngineReady");
  onTrackingReady = __name((e = null, t = null) => {
    if (!this.disposed) {
      this._tracking = t;
    }
  }, "onTrackingReady");
  onWiredReady = __name((e = null, t = null) => {
    if (!this.disposed) {
      this._wired = t;
    }
  }, "onWiredReady");
  onToolbarReady = __name((e = null, t = null) => {
    this._toolbar = t;
    this._toolbar?.events.addEventListener?.(HabboToolbarEvent.TOOLBAR_CLICK, this.onHabboToolbarEvent);
  }, "onToolbarReady");
  getQuestRowTitle(e) {
    let t = e.waitPeriodSeconds < 1 ? `${e.getQuestLocalizationKey()}.name` : "quests.list.questdelayed";
    return this._localization?.getLocalization(t, t) ?? t;
  }
  getQuestName(e) {
    let t = `${e.getQuestLocalizationKey()}.name`;
    return this._localization?.getLocalization(t, t) ?? t;
  }
  getQuestDesc(e) {
    let t = `${e.getQuestLocalizationKey()}.desc`;
    return this._localization?.getLocalization(t, t) ?? t;
  }
  getQuestHint(e) {
    let t = `${e.getQuestLocalizationKey()}.hint`;
    return this._localization?.getLocalization(t, t) ?? t;
  }
  getCampaignNameByCode(e) {
    let t = `${e}.name`;
    return this._localization?.getLocalization(t, t) ?? t;
  }
  getCampaignName(e) {
    return this.getCampaignNameByCode(e.getCampaignLocalizationKey());
  }
  getAchievementCategoryName(e) {
    let t = `quests.${e}.name`;
    return this._localization?.getLocalization(t, t) ?? t;
  }
  setupQuestImage(e, t) {
    let r = e.findChildByName("quest_pic_bitmap");
    let a =
      t.waitPeriodSeconds > 0
        ? "quest_timer_questionmark"
        : `${t.campaignCode}_${t.localizationCode}${t.imageVersion}${this.isQuestWithPrompts(t) ? "_a" : ""}`.toLowerCase();
    if (r != null) {
      r.assetUri = `\${image.library.questing.url}${a}.png`;
    }
  }
  setupPromptFrameImage(e, t, r) {
    let a = e.findChildByName(`prompt_pic_${r}`);
    if (a != null) {
      a.assetUri = `\${image.library.questing.url}${`${t.campaignCode}_${t.localizationCode}${t.imageVersion}_${r}`.toLowerCase()}.png`;
    }
  }
  setupRewardImage(e, t) {
    let r = e.findChildByName("currency_icon");
    if (r != null) {
      r.style = ActivityPointTypeEnum.getIconStyleFor(t, this, true);
    }
  }
  setupCampaignImage(e, t, r) {
    let a = e.findChildByName("campaign_pic_bitmap");
    if (a == null) return;
    if (!r) {
      a.visible = false;
      return;
    }
    a.visible = true;
    let s = t.campaignCode;
    if (this.isSeasonalQuest(t)) {
      s = `${this.getSeasonalCampaignCodePrefix()}_campaign_icon`;
    }
    a.assetUri = `\${image.library.questing.url}${s}.png`;
  }
  setupAchievementCategoryImage(e, t, r) {
    let a = e.findChildByName("category_pic_bitmap");
    if (a != null) {
      a.assetUri = "";
      a.assetUri = `\${image.library.questing.url}${r ? `ach_category_${t.code}` : `achicon_${t.code}`}.png`;
    }
  }
  isQuestWithPrompts(e) {
    return HabboQuestEngine.QUESTS_WITH_PROMPTS.includes(e.localizationCode);
  }
  refreshReward(e, t, r, a) {
    e = !(r < 0 || a < 1) && e;
    let s = t.findChildByName("reward_caption_txt");
    let o = t.findChildByName("reward_amount_txt");
    let d = t.findChildByName("currency_icon");
    if (o) {
      o.visible = e;
    }
    if (s) {
      s.visible = e;
    }
    if (d) {
      d.visible = e;
    }
    !(!e || o == null || s == null) &&
      ((o.caption = `${a}`),
      HabboQuestEngine.moveChildrenToRow(t, ["reward_caption_txt", "reward_amount_txt", "currency_icon"], s.x, 3),
      this.setupRewardImage(t, r));
  }
  static moveChildrenToRow(e, t, r, a) {
    for (let s of t) {
      let o = e.getChildByName(s);
      if (o != null && o.visible) {
        o.x = r;
        r += o.width + a;
      }
    }
  }
  update(e) {
    this._questController.update(e);
    this._achievementController.update(e);
    this._dailyTasksController.update(e);
    this._rewardTrack.update(e);
  }
  getTwinkleAnimation(e) {
    if (this._twinkleImages == null) {
      this._twinkleImages = new TwinkleImages(this);
    }
    let t = HabboQuestEngine.TWINKLE_ANIMATION_START_TIME;
    let r = new QuestAnimation(e.findChildByName("twinkle_bitmap"));
    for (let a = 0; a < HabboQuestEngine.TWINKLE_ANIMATION_OBJECT_COUNT; a++) {
      r.addObject(new Twinkle(this._twinkleImages, t));
      t += HabboQuestEngine.DELAY_BETWEEN_TWINKLE_STARTS;
    }
    return r;
  }
  get currentlyInRoom() {
    return this._currentlyInRoom;
  }
  set currentlyInRoom(e) {
    this._currentlyInRoom = e;
  }
  isSeasonalCalendarEnabled() {
    return this._configuration?.getBoolean("seasonalQuestCalendar.enabled") ?? false;
  }
  isSeasonalQuest(e) {
    let t = this.getSeasonalCampaignCodePrefix();
    return t !== "" && e.campaignCode.indexOf(t) === 0;
  }
  getSeasonalCampaignCodePrefix() {
    return this.getProperty("seasonalQuestCalendar.campaignPrefix");
  }
  setIsFirstLoginOfDay(e) {
    this._isFirstLoginOfDay = e;
  }
  get isFirstLoginOfDay() {
    return this._isFirstLoginOfDay;
  }
  hasLocalizedValue(e) {
    return (this._localization?.getLocalization(e, "") ?? "") !== "";
  }
  requestSeasonalQuests() {
    this.send(new GetSeasonalQuestsOnlyMessageComposer());
  }
  requestQuests() {
    this.send(new GetQuestsMessageComposer());
  }
  activateQuest(e) {
    this.send(new ActivateQuestMessageComposer(e));
  }
  get linkPattern() {
    return "questengine/";
  }
  linkReceived(e) {
    let t = e.split("/");
    if (!(t.length < 2))
      switch (t[1]) {
        case "gotorooms":
          this.goToQuestRooms();
          break;
        case "achievements":
          if (t.length === 3) {
            this._achievementController.show();
            this._achievementController.selectCategoryInternalLink(t[2]);
          } else {
            this.showAchievements();
          }
          break;
        case "quests":
          this._questController.onToolbarClick();
          break;
        default:
          break;
      }
  }
  getXmlWindow(e, t = 1) {
    try {
      let a = this.assets.getAssetByName(e);
      return a != null ? (this._windowManager?.buildFromXML(a.content, t) ?? null) : null;
    } catch {
      return null;
    }
  }
  getBoolean(e, t = false) {
    return this._configuration == null
      ? t
      : this._configuration.propertyExists(e)
        ? this._configuration.getBoolean(e)
        : t;
  }
  getInteger(e, t = 0) {
    return this._configuration?.getInteger(e, t) ?? t;
  }
  getProperty(e) {
    return this._configuration?.getProperty(e) ?? "";
  }
  interpolate(e) {
    return this._localization?.interpolate(e) ?? e;
  }
  getPreviousLevelBadgeId(e) {
    return this._localization?.getPreviousLevelBadgeId(e) ?? e;
  }
  getAchievementsInRoom() {
    return [];
  }
  onBadgeImageReady = __name((e) => {
    this._achievementController.onBadgeImageReady(e);
  }, "onBadgeImageReady");
  getQuestRoomIds() {
    return this._localization?.getLocalization(`quests.${this.getSeasonalCampaignCodePrefix()}.roomids`) ?? "";
  }
  onHabboToolbarEvent = __name((e) => {
    if (e.type === HabboToolbarEvent.TOOLBAR_CLICK && e.iconId === HabboToolbarIconEnum.ACHIEVEMENTS) {
      this._achievementController.onToolbarClick();
    }
  }, "onHabboToolbarEvent");
  requireComponent(e, t) {
    if (e == null) throw new Error(`HabboQuestEngine ${t} is not available.`);
    return e;
  }
};
