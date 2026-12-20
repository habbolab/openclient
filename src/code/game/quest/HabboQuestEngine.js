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
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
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
    this._dailyTasksController = new DailyTasksController(this, context, 0, assetLibraryCollection);
    context?.attachComponent(this._dailyTasksController, [new IIDDailyTasks()]);
    this._rewardTrack = new RewardTrackController(this, context, 0, assetLibraryCollection);
    context?.attachComponent(this._rewardTrack, [new IIDRewardTrackController()]);
    context?.addLinkEventTracker?.(this);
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
    let searchTagKey = this.hasLocalizedValue(`${questMessageData.getQuestLocalizationKey()}.searchtag`)
      ? `${questMessageData.getQuestLocalizationKey()}.searchtag`
      : `${questMessageData.getCampaignLocalizationKey()}.searchtag`;
    let localization = this._localization?.getLocalization(searchTagKey) ?? "";
    this._navigator?.legacyNavigator?.performTagSearch(localization);
  }
  hasQuestRoomsIds() {
    let questRoomIds = this.getQuestRoomIds();
    return questRoomIds != null && questRoomIds !== "";
  }
  goToQuestRooms() {
    if (!this.hasQuestRoomsIds()) return;
    let roomIds = (this.getQuestRoomIds() ?? "").split(",");
    if (roomIds.length === 0) return;
    let index = Math.max(0, Math.min(roomIds.length - 1, Math.floor(Math.random() * roomIds.length)));
    let roomId = Number.parseInt(roomIds[index], 10);
    this._navigator?.legacyNavigator?.goToPrivateRoom(roomId);
  }
  ensureAchievementsInitialized() {
    this._achievementController.ensureAchievementsInitialized();
  }
  getAchievementLevel(categoryCode, badgePrefix) {
    return this._achievementController.getAchievementLevel(categoryCode, badgePrefix);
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
  onCommunicationComponentInit = __name((event = null, communication = null) => {
    this._communication = communication;
    this._incomingMessages = new QuestIncomingMessages(this);
  }, "onCommunicationComponentInit");
  onWindowManagerReady = __name((event = null, windowManager = null) => {
    this._windowManager = windowManager;
  }, "onWindowManagerReady");
  onLocalizationManagerReady = __name((event = null, localization = null) => {
    this._localization = localization;
  }, "onLocalizationManagerReady");
  onConfigurationReady = __name((event = null, configuration = null) => {
    if (configuration != null) {
      this._configuration = configuration;
    }
  }, "onConfigurationReady");
  onCatalogReady = __name((event = null, catalog = null) => {
    if (!this.disposed) {
      this._catalog = catalog;
    }
  }, "onCatalogReady");
  onNotificationsReady = __name((event = null, notifications = null) => {
    if (!this.disposed) {
      this._notifications = notifications;
    }
  }, "onNotificationsReady");
  onSessionDataManagerReady = __name((event = null, sessionDataManager = null) => {
    if (!this.disposed) {
      this._sessionDataManager = sessionDataManager;
      this._sessionDataManager?.events.addEventListener?.(BadgeImageReadyEvent.BADGE_READY, this.onBadgeImageReady);
    }
  }, "onSessionDataManagerReady");
  onHabboHelpReady = __name((event = null, habboHelp = null) => {
    if (!this.disposed) {
      this._habboHelp = habboHelp;
    }
  }, "onHabboHelpReady");
  onHabboNavigatorReady = __name((event = null, navigator = null) => {
    if (!this.disposed) {
      this._navigator = navigator;
    }
  }, "onHabboNavigatorReady");
  onRoomEngineReady = __name((event = null, roomEngine = null) => {
    if (!this.disposed) {
      this._roomEngine = roomEngine;
    }
  }, "onRoomEngineReady");
  onTrackingReady = __name((event = null, tracking = null) => {
    if (!this.disposed) {
      this._tracking = tracking;
    }
  }, "onTrackingReady");
  onWiredReady = __name((event = null, wired = null) => {
    if (!this.disposed) {
      this._wired = wired;
    }
  }, "onWiredReady");
  onToolbarReady = __name((event = null, toolbar = null) => {
    this._toolbar = toolbar;
    this._toolbar?.events.addEventListener?.(HabboToolbarEvent.TOOLBAR_CLICK, this.onHabboToolbarEvent);
  }, "onToolbarReady");
  getQuestRowTitle(questMessageData) {
    let key =
      questMessageData.waitPeriodSeconds < 1
        ? `${questMessageData.getQuestLocalizationKey()}.name`
        : "quests.list.questdelayed";
    return this._localization?.getLocalization(key, key) ?? key;
  }
  getQuestName(questMessageData) {
    let key = `${questMessageData.getQuestLocalizationKey()}.name`;
    return this._localization?.getLocalization(key, key) ?? key;
  }
  getQuestDesc(questMessageData) {
    let key = `${questMessageData.getQuestLocalizationKey()}.desc`;
    return this._localization?.getLocalization(key, key) ?? key;
  }
  getQuestHint(questMessageData) {
    let key = `${questMessageData.getQuestLocalizationKey()}.hint`;
    return this._localization?.getLocalization(key, key) ?? key;
  }
  getCampaignNameByCode(campaignCode) {
    let key = `${campaignCode}.name`;
    return this._localization?.getLocalization(key, key) ?? key;
  }
  getCampaignName(questMessageData) {
    return this.getCampaignNameByCode(questMessageData.getCampaignLocalizationKey());
  }
  getAchievementCategoryName(categoryCode) {
    let key = `quests.${categoryCode}.name`;
    return this._localization?.getLocalization(key, key) ?? key;
  }
  setupQuestImage(container, questMessageData) {
    let questPicBitmap = container.findChildByName("quest_pic_bitmap");
    let imageName =
      questMessageData.waitPeriodSeconds > 0
        ? "quest_timer_questionmark"
        : `${questMessageData.campaignCode}_${questMessageData.localizationCode}${questMessageData.imageVersion}${this.isQuestWithPrompts(questMessageData) ? "_a" : ""}`.toLowerCase();
    if (questPicBitmap != null) {
      questPicBitmap.assetUri = `\${image.library.questing.url}${imageName}.png`;
    }
  }
  setupPromptFrameImage(container, questMessageData, promptIndex) {
    let promptPicBitmap = container.findChildByName(`prompt_pic_${promptIndex}`);
    if (promptPicBitmap != null) {
      promptPicBitmap.assetUri = `\${image.library.questing.url}${`${questMessageData.campaignCode}_${questMessageData.localizationCode}${questMessageData.imageVersion}_${promptIndex}`.toLowerCase()}.png`;
    }
  }
  setupRewardImage(container, activityPointType) {
    let currencyIcon = container.findChildByName("currency_icon");
    if (currencyIcon != null) {
      currencyIcon.style = ActivityPointTypeEnum.getIconStyleFor(activityPointType, this, true);
    }
  }
  setupCampaignImage(container, questMessageData, show) {
    let campaignPicBitmap = container.findChildByName("campaign_pic_bitmap");
    if (campaignPicBitmap == null) return;
    if (!show) {
      campaignPicBitmap.visible = false;
      return;
    }
    campaignPicBitmap.visible = true;
    let imageCode = questMessageData.campaignCode;
    if (this.isSeasonalQuest(questMessageData)) {
      imageCode = `${this.getSeasonalCampaignCodePrefix()}_campaign_icon`;
    }
    campaignPicBitmap.assetUri = `\${image.library.questing.url}${imageCode}.png`;
  }
  setupAchievementCategoryImage(container, achievementCategory, isListEntry) {
    let categoryPicBitmap = container.findChildByName("category_pic_bitmap");
    if (categoryPicBitmap != null) {
      categoryPicBitmap.assetUri = "";
      categoryPicBitmap.assetUri = `\${image.library.questing.url}${isListEntry ? `ach_category_${achievementCategory.code}` : `achicon_${achievementCategory.code}`}.png`;
    }
  }
  isQuestWithPrompts(questMessageData) {
    return HabboQuestEngine.QUESTS_WITH_PROMPTS.includes(questMessageData.localizationCode);
  }
  refreshReward(showReward, container, pointType, points) {
    showReward = !(pointType < 0 || points < 1) && showReward;
    let rewardCaptionText = container.findChildByName("reward_caption_txt");
    let rewardAmountText = container.findChildByName("reward_amount_txt");
    let currencyIcon = container.findChildByName("currency_icon");
    if (rewardAmountText) {
      rewardAmountText.visible = showReward;
    }
    if (rewardCaptionText) {
      rewardCaptionText.visible = showReward;
    }
    if (currencyIcon) {
      currencyIcon.visible = showReward;
    }
    !(!showReward || rewardAmountText == null || rewardCaptionText == null) &&
      ((rewardAmountText.caption = `${points}`),
      HabboQuestEngine.moveChildrenToRow(
        container,
        ["reward_caption_txt", "reward_amount_txt", "currency_icon"],
        rewardCaptionText.x,
        3,
      ),
      this.setupRewardImage(container, pointType));
  }
  static moveChildrenToRow(container, names, nextX, spacing) {
    for (let name of names) {
      let child = container.getChildByName(name);
      if (child != null && child.visible) {
        child.x = nextX;
        nextX += child.width + spacing;
      }
    }
  }
  update(elapsedMsecs) {
    this._questController.update(elapsedMsecs);
    this._achievementController.update(elapsedMsecs);
    this._dailyTasksController.update(elapsedMsecs);
    this._rewardTrack.update(elapsedMsecs);
  }
  getTwinkleAnimation(container) {
    if (this._twinkleImages == null) {
      this._twinkleImages = new TwinkleImages(this);
    }
    let startTime = HabboQuestEngine.TWINKLE_ANIMATION_START_TIME;
    let questAnimation = new QuestAnimation(container.findChildByName("twinkle_bitmap"));
    for (let i = 0; i < HabboQuestEngine.TWINKLE_ANIMATION_OBJECT_COUNT; i++) {
      questAnimation.addObject(new Twinkle(this._twinkleImages, startTime));
      startTime += HabboQuestEngine.DELAY_BETWEEN_TWINKLE_STARTS;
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
  hasLocalizedValue(key) {
    return (this._localization?.getLocalization(key, "") ?? "") !== "";
  }
  requestSeasonalQuests() {
    this.send(new GetSeasonalQuestsOnlyMessageComposer());
  }
  requestQuests() {
    this.send(new GetQuestsMessageComposer());
  }
  activateQuest(questId) {
    this.send(new ActivateQuestMessageComposer(questId));
  }
  get linkPattern() {
    return "questengine/";
  }
  linkReceived(link) {
    let parts = link.split("/");
    if (!(parts.length < 2))
      switch (parts[1]) {
        case "gotorooms":
          this.goToQuestRooms();
          break;
        case "achievements":
          if (parts.length === 3) {
            this._achievementController.show();
            this._achievementController.selectCategoryInternalLink(parts[2]);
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
  getXmlWindow(assetName, layer = 1) {
    try {
      let asset = this.assets.getAssetByName(assetName);
      return asset != null ? (this._windowManager?.buildFromXML(asset.content, layer) ?? null) : null;
    } catch {
      return null;
    }
  }
  getBoolean(key, defaultValue = false) {
    return this._configuration == null
      ? defaultValue
      : this._configuration.propertyExists(key)
        ? this._configuration.getBoolean(key)
        : defaultValue;
  }
  getInteger(key, defaultValue = 0) {
    return this._configuration?.getInteger(key, defaultValue) ?? defaultValue;
  }
  getProperty(key) {
    return this._configuration?.getProperty(key) ?? "";
  }
  interpolate(value) {
    return this._localization?.interpolate(value) ?? value;
  }
  getPreviousLevelBadgeId(badgeId) {
    return this._localization?.getPreviousLevelBadgeId(badgeId) ?? badgeId;
  }
  getAchievementsInRoom() {
    return [];
  }
  onBadgeImageReady = __name((badgeImageReadyEvent) => {
    this._achievementController.onBadgeImageReady(badgeImageReadyEvent);
  }, "onBadgeImageReady");
  getQuestRoomIds() {
    return this._localization?.getLocalization(`quests.${this.getSeasonalCampaignCodePrefix()}.roomids`) ?? "";
  }
  onHabboToolbarEvent = __name((toolbarEvent) => {
    if (
      toolbarEvent.type === HabboToolbarEvent.TOOLBAR_CLICK &&
      toolbarEvent.iconId === HabboToolbarIconEnum.ACHIEVEMENTS
    ) {
      this._achievementController.onToolbarClick();
    }
  }, "onHabboToolbarEvent");
  requireComponent(component, name) {
    if (component == null) throw new Error(`HabboQuestEngine ${name} is not available.`);
    return component;
  }
};
