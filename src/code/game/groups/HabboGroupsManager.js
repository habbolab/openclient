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
  _badgeLeaderboardController;
  _guildEditorData = null;
  _avatarId = 0;
  _roomId = 0;
  _hasVip = false;
  _kickData = null;
  constructor(e, t = 0, r = null) {
    super(e, t, r);
    this._detailsWindowCtrl = new DetailsWindowCtrl(this);
    this._guildMembersWindowCtrl = new GuildMembersWindowCtrl(this);
    this._guildManagementWindowCtrl = new GuildManagementWindowCtrl(this);
    this._extendedProfileWindowCtrl = new ExtendedProfileWindowCtrl(this);
    this._hcRequiredWindowCtrl = new HcRequiredWindowCtrl(this);
    this._groupCreatedWindowCtrl = new GroupCreatedWindowCtrl(this);
    this._groupRoomInfoCtrl = new GroupRoomInfoCtrl(this);
    this._badgeLeaderboardController = new BadgeLeaderboardController(this, e, 0, r);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboWindowManager(), (e) => {
        this._windowManager = e;
      }),
      new ComponentDependency(new IIDHabboCommunicationManager(), (e) => {
        this._communication = e;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (e) => {
        this._localization = e;
      }),
      new ComponentDependency(new IIDHabboNavigator(), (e) => {
        this._navigator = e;
      }),
      new ComponentDependency(new IIDHabboNewNavigator(), (e) => {
        this._habboNewNavigator = e;
      }),
      new ComponentDependency(new IIDHabboFriendList(), (e) => {
        this._friendlist = e;
      }),
      new ComponentDependency(new IIDHabboCatalog(), (e) => {
        this._catalog = e;
      }),
      new ComponentDependency(new IIDHabboToolbar(), (e) => {
        this._toolbar = e;
      }),
      new ComponentDependency(new IIDSessionDataManager(), (e) => {
        this._sessionDataManager = e;
      }),
      new ComponentDependency(new IIDHabboTracking(), (e) => {
        this._habboTracking = e;
      }),
    ]);
  }
  initComponent() {
    this._messageEvents = [];
    this.addMessageEvent(new HabboGroupDetailsMessageEvent(this.onGroupDetails));
    this.addMessageEvent(new HabboGroupDeactivatedMessageEvent(this.onGroupDeactivated));
    this.addMessageEvent(new ExtendedProfileMessageEvent(this.onExtendedProfile));
    this.addMessageEvent(new ExtendedProfileChangedMessageEvent(this.onExtendedProfileChanged));
    this.addMessageEvent(new GroupDetailsChangedMessageEvent(this.onGroupDetailsChanged));
    this.addMessageEvent(new HabboGroupJoinFailedMessageEvent(this.onJoinFailed));
    this.addMessageEvent(new CloseConnectionMessageEvent(this.onRoomLeave));
    this.addMessageEvent(new RoomEntryInfoMessageEvent(this.onRoomEnter));
    this.addMessageEvent(new GuildCreationInfoMessageEvent(this.onGuildCreationInfo));
    this.addMessageEvent(new GuildEditInfoMessageEvent(this.onGuildEditInfo));
    this.addMessageEvent(new GuildMembersMessageEvent(this.onGuildMembers));
    this.addMessageEvent(new GuildMembershipUpdatedMessageEvent(this.onGuildMembershipUpdated));
    this.addMessageEvent(new GuildMembershipRejectedMessageEvent(this.onGuildMembershipRejected));
    this.addMessageEvent(new GroupMembershipRequestedMessageEvent(this.onMembershipRequested));
    this.addMessageEvent(new GuildEditorDataMessageEvent(this.onGuildEditorData));
    this.addMessageEvent(new GuildEditFailedMessageEvent(this.onGuildEditFailed));
    this.addMessageEvent(new GuildMemberMgmtFailedMessageEvent(this.onGuildMemberMgmtFailed));
    this.addMessageEvent(new UserObjectEvent(this.onUserObject));
    this.addMessageEvent(new FlatCreatedEvent(this.onFlatCreated));
    this.addMessageEvent(new GuildCreatedMessageEvent(this.onGuildCreated));
    this.addMessageEvent(new GuildMemberFurniCountInHQMessageEvent(this.onKickConfirmation));
    this.addMessageEvent(new ScrSendUserInfoEvent(this.onSubscriptionInfo));
    this.addMessageEvent(new GetGuestRoomResultEvent(this.onRoomInfo));
    this.addMessageEvent(new RelationshipStatusInfoEvent(this.onRelationshipStatusInfo));
    this.addMessageEvent(new HabboUserBadgesMessageEvent(this.onUserBadgesMessage));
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
        for (let e of this._messageEvents) this._communication.removeHabboConnectionMessageEvent(e);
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
  linkReceived(e) {
    let t = e.split("/");
    if (t.length !== 2) return;
    let r = Number.parseInt(t[1], 10);
    if (!Number.isNaN(r)) {
      this.openGroupInfo(r);
    }
  }
  showGroupBadgeInfo(e, t) {
    this.openGroupInfo(t);
    this.send(new EventLogMessageComposer(HabboGroupsManager.GROUPS_TRACKING_CATEGORY, `${t}`, "badge clicked"));
  }
  showBadgeLeaderboard(e, t = -1, r = 0) {
    this._badgeLeaderboardController?.showBadgeLeaderboard(e, t, r);
  }
  openGroupInfo(e) {
    this.send(new GetHabboGroupDetailsMessageComposer(e, true));
  }
  send(e) {
    this._communication?.connection.send(e);
  }
  getXmlWindow(e) {
    try {
      let r = this.assets.getAssetByName(e)?.content;
      return r != null ? (this._windowManager?.buildFromXML(r) ?? null) : null;
    } catch {
      return null;
    }
  }
  getButtonImage(e) {
    let r = this.assets.getAssetByName(e)?.content;
    return r?.clone?.() ?? r ?? new BitmapData(1, 1, true, 0);
  }
  createLinkEvent(e) {
    this.context.createLinkEvent(e);
  }
  openGroupForum(e) {
    this.createLinkEvent(`groupforum/${e}`);
  }
  updateVisibleExtendedProfile(e) {
    this._extendedProfileWindowCtrl?.updateVisibleExtendedProfile(e);
  }
  showExtendedProfile(e) {
    this.send(new GetExtendedProfileMessageComposer(e));
  }
  openCatalog(e) {
    this._catalog?.openCatalogPage(e);
  }
  openVipPurchase(e) {
    this._catalog?.openClubCenter();
  }
  trackGoogle(e, t, r = -1) {
    this._habboTracking?.trackGoogle(e, t, r);
  }
  handleUserKick(e, t) {
    this._kickData = new GuildKickData(e, t);
    this.send(new GetMemberGuildItemCountMessageComposer(t, e));
  }
  handleUserBlock(e, t) {
    this._kickData = new GuildKickData(e, t, true);
    this.send(new GetMemberGuildItemCountMessageComposer(t, e));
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
  addMessageEvent(e) {
    if (!(this._messageEvents == null || this._communication == null)) {
      this._messageEvents.push(this._communication.addHabboConnectionMessageEvent(e));
    }
  }
  onGroupDeactivated = __name((e) => {
    let t = e.groupId;
    this._detailsWindowCtrl?.onGroupDeactivated(t);
    this._groupRoomInfoCtrl?.onGroupDeactivated(t);
  }, "onGroupDeactivated");
  onGroupDetails = __name((e) => {
    let t = e.data;
    this._detailsWindowCtrl?.onGroupDetails(t);
    this._extendedProfileWindowCtrl?.onGroupDetails(t);
    this._groupRoomInfoCtrl?.onGroupDetails(t);
  }, "onGroupDetails");
  onExtendedProfile = __name((e) => {
    let t = e.data;
    if (t.openProfileWindow && this._extendedProfileWindowCtrl != null) {
      this._extendedProfileWindowCtrl.badgeUpdateExpected = true;
      this._extendedProfileWindowCtrl.relationshipUpdateExpected = true;
      this._extendedProfileWindowCtrl.onProfile(t);
    }
  }, "onExtendedProfile");
  onExtendedProfileChanged = __name((e) => {
    this._extendedProfileWindowCtrl?.onProfileChanged(e.userId);
  }, "onExtendedProfileChanged");
  onGroupDetailsChanged = __name((e) => {
    let t = e.groupId;
    if (this._detailsWindowCtrl?.isDisplayingGroup(t) || this._groupRoomInfoCtrl?.isDisplayingGroup(t)) {
      this.send(new GetHabboGroupDetailsMessageComposer(t, false));
    }
  }, "onGroupDetailsChanged");
  onJoinFailed = __name((e) => {
    let t = e.reason;
    if (t === HabboGroupJoinFailedMessageParser.INSUFFICIENT_SUBSCRIPTION_LEVEL) {
      this._hcRequiredWindowCtrl?.show(false);
      return;
    }
    let r = `group.joinfail.${t}`;
    let a = this.localization.getLocalization(r, r);
    this._windowManager?.alert("${group.joinfail.title}", a, 0, this.onAlertClose);
  }, "onJoinFailed");
  onGuildCreationInfo = __name((e) => {
    this._guildManagementWindowCtrl?.onGuildCreationInfo(e.data);
    this.requestGuildEditorData();
  }, "onGuildCreationInfo");
  onGuildEditInfo = __name((e) => {
    this._guildManagementWindowCtrl?.onGuildEditInfo(e.data);
    this.requestGuildEditorData();
  }, "onGuildEditInfo");
  onRoomLeave = __name((e) => {
    this._detailsWindowCtrl?.close();
    this._groupRoomInfoCtrl?.close();
  }, "onRoomLeave");
  onRoomEnter = __name((e) => {
    this._detailsWindowCtrl?.close();
    this._groupRoomInfoCtrl?.close();
    let t = ClassUtils.getParserAs(e, RoomEntryInfoMessageParser);
    if (t != null) {
      this._roomId = t.guestRoomId;
    }
  }, "onRoomEnter");
  onAlertClose = __name((e, t) => {
    e.dispose();
  }, "onAlertClose");
  onGuildEditorData = __name((e) => {
    this._guildEditorData = e.data;
    this.events.dispatchEvent?.(new HabboGroupsEditorData());
  }, "onGuildEditorData");
  onGuildEditFailed = __name((e) => {
    let t = e.reason;
    if (t === GuildEditFailedMessageParser.INSUFFICIENT_SUBSCRIPTION_LEVEL) {
      this._hcRequiredWindowCtrl?.show(true);
      return;
    }
    let r = `group.edit.fail.${t}`;
    let a = this.localization.getLocalization(r, r);
    this._windowManager?.alert("${group.edit.fail.title}", a, 0, this.onAlertClose);
  }, "onGuildEditFailed");
  onGuildMembers = __name((e) => {
    this._guildMembersWindowCtrl?.onGuildMembers(e);
  }, "onGuildMembers");
  onGuildMembershipUpdated = __name((e) => {
    this._guildMembersWindowCtrl?.onGuildMembershipUpdated(e);
  }, "onGuildMembershipUpdated");
  onGuildMembershipRejected = __name((e) => {
    this._guildMembersWindowCtrl?.onGuildMembershipRejected(e);
  }, "onGuildMembershipRejected");
  onMembershipRequested = __name((e) => {
    this._guildMembersWindowCtrl?.onMembershipRequested(e);
  }, "onMembershipRequested");
  onGuildMemberMgmtFailed = __name((e) => {
    this._guildMembersWindowCtrl?.onGuildMemberMgmtFailed(e);
  }, "onGuildMemberMgmtFailed");
  onUserObject = __name((e) => {
    let t = ClassUtils.getParserAs(e, UserObjectMessageParser);
    if (t != null) {
      this._avatarId = t.id;
    }
  }, "onUserObject");
  onFlatCreated = __name((e) => {
    let t = e.getParser();
    this._guildManagementWindowCtrl?.onFlatCreated(t.flatId, t.flatName);
  }, "onFlatCreated");
  onGuildCreated = __name((e) => {
    this._groupCreatedWindowCtrl?.show(e.groupId);
    this._guildManagementWindowCtrl?.close();
    if (this._groupRoomInfoCtrl != null) {
      this._groupRoomInfoCtrl.expectedGroupId = e.groupId;
    }
    if (this._roomId !== e.baseRoomId) {
      this.navigator?.goToPrivateRoom(e.baseRoomId);
    }
  }, "onGuildCreated");
  onKickConfirmation = __name((e) => {
    if (this._kickData == null) return;
    let t = e.userId();
    let r = e.furniCount();
    let a = this._guildMembersWindowCtrl?.data ?? null;
    let s = this._kickData.targetBlocked ? "group.block" : "group.kick";
    if (r > 0) {
      if (t === this._avatarId) {
        this.localization.registerParameter("group.leaveconfirm.desc", "amount", `${r}`);
        this._windowManager?.confirm(
          "${group.leaveconfirm.title}",
          "${group.leaveconfirm.desc}",
          0,
          this.onKickConfirmationClose,
        );
      } else if (a != null) {
        let o = a.getUser(t);
        if (o != null) {
          this.localization.registerParameter(`${s}confirm.desc`, "amount", `${r}`);
          this.localization.registerParameter(`${s}confirm.desc`, "user", o.userName);
          this._windowManager?.confirm(
            `\${${s}confirm.title}`,
            `\${${s}confirm.desc}`,
            0,
            this.onKickConfirmationClose,
          );
        }
      }
      return;
    }
    if (t === this._avatarId)
      this._windowManager?.confirm(
        "${group.leaveconfirm.title}",
        "${group.leaveconfirm_nofurni.desc}",
        0,
        this.onKickConfirmationClose,
      );
    else if (a != null) {
      let o = a.getUser(t);
      if (o != null) {
        this.localization.registerParameter(`${s}confirm_nofurni.desc`, "user", o.userName);
        this._windowManager?.confirm(
          `\${${s}confirm.title}`,
          `\${${s}confirm_nofurni.desc}`,
          0,
          this.onKickConfirmationClose,
        );
      }
    }
  }, "onKickConfirmation");
  onKickConfirmationClose = __name((e, t) => {
    if (e == null || e.disposed || this._kickData == null) {
      this._kickData = null;
      return;
    }
    e.dispose();
    if (t.type === WindowEvent.WINDOW_EVENT_OK) {
      this.send(
        new KickMemberMessageComposer(
          this._kickData.kickGuildId,
          this._kickData.kickTargetId,
          this._kickData.targetBlocked,
        ),
      );
    }
    this._kickData = null;
  }, "onKickConfirmationClose");
  onSubscriptionInfo = __name((e) => {
    let t = ClassUtils.getParserAs(e, ScrSendUserInfoMessageParser);
    if (t != null) {
      this._hasVip = t.isVIP && t.minutesUntilExpiration > 0;
      this._guildManagementWindowCtrl?.onSubscriptionChange();
    }
  }, "onSubscriptionInfo");
  onRoomInfo = __name((e) => {
    let t = ClassUtils.getParserAs(e, GetGuestRoomResultMessageParser);
    if (t != null && t.enterRoom && t.data != null) {
      this._groupRoomInfoCtrl?.onRoomInfo(t.data);
    }
  }, "onRoomInfo");
  onRelationshipStatusInfo = __name((e) => {
    this._extendedProfileWindowCtrl?.onRelationshipStatusInfo(e.userId, e.relationshipStatusMap);
  }, "onRelationshipStatusInfo");
  onUserBadgesMessage = __name((e) => {
    this._extendedProfileWindowCtrl?.onUserBadges(e.userId, e.selectedBadges);
  }, "onUserBadgesMessage");
  requestGuildEditorData() {
    if (this._guildEditorData == null) {
      this.send(new GetGuildEditorDataMessageComposer());
    }
  }
  requireComponent(e, t) {
    if (e == null) throw new Error(`HabboGroupsManager ${t} is not available.`);
    return e;
  }
};
