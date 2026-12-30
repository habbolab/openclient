var SingularNotificationController = class SingularNotificationController {
  constructor(notifications) {
    this._notifications = notifications;
    this._alertDialogManager = new HabboAlertDialogManager(
      this._notifications?.windowManager ?? null,
      this._notifications?.localization ?? null,
      this._notifications?.habboHelp ?? null,
    );
    let habboNotificationsConfigXml = this._notifications?.assetLibrary.getAssetByName(
      "habbo_notifications_config_xml",
    );
    if (habboNotificationsConfigXml != null) {
      XMLVariableParser.parseVariableList(
        xmlFactory(String(habboNotificationsConfigXml.content ?? "")).children(),
        this._notificationConfig,
      );
    }
    let value = this._notificationConfig.getValue("styles");
    if (value != null)
      for (let i = 0; i < value.length; i++) {
        let withIndex = value.getWithIndex(i);
        if (withIndex?.getValue("icon") != null) {
          let content = this._notifications?.assetLibrary.getAssetByName(String(withIndex.getValue("icon")))?.content;
          withIndex.setProperty("icon", content);
        }
      }
    this._notificationViewManager = new HabboNotificationViewManager(
      this._notifications,
      this._notifications?.assetLibrary,
      this._notifications?.windowManager,
      this._notifications?.toolBar ?? null,
      value ?? new HabboMap(),
      this._notificationConfig,
    );
    this._notifications?.sessionDataManager?.events?.addEventListener?.(
      BadgeImageReadyEvent.BADGE_READY,
      this.onBadgeImage,
    );
    this._notifications?.registerUpdateReceiver(this, 2);
    setTimeout(() => this.maybeShowNewFeatureNotification(), 2e3);
  }
  static {
    __name(this, "SingularNotificationController");
  }
  static MODERATION_DISCLAIMER_DELAY_MS = 5e3;
  static NEW_FEATURE_CONDITION_RETRY_DELAY_MS = 2e3;
  static NEW_FEATURE_CONDITION_MAX_RETRIES = 3;
  static NEW_FEATURE_CONDITION_REWARD_TRACK_INCOMPLETE = "reward_track_incomplete";
  static NEW_FEATURE_CONDITION_STATE_UNAVAILABLE = -1;
  static NEW_FEATURE_CONDITION_STATE_HIDDEN = 0;
  static NEW_FEATURE_CONDITION_STATE_VISIBLE = 1;
  _notificationQueue = [];
  _notificationConfig = new HabboMap();
  _pendingNotifications = new Map();
  _alertDialogManager;
  _notificationViewManager = null;
  _lastPicnicSecond = -1;
  _lastNotifiedStart = -1;
  _chatDisclaimerShown = false;
  _clubGiftNotification = null;
  _newFeatureNotifications = null;
  _safetyLockedNotification = null;
  _moderationDisclaimerTimer = null;
  _disposed = false;
  get alertDialogManager() {
    return this._alertDialogManager;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (this._moderationDisclaimerTimer != null) {
      this._moderationDisclaimerTimer.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onShowModerationDisclaimer);
      this._moderationDisclaimerTimer = null;
    }
    this._notificationViewManager?.dispose();
    this._notificationViewManager = null;
    this._alertDialogManager.dispose();
    this._clubGiftNotification?.dispose();
    this._clubGiftNotification = null;
    if (this._newFeatureNotifications != null) {
      for (let featureNotification of this._newFeatureNotifications) featureNotification.dispose();
      this._newFeatureNotifications = null;
    }
    this._safetyLockedNotification?.dispose();
    this._safetyLockedNotification = null;
    if (this._notifications != null) {
      this._notifications.sessionDataManager?.events?.removeEventListener?.(
        BadgeImageReadyEvent.BADGE_READY,
        this.onBadgeImage,
      );
      this._notifications.removeUpdateReceiver(this);
      this._notifications = null;
    }
    this._disposed = true;
  }
  update(deltaTime) {
    let picnicTime = this._notifications?.sessionDataManager?.picnicTime;
    if (picnicTime == null) {
      this._lastPicnicSecond = -1;
      this._lastNotifiedStart = -1;
    } else {
      let picnicSecond = Math.floor(picnicTime / 1e3);
      if (picnicSecond !== this._lastPicnicSecond) {
        this._lastPicnicSecond = picnicSecond;
        this.showPicnicNotification(picnicTime);
      }
    }
    if (this._notificationQueue.length > 0 && this._notificationViewManager?.isSpaceAvailable()) {
      let nextItemFromQueue = this.getNextItemFromQueue();
      // patch 024-notification-badge-icon
      if (nextItemFromQueue?.style?._iconSrc != null && nextItemFromQueue.style._icon == null) {
        let icon = this._notifications?.sessionDataManager?.requestBadgeImage(nextItemFromQueue.style._iconSrc) ?? null;
        if (icon != null) {
          nextItemFromQueue.style._icon = icon;
          nextItemFromQueue.style._disposeIcon = true;
        }
      }
      // end patch 024-notification-badge-icon
      if (nextItemFromQueue != null && !this._notificationViewManager.showItem(nextItemFromQueue)) {
        nextItemFromQueue.dispose();
      }
    }
  }
  showPicnicNotification(picnicTime) {
    let notifications = this._notifications;
    let notificationViewManager = this._notificationViewManager;
    if (!notifications || !notificationViewManager) return;
    let upcoming = PicnicNotificationItem.upcoming(notifications, picnicTime);
    if (!upcoming || upcoming.stop.start === this._lastNotifiedStart || !notificationViewManager.isSpaceAvailable())
      return;
    let { stop, roomId } = upcoming;
    let value = this._notificationConfig.getValue("styles")?.getValue("picnic");
    if (!value) return;
    let item = new PicnicNotificationItem(notifications, this, value, stop, roomId);
    if (notificationViewManager.showItem(item)) {
      this._lastNotifiedStart = stop.start;
    } else {
      item.dispose();
    }
  }
  addItem(content, styleName, bitmapData, iconAssetUri = null, iconSrc = null, internalLink = null, extraData = null) {
    if (this._notifications?.disabled) return 0;
    let value = this._notificationConfig.getValue("styles");
    let styleConfig = value?.getValue(styleName) ?? null;
    if (value == null || styleConfig == null) return 0;
    let extraDataValue = this.getExtraDataValue(extraData, NotificationExtraDataKey.ID);
    if (extraDataValue != null && this.hasNotificationById(String(extraDataValue)))
      return this._notificationQueue.length;
    let habboNotificationItemStyle = new HabboNotificationItemStyle(
      styleConfig,
      bitmapData,
      iconAssetUri,
      true,
      iconSrc,
      extraData ?? {},
      styleName,
    );
    if (internalLink != null) {
      habboNotificationItemStyle.internalLink = internalLink;
    }
    this._notificationQueue.push(new HabboNotificationItem(content, habboNotificationItemStyle, this));
    return this._notificationQueue.length;
  }
  removeNotificationById(notificationId) {
    if (notificationId != null) {
      for (let index = 0; index < this._notificationQueue.length; index++) {
        let queuedItem = this._notificationQueue[index];
        if (queuedItem != null && queuedItem.notificationId === notificationId) {
          queuedItem.dispose();
          this._notificationQueue.splice(index, 1);
          index--;
        }
      }
      this._notificationViewManager?.removeNotificationById(notificationId);
    }
  }
  addSongPlayingNotification(songName, songAuthor) {
    this._notifications?.localization?.registerParameter("soundmachine.notification.playing", "songname", songName);
    this._notifications?.localization?.registerParameter("soundmachine.notification.playing", "songauthor", songAuthor);
    let localizationRaw = this._notifications?.localization?.getLocalizationRaw("soundmachine.notification.playing");
    if (localizationRaw != null) {
      this.addItem(String(localizationRaw.value), NotificationType.SOUND_MACHINE, null);
    }
  }
  onInternalLink(event) {
    this._notifications?.createLinkEvent(event);
  }
  showModerationDisclaimer() {
    if (RoomEnterEffect.isRunning()) {
      if (this._moderationDisclaimerTimer == null) {
        this._moderationDisclaimerTimer = new Timer(
          RoomEnterEffect.totalRunningTime + SingularNotificationController.MODERATION_DISCLAIMER_DELAY_MS,
          1,
        );
        this._moderationDisclaimerTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onShowModerationDisclaimer);
        this._moderationDisclaimerTimer.start();
      }
    } else if (!this._chatDisclaimerShown) {
      let localization = this._notifications?.localization?.getLocalization("mod.chatdisclaimer", "NA") ?? "NA";
      this.addItem(localization, NotificationType.INFO, null);
      this._chatDisclaimerShown = true;
    }
  }
  showClubGiftNotification(giftCount) {
    if (!(
      this._clubGiftNotification != null &&
      (this._clubGiftNotification.visible || this._clubGiftNotification.isCancelled)
    )) {
      this._clubGiftNotification = new ClubGiftNotification(
        giftCount,
        this._notifications?.assets ?? null,
        this._notifications?.windowManager ?? null,
        this._notifications?.catalog ?? null,
        this._notifications?.toolBar ?? null,
      );
    }
  }
  maybeShowNewFeatureNotification(retryCount = 0) {
    if (this._disposed) return;
    this._newFeatureNotifications = [];
    let featureKeys = (this._notifications?.getProperty("notifications.new_feature.active") ?? "").split(",");
    for (let featureKey of featureKeys)
      if (featureKey.length > 0) {
        this.maybeShowNewFeatureNotificationByKey(featureKey, retryCount);
      }
  }
  maybeShowNewFeatureNotificationByKey(featureKey, retryCount) {
    if (this._disposed) return;
    let newFeatureConditionState = this.getNewFeatureConditionState(featureKey);
    if (newFeatureConditionState !== SingularNotificationController.NEW_FEATURE_CONDITION_STATE_HIDDEN) {
      if (newFeatureConditionState === SingularNotificationController.NEW_FEATURE_CONDITION_STATE_UNAVAILABLE) {
        if (retryCount < SingularNotificationController.NEW_FEATURE_CONDITION_MAX_RETRIES) {
          setTimeout(
            () => this.maybeShowNewFeatureNotificationByKey(featureKey, retryCount + 1),
            SingularNotificationController.NEW_FEATURE_CONDITION_RETRY_DELAY_MS,
          );
        }
        return;
      }
      this._newFeatureNotifications?.push(
        new NewFeatureNotification(
          this._notifications?.assets ?? null,
          this._notifications?.windowManager ?? null,
          this._notifications?.toolBar ?? null,
          this._notifications?.localization ?? null,
          this._notifications,
          featureKey,
        ),
      );
    }
  }
  getNewFeatureConditionState(featureKey) {
    let property = this._notifications?.getProperty(`notifications.new_feature.condition.${featureKey}`) ?? "";
    if (property.length === 0) return SingularNotificationController.NEW_FEATURE_CONDITION_STATE_VISIBLE;
    let conditionParts = property.split(":");
    if (conditionParts.length < 2) return SingularNotificationController.NEW_FEATURE_CONDITION_STATE_VISIBLE;
    if (conditionParts[0] === SingularNotificationController.NEW_FEATURE_CONDITION_REWARD_TRACK_INCOMPLETE) {
      let rewardTrack = this._notifications?.rewardTrack;
      return rewardTrack == null || !rewardTrack.hasRewardTrack(conditionParts[1])
        ? SingularNotificationController.NEW_FEATURE_CONDITION_STATE_UNAVAILABLE
        : rewardTrack.isRewardTrackComplete(conditionParts[1])
          ? SingularNotificationController.NEW_FEATURE_CONDITION_STATE_HIDDEN
          : SingularNotificationController.NEW_FEATURE_CONDITION_STATE_VISIBLE;
    }
    return SingularNotificationController.NEW_FEATURE_CONDITION_STATE_VISIBLE;
  }
  showSafetyLockedNotification(userId) {
    if (!(this._safetyLockedNotification != null && this._safetyLockedNotification.visible)) {
      this._safetyLockedNotification = new SafetyLockedNotification(
        userId,
        this._notifications?.assets ?? null,
        this._notifications?.windowManager ?? null,
        this._notifications?.catalog ?? null,
        this._notifications?.toolBar ?? null,
      );
    }
  }
  hideSafetyLockedNotification() {
    this._safetyLockedNotification?.dispose();
  }
  getNextItemFromQueue() {
    return this._notificationQueue.splice(0, 1)[0] ?? null;
  }
  hasNotificationById(notificationId) {
    if (notificationId == null) return false;
    for (let queuedItem of this._notificationQueue) if (queuedItem.notificationId === notificationId) return true;
    return this._notificationViewManager?.hasNotificationId(notificationId) ?? false;
  }
  getExtraDataValue(extraData, key) {
    return extraData == null || Array.isArray(extraData) ? null : extraData[key];
  }
  onShowModerationDisclaimer = __name((event) => {
    this._moderationDisclaimerTimer?.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onShowModerationDisclaimer);
    this._moderationDisclaimerTimer = null;
    this.showModerationDisclaimer();
  }, "onShowModerationDisclaimer");
  onBadgeImage = __name((event) => {
    this._notificationViewManager?.replaceIcon(event);
  }, "onBadgeImage");
};
