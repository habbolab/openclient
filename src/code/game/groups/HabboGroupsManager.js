var HabboGroupsManager = class HabboGroupsManager extends Component {
  static {
    __name(this, "HabboGroupsManager");
  }
  static GROUPS_TRACKING_CATEGORY = "HabboGroups";
  _detailsWindowCtrl;
  _guildMembersWindowCtrl;
  _guildManagementWindowCtrl;
  _extendedProfileWindowCtrl;
  _hcRequiredWindowCtrl;
  _groupCreatedWindowCtrl;
  _groupRoomInfoCtrl;
  _rec28d339e57cad;
  _badgeLeaderboardController;
  _guildEditorData = null;
  _avatarId = 0;
  _roomId = 0;
  _hasVip = false;
  _kickData = null;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this._detailsWindowCtrl = new DetailsWindowCtrl(this);
    this._guildMembersWindowCtrl = new GuildMembersWindowCtrl(this);
    this._guildManagementWindowCtrl = new GuildManagementWindowCtrl(this);
    this._extendedProfileWindowCtrl = new ExtendedProfileWindowCtrl(this);
    this._hcRequiredWindowCtrl = new HcRequiredWindowCtrl(this);
    this._groupCreatedWindowCtrl = new GroupCreatedWindowCtrl(this);
    this._groupRoomInfoCtrl = new GroupRoomInfoCtrl(this);
    this._rec28d339e57cad = new HabboGroupBrowser(this, context);
    this._badgeLeaderboardController = new BadgeLeaderboardController(this, context, 0, assetLibraryCollection);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(new IIDHabboCommunicationManager(), (communication) => {
        this._communication = communication;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localization) => {
        this._localization = localization;
      }),
      new ComponentDependency(new IIDHabboNavigator(), (navigator) => {
        this._navigator = navigator;
      }),
      new ComponentDependency(new IIDHabboNewNavigator(), (habboNewNavigator) => {
        this._habboNewNavigator = habboNewNavigator;
      }),
      new ComponentDependency(new IIDHabboFriendList(), (friendlist) => {
        this._friendlist = friendlist;
      }),
      new ComponentDependency(new IIDHabboCatalog(), (catalog) => {
        this._catalog = catalog;
      }),
      new ComponentDependency(new IIDHabboToolbar(), (toolbar) => {
        this._toolbar = toolbar;
      }),
      new ComponentDependency(new IIDSessionDataManager(), (sessionDataManager) => {
        this._sessionDataManager = sessionDataManager;
      }),
      new ComponentDependency(new IIDHabboTracking(), (habboTracking) => {
        this._habboTracking = habboTracking;
      }),
    ]);
  }
  initComponent() {
    this._messageEvents = [];
    this.addMessageEvent(new HabboGroupDetailsMessageEvent(this.onGroupDetails.bind(this)));
    this.addMessageEvent(new HabboGroupDeactivatedMessageEvent(this.onGroupDeactivated.bind(this)));
    this.addMessageEvent(new ExtendedProfileMessageEvent(this.onExtendedProfile.bind(this)));
    this.addMessageEvent(new ExtendedProfileChangedMessageEvent(this.onExtendedProfileChanged.bind(this)));
    this.addMessageEvent(new GroupDetailsChangedMessageEvent(this.onGroupDetailsChanged.bind(this)));
    this.addMessageEvent(new HabboGroupJoinFailedMessageEvent(this.onJoinFailed.bind(this)));
    this.addMessageEvent(new CloseConnectionMessageEvent(this.onRoomLeave.bind(this)));
    this.addMessageEvent(new RoomEntryInfoMessageEvent(this.onRoomEnter.bind(this)));
    this.addMessageEvent(new GuildCreationInfoMessageEvent(this.onGuildCreationInfo.bind(this)));
    this.addMessageEvent(new GuildEditInfoMessageEvent(this.onGuildEditInfo.bind(this)));
    this.addMessageEvent(new GuildMembersMessageEvent(this.onGuildMembers.bind(this)));
    this.addMessageEvent(new GuildMembershipUpdatedMessageEvent(this.onGuildMembershipUpdated.bind(this)));
    this.addMessageEvent(new GuildMembershipRejectedMessageEvent(this.onGuildMembershipRejected.bind(this)));
    this.addMessageEvent(new GroupMembershipRequestedMessageEvent(this.onMembershipRequested.bind(this)));
    this.addMessageEvent(new GuildEditorDataMessageEvent(this.onGuildEditorData.bind(this)));
    this.addMessageEvent(new GuildEditFailedMessageEvent(this.onGuildEditFailed.bind(this)));
    this.addMessageEvent(new GuildMemberMgmtFailedMessageEvent(this.onGuildMemberMgmtFailed.bind(this)));
    this.addMessageEvent(new UserObjectEvent(this.onUserObject.bind(this)));
    this.addMessageEvent(new FlatCreatedEvent(this.onFlatCreated.bind(this)));
    this.addMessageEvent(new GuildCreatedMessageEvent(this.onGuildCreated.bind(this)));
    this.addMessageEvent(new GuildMemberFurniCountInHQMessageEvent(this.onKickConfirmation.bind(this)));
    this.addMessageEvent(new ScrSendUserInfoEvent(this.onSubscriptionInfo.bind(this)));
    this.addMessageEvent(new GetGuestRoomResultEvent(this.onRoomInfo.bind(this)));
    this.addMessageEvent(new RelationshipStatusInfoEvent(this.onRelationshipStatusInfo.bind(this)));
    this.addMessageEvent(new HabboUserBadgesMessageEvent(this.onUserBadgesMessage.bind(this)));
    this.context.addLinkEventTracker(this);
    if (this._extendedProfileWindowCtrl != null) {
      this.context.addLinkEventTracker(this._extendedProfileWindowCtrl);
    }
    if (this._badgeLeaderboardController != null) {
      this.context.addLinkEventTracker(this._badgeLeaderboardController);
    }
  }
  dispose() {
    if (!this.disposed) {
      if (this._messageEvents != null && this._communication != null)
        for (let messageEvent of this._messageEvents)
          this._communication.removeHabboConnectionMessageEvent(messageEvent);
      this.context.removeLinkEventTracker(this);
      if (this._extendedProfileWindowCtrl != null) {
        this.context.removeLinkEventTracker(this._extendedProfileWindowCtrl);
      }
      if (this._badgeLeaderboardController != null) {
        this.context.removeLinkEventTracker(this._badgeLeaderboardController);
      }
      this._messageEvents = null;
      this._detailsWindowCtrl?.dispose();
      this._detailsWindowCtrl = null;
      this._guildMembersWindowCtrl?.dispose();
      this._guildMembersWindowCtrl = null;
      this._guildManagementWindowCtrl?.dispose();
      this._guildManagementWindowCtrl = null;
      this._extendedProfileWindowCtrl?.dispose();
      this._extendedProfileWindowCtrl = null;
      this._hcRequiredWindowCtrl?.dispose();
      this._hcRequiredWindowCtrl = null;
      this._groupCreatedWindowCtrl?.dispose();
      this._groupCreatedWindowCtrl = null;
      this._groupRoomInfoCtrl?.dispose();
      this._groupRoomInfoCtrl = null;
      this._rec28d339e57cad?.dispose();
      this._rec28d339e57cad = null;
      this._badgeLeaderboardController?.dispose();
      this._badgeLeaderboardController = null;
      this._communication = null;
      this._windowManager = null;
      this._localization = null;
      this._navigator = null;
      this._habboNewNavigator = null;
      this._friendlist = null;
      this._catalog = null;
      this._toolbar = null;
      this._habboTracking = null;
      this._sessionDataManager = null;
      this._guildEditorData = null;
      this._kickData = null;
      super.dispose();
    }
  }
  get linkPattern() {
    return "group/";
  }
  linkReceived(link) {
    let parts = link.split("/");
    if (parts.length !== 2) return;
    let groupId = Number.parseInt(parts[1], 10);
    if (!Number.isNaN(groupId)) {
      this.openGroupInfo(groupId);
    }
  }
  showGroupBadgeInfo(isOwn, groupId) {
    this.openGroupInfo(groupId);
    this.send(new EventLogMessageComposer(HabboGroupsManager.GROUPS_TRACKING_CATEGORY, `${groupId}`, "badge clicked"));
  }
  showBadgeLeaderboard(type, rarity = -1, page = 0) {
    this._badgeLeaderboardController?.showBadgeLeaderboard(type, rarity, page);
  }
  openGroupInfo(groupId) {
    this.send(new GetHabboGroupDetailsMessageComposer(groupId, true));
  }
  send(messageComposer) {
    this._communication?.connection.send(messageComposer);
  }
  getXmlWindow(assetName) {
    try {
      let content = this.assets.getAssetByName(assetName)?.content;
      return content != null ? (this._windowManager?.buildFromXML(content) ?? null) : null;
    } catch {
      return null;
    }
  }
  getButtonImage(assetName) {
    let content = this.assets.getAssetByName(assetName)?.content;
    return content?.clone?.() ?? content ?? new BitmapData(1, 1, true, 0);
  }
  createLinkEvent(link) {
    this.context.createLinkEvent(link);
  }
  openGroupForum(groupId) {
    this.createLinkEvent(`groupforum/${groupId}`);
  }
  updateVisibleExtendedProfile(userId) {
    this._extendedProfileWindowCtrl?.updateVisibleExtendedProfile(userId);
  }
  showExtendedProfile(userId) {
    this.send(new GetExtendedProfileMessageComposer(userId));
  }
  openCatalog(pageName) {
    this._catalog?.openCatalogPage(pageName);
  }
  openVipPurchase(source) {
    this._catalog?.openClubCenter();
  }
  trackGoogle(category, action, value = -1) {
    this._habboTracking?.trackGoogle(category, action, value);
  }
  handleUserKick(userId, guildId) {
    this._kickData = new GuildKickData(userId, guildId);
    this.send(new GetMemberGuildItemCountMessageComposer(guildId, userId));
  }
  handleUserBlock(userId, guildId) {
    this._kickData = new GuildKickData(userId, guildId, true);
    this.send(new GetMemberGuildItemCountMessageComposer(guildId, userId));
  }
  get localization() {
    return this.requireComponent(this._localization, "localization");
  }
  get windowManager() {
    return this.requireComponent(this._windowManager, "windowManager");
  }
  get guildManagementWindowCtrl() {
    return this._guildManagementWindowCtrl;
  }
  get groupRoomInfoCtrl() {
    return this._groupRoomInfoCtrl;
  }
  get groupRoomInfoEnabled() {
    return this.getBoolean("groupRoomInfo.enabled");
  }
  get groupDeletionEnabled() {
    return this.getBoolean("group.deletion.enabled");
  }
  get groupRoomInfoBadgeEnabled() {
    return this.groupRoomInfoEnabled && this.getBoolean("groupRoomInfo.badge.enabled");
  }
  get toolbarAttachEnabled() {
    return this.groupRoomInfoEnabled && this.getBoolean("groupRoomInfo.attach.enabled");
  }
  get isActivityDisplayEnabled() {
    return this.getBoolean("activity.point.display.enabled");
  }
  get guildEditorData() {
    return this._guildEditorData;
  }
  get avatarId() {
    return this._avatarId;
  }
  get navigator() {
    return this._habboNewNavigator?.legacyNavigator ?? this._navigator;
  }
  get _ra190b485157f6d() {
    return this._rec28d339e57cad?._r95e301e53ba056 ?? 0;
  }
  get _rffaf8018ec8d7c() {
    return this._rec28d339e57cad;
  }
  get friendlist() {
    return this._friendlist;
  }
  get guildMembersWindowCtrl() {
    return this._guildMembersWindowCtrl;
  }
  get roomId() {
    return this._roomId;
  }
  get toolbar() {
    return this._toolbar;
  }
  get hasVip() {
    return this._hasVip;
  }
  get newNavigator() {
    return this._habboNewNavigator;
  }
  get sessionDataManager() {
    return this._sessionDataManager;
  }
  addMessageEvent(messageEvent) {
    if (!(this._messageEvents == null || this._communication == null)) {
      this._messageEvents.push(this._communication.addHabboConnectionMessageEvent(messageEvent));
    }
  }
  onGroupDeactivated(messageEvent) {
    let groupId = messageEvent.groupId;
    this._detailsWindowCtrl?.onGroupDeactivated(groupId);
    this._groupRoomInfoCtrl?.onGroupDeactivated(groupId);
  }
  onGroupDetails(messageEvent) {
    let data = messageEvent.data;
    this._detailsWindowCtrl?.onGroupDetails(data);
    this._extendedProfileWindowCtrl?.onGroupDetails(data);
    this._groupRoomInfoCtrl?.onGroupDetails(data);
  }
  onExtendedProfile(messageEvent) {
    let data = messageEvent.data;
    if (data.openProfileWindow && this._extendedProfileWindowCtrl != null) {
      this._extendedProfileWindowCtrl.badgeUpdateExpected = true;
      this._extendedProfileWindowCtrl.relationshipUpdateExpected = true;
      this._extendedProfileWindowCtrl.onProfile(data);
    }
  }
  onExtendedProfileChanged(messageEvent) {
    this._extendedProfileWindowCtrl?.onProfileChanged(messageEvent.userId);
  }
  onGroupDetailsChanged(messageEvent) {
    let groupId = messageEvent.groupId;
    if (this._detailsWindowCtrl?.isDisplayingGroup(groupId) || this._groupRoomInfoCtrl?.isDisplayingGroup(groupId)) {
      this.send(new GetHabboGroupDetailsMessageComposer(groupId, false));
    }
  }
  onJoinFailed(messageEvent) {
    this._detailsWindowCtrl?.onJoinFailed();
    let reason = messageEvent.reason;
    if (reason === HabboGroupJoinFailedMessageParser.INSUFFICIENT_SUBSCRIPTION_LEVEL) {
      this._hcRequiredWindowCtrl?.show(false);
      return;
    }
    let localizationKey = `group.joinfail.${reason}`;
    let localization = this.localization.getLocalization(localizationKey, localizationKey);
    this._windowManager?.alert("${group.joinfail.title}", localization, 0, this.onAlertClose);
  }
  onGuildCreationInfo(messageEvent) {
    this._guildManagementWindowCtrl?.onGuildCreationInfo(messageEvent.data);
    this.requestGuildEditorData();
  }
  onGuildEditInfo(messageEvent) {
    this._guildManagementWindowCtrl?.onGuildEditInfo(messageEvent.data);
    this.requestGuildEditorData();
  }
  onRoomLeave(messageEvent) {
    this._detailsWindowCtrl?.close();
    this._groupRoomInfoCtrl?.close();
  }
  onRoomEnter(messageEvent) {
    this._detailsWindowCtrl?.close();
    this._groupRoomInfoCtrl?.close();
    let parser = ClassUtils.getParserAs(messageEvent, RoomEntryInfoMessageParser);
    if (parser != null) {
      this._roomId = parser.guestRoomId;
    }
  }
  onAlertClose = __name((alert, event) => {
    alert.dispose();
  }, "onAlertClose");
  onGuildEditorData(messageEvent) {
    this._guildEditorData = messageEvent.data;
    this.events.dispatchEvent?.(new HabboGroupsEditorData());
  }
  onGuildEditFailed(messageEvent) {
    let reason = messageEvent.reason;
    if (reason === GuildEditFailedMessageParser.INSUFFICIENT_SUBSCRIPTION_LEVEL) {
      this._hcRequiredWindowCtrl?.show(true);
      return;
    }
    let localizationKey = `group.edit.fail.${reason}`;
    let localization = this.localization.getLocalization(localizationKey, localizationKey);
    this._windowManager?.alert("${group.edit.fail.title}", localization, 0, this.onAlertClose);
  }
  onGuildMembers(event) {
    this._guildMembersWindowCtrl?.onGuildMembers(event);
  }
  onGuildMembershipUpdated(event) {
    this._guildMembersWindowCtrl?.onGuildMembershipUpdated(event);
  }
  onGuildMembershipRejected(event) {
    this._guildMembersWindowCtrl?.onGuildMembershipRejected(event);
  }
  onMembershipRequested(event) {
    this._guildMembersWindowCtrl?.onMembershipRequested(event);
  }
  onGuildMemberMgmtFailed(event) {
    this._guildMembersWindowCtrl?.onGuildMemberMgmtFailed(event);
  }
  onUserObject(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, UserObjectMessageParser);
    if (parser != null) {
      this._avatarId = parser.id;
    }
  }
  onFlatCreated(messageEvent) {
    let parser = messageEvent.getParser();
    this._guildManagementWindowCtrl?.onFlatCreated(parser.flatId, parser.flatName);
  }
  onGuildCreated(messageEvent) {
    this._groupCreatedWindowCtrl?.show(messageEvent.groupId);
    this._guildManagementWindowCtrl?.close();
    if (this._groupRoomInfoCtrl != null) {
      this._groupRoomInfoCtrl.expectedGroupId = messageEvent.groupId;
    }
    if (this._roomId !== messageEvent.baseRoomId) {
      this.navigator?.goToPrivateRoom(messageEvent.baseRoomId);
    }
  }
  onKickConfirmation(messageEvent) {
    if (this._kickData == null) return;
    let userId = messageEvent.userId();
    let furniCount = messageEvent.furniCount();
    let data = this._guildMembersWindowCtrl?.data ?? null;
    let keyPrefix = this._kickData.targetBlocked ? "group.block" : "group.kick";
    if (furniCount > 0) {
      if (userId === this._avatarId) {
        this.localization.registerParameter("group.leaveconfirm.desc", "amount", `${furniCount}`);
        this._windowManager?.confirm(
          "${group.leaveconfirm.title}",
          "${group.leaveconfirm.desc}",
          0,
          this.onKickConfirmationClose,
        );
      } else if (data != null) {
        let user = data.getUser(userId);
        if (user != null) {
          this.localization.registerParameter(`${keyPrefix}confirm.desc`, "amount", `${furniCount}`);
          this.localization.registerParameter(`${keyPrefix}confirm.desc`, "user", user.userName);
          this._windowManager?.confirm(
            `\${${keyPrefix}confirm.title}`,
            `\${${keyPrefix}confirm.desc}`,
            0,
            this.onKickConfirmationClose,
          );
        }
      }
      return;
    }
    if (userId === this._avatarId)
      this._windowManager?.confirm(
        "${group.leaveconfirm.title}",
        "${group.leaveconfirm_nofurni.desc}",
        0,
        this.onKickConfirmationClose,
      );
    else if (data != null) {
      let user = data.getUser(userId);
      if (user != null) {
        this.localization.registerParameter(`${keyPrefix}confirm_nofurni.desc`, "user", user.userName);
        this._windowManager?.confirm(
          `\${${keyPrefix}confirm.title}`,
          `\${${keyPrefix}confirm_nofurni.desc}`,
          0,
          this.onKickConfirmationClose,
        );
      }
    }
  }
  onKickConfirmationClose = __name((alert, event) => {
    if (alert == null || alert.disposed || this._kickData == null) {
      this._kickData = null;
      return;
    }
    alert.dispose();
    if (event.type === WindowEvent.WINDOW_EVENT_OK) {
      this.send(
        new KickMemberMessageComposer(
          this._kickData.kickGuildId,
          this._kickData.kickTargetId,
          this._kickData.targetBlocked,
        ),
      );
      if (
        this._kickData.kickTargetId === this._avatarId &&
        this._detailsWindowCtrl?.isDisplayingGroup(this._kickData.kickGuildId)
      ) {
        this._detailsWindowCtrl.close();
      }
    }
    this._kickData = null;
  }, "onKickConfirmationClose");
  onSubscriptionInfo(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, ScrSendUserInfoMessageParser);
    if (parser != null) {
      this._hasVip = parser.isVIP && parser.minutesUntilExpiration > 0;
      this._guildManagementWindowCtrl?.onSubscriptionChange();
    }
  }
  onRoomInfo(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, GetGuestRoomResultMessageParser);
    if (parser != null && parser.enterRoom && parser.data != null) {
      this._groupRoomInfoCtrl?.onRoomInfo(parser.data);
    }
  }
  onRelationshipStatusInfo(messageEvent) {
    this._extendedProfileWindowCtrl?.onRelationshipStatusInfo(messageEvent.userId, messageEvent.relationshipStatusMap);
  }
  onUserBadgesMessage(userBadgesMessageEvent) {
    this._extendedProfileWindowCtrl?.onUserBadges(userBadgesMessageEvent.userId, userBadgesMessageEvent.selectedBadges);
  }
  requestGuildEditorData() {
    if (this._guildEditorData == null) {
      this.send(new GetGuildEditorDataMessageComposer());
    }
  }
  requireComponent(component, name) {
    if (component == null) throw new Error(`HabboGroupsManager ${name} is not available.`);
    return component;
  }
};
