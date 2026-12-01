var SingularNotificationController = class SingularNotificationController {
  constructor(e) {
    this._notifications = e;
    this._alertDialogManager = new HabboAlertDialogManager(
      this._notifications?.windowManager ?? null,
      this._notifications?.localization ?? null,
      this._notifications?.habboHelp ?? null,
    );
    let t = this._notifications?.assetLibrary.getAssetByName("habbo_notifications_config_xml");
    if (t != null) {
      XMLVariableParser.parseVariableList(xmlFactory(String(t.content ?? "")).children(), this._notificationConfig);
    }
    let i = this._notificationConfig.getValue("styles");
    if (i != null)
      for (let s = 0; s < i.length; s++) {
        let o = i.getWithIndex(s);
        if (o?.getValue("icon") != null) {
          let c = this._notifications?.assetLibrary.getAssetByName(String(o.getValue("icon")))?.content;
          o.setProperty("icon", c);
        }
      }
    this._notificationViewManager = new HabboNotificationViewManager(
      this._notifications,
      this._notifications?.assetLibrary,
      this._notifications?.windowManager,
      this._notifications?.toolBar ?? null,
      i ?? new HabboMap(),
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
      this._notifications.removeUpdateReceiver(this);
      this._notifications = null;
    }
    this._disposed = true;
  }
  update(e) {
    if (this._notificationQueue.length > 0 && this._notificationViewManager?.isSpaceAvailable()) {
      let r = this.getNextItemFromQueue();
      // patch 024-notification-badge-icon
      if (r?.style?._iconSrc != null && r.style._icon == null) {
        let icon = this._notifications?.sessionDataManager?.requestBadgeImage(r.style._iconSrc) ?? null;
        if (icon != null) {
          r.style._icon = icon;
          r.style._disposeIcon = true;
        }
      }
      // end patch 024-notification-badge-icon
      if (r != null && !this._notificationViewManager.showItem(r)) {
        r.dispose();
      }
    }
  }
  addItem(e, r, t, i = null, s = null, o = null, d = null) {
    if (this._notifications?.disabled) return 0;
    let c = this._notificationConfig.getValue("styles");
    let f = c?.getValue(r) ?? null;
    if (c == null || f == null) return 0;
    let l = this.getExtraDataValue(d, NotificationExtraDataKey.ID);
    if (l != null && this.hasNotificationById(String(l))) return this._notificationQueue.length;
    let b = new HabboNotificationItemStyle(f, t, i, true, s, d ?? {}, r);
    if (o != null) {
      b.internalLink = o;
    }
    this._notificationQueue.push(new HabboNotificationItem(e, b, this));
    return this._notificationQueue.length;
  }
  removeNotificationById(e) {
    if (e != null) {
      for (let r = 0; r < this._notificationQueue.length; r++) {
        let t = this._notificationQueue[r];
        if (t != null && t.notificationId === e) {
          t.dispose();
          this._notificationQueue.splice(r, 1);
          r--;
        }
      }
      this._notificationViewManager?.removeNotificationById(e);
    }
  }
  addSongPlayingNotification(e, r) {
    this._notifications?.localization?.registerParameter("soundmachine.notification.playing", "songname", e);
    this._notifications?.localization?.registerParameter("soundmachine.notification.playing", "songauthor", r);
    let t = this._notifications?.localization?.getLocalizationRaw("soundmachine.notification.playing");
    if (t != null) {
      this.addItem(String(t.value), NotificationType.SOUND_MACHINE, null);
    }
  }
  onInternalLink(e) {
    this._notifications?.createLinkEvent(e);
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
      let e = this._notifications?.localization?.getLocalization("mod.chatdisclaimer", "NA") ?? "NA";
      this.addItem(e, NotificationType.INFO, null);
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
    let r = (this._notifications?.getProperty("notifications.new_feature.active") ?? "").split(",");
    for (let t of r)
      if (t.length > 0) {
        this.maybeShowNewFeatureNotificationByKey(t, e);
      }
  }
  maybeShowNewFeatureNotificationByKey(e, r) {
    if (this._disposed) return;
    let t = this.getNewFeatureConditionState(e);
    if (t !== SingularNotificationController.NEW_FEATURE_CONDITION_STATE_HIDDEN) {
      if (t === SingularNotificationController.NEW_FEATURE_CONDITION_STATE_UNAVAILABLE) {
        if (r < SingularNotificationController.NEW_FEATURE_CONDITION_MAX_RETRIES) {
          setTimeout(
            () => this.maybeShowNewFeatureNotificationByKey(e, r + 1),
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
    let r = this._notifications?.getProperty(`notifications.new_feature.condition.${e}`) ?? "";
    if (r.length === 0) return SingularNotificationController.NEW_FEATURE_CONDITION_STATE_VISIBLE;
    let t = r.split(":");
    if (t.length < 2) return SingularNotificationController.NEW_FEATURE_CONDITION_STATE_VISIBLE;
    if (t[0] === SingularNotificationController.NEW_FEATURE_CONDITION_REWARD_TRACK_INCOMPLETE) {
      let i = this._notifications?.rewardTrack;
      return i == null || !i.hasRewardTrack(t[1])
        ? SingularNotificationController.NEW_FEATURE_CONDITION_STATE_UNAVAILABLE
        : i.isRewardTrackComplete(t[1])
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
    for (let r of this._notificationQueue) if (r.notificationId === e) return true;
    return this._notificationViewManager?.hasNotificationId(e) ?? false;
  }
  getExtraDataValue(e, r) {
    return e == null || Array.isArray(e) ? null : e[r];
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
