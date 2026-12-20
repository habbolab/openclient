var notificationsIncomingMessagesDefineProperty = Object.defineProperty;
var notificationsIncomingMessagesSetName = __name(
  (i, value) => notificationsIncomingMessagesDefineProperty(i, "name", { value, configurable: true }),
  "__name",
);
var NotificationsIncomingMessages = class NotificationsIncomingMessages {
  static {
    __name(this, "IncomingMessages");
  }
  constructor(notifications, communication) {
    this._notifications = notifications;
    this._communication = communication;
    this.addMessageEvent(new MOTDNotificationEvent(this.onMOTD));
    this.addMessageEvent(new HabboBroadcastMessageEvent(this.onBroadcastMessageEvent));
    this.addMessageEvent(new NotificationDialogMessageEvent(this.onNotificationDialogMessageEvent));
    this.addMessageEvent(new HabboAchievementNotificationMessageEvent(this.onLevelUp));
    this.addMessageEvent(new BadgeReceivedEvent(this.onBadgeReceived));
    this.addMessageEvent(new RespectNotificationMessageEvent(this.onRespectNotification));
    this.addMessageEvent(new RecyclerFinishedMessageEvent(this.onRecyclerFinished));
    this.addMessageEvent(new InfoFeedEnableMessageEvent(this.onInfoFeedEnable));
    this.addMessageEvent(new ModeratorCautionEvent(this.onModeratorCaution));
    this.addMessageEvent(new ModeratorMessageEvent(this.onModeratorMessage));
    this.addMessageEvent(new UserBannedMessageEvent(this.onUserBannedMessageEvent));
    this.addMessageEvent(new BanInfoMessageEvent(this.onBanInfoMessageEvent));
    this.addMessageEvent(new MaintenanceStatusMessageEvent(this.onHotelMaintenance));
    this.addMessageEvent(new InfoHotelClosingMessageEvent(this.onHotelClosing));
    this.addMessageEvent(new InfoHotelClosedMessageEvent(this.onHotelClosed));
    this.addMessageEvent(new LoginFailedHotelClosedMessageEvent(this.onLoginFailedHotelClosed));
    this.addMessageEvent(new RestoreClientMessageEvent(this.onRestoreClientMessageEvent));
    this.addMessageEvent(new RoomEntryInfoMessageEvent(this.onRoomEnter));
    this.addMessageEvent(new OpenConnectionMessageEvent(this.onRoomEnter));
    this.addMessageEvent(new PetLevelNotificationEvent(this.onPetLevelNotification));
    this.addMessageEvent(new PetReceivedMessageEvent(this.onPetReceived));
    this.addMessageEvent(new PetRespectFailedEvent(this.onPetRespectFailed));
    this.addMessageEvent(new ClubGiftNotificationEvent(this.onClubGiftNotification));
    this.addMessageEvent(new ClubGiftSelectedEvent(this.onClubGiftSelected));
    this.addMessageEvent(new RoomMessageNotificationMessageEvent(this.onRoomMessagesNotification));
    this.addMessageEvent(new HabboActivityPointNotificationMessageEvent(this.onActivityPointNotification));
    this.addMessageEvent(new UserObjectEvent(this.onUserObject));
    this.addMessageEvent(new AccountSafetyLockStatusChangeMessageEvent(this.onAccountSafetyLockStatusChanged));
    this.addMessageEvent(new NftEmeraldConvertResultMessageEvent(this.onNftEmeraldConvertResult));
    this.addMessageEvent(new UserPurchasableChatStyleChangedMessageEvent(this.onChatStyleNotification));
    this.addMessageEvent(new TreasureHuntUpdateMessageEvent(this.onTreasureHuntUpdate));
    this.addMessageEvent(new TreasureHuntFailMessageEvent(this.onTreasureHuntFail));
    this.addMessageEvent(new TreasureHuntFirstWinnerMessageEvent(this.onTreasureHuntFirstWinner));
    this.addMessageEvent(new WiredTradeTransactionNotificationMessageEvent(this.onWiredTradeTransactionNotification));
    this.addMessageEvent(new WiredTransactionSuccessMessageEvent(this.onWiredTransactionSuccess));
    this.addMessageEvent(new WiredTransactionFailMessageEvent(this.onWiredTransactionFail));
    this.addMessageEvent(new ClaimProductResultMessageEvent(this.onClaimProductResult));
    this._notifications.activate();
  }
  static {
    notificationsIncomingMessagesSetName(this, "IncomingMessages");
  }
  static CFH_CREATED = "cfh.created";
  _messageEvents = [];
  _bufferedTreasureHuntWinnerInfo = null;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  dispose() {
    for (let e of this._messageEvents) this._communication?.removeHabboConnectionMessageEvent(e);
    this._messageEvents = [];
    this._notifications = null;
    this._communication = null;
    this._bufferedTreasureHuntWinnerInfo = null;
    this._disposed = true;
  }
  avatarImageReady(e) {
    if (this._bufferedTreasureHuntWinnerInfo != null && this._bufferedTreasureHuntWinnerInfo.userFigure === e) {
      this.showTreasureHuntWinner(true);
    }
  }
  handleMOTD(event) {
    this.onMOTD(event);
  }
  onAlert(e, t) {
    if (t.type === WindowEvent.WINDOW_EVENT_OK || t.type === WindowEvent.WINDOW_EVENT_CANCEL) {
      e.dispose();
    }
  }
  getHuntName(e) {
    return this._notifications.localization?.getLocalization(`treasure_hunt.${e}.name`, e) ?? e;
  }
  addMessageEvent(e) {
    let t = this._communication?.addHabboConnectionMessageEvent(e) ?? e;
    this._messageEvents.push(t);
  }
  useNotificationFeed() {
    return this._notifications.getBoolean("notification.feed.enabled");
  }
  useNotifications() {
    return this._notifications.getBoolean("notification.items.enabled");
  }
  onMOTD = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, MOTDNotificationParser);
    if (
      t != null &&
      !(t?.messages == null || t.messages.length === 0) &&
      (this.useNotifications() &&
        new MOTDNotification(t.messages, this._notifications.assetLibrary, this._notifications.windowManager),
      this.useNotificationFeed())
    )
      for (let r of t.messages) {
        let genericNotificationItemData = new GenericNotificationItemData();
        genericNotificationItemData.title = r;
        genericNotificationItemData.timeStamp = getTimer();
        this._notifications.feedController?.addFeedItem(
          FeedSettings.FEED_ITEM_TYPE_NOTIFICATION,
          genericNotificationItemData,
        );
      }
  }, "onMOTD");
  onLevelUp = notificationsIncomingMessagesSetName((e) => {
    let t = "notification.new.achievement";
    let r = ClassUtils.getParserAs(e, HabboAchievementNotificationMessageParser);
    if (r == null) return;
    let data = r?.data ?? null;
    if (data == null) return;
    let badgeName = this._notifications.localization?.getBadgeName(data.badgeCode) ?? data.badgeCode;
    this._notifications.localization?.registerParameter(t, "achievement_name", badgeName);
    let localization = this._notifications.localization?.getLocalization(t) ?? "";
    let badgeImage = this._notifications.sessionDataManager?.requestBadgeImage(data.badgeCode) ?? null;
    this._notifications.singularController?.addItem(
      localization,
      NotificationType.ACHIEVEMENT_RECEIVED,
      badgeImage,
      null,
      data.badgeCode,
      `questengine/achievements/${data.category}`,
    );
  }, "onLevelUp");
  onBadgeReceived = notificationsIncomingMessagesSetName((e) => {
    let t = "notification.new.badge";
    let r = ClassUtils.getParserAs(e, BadgeReceivedParser);
    if (r == null || r == null) return;
    let badgeName = this._notifications.localization?.getBadgeName(r.badgeCode) ?? r.badgeCode;
    this._notifications.localization?.registerParameter(t, "badge_name", badgeName);
    let localization = this._notifications.localization?.getLocalization(t) ?? "";
    let badgeImage = this._notifications.sessionDataManager?.requestBadgeImage(r.badgeCode) ?? null;
    this._notifications.singularController?.addItem(
      localization,
      NotificationType.BADGE_RECEIVED,
      badgeImage,
      null,
      r.badgeCode,
      "inventory/open/badges",
    );
  }, "onBadgeReceived");
  onRespectNotification = notificationsIncomingMessagesSetName((e) => {
    let t = e;
    if (t == null || this._notifications.sessionDataManager?.userId !== t.userId) return;
    this._notifications.localization?.registerParameter(
      "notifications.text.respect.2",
      "count",
      String(t.respectTotal),
    );
    let localizationRaw = this._notifications.localization?.getLocalizationRaw("notifications.text.respect.1");
    let localizationRaw2 = this._notifications.localization?.getLocalizationRaw("notifications.text.respect.2");
    if (localizationRaw?.value != null) {
      this._notifications.singularController?.addItem(localizationRaw.value, NotificationType.RESPECT, null);
    }
    if (localizationRaw2?.value != null) {
      this._notifications.singularController?.addItem(localizationRaw2.value, NotificationType.RESPECT, null);
    }
  }, "onRespectNotification");
  onRecyclerFinished = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, RecyclerFinishedMessageParser);
    if (t == null || t == null || t.recyclerFinishedStatus !== RecyclerFinishedMessageEvent.FINISHED_OK) return;
    let localizationRaw = this._notifications.localization?.getLocalizationRaw("notifications.text.recycle.ok");
    if (localizationRaw?.value != null) {
      this._notifications.singularController?.addItem(localizationRaw.value, NotificationType.RECYCLER_FINISHED, null);
    }
  }, "onRecyclerFinished");
  onNoOpEvent = notificationsIncomingMessagesSetName((e) => {
    e != null;
  }, "onNoOpEvent");
  onInfoFeedEnable = notificationsIncomingMessagesSetName((e) => {
    let t = e;
    if (t != null) {
      this._notifications.disabled = !t.enabled;
    }
  }, "onInfoFeedEnable");
  onModeratorCaution = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, ModerationCautionParser);
    if (
      t != null &&
      !(t == null || this._notifications.singularController?.alertDialogManager == null) &&
      (this.useNotifications() &&
        this._notifications.singularController.alertDialogManager.showModeratorCaution(t.message, t.url),
      this.useNotificationFeed())
    ) {
      let genericNotificationItemData = new GenericNotificationItemData();
      genericNotificationItemData.title = t.message;
      genericNotificationItemData.buttonAction = t.url;
      genericNotificationItemData.buttonCaption = t.url;
      genericNotificationItemData.timeStamp = getTimer();
      this._notifications.feedController?.addFeedItem(
        FeedSettings.FEED_ITEM_TYPE_NOTIFICATION,
        genericNotificationItemData,
      );
    }
  }, "onModeratorCaution");
  onModeratorMessage = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, ModeratorMessageParser);
    if (
      t != null &&
      !(t == null || this._notifications.singularController?.alertDialogManager == null) &&
      (this.useNotifications() &&
        this._notifications.singularController.alertDialogManager.showModeratorMessage(t.message, t.url),
      this.useNotificationFeed())
    ) {
      let genericNotificationItemData = new GenericNotificationItemData();
      genericNotificationItemData.title = t.message;
      genericNotificationItemData.buttonAction = t.url;
      genericNotificationItemData.buttonCaption = t.url;
      genericNotificationItemData.timeStamp = getTimer();
      this._notifications.feedController?.addFeedItem(
        FeedSettings.FEED_ITEM_TYPE_NOTIFICATION,
        genericNotificationItemData,
      );
    }
  }, "onModeratorMessage");
  onUserBannedMessageEvent = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, UserBannedMessageParser);
    if (t != null) {
      if (!(t == null || this._notifications.singularController?.alertDialogManager == null)) {
        this._notifications.singularController.alertDialogManager.handleUserBannedMessage(t.message);
      }
    }
  }, "onUserBannedMessageEvent");
  onBanInfoMessageEvent = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, BanInfoMessageParser);
    if (t != null) {
      if (!(t == null || this._notifications.singularController?.alertDialogManager == null)) {
        this._notifications.singularController.alertDialogManager.handleBanInfoMessage(
          t.reason,
          t.banExpirySeconds,
          t.localizedReason,
        );
      }
    }
  }, "onBanInfoMessageEvent");
  onTreasureHuntUpdate = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, TreasureHuntUpdateMessageParser);
    if (t == null || t?.huntId == null) return;
    let r = "";
    if (t.isCompleted) {
      r =
        this._notifications.localization?.getLocalizationWithParams(
          "treasure_hunt.won.desc",
          "",
          "hunt_name",
          this.getHuntName(t.huntId),
        ) ?? "";
    } else {
      r =
        this._notifications.localization?.getLocalizationWithParams(
          "treasure_hunt.progress.desc",
          "",
          "current",
          String(t.stepsCompleted),
          "total",
          String(t.totalSteps),
          "hunt_name",
          this.getHuntName(t.huntId),
        ) ?? "";
    }
    this._notifications.addItem(r, NotificationType.TREASURE_HUNT);
  }, "onTreasureHuntUpdate");
  onTreasureHuntFail = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, TreasureHuntFailMessageParser);
    if (t == null || t == null) return;
    let localizationWithParams =
      this._notifications.localization?.getLocalizationWithParams(
        "treasure_hunt.level_fail.desc",
        "",
        "level",
        String(t.requiredLevel),
        "level_paying",
        String(t.requiredLevelPaying),
      ) ?? "";
    this._notifications.addItem(localizationWithParams, NotificationType.TREASURE_HUNT);
  }, "onTreasureHuntFail");
  onTreasureHuntFirstWinner = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, TreasureHuntFirstWinnerMessageParser);
    if (t != null) {
      this._bufferedTreasureHuntWinnerInfo = t?.winnerInfo ?? null;
      this.showTreasureHuntWinner();
    }
  }, "onTreasureHuntFirstWinner");
  showTreasureHuntWinner(e = false) {
    let bufferedTreasureHuntWinnerInfo = this._bufferedTreasureHuntWinnerInfo;
    if (bufferedTreasureHuntWinnerInfo == null) return;
    let localizationWithParams =
      this._notifications.localization?.getLocalizationWithParams(
        "treasure_hunt.winner.desc",
        "",
        "user_name",
        bufferedTreasureHuntWinnerInfo.userName,
        "hunt_name",
        this.getHuntName(bufferedTreasureHuntWinnerInfo.huntId),
      ) ?? "";
    let avatarImage =
      this._notifications.avatarRenderManager_?.createAvatarImage(
        bufferedTreasureHuntWinnerInfo.userFigure,
        AvatarScaleType.LARGE,
        bufferedTreasureHuntWinnerInfo.userGender,
        e ? null : this,
      ) ?? null;
    let s = null;
    if (avatarImage != null && !avatarImage.isPlaceholder()) {
      s = HabboFaceFocuser.focusUserFace(avatarImage, AvatarSetType.HEAD, 3, 1);
      avatarImage.dispose();
    }
    if (avatarImage != null || e) {
      this._notifications.addItemWithBitmap(localizationWithParams, NotificationType.TREASURE_HUNT, s);
    }
  }
  onHotelClosing = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, InfoHotelClosingMessageParser);
    if (t != null) {
      if (!(t == null || this._notifications.singularController?.alertDialogManager == null)) {
        this._notifications.singularController.alertDialogManager.handleHotelClosingMessage(t.minutesUntilClosing);
      }
    }
  }, "onHotelClosing");
  onHotelMaintenance = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, MaintenanceStatusMessageParser);
    if (t != null) {
      if (!(t == null || this._notifications.singularController?.alertDialogManager == null)) {
        this._notifications.singularController.alertDialogManager.handleHotelMaintenanceMessage(
          t.minutesUntilMaintenance,
          t.duration,
        );
      }
    }
  }, "onHotelMaintenance");
  onHotelClosed = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, InfoHotelClosedMessageParser);
    if (t != null) {
      if (!(t == null || this._notifications.singularController?.alertDialogManager == null)) {
        this._notifications.singularController.alertDialogManager.handleHotelClosedMessage(
          t.openHour,
          t.openMinute,
          t.userThrownOutAtClose,
        );
      }
    }
  }, "onHotelClosed");
  onLoginFailedHotelClosed = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, LoginFailedHotelClosedMessageParser);
    if (t != null) {
      if (!(t == null || this._notifications.singularController?.alertDialogManager == null)) {
        this._notifications.singularController.alertDialogManager.handleLoginFailedHotelClosedMessage(
          t.openHour,
          t.openMinute,
        );
      }
    }
  }, "onLoginFailedHotelClosed");
  onRestoreClientMessageEvent = notificationsIncomingMessagesSetName((e) => {
    HabboWebTools.closeWebPageAndRestoreClient();
  }, "onRestoreClientMessageEvent");
  onPetLevelNotification = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, PetLevelNotificationParser);
    if (t == null || t == null) return;
    this._notifications.localization?.registerParameter("notifications.text.petlevel", "pet_name", t.petName);
    this._notifications.localization?.registerParameter("notifications.text.petlevel", "level", String(t.level));
    let localizationRaw = this._notifications.localization?.getLocalizationRaw("notifications.text.petlevel");
    if (localizationRaw?.value != null) {
      let figureData = t.figureData;
      let s =
        figureData != null
          ? (this._notifications.petImageUtility?.getPetImage(
              figureData.typeId,
              figureData.paletteId,
              figureData.color,
            ) ?? null)
          : null;
      this._notifications.singularController?.addItem(localizationRaw.value, NotificationType.PETLEVEL, s);
    }
  }, "onPetLevelNotification");
  onPetReceived = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, PetReceivedMessageParser);
    if (t == null || t == null) return;
    let r = t.boughtAsGift
      ? this._notifications.localization?.getLocalizationRaw("notifications.text.petbought")
      : this._notifications.localization?.getLocalizationRaw("notifications.text.petreceived");
    if (r?.value != null) {
      let pet = t.pet;
      let s =
        pet != null
          ? (this._notifications.petImageUtility?.getPetImage(pet.typeId, pet.paletteId, pet.color) ?? null)
          : null;
      this._notifications.singularController?.addItem(r.value, NotificationType.PETLEVEL, s);
    }
  }, "onPetReceived");
  onRoomEnter = notificationsIncomingMessagesSetName((e) => {
    this._notifications.singularController?.showModerationDisclaimer();
  }, "onRoomEnter");
  onBroadcastMessageEvent = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, HabboBroadcastMessageParser);
    if (t == null) return;
    let r = t?.messageText ?? "";
    r = r.replace(/\\r/g, "\r");
    this._notifications.windowManager?.simpleAlert(
      "${notifications.broadcast.title}",
      "",
      r,
      "",
      "",
      null,
      AlertIllustrationEnum.FRANK_NEUTRAL,
    );
  }, "onBroadcastMessageEvent");
  onNotificationDialogMessageEvent = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, NotificationDialogMessageParser);
    if (t != null && t != null) {
      if (NotificationsIncomingMessages.CFH_CREATED === t.type) {
        this.showCallCreatedNotification(
          String(t.parameters?.getValue("message") ?? ""),
          String(t.parameters?.getValue("linkUrl") ?? ""),
        );
      } else {
        this._notifications.showNotification(t.type ?? "", t.parameters);
      }
    }
  }, "onNotificationDialogMessageEvent");
  showCallCreatedNotification(e, t) {
    let r = e.replace(/\\r/g, "\r");
    if (t != null && t.length > 0) {
      this._notifications.windowManager?.simpleAlert(
        "${help.cfh.sent.title}",
        "",
        r,
        "${help.main.faq.link.text}",
        t,
        null,
        AlertIllustrationEnum.FRANK_NEUTRAL,
      );
    } else {
      this._notifications.windowManager?.simpleAlert(
        "${help.cfh.sent.title}",
        "",
        r,
        void 0,
        void 0,
        null,
        AlertIllustrationEnum.FRANK_NEUTRAL,
      );
    }
  }
  onPetRespectFailed = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, PetRespectFailedParser);
    if (t != null && t != null) {
      this._notifications.localization?.registerParameter(
        "room.error.pets.respectfailed",
        "required_age",
        String(t.requiredDays),
      );
      this._notifications.localization?.registerParameter(
        "room.error.pets.respectfailed",
        "avatar_age",
        String(t.avatarAgeInDays),
      );
      this._notifications.windowManager?.alert("${error.title}", "${room.error.pets.respectfailed}", 0, this.onAlert);
    }
  }, "onPetRespectFailed");
  onClubGiftNotification = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, ClubGiftNotificationParser);
    if (t != null) {
      if (!(t == null || t.numGifts < 1)) {
        this._notifications.singularController?.showClubGiftNotification(t.numGifts);
      }
    }
  }, "onClubGiftNotification");
  onUserObject = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, UserObjectMessageParser);
    if (t != null && t?.accountSafetyLocked) {
      this._notifications.singularController?.showSafetyLockedNotification(t.id);
    }
  }, "onUserObject");
  onAccountSafetyLockStatusChanged = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, AccountSafetyLockStatusChangeMessageParser);
    if (t != null && t?.status === 1) {
      this._notifications.singularController?.hideSafetyLockedNotification();
    }
  }, "onAccountSafetyLockStatusChanged");
  onClubGiftSelected = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, ClubGiftSelectedParser);
    if (t == null) return;
    let r = t?.products?.[0] ?? null;
    if (r == null || this._notifications.localization == null) return;
    let localization = this._notifications.localization.getLocalization("notifications.text.club_gift.received") ?? "";
    let productImage =
      this._notifications.productImageUtility?.getProductImage(r.productType, r.furniClassId, r.extraParam) ?? null;
    this._notifications.singularController?.addItem(localization, NotificationType.INFO, productImage);
  }, "onClubGiftSelected");
  onActivityPointNotification = notificationsIncomingMessagesSetName((e) => {
    if (e.change <= 0) return;
    let t = "";
    let r = null;
    switch (e.type) {
      case ActivityPointTypeEnum.DIAMONDS: {
        t =
          this._notifications.localization?.getLocalizationWithParams(
            "notifications.text.loyalty.received",
            "",
            "amount",
            String(e.change),
          ) ?? "";
        r = this._notifications.assets.getAssetByName("if_icon_diamond_png")?.content?.clone() ?? null;
        break;
      }
      default:
        return;
    }
    this._notifications.singularController?.addItem(t, NotificationType.INFO, r);
  }, "onActivityPointNotification");
  onNftEmeraldConvertResult = notificationsIncomingMessagesSetName((e) => {
    let t = e;
    let r = ClassUtils.getParserAs(t, NftEmeraldConvertResultMessageParser);
    if (r != null && !(t == null || r == null) && r.result !== NftEmeraldConvertResultMessageParser.RESULT_SUCCESS) {
      if (r.result === NftEmeraldConvertResultMessageParser.RESULT_NOT_IN_COLLECTOR_WALLET) {
        this._notifications.addItem(
          this._notifications.localization?.getLocalization(
            "notification.nft.emerald_convert.not_in_collector",
            "To convert this Emerald furni, it needs to be in your Collector Wallet",
          ) ?? "",
          NotificationType.INFO,
        );
        return;
      }
      this._notifications.addItem(
        this._notifications.localization?.getLocalization("notification.nft.emerald_convert_failed") ?? "",
        NotificationType.INFO,
      );
    }
  }, "onNftEmeraldConvertResult");
  onChatStyleNotification = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, UserPurchasableChatStyleChangedMessageParser);
    if (t == null || t == null) return;
    let localization =
      this._notifications.localization?.getLocalization(
        t.added ? "notification.chatstyles.added" : "notification.chatstyles.removed",
      ) ?? "";
    let a = this._notifications.freeFlowChat?.chatStyleLibrary?.getStyle(t.styleId)?.selectorPreview?.clone() ?? null;
    this._notifications.addItemWithBitmap(localization, NotificationType.INFO, a);
  }, "onChatStyleNotification");
  onWiredTradeTransactionNotification = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, WiredTradeTransactionNotificationMessageParser);
    if (t == null || t == null) return;
    let localizationWithParams =
      this._notifications.localization?.getLocalizationWithParams(
        "wired_transactions.notification.trade_error",
        "",
        "error",
        this._notifications.localization?.getLocalization(
          `wired_transactions.notification.trade_error.${t.tradeTransactionNotificationId}`,
        ) ?? "",
      ) ?? "";
    this._notifications.addItem(localizationWithParams, NotificationType.INFO, "chests_icon_trading_error");
  }, "onWiredTradeTransactionNotification");
  onWiredTransactionSuccess = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, WiredTransactionSuccessMessageParser);
    if (t == null) return;
    let contents = t?.contents;
    if (contents == null) return;
    let a = `wired_transactions.notification.success.${contents.transactionSuccessTypeId}`;
    if (contents.rewardContents != null && !contents.openByDefault) {
      a += ".click_to_popup";
    }
    let s = null;
    if (contents.rewardContents != null) {
      s = `wiredrewards/open/${contents.internalId}`;
    }
    let localizationWithParams =
      this._notifications.localization?.getLocalizationWithParams(
        a,
        this._notifications.localization?.getLocalization("wired_transactions.notification.success") ?? "",
      ) ?? "";
    this._notifications.addItem(localizationWithParams, NotificationType.INFO, "chests_icon_successful", s);
  }, "onWiredTransactionSuccess");
  onWiredTransactionFail = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, WiredTransactionFailMessageParser);
    if (t == null || t == null) return;
    let localizationWithParams =
      this._notifications.localization?.getLocalizationWithParams(
        "wired_transactions.notification.fail",
        "",
        "reason",
        this._notifications.localization?.getLocalization(
          `wired_transactions.notification.fail.${t.transactionFailureTypeId}`,
        ) ?? "",
      ) ?? "";
    this._notifications.addItem(localizationWithParams, NotificationType.INFO, "chests_icon_rejected");
  }, "onWiredTransactionFail");
  onClaimProductResult = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, ClaimProductResultParser);
    if (t == null || t == null) return;
    let claimId = t.claimId ?? "";
    let localization =
      this._notifications.localization?.getLocalization(`claim_product.name.${claimId}`, claimId) ?? claimId;
    let localizationWithParams =
      this._notifications.localization?.getLocalizationWithParams(
        `claim_product.result.${t.result}`,
        "",
        "claim_name",
        localization,
      ) ?? "";
    this._notifications.addItem(localizationWithParams, NotificationType.INFO);
  }, "onClaimProductResult");
  onRoomMessagesNotification = notificationsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, RoomMessageNotificationMessageParser);
    if (t == null || t == null) return;
    this._notifications.localization?.registerParameter(
      "notifications.text.room.messages.posted",
      "room_name",
      t.roomName,
    );
    this._notifications.localization?.registerParameter(
      "notifications.text.room.messages.posted",
      "messages_count",
      String(t.messageCount),
    );
    let localizationRaw = this._notifications.localization?.getLocalizationRaw(
      "notifications.text.room.messages.posted",
    );
    let s = this._notifications.assets.getAssetByName("if_icon_temp_png")?.content?.clone() ?? null;
    if (localizationRaw?.value != null) {
      this._notifications.singularController?.addItem(localizationRaw.value, NotificationType.ROOM_MESSAGES_POSTED, s);
    }
  }, "onRoomMessagesNotification");
};
