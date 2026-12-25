var HabboGroupBrowser = class HabboGroupBrowser extends Component {
  constructor(manager, context) {
    super(context);
    this._manager = manager;
    this._groupSearchServer = new GroupBrowserDataServer((message) => this.send(message));
    this._searchTimer.addEventListener(TimerEvent.TIMER, this.onSearchTimer);
  }
  static {
    __name(this, "HabboGroupBrowser");
  }
  static ALL = 0;
  static OWNED = 1;
  static JOINED = 2;
  static INVITES = 3;
  static POPULAR = 4;
  static NEW = 5;
  static PAGE_SIZE = GroupBrowserDataServer.PAGE_SIZE;
  _view = null;
  _popup = null;
  _searchTimer = new Timer(300, 1);
  _browseMode = HabboGroupBrowser.POPULAR;
  _pageIndex = 0;
  _searchQuery = "";
  _groupSearchServer;
  _pendingRequest = false;
  _hasLoadedPage = false;
  _isReloadQueued = false;
  _totalEntryCount = 0;
  _entries = [];
  _invitationCount = 0;
  _pendingActionIds = new Set();
  _removedGroupIds = new Set();
  _queuedInvitations = [];
  _currentInvitation = null;
  _mutedInviterIds = new Set();
  _hasAllInvitationsMuted = false;
  _labelSettingsView = null;
  _inviteFriendsView = null;
  _rejectAllConfirmAlert = null;
  _isRejectingAll = false;
  _isSettingsRequestPending = false;
  _pendingInviteGroupId = 0;
  _inviteStates = new Map();
  _pendingRoomInviteUserIds = new Set();
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboCommunicationManager(), (communication) => {
        this._communication = communication;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localization) => {
        this._localization = localization;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(new IIDHabboNotifications(), (notifications) => {
        this._notifications = notifications;
      }),
      new ComponentDependency(new IIDAvatarRenderManager(), (avatarRenderManager) => {
        this._avatarRenderManager = avatarRenderManager;
      }),
    ]);
  }
  initComponent() {
    this._messageEvents = [
      new GroupSearchResultMessageEvent((event) => this._groupSearchServer.onResult(event.getParser())),
      new GroupInvitationActionResultMessageEvent((event) => this.onInvitationActionResult(event)),
      new GroupInvitationUpdateMessageEvent((event) => this.onInvitationUpdate(event)),
      new GroupInvitationCountMessageEvent((event) => this.setInvitationCount(event.getParser().invitationCount)),
      new AuthenticationOKMessageEvent(() => this.handleAuthenticated()),
      new GuildMembershipsMessageEvent(() => {
        if (this._browseMode <= HabboGroupBrowser.JOINED) {
          this.reloadCurrentPage();
        }
      }),
      new GuildMembershipUpdatedMessageEvent((event) => {
        if (event.data.userId === this._manager.avatarId) {
          this.reloadCurrentPage();
        }
      }),
      new GuildMembershipRejectedMessageEvent((event) => {
        if (event.getParser().userId === this._manager.avatarId) {
          this.reloadCurrentPage();
        }
      }),
      new GroupDetailsChangedMessageEvent(() => this.reloadCurrentPage()),
      new HabboGroupDeactivatedMessageEvent(() => this.reloadCurrentPage()),
      new GroupInvitationSettingsMessageEvent((event) => this.onInvitationSettings(event)),
      new GroupInviteFriendResultMessageEvent((event) => this.onInviteFriendResult(event)),
      new HabboGroupDetailsMessageEvent((event) => this.onInviteGroupDetails(event)),
      new FriendListUpdateEvent((event) => this.onFriendListChanged(event)),
      new FriendListFragmentMessageEvent(() => this.onFriendListChanged(null)),
    ];
    for (let messageEvent of this._messageEvents) this._communication.addHabboConnectionMessageEvent(messageEvent);
    this.context.addLinkEventTracker(this);
  }
  createFrame(assetName) {
    let content = this._manager.assets.getAssetByName(assetName).content;
    return this._windowManager.buildFromXML(content);
  }
  get linkPattern() {
    return "groups/";
  }
  linkReceived(link) {
    let [, action, argument] = link.split("/");
    if (action === "invite-room" && argument != null) {
      this.inviteRoomUser(Number(argument) | 0);
      return;
    }
    if (action === "invite-friends" && argument != null) {
      this._pendingInviteGroupId = Number(argument) | 0;
      if (this._pendingInviteGroupId > 0) {
        this.send(new GetHabboGroupDetailsMessageComposer(this._pendingInviteGroupId, false));
      }
      return;
    }
    if (!(action !== "open" && action !== "invites")) {
      this._view ??= new GroupsOverviewView(this);
      this._searchTimer.reset();
      if (action === "invites" || this._invitationCount > 0) {
        this._browseMode = HabboGroupBrowser.INVITES;
        this._pageIndex = 0;
        this._searchQuery = "";
      }
      this._view.show();
      this._view.refreshSection();
      this.requestPage();
    }
  }
  switchFilter(browseMode) {
    if (browseMode !== this._browseMode) {
      this._browseMode = browseMode;
      this._pageIndex = 0;
      this._searchQuery = "";
      this._searchTimer.reset();
      this._view.refreshSection();
      this.requestPage();
    }
  }
  setSearch(search) {
    this._searchQuery = search.trim().slice(0, 30);
    this._groupSearchServer.invalidate();
    this._hasLoadedPage = false;
    this._pendingRequest = false;
    this._view.setLoading(true);
    this._searchTimer.reset();
    this._searchTimer.start();
  }
  runSearch() {
    this._searchTimer.reset();
    this._pageIndex = 0;
    this.requestPage();
  }
  onSearchTimer = __name(() => this.runSearch(), "onSearchTimer");
  changePage(delta) {
    let newPageIndex = Math.max(0, Math.min(this.pageCount - 1, this._pageIndex + delta));
    if (!(this._pendingRequest || newPageIndex === this._pageIndex)) {
      this._pageIndex = newPageIndex;
      this.requestPage();
    }
  }
  requestPage() {
    this._searchTimer.reset();
    this._pendingRequest = true;
    this._hasLoadedPage = false;
    this._isReloadQueued = false;
    this._view.setLoading(true);
    this._groupSearchServer.requestPage(
      this._browseMode,
      this._searchQuery,
      this._pageIndex,
      this.onPageData,
      this.onPageError,
    );
  }
  reloadCurrentPage() {
    if (!this._view?.isShowing || this._searchTimer.running) {
      this._groupSearchServer.invalidate();
      this._pendingRequest = false;
      return;
    }
    if (this._pendingRequest) {
      this._isReloadQueued = true;
    } else {
      this._groupSearchServer.invalidate();
      this.requestPage();
    }
  }
  onPageData = __name((entries, pageIndex, totalEntryCount) => {
    this._pendingRequest = false;
    if (this._isReloadQueued) {
      this._groupSearchServer.invalidate();
      this.requestPage();
      return;
    }
    this._view.setLoading(false);
    this._entries = entries;
    this._pageIndex = pageIndex;
    this._totalEntryCount = totalEntryCount;
    this._hasLoadedPage = true;
    this._view.showEntries();
  }, "onPageData");
  onPageError = __name((resultCode) => {
    this._pendingRequest = false;
    if (this._isReloadQueued) {
      this._groupSearchServer.invalidate();
      this.requestPage();
      return;
    }
    this._view.setLoading(false);
    this._view.showError(resultCode);
  }, "onPageError");
  respond(groupId, accept) {
    if (!(this._isRejectingAll || this._pendingActionIds.has(groupId))) {
      this._pendingActionIds.add(groupId);
      this.updateActionState(groupId, true);
      this.send(new RespondToGroupInvitationMessageComposer(groupId, accept ? 0 : 1));
    }
  }
  cancel(groupId, userId) {
    if (!this._pendingActionIds.has(userId)) {
      this._pendingActionIds.add(userId);
      this._manager.guildMembersWindowCtrl?.setRemoveRegionDisabled(userId, true);
      this.send(new CancelGroupInvitationMessageComposer(groupId, userId));
    }
  }
  onInvitationActionResult(event) {
    let parser = event.getParser();
    if (parser.action === 3) {
      this._isRejectingAll = false;
      if (this._currentInvitation) {
        this._popup?.setActionsDisabled(this.isActionPending(this._currentInvitation.invitationId));
      }
      if (parser.hasInvitationCount) {
        this.setInvitationCount(parser.invitationCount);
      }
      this._view?.updateRejectAllButton();
      if (parser.resultCode === 0) {
        this._queuedInvitations.length = 0;
        this._currentInvitation = null;
        this._popup?.hide();
        if (this._browseMode === HabboGroupBrowser.INVITES) {
          this._pageIndex = 0;
          this.reloadCurrentPage();
        }
        this.notify("${groups.invitation.reject_all.done}");
      } else {
        this.notifyResult(parser.resultCode);
      }
      return;
    }
    this._pendingActionIds.delete(parser.invitationId);
    this.updateActionState(parser.invitationId, false);
    this._manager.guildMembersWindowCtrl?.setRemoveRegionDisabled(parser.invitationId, false);
    if (parser.hasInvitationCount) {
      this.setInvitationCount(parser.invitationCount);
    }
    if (!parser.isAlreadyRemoved) {
      if (parser.action === 2) {
        this._manager.guildMembersWindowCtrl?.onInvitationCancelled(parser.groupId, parser.invitationId);
      } else {
        this.removeInvitation(parser.invitationId);
      }
    }
    if (parser.hasGroup && parser.group) {
      this._view?.updateGroupSummary(parser.group);
    }
    if (parser.resultCode !== 0) {
      if (this._popup && this._currentInvitation?.invitationId === parser.invitationId) {
        this._popup.showError(parser.resultCode);
      } else {
        this.notify("${groups.result." + parser.resultCode + "}", "groups/invites");
      }
    }
  }
  updateActionState(groupId, disabled) {
    this._view?.setActionsDisabled(groupId, disabled);
    if (this._currentInvitation?.invitationId === groupId) {
      this._popup?.setActionsDisabled(disabled || this._isRejectingAll);
    }
  }
  onInvitationUpdate(event) {
    let parser = event.getParser();
    this.setInvitationCount(parser.invitationCount);
    if (parser.changeType === 1) {
      this.removeInvitation(parser.invitationId);
      return;
    }
    if (
      !(
        this._currentInvitation?.invitationId === parser.invitationId ||
        this._queuedInvitations.some((invitation) => invitation.invitationId === parser.invitationId)
      ) &&
      parser.group
    ) {
      this.insertInvitationEntry(parser.invitationId, parser.group, parser.inviterId, parser.inviterName);
      if (
        parser.pendingInvitationId === 0 ||
        this._hasAllInvitationsMuted ||
        this._mutedInviterIds.has(parser.pendingInvitationId)
      ) {
        this.notify("${groups.invitation.notification}", "groups/invites");
        return;
      }
      this._queuedInvitations.push(
        new PendingGroupInvitation(parser.invitationId, parser.pendingInvitationId, parser.group),
      );
      this.showNextInvitation();
    }
  }
  insertInvitationEntry(groupId, group, inviterId, inviterName) {
    if (this._browseMode !== HabboGroupBrowser.INVITES) return;
    if (!this._view?.isShowing) {
      this._groupSearchServer.invalidate();
      this._pendingRequest = false;
      return;
    }
    if (!group.name.toLowerCase().includes(this._searchQuery.toLowerCase())) return;
    if (!this._hasLoadedPage || this._pageIndex !== 0) {
      this.reloadCurrentPage();
      return;
    }
    this._groupSearchServer.invalidate();
    if (this._entries.some((entry) => entry.invitationId === groupId)) return;
    let newEntry = HabboGroupBrowserEntryData.createInvitationEntry(group, groupId, inviterId, inviterName);
    this._entries.unshift(newEntry);
    this._totalEntryCount++;
    this._view.addEntry(newEntry);
    if (this._entries.length > HabboGroupBrowser.PAGE_SIZE) {
      this._view.removeInvitation(this._entries.pop().invitationId);
    }
    this._view.updatePaging();
  }
  removeInvitation(groupId) {
    if (this._removedGroupIds.has(groupId)) return;
    this._removedGroupIds.add(groupId);
    for (let i = this._queuedInvitations.length - 1; i >= 0; i--)
      if (this._queuedInvitations[i].invitationId === groupId) {
        this._queuedInvitations.splice(i, 1);
      }
    if (this._currentInvitation?.invitationId === groupId) {
      this._currentInvitation = null;
      this._popup.hide();
      this.showNextInvitation();
    }
    if (this._browseMode !== HabboGroupBrowser.INVITES) return;
    if (!this._hasLoadedPage) {
      this.reloadCurrentPage();
      return;
    }
    this._groupSearchServer.invalidate();
    let index = this._entries.findIndex((entry) => entry.invitationId === groupId);
    if (index !== -1) {
      this._entries.splice(index, 1);
      this._totalEntryCount = Math.max(0, this._totalEntryCount - 1);
      this._view?.removeInvitation(groupId);
      this._view?.updatePaging();
      if (this._pageIndex >= this.pageCount) {
        this._pageIndex = this.pageCount - 1;
        this.reloadCurrentPage();
      } else {
        if ((this._pageIndex + 1) * HabboGroupBrowser.PAGE_SIZE <= this._totalEntryCount) {
          this.reloadCurrentPage();
        }
      }
      return;
    }
    if (!this._searchQuery.length && this._pageIndex === 0) {
      this._totalEntryCount = this._invitationCount;
      this._view?.updatePaging();
    } else {
      this.reloadCurrentPage();
    }
  }
  showNextInvitation() {
    if (!this._currentInvitation)
      for (; this._queuedInvitations.length;) {
        let invitation = this._queuedInvitations.shift();
        if (this._hasAllInvitationsMuted || this._mutedInviterIds.has(invitation.pendingInvitationId)) {
          this.notify("${groups.invitation.notification}", "groups/invites");
          continue;
        }
        this._currentInvitation = invitation;
        this._popup ??= new GroupInvitationPopup(this);
        this._popup.show(invitation.group);
        this._popup.setActionsDisabled(this._isRejectingAll || this.isActionPending(invitation.invitationId));
        return;
      }
  }
  postponeCurrentInvitation() {
    this._currentInvitation = null;
    this._popup.hide();
    this.showNextInvitation();
  }
  respondToCurrentInvitation(accept) {
    if (this._currentInvitation) {
      this.respond(this._currentInvitation.invitationId, accept);
    }
  }
  setCurrentInviterMuted(selected) {
    if (this._currentInvitation) {
      if (selected) {
        this._mutedInviterIds.add(this._currentInvitation.pendingInvitationId);
      } else {
        this._mutedInviterIds.delete(this._currentInvitation.pendingInvitationId);
      }
    }
  }
  setAllInvitationsMuted(hasAllInvitationsMuted) {
    this._hasAllInvitationsMuted = hasAllInvitationsMuted;
  }
  setInvitationCount(invitationCount) {
    if (this._invitationCount !== invitationCount) {
      this._invitationCount = invitationCount;
      this._manager.events.dispatchEvent?.(new GroupInvitationCountUpdatedEvent(invitationCount));
      this._view?.updateInvitationCount();
    }
  }
  handleAuthenticated() {
    this._rejectAllConfirmAlert?.dispose();
    this._rejectAllConfirmAlert = null;
    this._isRejectingAll = false;
    this._isSettingsRequestPending = false;
    this._pendingInviteGroupId = 0;
    this._inviteStates.clear();
    this._pendingRoomInviteUserIds.clear();
    this._labelSettingsView?.hide();
    this._inviteFriendsView?.hide();
    this._searchTimer.reset();
    this._browseMode = HabboGroupBrowser.POPULAR;
    this._pageIndex = 0;
    this._searchQuery = "";
    this._entries.length = 0;
    this._totalEntryCount = 0;
    this._hasLoadedPage = false;
    this._isReloadQueued = false;
    this._mutedInviterIds.clear();
    this._hasAllInvitationsMuted = false;
    this._queuedInvitations.length = 0;
    this._currentInvitation = null;
    this._pendingActionIds.clear();
    this._removedGroupIds.clear();
    this._groupSearchServer.invalidate();
    this._pendingRequest = false;
    this._popup?.hide();
    this._view?.showEntries();
    this._view?.refreshSection();
    this._view?.hide();
    this._manager.guildMembersWindowCtrl?.closeInvitedMembersWindow();
    this.setInvitationCount(0);
  }
  createGroup() {
    if (!this._manager.hasVip) {
      this.context.createLinkEvent("habboUI/open/hccenter");
      this.notify("${groups.create.hc_required}");
      return;
    }
    this.send(new GetGuildCreationInfoMessageComposer());
  }
  confirmRejectAll() {
    if (!(!this._invitationCount || this._isRejectingAll || this._rejectAllConfirmAlert)) {
      this._rejectAllConfirmAlert = this._windowManager.confirm(
        "${groups.invitation.reject_all.title}",
        "${groups.invitation.reject_all.confirm}",
        0,
        (alert, event) => {
          alert.dispose();
          this._rejectAllConfirmAlert = null;
          !(event.type !== WindowEvent.WINDOW_EVENT_OK || !this._invitationCount || this._isRejectingAll) &&
            ((this._isRejectingAll = true),
            this._popup?.setActionsDisabled(true),
            this._view?.updateRejectAllButton(),
            this.send(new RejectAllGroupInvitationsMessageComposer()));
        },
      );
    }
  }
  openInvitationSettings() {
    this._labelSettingsView ??= new GroupInvitationSettingsView(this);
    this._labelSettingsView.show();
    !this._isSettingsRequestPending &&
      ((this._isSettingsRequestPending = true),
      this._labelSettingsView.setPendingRequest(true),
      this.send(new GetGroupInvitationSettingsMessageComposer()));
  }
  setInvitationSettingsMode(mode) {
    if (!(this._isSettingsRequestPending || mode < 0 || mode > 2)) {
      this._isSettingsRequestPending = true;
      this._labelSettingsView.setPendingRequest(true);
      this.send(new SetGroupInvitationSettingsMessageComposer(mode));
    }
  }
  onInvitationSettings(event) {
    let parser = event.getParser();
    this._isSettingsRequestPending = false;
    this._labelSettingsView?.applySettingsResult(parser.resultCode, parser.mode);
    if (parser.resultCode !== 0) {
      this.notifyResult(parser.resultCode);
    }
  }
  openInviteFriends(groupId, groupName) {
    for (let [key, state] of this._inviteStates)
      if (key.startsWith(groupId + ":") && state === 2) {
        this._inviteStates.delete(key);
      }
    this._inviteFriendsView ??= new GroupInviteFriendsView(this);
    this._inviteFriendsView.show(groupId, groupName);
  }
  onInviteGroupDetails(event) {
    if (!(!this._pendingInviteGroupId || event.data.groupId !== this._pendingInviteGroupId)) {
      this._pendingInviteGroupId = 0;
      if (!event.data.isOwner && !event.data.isAdmin) {
        this.notifyResult(3);
        return;
      }
      this.openInviteFriends(event.data.groupId, event.data.groupName);
    }
  }
  onFriendListChanged(event) {
    if (this._inviteFriendsView?.isShowing) {
      if (event) {
        let parser = event.getParser();
        if (!parser.addedFriends.length && !parser.removedFriendIds.length) {
          this._inviteFriendsView.refreshFriends();
          return;
        }
      }
      this._inviteFriendsView.filterFriends();
    }
  }
  inviteFriend(groupId, userId) {
    if (this.getInviteState(groupId, userId) === 0) {
      this._inviteStates.set(groupId + ":" + userId, 1);
      this._inviteFriendsView?.updateInviteState(groupId, userId);
      this.send(new InviteFriendToGroupMessageComposer(groupId, userId));
    }
  }
  inviteRoomUser(userId) {
    if (!(userId <= 0 || this._pendingRoomInviteUserIds.has(userId))) {
      this._pendingRoomInviteUserIds.add(userId);
      this.send(new InviteRoomUserToGroupMessageComposer(userId));
    }
  }
  onInviteFriendResult(event) {
    let { groupId, userId, resultCode } = event.getParser();
    this._pendingRoomInviteUserIds.delete(userId);
    let key = groupId + ":" + userId;
    if (this._inviteStates.get(key) === 1) {
      if (resultCode === 0 || resultCode === 12) {
        this._inviteStates.set(key, 2);
      } else {
        this._inviteStates.delete(key);
      }
      this._inviteFriendsView?.updateInviteState(groupId, userId);
    }
    this.notify(
      resultCode === 0 ? "${groups.invite_friends.success}" : "${groups.invite_friends.result." + resultCode + "}",
    );
  }
  notify(message, link = null) {
    this._notifications.addItem(message, NotificationType.INFO, null, link);
  }
  notifyResult(resultCode) {
    this.notify("${groups.result." + resultCode + "}");
  }
  getInviteState(groupId, userId) {
    return this._inviteStates.get(groupId + ":" + userId) ?? 0;
  }
  get friends() {
    return this._manager.friendlist?.getFriends() ?? [];
  }
  getFriend(userId) {
    return this._manager.friendlist?.getFriend(userId) ?? null;
  }
  get isRejectingAll() {
    return this._isRejectingAll;
  }
  openGroup(groupId) {
    this.context.createLinkEvent("group/" + groupId);
  }
  openProfile(userId) {
    this._manager.showExtendedProfile(userId);
  }
  openHomeRoom(roomId) {
    if (roomId > 0) {
      this.context.createLinkEvent("navigator/goto/" + roomId);
    }
  }
  send(message) {
    this._communication.connection.send(message);
  }
  isActionPending(groupId) {
    return this._pendingActionIds.has(groupId);
  }
  get invitationCount() {
    return this._invitationCount;
  }
  get listType() {
    return this._browseMode;
  }
  get pageIndex() {
    return this._pageIndex;
  }
  get pageCount() {
    return Math.max(1, Math.ceil(this._totalEntryCount / HabboGroupBrowser.PAGE_SIZE));
  }
  get totalResultCount() {
    return this._totalEntryCount;
  }
  get search() {
    return this._searchQuery;
  }
  get entries() {
    return this._entries;
  }
  get localization() {
    return this._localization;
  }
  get avatarRenderManager_() {
    return this._avatarRenderManager;
  }
  dispose() {
    if (!this.disposed) {
      this.context.removeLinkEventTracker(this);
      this._searchTimer.stop();
      this._searchTimer.removeEventListener(TimerEvent.TIMER, this.onSearchTimer);
      for (let messageEvent of this._messageEvents ?? [])
        this._communication.removeHabboConnectionMessageEvent(messageEvent);
      this._groupSearchServer.dispose();
      this._view?.dispose();
      this._popup?.dispose();
      this._labelSettingsView?.dispose();
      this._inviteFriendsView?.dispose();
      this._rejectAllConfirmAlert?.dispose();
      this._queuedInvitations.length = 0;
      this._currentInvitation = null;
      this._entries.length = 0;
      super.dispose();
    }
  }
};
