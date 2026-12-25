var GuildMembersWindowCtrl = class GuildMembersWindowCtrl {
  static {
    __name(this, "GuildMembersWindowCtrl");
  }
  static REQUEST_PAGE_RATELIMIT = 500;
  static MEMBER_SPACING = new FlashPoint(5, 5);
  _manager;
  _window = null;
  _groupId = 0;
  _searchTimer = new Timer(1e3, 1);
  _data = null;
  _searchInfoText = null;
  _loadingIcon = null;
  _currentPage = -1;
  _pendingPageIndex = -1;
  _searchTypes = [0, 1];
  _isRefreshRequested = false;
  _lastPageRequestTime = 0;
  constructor(manager) {
    this._manager = manager;
    this._searchTimer?.addEventListener(TimerEvent.TIMER, this.onSearchTimer);
    this._loadingIcon = new LoadingIcon();
  }
  dispose() {
    this._manager = null;
    this._window?.dispose();
    this._window = null;
    this._data = null;
    if (this._searchInfoText != null) {
      this._searchInfoText.dispose();
      this._searchInfoText = null;
    }
    if (this._searchTimer != null) {
      this._searchTimer.removeEventListener(TimerEvent.TIMER, this.onSearchTimer);
      this._searchTimer.stop();
      this._searchTimer = null;
    }
    this._loadingIcon?.dispose();
    this._loadingIcon = null;
  }
  get disposed() {
    return this._manager == null;
  }
  onGuildMembers(messageEvent) {
    let previousGroupId = this._isRefreshRequested ? this._data?.groupId : 0;
    let userNameFilter = this._data?.userNameFilter ?? "";
    this._isRefreshRequested = false;
    this._data = messageEvent.data;
    this.show();
    this.populateSearchTypes();
    this.populateUserNameFilter();
    if (
      previousGroupId === this._data.groupId &&
      this._data.searchType === 4 &&
      userNameFilter === this._data.userNameFilter
    ) {
      this.scheduleMembersRefresh();
    }
  }
  onInvitationCancelled(groupId, userId) {
    let data = this._data;
    if (!(
      !this._window?.visible ||
      !data ||
      data.groupId !== groupId ||
      data.searchType !== 4 ||
      (data.removeInvitation(userId) &&
        (this.refreshEntries(),
        this.refreshPageInfo(),
        data.pageIndex < data.totalPages && (data.pageIndex + 1) * data.pageSize > data.totalEntries))
    )) {
      this.scheduleMembersRefresh();
    }
  }
  closeInvitedMembersWindow() {
    this._isRefreshRequested = false;
    if (this._data?.searchType === 4) {
      this._searchTimer?.reset();
      this.close();
    }
  }
  scheduleMembersRefresh() {
    if (!(this._searchTimer?.running && !this._isRefreshRequested)) {
      this._isRefreshRequested = true;
      this._searchTimer?.reset();
      this._searchTimer?.start();
    }
  }
  setRemoveRegionDisabled(userId, disabled) {
    if (!this._window || this._data?.searchType !== 4) return;
    let index = this._data.entries.findIndex((entry) => entry.invitationId === userId);
    let membersContainer = this._window.findChildByName("members_cont");
    let removeRegion = index >= 0 ? membersContainer.getChildAt(index)?.findChildByName("remove_region") : null;
    if (removeRegion) {
      WindowUtils.disableSection(removeRegion, disabled);
    }
  }
  onGuildMembershipUpdated(messageEvent) {
    if (this._data != null && this._data.searchType !== 4 && this._data.groupId === messageEvent.guildId) {
      this._data.update(messageEvent.data);
      this.reload();
    }
  }
  onGuildMemberMgmtFailed(messageEvent) {
    let localizationKey = `group.membermgmt.fail.${messageEvent.reason}`;
    let localization = this._manager?.localization.getLocalization(localizationKey, localizationKey) ?? localizationKey;
    this._manager?.windowManager.alert("${group.membermgmt.fail.title}", localization, 0, null);
    if (this._data != null && this._data.groupId === messageEvent.guildId && this._window?.visible) {
      this.doSearch(this._data.pageIndex);
    }
  }
  onGuildMembershipRejected(messageEvent) {
    let guildId = messageEvent.getParser().guildId;
    if (this._window?.visible && this._data != null && this._data.searchType !== 4 && this._data.groupId === guildId) {
      this.doSearch(this._data.pageIndex);
    }
  }
  onMembershipRequested(messageEvent) {
    let parser = messageEvent.getParser();
    if (
      this._window?.visible &&
      this._data != null &&
      this._data.searchType !== 4 &&
      this._data.groupId === parser.groupId
    ) {
      this.doSearch(this._data.pageIndex);
    }
  }
  onMembersClick(groupId, searchType) {
    if (this._manager?.getBoolean("groupMembers.enabled")) {
      if (this._window != null && this._window.visible && this._groupId === groupId) {
        this.close();
        return;
      }
      this._searchInfoText?.goBackToInitialState();
      this._groupId = groupId;
      this._pendingPageIndex = 0;
      this._manager.send(new GetGuildMembersMessageComposer(groupId, 0, "", searchType));
    }
  }
  show() {
    this.prepareWindow();
    !(this._window == null || this._data == null) &&
      (this.refresh(), (this._window.visible = true), this._window.activate());
  }
  reload() {
    if (this._window?.visible) {
      this.refresh();
    }
  }
  close() {
    if (this._window != null) {
      this._groupId = 0;
      this._window.visible = false;
    }
  }
  get data() {
    return this._data;
  }
  setSearchingIcon(visible) {
    let searchingIcon = this._window?.findChildByName("searching_icon");
    if (searchingIcon != null) {
      this._loadingIcon?.setVisible(searchingIcon, visible);
    }
  }
  refresh() {
    if (this._manager == null || this._window == null || this._data == null) return;
    this._window.caption = this._manager.localization.getLocalizationWithParams(
      "group.members.title",
      "",
      "groupName",
      this._data.groupName,
    );
    this.refreshEntries();
    let widget = this._window.findChildByName("group_logo")?.widget;
    if (widget != null) {
      widget.badgeId = this._data.badgeCode;
      widget.groupId = this._data.groupId;
    }
    this._currentPage = this._data.pageIndex;
    if (this._data.pageIndex === this._pendingPageIndex) {
      this._pendingPageIndex = -1;
    }
    this.refreshPageInfo();
  }
  refreshEntries() {
    if (!this._window || !this._data) return;
    let membersContainer = this._window.findChildByName("members_cont");
    if (membersContainer != null)
      for (let i = 0; i < this._data.pageSize; i++)
        this.refreshEntry(membersContainer, i, this._data.entries[i] ?? null);
  }
  refreshPageInfo() {
    if (!this._data || !this._manager || !this._window) return;
    let parts = this._manager.localization.getLocalization("group.members.pageinfo").split("%page%");
    if (parts.length === 2 && this.pageTextStart != null && this.pageTextEnd != null && this.pageNumberInput != null) {
      let textStart = parts[0] ?? "";
      let textEnd = parts[1] ?? "";
      this.pageTextStart.text = textStart.replace("%amount%", `${this._data.totalEntries}`);
      this.pageTextEnd.text = textEnd.replace("%totalPages%", `${this._data.totalPages}`);
      this.pageNumberInput.text = `${this._data.pageIndex + 1}`;
    }
    this._window.findChildByName("previous_page_button").visible = this.hasPreviousPage();
    this._window.findChildByName("next_page_button").visible = this.hasNextPage();
  }
  prepareWindow() {
    if (
      this._window != null ||
      ((this._window = this._manager?.getXmlWindow("guild_members_window")),
      this._window == null || this._manager == null)
    )
      return;
    this._window.findChildByTag("close").procedure = this.onClose;
    this._window.findChildByName("previous_page_button").procedure = this.onPreviousPage;
    this._window.findChildByName("next_page_button").procedure = this.onNextPage;
    let filterMembersInput = this._window.findChildByName("filter_members_input");
    if (filterMembersInput != null) {
      this._searchInfoText = new InfoText(
        filterMembersInput,
        this._manager.localization.getLocalization("group.members.searchinfo"),
      );
    }
    if (this.pageNumberInput != null) {
      this.pageNumberInput.restrict = "0-9";
      this.pageNumberInput.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onPageInputDown);
      this.pageNumberInput.addEventListener(WindowMouseEvent.CLICK_AWAY, this.onPageInputClickAway);
    }
    this._window.center();
  }
  refreshEntry(container, index, memberData) {
    let entryWindow = container.getChildAt(index);
    if (entryWindow == null) {
      if (memberData == null || ((entryWindow = this.getListEntry()), entryWindow == null)) return;
      entryWindow.tags[0] = `${index}`;
      container.addChild(entryWindow);
      entryWindow.x = index % 2 === 0 ? 0 : entryWindow.width + GuildMembersWindowCtrl.MEMBER_SPACING.x;
      entryWindow.y = Math.floor(index / 2) * (entryWindow.height + GuildMembersWindowCtrl.MEMBER_SPACING.y);
    }
    if (memberData != null) {
      this.refreshUserEntry(entryWindow, memberData);
      entryWindow.visible = true;
    } else {
      entryWindow.visible = false;
    }
  }
  refreshUserEntry(entryWindow, memberData) {
    if (this._data == null || this._manager == null) return;
    entryWindow.findChildByName("user_name_txt").caption = memberData.userName;
    entryWindow.findChildByName("icon_owner").visible = memberData.owner;
    this.setAdminState(memberData.member, memberData.admin, entryWindow);
    let isSelf = memberData.userId === this._manager.avatarId;
    let adminContainer = entryWindow.findChildByName("admin_container");
    if (adminContainer != null) {
      adminContainer.visible = !memberData.invited && (memberData.admin || this._data.allowedToManage);
    }
    let backgroundRegion = entryWindow.findChildByName("bg_region");
    if (backgroundRegion != null) {
      backgroundRegion.id = memberData.userId;
    }
    this.setRemoveState(false, entryWindow);
    this.setActionLinkState(false, entryWindow);
    let removeRegion = entryWindow.findChildByName("remove_region");
    if (removeRegion != null) {
      removeRegion.toolTipCaption = this._manager.localization.getLocalization(
        memberData.invited
          ? "groups.invitation.cancel"
          : memberData.member
            ? "group.members.kick"
            : "group.members.reject",
      );
      removeRegion.visible = !memberData.owner && !isSelf && this._data.allowedToManage && !memberData.blocked;
      removeRegion.id = memberData.userId;
      this.setRemoveState(false, removeRegion);
      WindowUtils.disableSection(
        removeRegion,
        memberData.invited && (this._manager.groupBrowser?.isActionPending(memberData.invitationId) ?? false),
      );
    }
    let blockRegion = entryWindow.findChildByName("block_region");
    if (blockRegion != null) {
      blockRegion.toolTipCaption = this._manager.localization.getLocalization("group.members.block");
      blockRegion.visible =
        memberData.member &&
        !memberData.owner &&
        !isSelf &&
        this._data.allowedToManage &&
        this._manager.getBoolean("group.blocking.enabled") &&
        !memberData.blocked;
      blockRegion.id = memberData.userId;
    }
    let actionLinkRegion = entryWindow.findChildByName("action_link_region");
    if (actionLinkRegion != null) {
      actionLinkRegion.visible = !memberData.invited && !isSelf && this._data.allowedToManage;
      actionLinkRegion.id = memberData.userId;
    }
    let memberSinceText = entryWindow.findChildByName("member_since_txt");
    if (memberSinceText != null) {
      memberSinceText.visible = !(actionLinkRegion?.visible ?? false) && memberData.memberSince !== "";
      let textKey = memberData.invited ? "groups.invitation.since" : "group.members.since";
      memberSinceText.text = this._manager.localization.getLocalizationWithParams(
        textKey,
        "",
        "date",
        memberData.memberSince,
      );
    }
    let widget = entryWindow.findChildByName("avatar_image")?.widget;
    if (widget != null) {
      widget.figure = memberData.figure;
    }
    if (memberData.blocked) {
      this.setActionLink(entryWindow, "group.members.unblock", false);
    } else {
      if (memberData.owner) {
        this.setActionLink(entryWindow, "group.members.owner", false);
      } else {
        if (memberData.admin) {
          this.setActionLink(entryWindow, "group.members.removerights", true);
        } else {
          if (memberData.member) {
            this.setActionLink(entryWindow, "group.members.giverights", true);
          } else {
            this.setActionLink(entryWindow, "group.members.accept", true);
          }
        }
      }
    }
  }
  getListEntry() {
    let xmlWindow = this._manager?.getXmlWindow("member_entry");
    if (xmlWindow == null) return null;
    let backgroundRegion = xmlWindow.findChildByName("bg_region");
    if (backgroundRegion != null) {
      backgroundRegion.procedure = this.onBg;
    }
    let blockRegion = xmlWindow.findChildByName("block_region");
    if (blockRegion != null) {
      blockRegion.addEventListener(WindowMouseEvent.OVER, this.onRemoveMouseOver);
      blockRegion.addEventListener(WindowMouseEvent.OUT, this.onRemoveMouseOut);
      blockRegion.addEventListener(WindowMouseEvent.CLICK, this.onBlockMouseClick);
    }
    let removeRegion = xmlWindow.findChildByName("remove_region");
    if (removeRegion != null) {
      removeRegion.addEventListener(WindowMouseEvent.OVER, this.onRemoveMouseOver);
      removeRegion.addEventListener(WindowMouseEvent.OUT, this.onRemoveMouseOut);
      removeRegion.addEventListener(WindowMouseEvent.CLICK, this.onRemoveMouseClick);
    }
    let actionLinkRegion = xmlWindow.findChildByName("action_link_region");
    if (actionLinkRegion != null) {
      actionLinkRegion.addEventListener(WindowMouseEvent.OVER, this.onActionLinkMouseOver);
      actionLinkRegion.addEventListener(WindowMouseEvent.OUT, this.onActionLinkMouseOut);
      actionLinkRegion.addEventListener(WindowMouseEvent.CLICK, this.onActionLinkClick);
    }
    return xmlWindow;
  }
  setActionLink(entryWindow, textKey, underline) {
    let actionLink = entryWindow.findChildByName("action_link");
    if (actionLink != null) {
      actionLink.text = this._manager?.localization.getLocalization(textKey, textKey) ?? textKey;
      actionLink.underline = underline;
    }
  }
  setRemoveState(hovering, container) {
    container.findChildByName("icon_close_off").visible = !hovering;
    container.findChildByName("icon_close_over").visible = hovering;
    container.findChildByName("icon_close_down").visible = false;
  }
  setActionLinkState(hovering, container) {
    let actionLink = container.findChildByName("action_link");
    if (actionLink != null) {
      actionLink.textColor = hovering ? 4280984060 : 4285492837;
    }
  }
  setAdminState(member, admin, container) {
    container.findChildByName("icon_admin_off").visible = member && admin;
    container.findChildByName("icon_admin_over").visible = member && !admin;
  }
  doSearch(pendingPageIndex) {
    if (this._data == null || this._searchInfoText == null) return;
    let timer = getTimer();
    if (!(this._lastPageRequestTime > timer - GuildMembersWindowCtrl.REQUEST_PAGE_RATELIMIT)) {
      this._pendingPageIndex = pendingPageIndex;
      this._lastPageRequestTime = timer;
      this._searchTimer?.stop();
      this._searchTimer?.reset();
      this.setSearchingIcon(true);
      this._manager?.send(
        new GetGuildMembersMessageComposer(
          this._data.groupId,
          pendingPageIndex,
          this._searchInfoText.getText(),
          this._searchTypes[this.getTypeDropMenu()?.selection ?? 0] ?? 0,
        ),
      );
    }
  }
  hasPreviousPage() {
    return this._data != null && this._data.pageIndex !== this.limitPageIndex(this._data.pageIndex - 1);
  }
  hasNextPage() {
    return this._data != null && this._data.pageIndex !== this.limitPageIndex(this._data.pageIndex + 1);
  }
  limitPageIndex(pageIndex) {
    if (this._data == null) return 0;
    let pageCount = Math.ceil(this._data.totalEntries / this._data.pageSize);
    return Math.max(0, Math.min(pageIndex, pageCount - 1));
  }
  populateSearchTypes() {
    if (this._data == null) return;
    this._searchTypes = [0, 1];
    let labels = ["${group.members.search.all}", "${group.members.search.admins}"];
    if (this._data.allowedToManage) {
      this._searchTypes.push(2);
      labels.push("${group.members.search.pending}");
      if (this._manager?.getBoolean("group.blocking.enabled")) {
        this._searchTypes.push(3);
        labels.push("${group.members.search.blocked}");
      }
      this._searchTypes.push(4);
      labels.push("${group.members.search.invited}");
    }
    let typeDropMenu = this.getTypeDropMenu();
    if (typeDropMenu != null) {
      typeDropMenu.procedure = null;
      typeDropMenu.populate(labels);
      typeDropMenu.selection = Math.max(0, this._searchTypes.indexOf(this._data.searchType));
      typeDropMenu.procedure = this.onTypeDropmenu;
    }
  }
  populateUserNameFilter() {
    let input = this._searchInfoText?.input;
    if (!(input == null || this._data == null || this._searchInfoText == null)) {
      input.procedure = null;
      if (this._searchInfoText.getText() !== this._data.userNameFilter) {
        this._searchInfoText.setText(this._data.userNameFilter);
      }
      input.procedure = this.onFilterMembers;
      this._searchTimer?.stop();
      this.setSearchingIcon(false);
    }
  }
  getTypeDropMenu() {
    return this._window?.findChildByName("type_drop_menu");
  }
  get pageTextStart() {
    return this._window?.findChildByName("pagina_text_start");
  }
  get pageNumberInput() {
    return this._window?.findChildByName("pagina_number_input");
  }
  get pageTextEnd() {
    return this._window?.findChildByName("pagina_text_end");
  }
  onPageInputClickAway = __name((event) => {
    if (!(event.related != null && event.related.tags.indexOf("close") !== -1)) {
      this.navigateToInputPage();
    }
  }, "onPageInputClickAway");
  onPageInputDown = __name((event) => {
    if (event.keyCode === 13) {
      this.navigateToInputPage();
    }
  }, "onPageInputDown");
  navigateToInputPage() {
    if (this.pageNumberInput == null) return;
    let inputPage = Number.parseInt(this.pageNumberInput.text, 10) || 0;
    let limitedPage = this.limitPageIndex(inputPage - 1) + 1;
    if (limitedPage !== inputPage) {
      this.pageNumberInput.text = `${limitedPage}`;
    }
    this.doSearch(limitedPage - 1);
  }
  onClose = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.close();
    }
  }, "onClose");
  onRemoveMouseOver = __name((event) => {
    let target = event.target;
    if (target?.parent != null) {
      this.setRemoveState(true, target.parent);
    }
  }, "onRemoveMouseOver");
  onRemoveMouseOut = __name((event) => {
    let target = event.target;
    if (target?.parent != null) {
      this.setRemoveState(false, target.parent);
    }
  }, "onRemoveMouseOut");
  onRemoveMouseClick = __name((event) => {
    let target = event.target;
    if (target == null || this._data == null) return;
    let user = this._data.getUser(target.id);
    if (!(user == null || user.owner)) {
      if (user.member) {
        this._manager?.handleUserKick(target.id, this._data.groupId);
      } else {
        if (user.invited) {
          this._manager?.groupBrowser?.cancel(this._data.groupId, user.invitationId);
        } else {
          this._manager?.send(new RejectMembershipRequestMessageComposer(this._data.groupId, user.userId));
        }
      }
    }
  }, "onRemoveMouseClick");
  onBlockMouseClick = __name((event) => {
    let target = event.target;
    if (target == null || this._data == null) return;
    let user = this._data.getUser(target.id);
    if (user != null && !user.owner && user.member) {
      this._manager?.handleUserBlock(target.id, this._data.groupId);
    }
  }, "onBlockMouseClick");
  onActionLinkMouseOver = __name((event) => {
    let target = event.target;
    let user = target != null ? this._data?.getUser(target.id) : null;
    if (!(target == null || user == null || user.owner || target.parent == null)) {
      this.setActionLinkState(true, target.parent);
      this.setAdminState(user.member, !user.admin, target.parent);
    }
  }, "onActionLinkMouseOver");
  onActionLinkMouseOut = __name((event) => {
    let target = event.target;
    let user = target != null ? this._data?.getUser(target.id) : null;
    if (target?.parent != null) {
      this.setActionLinkState(false, target.parent);
      if (user != null) {
        this.setAdminState(user.member, user.admin, target.parent);
      }
    }
  }, "onActionLinkMouseOut");
  onActionLinkClick = __name((event) => {
    let target = event.target;
    let user = target != null ? this._data?.getUser(target.id) : null;
    if (!(user == null || user.owner || this._data == null)) {
      if (user.blocked) {
        this._manager?.send(new UnblockGroupMemberMessageComposer(this._data.groupId, user.userId));
      } else {
        if (user.admin) {
          this._manager?.send(new RemoveAdminRightsFromMemberMessageComposer(this._data.groupId, user.userId));
        } else {
          if (user.member) {
            this._manager?.send(new AddAdminRightsToMemberMessageComposer(this._data.groupId, user.userId));
          } else {
            this._manager?.send(new ApproveMembershipRequestMessageComposer(this._data.groupId, user.userId));
          }
        }
      }
    }
  }, "onActionLinkClick");
  onBg = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._manager?.send(new GetExtendedProfileMessageComposer(target.id));
    }
  }, "onBg");
  onFilterMembers = __name((event, target) => {
    if (event.type === WindowEvent.WINDOW_EVENT_CHANGE) {
      this._isRefreshRequested = false;
      this._searchTimer?.reset();
      this._searchTimer?.start();
      this.setSearchingIcon(true);
    }
  }, "onFilterMembers");
  onTypeDropmenu = __name((event, target) => {
    if (event.type === WindowEvent.WINDOW_EVENT_SELECTED) {
      this.doSearch(0);
    }
  }, "onTypeDropmenu");
  onAcceptAll = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK && this._data != null) {
      this._manager?.send(new ApproveAllMembershipRequestsMessageComposer(this._data.groupId));
    }
  }, "onAcceptAll");
  onSearchTimer = __name((event) => {
    if (this._window?.visible) {
      this.doSearch(this._isRefreshRequested && this._data ? this.limitPageIndex(this._data.pageIndex) : 0);
    }
    this._isRefreshRequested = false;
  }, "onSearchTimer");
  onNextPage = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK && this._data != null) {
      this.doSearch(this.limitPageIndex(this._data.pageIndex + 1));
    }
  }, "onNextPage");
  onPreviousPage = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK && this._data != null) {
      this.doSearch(this.limitPageIndex(this._data.pageIndex - 1));
    }
  }, "onPreviousPage");
};
