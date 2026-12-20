var SingularNotificationController = class SingularNotificationController {
  constructor(notifications) {
    this._notifications = notifications;
    this._alertDialogManager = new HabboAlertDialogManager(
      this._notifications?.windowManager ?? null,
      this._notifications?.localization ?? null,
      this._notifications?.habboHelp ?? null,
    );
    let assetByName = this._notifications?.assetLibrary.getAssetByName("habbo_notifications_config_xml");
    if (assetByName != null) {
      XMLVariableParser.parseVariableList(
        xmlFactory(String(assetByName.content ?? "")).children(),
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
      for (let e of this._newFeatureNotifications) e.dispose();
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
  update(e) {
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
  addItem(e, t, bitmapData, a = null, s = null, o = null, d = null) {
    if (this._notifications?.disabled) return 0;
    let value = this._notificationConfig.getValue("styles");
    let value2 = value?.getValue(t) ?? null;
    if (value == null || value2 == null) return 0;
    let extraDataValue = this.getExtraDataValue(d, NotificationExtraDataKey.ID);
    if (extraDataValue != null && this.hasNotificationById(String(extraDataValue)))
      return this._notificationQueue.length;
    let habboNotificationItemStyle = new HabboNotificationItemStyle(value2, bitmapData, a, true, s, d ?? {}, t);
    if (o != null) {
      habboNotificationItemStyle.internalLink = o;
    }
    this._notificationQueue.push(new HabboNotificationItem(e, habboNotificationItemStyle, this));
    return this._notificationQueue.length;
  }
  removeNotificationById(e) {
    if (e != null) {
      for (let t = 0; t < this._notificationQueue.length; t++) {
        let r = this._notificationQueue[t];
        if (r != null && r.notificationId === e) {
          r.dispose();
          this._notificationQueue.splice(t, 1);
          t--;
        }
      }
      this._notificationViewManager?.removeNotificationById(e);
    }
  }
  addSongPlayingNotification(e, t) {
    this._notifications?.localization?.registerParameter("soundmachine.notification.playing", "songname", e);
    this._notifications?.localization?.registerParameter("soundmachine.notification.playing", "songauthor", t);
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
  showClubGiftNotification(e) {
    if (!(
      this._clubGiftNotification != null &&
      (this._clubGiftNotification.visible || this._clubGiftNotification.isCancelled)
    )) {
      this._clubGiftNotification = new ClubGiftNotification(
        e,
        this._notifications?.assets ?? null,
        this._notifications?.windowManager ?? null,
        this._notifications?.catalog ?? null,
        this._notifications?.toolBar ?? null,
      );
    }
  }
  maybeShowNewFeatureNotification(e = 0) {
    if (this._disposed) return;
    this._newFeatureNotifications = [];
    let t = (this._notifications?.getProperty("notifications.new_feature.active") ?? "").split(",");
    for (let r of t)
      if (r.length > 0) {
        this.maybeShowNewFeatureNotificationByKey(r, e);
      }
  }
  maybeShowNewFeatureNotificationByKey(e, t) {
    if (this._disposed) return;
    let newFeatureConditionState = this.getNewFeatureConditionState(e);
    if (newFeatureConditionState !== SingularNotificationController.NEW_FEATURE_CONDITION_STATE_HIDDEN) {
      if (newFeatureConditionState === SingularNotificationController.NEW_FEATURE_CONDITION_STATE_UNAVAILABLE) {
        if (t < SingularNotificationController.NEW_FEATURE_CONDITION_MAX_RETRIES) {
          setTimeout(
            () => this.maybeShowNewFeatureNotificationByKey(e, t + 1),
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
          e,
        ),
      );
    }
  }
  getNewFeatureConditionState(e) {
    let property = this._notifications?.getProperty(`notifications.new_feature.condition.${e}`) ?? "";
    if (property.length === 0) return SingularNotificationController.NEW_FEATURE_CONDITION_STATE_VISIBLE;
    let r = property.split(":");
    if (r.length < 2) return SingularNotificationController.NEW_FEATURE_CONDITION_STATE_VISIBLE;
    if (r[0] === SingularNotificationController.NEW_FEATURE_CONDITION_REWARD_TRACK_INCOMPLETE) {
      let rewardTrack = this._notifications?.rewardTrack;
      return rewardTrack == null || !rewardTrack.hasRewardTrack(r[1])
        ? SingularNotificationController.NEW_FEATURE_CONDITION_STATE_UNAVAILABLE
        : rewardTrack.isRewardTrackComplete(r[1])
          ? SingularNotificationController.NEW_FEATURE_CONDITION_STATE_HIDDEN
          : SingularNotificationController.NEW_FEATURE_CONDITION_STATE_VISIBLE;
    }
    return SingularNotificationController.NEW_FEATURE_CONDITION_STATE_VISIBLE;
  }
  showSafetyLockedNotification(e) {
    if (!(this._safetyLockedNotification != null && this._safetyLockedNotification.visible)) {
      this._safetyLockedNotification = new SafetyLockedNotification(
        e,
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
  hasNotificationById(e) {
    if (e == null) return false;
    for (let t of this._notificationQueue) if (t.notificationId === e) return true;
    return this._notificationViewManager?.hasNotificationId(e) ?? false;
  }
  getExtraDataValue(e, t) {
    return e == null || Array.isArray(e) ? null : e[t];
  }
  onShowModerationDisclaimer = __name((e) => {
    this._moderationDisclaimerTimer?.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onShowModerationDisclaimer);
    this._moderationDisclaimerTimer = null;
    this.showModerationDisclaimer();
  }, "onShowModerationDisclaimer");
  onBadgeImage = __name((e) => {
    this._notificationViewManager?.replaceIcon(e);
  }, "onBadgeImage");
};
