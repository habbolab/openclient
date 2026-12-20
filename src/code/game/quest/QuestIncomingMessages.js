var questIncomingMessagesDefineProperty = Object.defineProperty;
var questIncomingMessagesSetName = __name(
  (target, value) => questIncomingMessagesDefineProperty(target, "name", { value, configurable: true }),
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
  onQuestCompleted = questIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, QuestCompletedMessageParser);
    if (parser != null && parser.questData != null) {
      this._questEngine?.questController.onQuestCompleted(parser.questData, parser.showDialog);
      if (this._questEngine?.isSeasonalQuest(parser.questData)) {
        this._questEngine.events.dispatchEvent?.(
          new QuestCompletedEvent(QuestCompletedEvent.QUEST_SEASONAL, parser.questData),
        );
      }
    }
  }, "onQuestCompleted");
  onQuestCancelled = questIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, QuestCancelledMessageParser);
    if (parser != null && parser.quest != null) {
      this._questEngine?.questController.onQuestCancelled(parser.quest.campaignChainCode);
      if (parser.expired) {
        this._questEngine?.windowManager.alert("${quests.expired.title}", "${quests.expired.body}", 0, null);
      }
    }
  }, "onQuestCancelled");
  onQuests = questIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, QuestsMessageParser);
    if (parser != null) {
      this._questEngine?.events.dispatchEvent?.(
        new QuestsListEvent(QuestsListEvent.QUESTS, parser.quests ?? [], parser.openWindow),
      );
    }
  }, "onQuests");
  onSeasonalQuests = questIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, SeasonalQuestsMessageParser);
    if (parser != null) {
      this._questEngine?.events.dispatchEvent?.(
        new QuestsListEvent(QuestsListEvent.QUESTS_SEASONAL, parser.quests ?? [], true),
      );
    }
  }, "onSeasonalQuests");
  onQuest = questIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, QuestMessageParser);
    if (parser != null && parser.quest != null) {
      this._questEngine?.questController.onQuest(parser.quest);
    }
  }, "onQuest");
  onRoomEnter = questIncomingMessagesSetName((event) => {
    this._questEngine?.roomCompetitionController.onRoomEnter(event);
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
  onAchievements = questIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, AchievementsMessageParser);
    if (parser != null) {
      this._questEngine?.achievementController.onAchievements(parser.achievements ?? [], parser.defaultCategory);
    }
  }, "onAchievements");
  onAchievementResolutions = questIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, AchievementResolutionsMessageParser);
    if (parser != null) {
      this._questEngine?.achievementsResolutionController.onResolutionAchievements(
        parser.stuffId,
        parser.achievements,
        parser.endTime,
      );
    }
  }, "onAchievementResolutions");
  onAchievementResolutionProgress = questIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, AchievementResolutionProgressMessageParser);
    if (parser != null) {
      this._questEngine?.achievementsResolutionController.onResolutionProgress(
        parser.stuffId,
        parser.achievementId,
        parser.requiredLevelBadgeCode,
        parser.userProgress,
        parser.totalProgress,
        parser.endTime,
      );
    }
  }, "onAchievementResolutionProgress");
  onAchievementResolutionCompleted = questIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, AchievementResolutionCompletedMessageParser);
    if (parser != null) {
      this._questEngine?.achievementsResolutionController.onResolutionCompleted(parser.badgeCode, parser.stuffCode);
    }
  }, "onAchievementResolutionCompleted");
  onAchievement = questIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, AchievementMessageParser);
    if (parser != null && parser.achievement != null) {
      this._questEngine?.achievementController.onAchievement(parser.achievement);
      this._questEngine?.achievementsResolutionController.onAchievement(parser.achievement);
    }
  }, "onAchievement");
  onAchievementsScore = questIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, AchievementsScoreMessageParser);
    if (parser != null) {
      this._questEngine?.localization.registerParameter(
        "achievements.categories.score",
        "score",
        parser.score.toString(),
      );
    }
  }, "onAchievementsScore");
  onLevelUp = questIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, HabboAchievementNotificationMessageParser);
    if (parser == null || parser.data == null) return;
    let badgeBaseName =
      this._questEngine?.localization.getBadgeBaseName(parser.data.badgeCode) ?? parser.data.badgeCode;
    this._questEngine?.send(
      new EventLogMessageComposer("Achievements", badgeBaseName, "Leveled", "", parser.data.level),
    );
    this._questEngine?.achievementsResolutionController.onLevelUp(parser.data);
  }, "onLevelUp");
  onIsFirstLoginOfDay = questIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, IsFirstLoginOfDayParser);
    if (parser != null) {
      this._questEngine?.setIsFirstLoginOfDay(parser.isFirstLoginOfDay);
    }
  }, "onIsFirstLoginOfDay");
  onCompetitionEntrySubmitResult = questIncomingMessagesSetName((event) => {
    this._questEngine?.roomCompetitionController.onCompetitionEntrySubmitResult(event);
  }, "onCompetitionEntrySubmitResult");
  onCompetitionVotingInfo = questIncomingMessagesSetName((event) => {
    this._questEngine?.roomCompetitionController.onCompetitionVotingInfo(event);
  }, "onCompetitionVotingInfo");
  onSubscriptionUserInfoEvent = questIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, ScrSendUserInfoMessageParser);
    if (parser != null && parser.isVIP && parser.responseType === ScrSendUserInfoMessageParser.RESPONSE_TYPE_PURCHASE) {
      this._questEngine?.roomCompetitionController.sendRoomCompetitionInit();
    }
  }, "onSubscriptionUserInfoEvent");
  onActivityPoints = questIncomingMessagesSetName((event) => {
    let points = event.points;
    for (let type of ActivityPointTypeEnum.values()) this._questEngine?.questController.onActivityPoints(type, 0);
    for (let [type, amount] of points.entries()) this._questEngine?.questController.onActivityPoints(type, amount);
  }, "onActivityPoints");
  onActivityPointsNotification = questIncomingMessagesSetName((event) => {
    this._questEngine?.questController.onActivityPoints(event.type, event.amount);
  }, "onActivityPointsNotification");
};
