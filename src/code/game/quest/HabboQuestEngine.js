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
  constructor(e, t = 0, assetLibraryCollection = null) {
    super(e, t, assetLibraryCollection);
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
    this._dailyTasksController = new DailyTasksController(this, e, 0, assetLibraryCollection);
    e?.attachComponent(this._dailyTasksController, [new IIDDailyTasks()]);
    this._rewardTrack = new RewardTrackController(this, e, 0, assetLibraryCollection);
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
  openCatalog(questMessageData) {
    let catalogPageName = questMessageData.catalogPageName;
    if (catalogPageName !== "") {
      this._catalog?.openCatalogPage(catalogPageName);
    } else {
      this._catalog?.openCatalogPage("");
    }
  }
  openNavigator(questMessageData) {
    let r = this.hasLocalizedValue(`${questMessageData.getQuestLocalizationKey()}.searchtag`)
      ? `${questMessageData.getQuestLocalizationKey()}.searchtag`
      : `${questMessageData.getCampaignLocalizationKey()}.searchtag`;
    let localization = this._localization?.getLocalization(r) ?? "";
    this._navigator?.legacyNavigator?.performTagSearch(localization);
  }
  hasQuestRoomsIds() {
    let questRoomIds = this.getQuestRoomIds();
    return questRoomIds != null && questRoomIds !== "";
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
  send(messageComposer) {
    this._communication?.connection.send(messageComposer);
  }
  get rewardTrack() {
    return this._rewardTrack;
  }
  onCommunicationComponentInit = __name((e = null, communication = null) => {
    this._communication = communication;
    this._incomingMessages = new QuestIncomingMessages(this);
  }, "onCommunicationComponentInit");
  onWindowManagerReady = __name((e = null, windowManager = null) => {
    this._windowManager = windowManager;
  }, "onWindowManagerReady");
  onLocalizationManagerReady = __name((e = null, localization = null) => {
    this._localization = localization;
  }, "onLocalizationManagerReady");
  onConfigurationReady = __name((e = null, configuration = null) => {
    if (configuration != null) {
      this._configuration = configuration;
    }
  }, "onConfigurationReady");
  onCatalogReady = __name((e = null, catalog = null) => {
    if (!this.disposed) {
      this._catalog = catalog;
    }
  }, "onCatalogReady");
  onNotificationsReady = __name((e = null, notifications = null) => {
    if (!this.disposed) {
      this._notifications = notifications;
    }
  }, "onNotificationsReady");
  onSessionDataManagerReady = __name((e = null, sessionDataManager = null) => {
    if (!this.disposed) {
      this._sessionDataManager = sessionDataManager;
      this._sessionDataManager?.events.addEventListener?.(BadgeImageReadyEvent.BADGE_READY, this.onBadgeImageReady);
    }
  }, "onSessionDataManagerReady");
  onHabboHelpReady = __name((e = null, habboHelp = null) => {
    if (!this.disposed) {
      this._habboHelp = habboHelp;
    }
  }, "onHabboHelpReady");
  onHabboNavigatorReady = __name((e = null, navigator = null) => {
    if (!this.disposed) {
      this._navigator = navigator;
    }
  }, "onHabboNavigatorReady");
  onRoomEngineReady = __name((e = null, roomEngine = null) => {
    if (!this.disposed) {
      this._roomEngine = roomEngine;
    }
  }, "onRoomEngineReady");
  onTrackingReady = __name((e = null, tracking = null) => {
    if (!this.disposed) {
      this._tracking = tracking;
    }
  }, "onTrackingReady");
  onWiredReady = __name((e = null, wired = null) => {
    if (!this.disposed) {
      this._wired = wired;
    }
  }, "onWiredReady");
  onToolbarReady = __name((e = null, toolbar = null) => {
    this._toolbar = toolbar;
    this._toolbar?.events.addEventListener?.(HabboToolbarEvent.TOOLBAR_CLICK, this.onHabboToolbarEvent);
  }, "onToolbarReady");
  getQuestRowTitle(questMessageData) {
    let t =
      questMessageData.waitPeriodSeconds < 1
        ? `${questMessageData.getQuestLocalizationKey()}.name`
        : "quests.list.questdelayed";
    return this._localization?.getLocalization(t, t) ?? t;
  }
  getQuestName(questMessageData) {
    let t = `${questMessageData.getQuestLocalizationKey()}.name`;
    return this._localization?.getLocalization(t, t) ?? t;
  }
  getQuestDesc(questMessageData) {
    let t = `${questMessageData.getQuestLocalizationKey()}.desc`;
    return this._localization?.getLocalization(t, t) ?? t;
  }
  getQuestHint(questMessageData) {
    let t = `${questMessageData.getQuestLocalizationKey()}.hint`;
    return this._localization?.getLocalization(t, t) ?? t;
  }
  getCampaignNameByCode(e) {
    let t = `${e}.name`;
    return this._localization?.getLocalization(t, t) ?? t;
  }
  getCampaignName(questMessageData) {
    return this.getCampaignNameByCode(questMessageData.getCampaignLocalizationKey());
  }
  getAchievementCategoryName(e) {
    let t = `quests.${e}.name`;
    return this._localization?.getLocalization(t, t) ?? t;
  }
  setupQuestImage(e, questMessageData) {
    let childByName = e.findChildByName("quest_pic_bitmap");
    let a =
      questMessageData.waitPeriodSeconds > 0
        ? "quest_timer_questionmark"
        : `${questMessageData.campaignCode}_${questMessageData.localizationCode}${questMessageData.imageVersion}${this.isQuestWithPrompts(questMessageData) ? "_a" : ""}`.toLowerCase();
    if (childByName != null) {
      childByName.assetUri = `\${image.library.questing.url}${a}.png`;
    }
  }
  setupPromptFrameImage(e, questMessageData, r) {
    let childByName = e.findChildByName(`prompt_pic_${r}`);
    if (childByName != null) {
      childByName.assetUri = `\${image.library.questing.url}${`${questMessageData.campaignCode}_${questMessageData.localizationCode}${questMessageData.imageVersion}_${r}`.toLowerCase()}.png`;
    }
  }
  setupRewardImage(e, t) {
    let childByName = e.findChildByName("currency_icon");
    if (childByName != null) {
      childByName.style = ActivityPointTypeEnum.getIconStyleFor(t, this, true);
    }
  }
  setupCampaignImage(e, questMessageData, r) {
    let childByName = e.findChildByName("campaign_pic_bitmap");
    if (childByName == null) return;
    if (!r) {
      childByName.visible = false;
      return;
    }
    childByName.visible = true;
    let s = questMessageData.campaignCode;
    if (this.isSeasonalQuest(questMessageData)) {
      s = `${this.getSeasonalCampaignCodePrefix()}_campaign_icon`;
    }
    childByName.assetUri = `\${image.library.questing.url}${s}.png`;
  }
  setupAchievementCategoryImage(e, achievementCategory, r) {
    let childByName = e.findChildByName("category_pic_bitmap");
    if (childByName != null) {
      childByName.assetUri = "";
      childByName.assetUri = `\${image.library.questing.url}${r ? `ach_category_${achievementCategory.code}` : `achicon_${achievementCategory.code}`}.png`;
    }
  }
  isQuestWithPrompts(questMessageData) {
    return HabboQuestEngine.QUESTS_WITH_PROMPTS.includes(questMessageData.localizationCode);
  }
  refreshReward(e, t, r, a) {
    e = !(r < 0 || a < 1) && e;
    let childByName = t.findChildByName("reward_caption_txt");
    let childByName2 = t.findChildByName("reward_amount_txt");
    let childByName3 = t.findChildByName("currency_icon");
    if (childByName2) {
      childByName2.visible = e;
    }
    if (childByName) {
      childByName.visible = e;
    }
    if (childByName3) {
      childByName3.visible = e;
    }
    !(!e || childByName2 == null || childByName == null) &&
      ((childByName2.caption = `${a}`),
      HabboQuestEngine.moveChildrenToRow(
        t,
        ["reward_caption_txt", "reward_amount_txt", "currency_icon"],
        childByName.x,
        3,
      ),
      this.setupRewardImage(t, r));
  }
  static moveChildrenToRow(e, t, r, a) {
    for (let s of t) {
      let childByName = e.getChildByName(s);
      if (childByName != null && childByName.visible) {
        childByName.x = r;
        r += childByName.width + a;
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
    let questAnimation = new QuestAnimation(e.findChildByName("twinkle_bitmap"));
    for (let i = 0; i < HabboQuestEngine.TWINKLE_ANIMATION_OBJECT_COUNT; i++) {
      questAnimation.addObject(new Twinkle(this._twinkleImages, t));
      t += HabboQuestEngine.DELAY_BETWEEN_TWINKLE_STARTS;
    }
    return questAnimation;
  }
  get currentlyInRoom() {
    return this._currentlyInRoom;
  }
  set currentlyInRoom(currentlyInRoom) {
    this._currentlyInRoom = currentlyInRoom;
  }
  isSeasonalCalendarEnabled() {
    return this._configuration?.getBoolean("seasonalQuestCalendar.enabled") ?? false;
  }
  isSeasonalQuest(questMessageData) {
    let seasonalCampaignCodePrefix = this.getSeasonalCampaignCodePrefix();
    return seasonalCampaignCodePrefix !== "" && questMessageData.campaignCode.indexOf(seasonalCampaignCodePrefix) === 0;
  }
  getSeasonalCampaignCodePrefix() {
    return this.getProperty("seasonalQuestCalendar.campaignPrefix");
  }
  setIsFirstLoginOfDay(isFirstLoginOfDay) {
    this._isFirstLoginOfDay = isFirstLoginOfDay;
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
      let assetByName = this.assets.getAssetByName(e);
      return assetByName != null ? (this._windowManager?.buildFromXML(assetByName.content, t) ?? null) : null;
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
