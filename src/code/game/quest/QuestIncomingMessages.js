var questIncomingMessagesDefineProperty = Object.defineProperty;
var questIncomingMessagesSetName = __name(
  (i, value) => questIncomingMessagesDefineProperty(i, "name", { value, configurable: true }),
  "__name",
);
var QuestIncomingMessages = class {
  static {
    __name(this, "IncomingMessages");
  }
  constructor(questEngine) {
    this._questEngine = questEngine;
    let communication = this._questEngine?.communication;
    communication?.addHabboConnectionMessageEvent(new QuestCompletedMessageEvent(this.onQuestCompleted));
    communication?.addHabboConnectionMessageEvent(new QuestCancelledMessageEvent(this.onQuestCancelled));
    communication?.addHabboConnectionMessageEvent(new CloseConnectionMessageEvent(this.onRoomExit));
    communication?.addHabboConnectionMessageEvent(new RoomEntryInfoMessageEvent(this.onRoomEnter));
    communication?.addHabboConnectionMessageEvent(new SeasonalQuestsMessageEvent(this.onSeasonalQuests));
    communication?.addHabboConnectionMessageEvent(new QuestsMessageEvent(this.onQuests));
    communication?.addHabboConnectionMessageEvent(new QuestMessageEvent(this.onQuest));
    communication?.addHabboConnectionMessageEvent(new IsFirstLoginOfDayEvent(this.onIsFirstLoginOfDay));
    communication?.addHabboConnectionMessageEvent(new AchievementsEvent(this.onAchievements));
    communication?.addHabboConnectionMessageEvent(
      new AchievementResolutionsMessageEvent(this.onAchievementResolutions),
    );
    communication?.addHabboConnectionMessageEvent(
      new AchievementResolutionProgressMessageEvent(this.onAchievementResolutionProgress),
    );
    communication?.addHabboConnectionMessageEvent(
      new AchievementResolutionCompletedMessageEvent(this.onAchievementResolutionCompleted),
    );
    communication?.addHabboConnectionMessageEvent(new AchievementEvent(this.onAchievement));
    communication?.addHabboConnectionMessageEvent(new AchievementsScoreEvent(this.onAchievementsScore));
    communication?.addHabboConnectionMessageEvent(new HabboAchievementNotificationMessageEvent(this.onLevelUp));
    communication?.addHabboConnectionMessageEvent(
      new CompetitionEntrySubmitResultMessageEvent(this.onCompetitionEntrySubmitResult),
    );
    communication?.addHabboConnectionMessageEvent(new CompetitionVotingInfoMessageEvent(this.onCompetitionVotingInfo));
    communication?.addHabboConnectionMessageEvent(new ObjectAddMessageEvent(this.onFurnisChanged));
    communication?.addHabboConnectionMessageEvent(new ObjectRemoveMessageEvent(this.onFurnisChanged));
    communication?.addHabboConnectionMessageEvent(new ObjectRemoveMultipleMessageEvent(this.onFurnisChanged));
    communication?.addHabboConnectionMessageEvent(new RoomSettingsSavedEvent(this.onRoomSettingsSaved));
    communication?.addHabboConnectionMessageEvent(new ScrSendUserInfoEvent(this.onSubscriptionUserInfoEvent));
    communication?.addHabboConnectionMessageEvent(new ActivityPointsMessageEvent(this.onActivityPoints));
    communication?.addHabboConnectionMessageEvent(
      new HabboActivityPointNotificationMessageEvent(this.onActivityPointsNotification),
    );
  }
  static {
    questIncomingMessagesSetName(this, "IncomingMessages");
  }
  _previewerDisposed = false;
  get disposed() {
    return this._previewerDisposed;
  }
  dispose() {
    this._previewerDisposed = true;
  }
  onQuestCompleted = questIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, QuestCompletedMessageParser);
    if (t != null && t.questData != null) {
      this._questEngine?.questController.onQuestCompleted(t.questData, t.showDialog);
      if (this._questEngine?.isSeasonalQuest(t.questData)) {
        this._questEngine.events.dispatchEvent?.(
          new QuestCompletedEvent(QuestCompletedEvent.QUEST_SEASONAL, t.questData),
        );
      }
    }
  }, "onQuestCompleted");
  onQuestCancelled = questIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, QuestCancelledMessageParser);
    if (t != null && t.quest != null) {
      this._questEngine?.questController.onQuestCancelled(t.quest.campaignChainCode);
      if (t.expired) {
        this._questEngine?.windowManager.alert("${quests.expired.title}", "${quests.expired.body}", 0, null);
      }
    }
  }, "onQuestCancelled");
  onQuests = questIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, QuestsMessageParser);
    if (t != null) {
      this._questEngine?.events.dispatchEvent?.(
        new QuestsListEvent(QuestsListEvent.QUESTS, t.quests ?? [], t.openWindow),
      );
    }
  }, "onQuests");
  onSeasonalQuests = questIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, SeasonalQuestsMessageParser);
    if (t != null) {
      this._questEngine?.events.dispatchEvent?.(
        new QuestsListEvent(QuestsListEvent.QUESTS_SEASONAL, t.quests ?? [], true),
      );
    }
  }, "onSeasonalQuests");
  onQuest = questIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, QuestMessageParser);
    if (t != null && t.quest != null) {
      this._questEngine?.questController.onQuest(t.quest);
    }
  }, "onQuest");
  onRoomEnter = questIncomingMessagesSetName((e) => {
    this._questEngine?.roomCompetitionController.onRoomEnter(e);
    if (this._questEngine != null) {
      this._questEngine.currentlyInRoom = true;
    }
  }, "onRoomEnter");
  onRoomExit = questIncomingMessagesSetName(() => {
    this._questEngine?.questController.onRoomExit();
    this._questEngine?.achievementController.onRoomExit();
    this._questEngine?.roomCompetitionController.onRoomExit();
    if (this._questEngine != null) {
      this._questEngine.currentlyInRoom = false;
    }
  }, "onRoomExit");
  onFurnisChanged = questIncomingMessagesSetName(() => {
    this._questEngine?.roomCompetitionController.onContextChanged();
  }, "onFurnisChanged");
  onRoomSettingsSaved = questIncomingMessagesSetName(() => {
    this._questEngine?.roomCompetitionController.onContextChanged();
  }, "onRoomSettingsSaved");
  onAchievements = questIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, AchievementsMessageParser);
    if (t != null) {
      this._questEngine?.achievementController.onAchievements(t.achievements ?? [], t.defaultCategory);
    }
  }, "onAchievements");
  onAchievementResolutions = questIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, AchievementResolutionsMessageParser);
    if (t != null) {
      this._questEngine?.achievementsResolutionController.onResolutionAchievements(
        t.stuffId,
        t.achievements,
        t.endTime,
      );
    }
  }, "onAchievementResolutions");
  onAchievementResolutionProgress = questIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, AchievementResolutionProgressMessageParser);
    if (t != null) {
      this._questEngine?.achievementsResolutionController.onResolutionProgress(
        t.stuffId,
        t.achievementId,
        t.requiredLevelBadgeCode,
        t.userProgress,
        t.totalProgress,
        t.endTime,
      );
    }
  }, "onAchievementResolutionProgress");
  onAchievementResolutionCompleted = questIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, AchievementResolutionCompletedMessageParser);
    if (t != null) {
      this._questEngine?.achievementsResolutionController.onResolutionCompleted(t.badgeCode, t.stuffCode);
    }
  }, "onAchievementResolutionCompleted");
  onAchievement = questIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, AchievementMessageParser);
    if (t != null && t.achievement != null) {
      this._questEngine?.achievementController.onAchievement(t.achievement);
      this._questEngine?.achievementsResolutionController.onAchievement(t.achievement);
    }
  }, "onAchievement");
  onAchievementsScore = questIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, AchievementsScoreMessageParser);
    if (t != null) {
      this._questEngine?.localization.registerParameter("achievements.categories.score", "score", t.score.toString());
    }
  }, "onAchievementsScore");
  onLevelUp = questIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, HabboAchievementNotificationMessageParser);
    if (t == null || t.data == null) return;
    let badgeBaseName = this._questEngine?.localization.getBadgeBaseName(t.data.badgeCode) ?? t.data.badgeCode;
    this._questEngine?.send(new EventLogMessageComposer("Achievements", badgeBaseName, "Leveled", "", t.data.level));
    this._questEngine?.achievementsResolutionController.onLevelUp(t.data);
  }, "onLevelUp");
  onIsFirstLoginOfDay = questIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, IsFirstLoginOfDayParser);
    if (t != null) {
      this._questEngine?.setIsFirstLoginOfDay(t.isFirstLoginOfDay);
    }
  }, "onIsFirstLoginOfDay");
  onCompetitionEntrySubmitResult = questIncomingMessagesSetName((e) => {
    this._questEngine?.roomCompetitionController.onCompetitionEntrySubmitResult(e);
  }, "onCompetitionEntrySubmitResult");
  onCompetitionVotingInfo = questIncomingMessagesSetName((e) => {
    this._questEngine?.roomCompetitionController.onCompetitionVotingInfo(e);
  }, "onCompetitionVotingInfo");
  onSubscriptionUserInfoEvent = questIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, ScrSendUserInfoMessageParser);
    if (t != null && t.isVIP && t.responseType === ScrSendUserInfoMessageParser.RESPONSE_TYPE_PURCHASE) {
      this._questEngine?.roomCompetitionController.sendRoomCompetitionInit();
    }
  }, "onSubscriptionUserInfoEvent");
  onActivityPoints = questIncomingMessagesSetName((e) => {
    let points = e.points;
    for (let r of ActivityPointTypeEnum.values()) this._questEngine?.questController.onActivityPoints(r, 0);
    for (let [r, a] of points.entries()) this._questEngine?.questController.onActivityPoints(r, a);
  }, "onActivityPoints");
  onActivityPointsNotification = questIncomingMessagesSetName((e) => {
    this._questEngine?.questController.onActivityPoints(e.type, e.amount);
  }, "onActivityPointsNotification");
};
