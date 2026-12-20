var notificationsIncomingMessagesDefineProperty = Object.defineProperty;
var notificationsIncomingMessagesSetName = __name(
  (target, value) => notificationsIncomingMessagesDefineProperty(target, "name", { value, configurable: true }),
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
    for (let messageEvent of this._messageEvents) this._communication?.removeHabboConnectionMessageEvent(messageEvent);
    this._messageEvents = [];
    this._notifications = null;
    this._communication = null;
    this._bufferedTreasureHuntWinnerInfo = null;
    this._disposed = true;
  }
  avatarImageReady(figure) {
    if (this._bufferedTreasureHuntWinnerInfo != null && this._bufferedTreasureHuntWinnerInfo.userFigure === figure) {
      this.showTreasureHuntWinner(true);
    }
  }
  handleMOTD(event) {
    this.onMOTD(event);
  }
  onAlert(alert, event) {
    if (event.type === WindowEvent.WINDOW_EVENT_OK || event.type === WindowEvent.WINDOW_EVENT_CANCEL) {
      alert.dispose();
    }
  }
  getHuntName(huntId) {
    return this._notifications.localization?.getLocalization(`treasure_hunt.${huntId}.name`, huntId) ?? huntId;
  }
  addMessageEvent(messageEvent) {
    let registeredEvent = this._communication?.addHabboConnectionMessageEvent(messageEvent) ?? messageEvent;
    this._messageEvents.push(registeredEvent);
  }
  useNotificationFeed() {
    return this._notifications.getBoolean("notification.feed.enabled");
  }
  useNotifications() {
    return this._notifications.getBoolean("notification.items.enabled");
  }
  onMOTD = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, MOTDNotificationParser);
    if (
      parser != null &&
      !(parser?.messages == null || parser.messages.length === 0) &&
      (this.useNotifications() &&
        new MOTDNotification(parser.messages, this._notifications.assetLibrary, this._notifications.windowManager),
      this.useNotificationFeed())
    )
      for (let message of parser.messages) {
        let genericNotificationItemData = new GenericNotificationItemData();
        genericNotificationItemData.title = message;
        genericNotificationItemData.timeStamp = getTimer();
        this._notifications.feedController?.addFeedItem(
          FeedSettings.FEED_ITEM_TYPE_NOTIFICATION,
          genericNotificationItemData,
        );
      }
  }, "onMOTD");
  onLevelUp = notificationsIncomingMessagesSetName((event) => {
    let localizationKey = "notification.new.achievement";
    let parser = ClassUtils.getParserAs(event, HabboAchievementNotificationMessageParser);
    if (parser == null) return;
    let data = parser?.data ?? null;
    if (data == null) return;
    let badgeName = this._notifications.localization?.getBadgeName(data.badgeCode) ?? data.badgeCode;
    this._notifications.localization?.registerParameter(localizationKey, "achievement_name", badgeName);
    let localization = this._notifications.localization?.getLocalization(localizationKey) ?? "";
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
  onBadgeReceived = notificationsIncomingMessagesSetName((event) => {
    let localizationKey = "notification.new.badge";
    let parser = ClassUtils.getParserAs(event, BadgeReceivedParser);
    if (parser == null || parser == null) return;
    let badgeName = this._notifications.localization?.getBadgeName(parser.badgeCode) ?? parser.badgeCode;
    this._notifications.localization?.registerParameter(localizationKey, "badge_name", badgeName);
    let localization = this._notifications.localization?.getLocalization(localizationKey) ?? "";
    let badgeImage = this._notifications.sessionDataManager?.requestBadgeImage(parser.badgeCode) ?? null;
    this._notifications.singularController?.addItem(
      localization,
      NotificationType.BADGE_RECEIVED,
      badgeImage,
      null,
      parser.badgeCode,
      "inventory/open/badges",
    );
  }, "onBadgeReceived");
  onRespectNotification = notificationsIncomingMessagesSetName((event) => {
    let respectEvent = event;
    if (respectEvent == null || this._notifications.sessionDataManager?.userId !== respectEvent.userId) return;
    this._notifications.localization?.registerParameter(
      "notifications.text.respect.2",
      "count",
      String(respectEvent.respectTotal),
    );
    let localizationRaw = this._notifications.localization?.getLocalizationRaw("notifications.text.respect.1");
    let respectCountText = this._notifications.localization?.getLocalizationRaw("notifications.text.respect.2");
    if (localizationRaw?.value != null) {
      this._notifications.singularController?.addItem(localizationRaw.value, NotificationType.RESPECT, null);
    }
    if (respectCountText?.value != null) {
      this._notifications.singularController?.addItem(respectCountText.value, NotificationType.RESPECT, null);
    }
  }, "onRespectNotification");
  onRecyclerFinished = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, RecyclerFinishedMessageParser);
    if (parser == null || parser == null || parser.recyclerFinishedStatus !== RecyclerFinishedMessageEvent.FINISHED_OK)
      return;
    let localizationRaw = this._notifications.localization?.getLocalizationRaw("notifications.text.recycle.ok");
    if (localizationRaw?.value != null) {
      this._notifications.singularController?.addItem(localizationRaw.value, NotificationType.RECYCLER_FINISHED, null);
    }
  }, "onRecyclerFinished");
  onNoOpEvent = notificationsIncomingMessagesSetName((event) => {
    event != null;
  }, "onNoOpEvent");
  onInfoFeedEnable = notificationsIncomingMessagesSetName((event) => {
    let infoFeedEvent = event;
    if (infoFeedEvent != null) {
      this._notifications.disabled = !infoFeedEvent.enabled;
    }
  }, "onInfoFeedEnable");
  onModeratorCaution = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, ModerationCautionParser);
    if (
      parser != null &&
      !(parser == null || this._notifications.singularController?.alertDialogManager == null) &&
      (this.useNotifications() &&
        this._notifications.singularController.alertDialogManager.showModeratorCaution(parser.message, parser.url),
      this.useNotificationFeed())
    ) {
      let genericNotificationItemData = new GenericNotificationItemData();
      genericNotificationItemData.title = parser.message;
      genericNotificationItemData.buttonAction = parser.url;
      genericNotificationItemData.buttonCaption = parser.url;
      genericNotificationItemData.timeStamp = getTimer();
      this._notifications.feedController?.addFeedItem(
        FeedSettings.FEED_ITEM_TYPE_NOTIFICATION,
        genericNotificationItemData,
      );
    }
  }, "onModeratorCaution");
  onModeratorMessage = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, ModeratorMessageParser);
    if (
      parser != null &&
      !(parser == null || this._notifications.singularController?.alertDialogManager == null) &&
      (this.useNotifications() &&
        this._notifications.singularController.alertDialogManager.showModeratorMessage(parser.message, parser.url),
      this.useNotificationFeed())
    ) {
      let genericNotificationItemData = new GenericNotificationItemData();
      genericNotificationItemData.title = parser.message;
      genericNotificationItemData.buttonAction = parser.url;
      genericNotificationItemData.buttonCaption = parser.url;
      genericNotificationItemData.timeStamp = getTimer();
      this._notifications.feedController?.addFeedItem(
        FeedSettings.FEED_ITEM_TYPE_NOTIFICATION,
        genericNotificationItemData,
      );
    }
  }, "onModeratorMessage");
  onUserBannedMessageEvent = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, UserBannedMessageParser);
    if (parser != null) {
      if (!(parser == null || this._notifications.singularController?.alertDialogManager == null)) {
        this._notifications.singularController.alertDialogManager.handleUserBannedMessage(parser.message);
      }
    }
  }, "onUserBannedMessageEvent");
  onBanInfoMessageEvent = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, BanInfoMessageParser);
    if (parser != null) {
      if (!(parser == null || this._notifications.singularController?.alertDialogManager == null)) {
        this._notifications.singularController.alertDialogManager.handleBanInfoMessage(
          parser.reason,
          parser.banExpirySeconds,
          parser.localizedReason,
        );
      }
    }
  }, "onBanInfoMessageEvent");
  onTreasureHuntUpdate = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, TreasureHuntUpdateMessageParser);
    if (parser == null || parser?.huntId == null) return;
    let description = "";
    if (parser.isCompleted) {
      description =
        this._notifications.localization?.getLocalizationWithParams(
          "treasure_hunt.won.desc",
          "",
          "hunt_name",
          this.getHuntName(parser.huntId),
        ) ?? "";
    } else {
      description =
        this._notifications.localization?.getLocalizationWithParams(
          "treasure_hunt.progress.desc",
          "",
          "current",
          String(parser.stepsCompleted),
          "total",
          String(parser.totalSteps),
          "hunt_name",
          this.getHuntName(parser.huntId),
        ) ?? "";
    }
    this._notifications.addItem(description, NotificationType.TREASURE_HUNT);
  }, "onTreasureHuntUpdate");
  onTreasureHuntFail = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, TreasureHuntFailMessageParser);
    if (parser == null || parser == null) return;
    let localizationWithParams =
      this._notifications.localization?.getLocalizationWithParams(
        "treasure_hunt.level_fail.desc",
        "",
        "level",
        String(parser.requiredLevel),
        "level_paying",
        String(parser.requiredLevelPaying),
      ) ?? "";
    this._notifications.addItem(localizationWithParams, NotificationType.TREASURE_HUNT);
  }, "onTreasureHuntFail");
  onTreasureHuntFirstWinner = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, TreasureHuntFirstWinnerMessageParser);
    if (parser != null) {
      this._bufferedTreasureHuntWinnerInfo = parser?.winnerInfo ?? null;
      this.showTreasureHuntWinner();
    }
  }, "onTreasureHuntFirstWinner");
  showTreasureHuntWinner(imageReady = false) {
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
        imageReady ? null : this,
      ) ?? null;
    let faceImage = null;
    if (avatarImage != null && !avatarImage.isPlaceholder()) {
      faceImage = HabboFaceFocuser.focusUserFace(avatarImage, AvatarSetType.HEAD, 3, 1);
      avatarImage.dispose();
    }
    if (avatarImage != null || imageReady) {
      this._notifications.addItemWithBitmap(localizationWithParams, NotificationType.TREASURE_HUNT, faceImage);
    }
  }
  onHotelClosing = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, InfoHotelClosingMessageParser);
    if (parser != null) {
      if (!(parser == null || this._notifications.singularController?.alertDialogManager == null)) {
        this._notifications.singularController.alertDialogManager.handleHotelClosingMessage(parser.minutesUntilClosing);
      }
    }
  }, "onHotelClosing");
  onHotelMaintenance = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, MaintenanceStatusMessageParser);
    if (parser != null) {
      if (!(parser == null || this._notifications.singularController?.alertDialogManager == null)) {
        this._notifications.singularController.alertDialogManager.handleHotelMaintenanceMessage(
          parser.minutesUntilMaintenance,
          parser.duration,
        );
      }
    }
  }, "onHotelMaintenance");
  onHotelClosed = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, InfoHotelClosedMessageParser);
    if (parser != null) {
      if (!(parser == null || this._notifications.singularController?.alertDialogManager == null)) {
        this._notifications.singularController.alertDialogManager.handleHotelClosedMessage(
          parser.openHour,
          parser.openMinute,
          parser.userThrownOutAtClose,
        );
      }
    }
  }, "onHotelClosed");
  onLoginFailedHotelClosed = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, LoginFailedHotelClosedMessageParser);
    if (parser != null) {
      if (!(parser == null || this._notifications.singularController?.alertDialogManager == null)) {
        this._notifications.singularController.alertDialogManager.handleLoginFailedHotelClosedMessage(
          parser.openHour,
          parser.openMinute,
        );
      }
    }
  }, "onLoginFailedHotelClosed");
  onRestoreClientMessageEvent = notificationsIncomingMessagesSetName((event) => {
    HabboWebTools.closeWebPageAndRestoreClient();
  }, "onRestoreClientMessageEvent");
  onPetLevelNotification = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, PetLevelNotificationParser);
    if (parser == null || parser == null) return;
    this._notifications.localization?.registerParameter("notifications.text.petlevel", "pet_name", parser.petName);
    this._notifications.localization?.registerParameter("notifications.text.petlevel", "level", String(parser.level));
    let localizationRaw = this._notifications.localization?.getLocalizationRaw("notifications.text.petlevel");
    if (localizationRaw?.value != null) {
      let figureData = parser.figureData;
      let petImage =
        figureData != null
          ? (this._notifications.petImageUtility?.getPetImage(
              figureData.typeId,
              figureData.paletteId,
              figureData.color,
            ) ?? null)
          : null;
      this._notifications.singularController?.addItem(localizationRaw.value, NotificationType.PETLEVEL, petImage);
    }
  }, "onPetLevelNotification");
  onPetReceived = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, PetReceivedMessageParser);
    if (parser == null || parser == null) return;
    let localizationRaw = parser.boughtAsGift
      ? this._notifications.localization?.getLocalizationRaw("notifications.text.petbought")
      : this._notifications.localization?.getLocalizationRaw("notifications.text.petreceived");
    if (localizationRaw?.value != null) {
      let pet = parser.pet;
      let petImage =
        pet != null
          ? (this._notifications.petImageUtility?.getPetImage(pet.typeId, pet.paletteId, pet.color) ?? null)
          : null;
      this._notifications.singularController?.addItem(localizationRaw.value, NotificationType.PETLEVEL, petImage);
    }
  }, "onPetReceived");
  onRoomEnter = notificationsIncomingMessagesSetName((event) => {
    this._notifications.singularController?.showModerationDisclaimer();
  }, "onRoomEnter");
  onBroadcastMessageEvent = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, HabboBroadcastMessageParser);
    if (parser == null) return;
    let messageText = parser?.messageText ?? "";
    messageText = messageText.replace(/\\r/g, "\r");
    this._notifications.windowManager?.simpleAlert(
      "${notifications.broadcast.title}",
      "",
      messageText,
      "",
      "",
      null,
      AlertIllustrationEnum.FRANK_NEUTRAL,
    );
  }, "onBroadcastMessageEvent");
  onNotificationDialogMessageEvent = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, NotificationDialogMessageParser);
    if (parser != null && parser != null) {
      if (NotificationsIncomingMessages.CFH_CREATED === parser.type) {
        this.showCallCreatedNotification(
          String(parser.parameters?.getValue("message") ?? ""),
          String(parser.parameters?.getValue("linkUrl") ?? ""),
        );
      } else {
        this._notifications.showNotification(parser.type ?? "", parser.parameters);
      }
    }
  }, "onNotificationDialogMessageEvent");
  showCallCreatedNotification(message, linkUrl) {
    let text = message.replace(/\\r/g, "\r");
    if (linkUrl != null && linkUrl.length > 0) {
      this._notifications.windowManager?.simpleAlert(
        "${help.cfh.sent.title}",
        "",
        text,
        "${help.main.faq.link.text}",
        linkUrl,
        null,
        AlertIllustrationEnum.FRANK_NEUTRAL,
      );
    } else {
      this._notifications.windowManager?.simpleAlert(
        "${help.cfh.sent.title}",
        "",
        text,
        void 0,
        void 0,
        null,
        AlertIllustrationEnum.FRANK_NEUTRAL,
      );
    }
  }
  onPetRespectFailed = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, PetRespectFailedParser);
    if (parser != null && parser != null) {
      this._notifications.localization?.registerParameter(
        "room.error.pets.respectfailed",
        "required_age",
        String(parser.requiredDays),
      );
      this._notifications.localization?.registerParameter(
        "room.error.pets.respectfailed",
        "avatar_age",
        String(parser.avatarAgeInDays),
      );
      this._notifications.windowManager?.alert("${error.title}", "${room.error.pets.respectfailed}", 0, this.onAlert);
    }
  }, "onPetRespectFailed");
  onClubGiftNotification = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, ClubGiftNotificationParser);
    if (parser != null) {
      if (!(parser == null || parser.numGifts < 1)) {
        this._notifications.singularController?.showClubGiftNotification(parser.numGifts);
      }
    }
  }, "onClubGiftNotification");
  onUserObject = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, UserObjectMessageParser);
    if (parser != null && parser?.accountSafetyLocked) {
      this._notifications.singularController?.showSafetyLockedNotification(parser.id);
    }
  }, "onUserObject");
  onAccountSafetyLockStatusChanged = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, AccountSafetyLockStatusChangeMessageParser);
    if (parser != null && parser?.status === 1) {
      this._notifications.singularController?.hideSafetyLockedNotification();
    }
  }, "onAccountSafetyLockStatusChanged");
  onClubGiftSelected = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, ClubGiftSelectedParser);
    if (parser == null) return;
    let product = parser?.products?.[0] ?? null;
    if (product == null || this._notifications.localization == null) return;
    let localization = this._notifications.localization.getLocalization("notifications.text.club_gift.received") ?? "";
    let productImage =
      this._notifications.productImageUtility?.getProductImage(
        product.productType,
        product.furniClassId,
        product.extraParam,
      ) ?? null;
    this._notifications.singularController?.addItem(localization, NotificationType.INFO, productImage);
  }, "onClubGiftSelected");
  onActivityPointNotification = notificationsIncomingMessagesSetName((event) => {
    if (event.change <= 0) return;
    let description = "";
    let iconBitmap = null;
    switch (event.type) {
      case ActivityPointTypeEnum.DIAMONDS: {
        description =
          this._notifications.localization?.getLocalizationWithParams(
            "notifications.text.loyalty.received",
            "",
            "amount",
            String(event.change),
          ) ?? "";
        iconBitmap = this._notifications.assets.getAssetByName("if_icon_diamond_png")?.content?.clone() ?? null;
        break;
      }
      default:
        return;
    }
    this._notifications.singularController?.addItem(description, NotificationType.INFO, iconBitmap);
  }, "onActivityPointNotification");
  onNftEmeraldConvertResult = notificationsIncomingMessagesSetName((event) => {
    let eventMessage = event;
    let parser = ClassUtils.getParserAs(eventMessage, NftEmeraldConvertResultMessageParser);
    if (
      parser != null &&
      !(eventMessage == null || parser == null) &&
      parser.result !== NftEmeraldConvertResultMessageParser.RESULT_SUCCESS
    ) {
      if (parser.result === NftEmeraldConvertResultMessageParser.RESULT_NOT_IN_COLLECTOR_WALLET) {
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
  onChatStyleNotification = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, UserPurchasableChatStyleChangedMessageParser);
    if (parser == null || parser == null) return;
    let localization =
      this._notifications.localization?.getLocalization(
        parser.added ? "notification.chatstyles.added" : "notification.chatstyles.removed",
      ) ?? "";
    let stylePreview =
      this._notifications.freeFlowChat?.chatStyleLibrary?.getStyle(parser.styleId)?.selectorPreview?.clone() ?? null;
    this._notifications.addItemWithBitmap(localization, NotificationType.INFO, stylePreview);
  }, "onChatStyleNotification");
  onWiredTradeTransactionNotification = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, WiredTradeTransactionNotificationMessageParser);
    if (parser == null || parser == null) return;
    let localizationWithParams =
      this._notifications.localization?.getLocalizationWithParams(
        "wired_transactions.notification.trade_error",
        "",
        "error",
        this._notifications.localization?.getLocalization(
          `wired_transactions.notification.trade_error.${parser.tradeTransactionNotificationId}`,
        ) ?? "",
      ) ?? "";
    this._notifications.addItem(localizationWithParams, NotificationType.INFO, "chests_icon_trading_error");
  }, "onWiredTradeTransactionNotification");
  onWiredTransactionSuccess = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, WiredTransactionSuccessMessageParser);
    if (parser == null) return;
    let contents = parser?.contents;
    if (contents == null) return;
    let localizationKey = `wired_transactions.notification.success.${contents.transactionSuccessTypeId}`;
    if (contents.rewardContents != null && !contents.openByDefault) {
      localizationKey += ".click_to_popup";
    }
    let internalLink = null;
    if (contents.rewardContents != null) {
      internalLink = `wiredrewards/open/${contents.internalId}`;
    }
    let localizationWithParams =
      this._notifications.localization?.getLocalizationWithParams(
        localizationKey,
        this._notifications.localization?.getLocalization("wired_transactions.notification.success") ?? "",
      ) ?? "";
    this._notifications.addItem(localizationWithParams, NotificationType.INFO, "chests_icon_successful", internalLink);
  }, "onWiredTransactionSuccess");
  onWiredTransactionFail = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, WiredTransactionFailMessageParser);
    if (parser == null || parser == null) return;
    let localizationWithParams =
      this._notifications.localization?.getLocalizationWithParams(
        "wired_transactions.notification.fail",
        "",
        "reason",
        this._notifications.localization?.getLocalization(
          `wired_transactions.notification.fail.${parser.transactionFailureTypeId}`,
        ) ?? "",
      ) ?? "";
    this._notifications.addItem(localizationWithParams, NotificationType.INFO, "chests_icon_rejected");
  }, "onWiredTransactionFail");
  onClaimProductResult = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, ClaimProductResultParser);
    if (parser == null || parser == null) return;
    let claimId = parser.claimId ?? "";
    let localization =
      this._notifications.localization?.getLocalization(`claim_product.name.${claimId}`, claimId) ?? claimId;
    let localizationWithParams =
      this._notifications.localization?.getLocalizationWithParams(
        `claim_product.result.${parser.result}`,
        "",
        "claim_name",
        localization,
      ) ?? "";
    this._notifications.addItem(localizationWithParams, NotificationType.INFO);
  }, "onClaimProductResult");
  onRoomMessagesNotification = notificationsIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, RoomMessageNotificationMessageParser);
    if (parser == null || parser == null) return;
    this._notifications.localization?.registerParameter(
      "notifications.text.room.messages.posted",
      "room_name",
      parser.roomName,
    );
    this._notifications.localization?.registerParameter(
      "notifications.text.room.messages.posted",
      "messages_count",
      String(parser.messageCount),
    );
    let localizationRaw = this._notifications.localization?.getLocalizationRaw(
      "notifications.text.room.messages.posted",
    );
    let iconBitmap = this._notifications.assets.getAssetByName("if_icon_temp_png")?.content?.clone() ?? null;
    if (localizationRaw?.value != null) {
      this._notifications.singularController?.addItem(
        localizationRaw.value,
        NotificationType.ROOM_MESSAGES_POSTED,
        iconBitmap,
      );
    }
  }, "onRoomMessagesNotification");
};
