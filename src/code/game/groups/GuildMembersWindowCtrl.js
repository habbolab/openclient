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
  _rec63ce17b57835 = [0, 1];
  _r51b633e6d181bf = false;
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
    let t = this._r51b633e6d181bf ? this._data?.groupId : 0;
    let userNameFilter = this._data?.userNameFilter ?? "";
    this._r51b633e6d181bf = false;
    this._data = messageEvent.data;
    this.show();
    this.populateSearchTypes();
    this.populateUserNameFilter();
    if (t === this._data.groupId && this._data.searchType === 4 && userNameFilter === this._data.userNameFilter) {
      this._r115f6ac955067f();
    }
  }
  _rd7154aa8614d1f(e, t) {
    let data = this._data;
    if (!(
      !this._window?.visible ||
      !data ||
      data.groupId !== e ||
      data.searchType !== 4 ||
      (data._rde1a57a0731286(t) &&
        (this._r6e0a5f3c6c56c1(),
        this._r5423746e370a98(),
        data.pageIndex < data.totalPages && (data.pageIndex + 1) * data.pageSize > data.totalEntries))
    )) {
      this._r115f6ac955067f();
    }
  }
  _r16f86373b69fdc() {
    this._r51b633e6d181bf = false;
    if (this._data?.searchType === 4) {
      this._searchTimer?.reset();
      this.close();
    }
  }
  _r115f6ac955067f() {
    if (!(this._searchTimer?.running && !this._r51b633e6d181bf)) {
      this._r51b633e6d181bf = true;
      this._searchTimer?.reset();
      this._searchTimer?.start();
    }
  }
  _r09ea3d71a1ee68(e, t) {
    if (!this._window || this._data?.searchType !== 4) return;
    let index = this._data.entries.findIndex((o) => o._reaf86645649809 === e);
    let childByName = this._window.findChildByName("members_cont");
    let s = index >= 0 ? childByName.getChildAt(index)?.findChildByName("remove_region") : null;
    if (s) {
      WindowUtils.disableSection(s, t);
    }
  }
  onGuildMembershipUpdated(messageEvent) {
    if (this._data != null && this._data.searchType !== 4 && this._data.groupId === messageEvent.guildId) {
      this._data.update(messageEvent.data);
      this.reload();
    }
  }
  onGuildMemberMgmtFailed(messageEvent) {
    let t = `group.membermgmt.fail.${messageEvent.reason}`;
    let localization = this._manager?.localization.getLocalization(t, t) ?? t;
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
  onMembersClick(groupId, t) {
    if (this._manager?.getBoolean("groupMembers.enabled")) {
      if (this._window != null && this._window.visible && this._groupId === groupId) {
        this.close();
        return;
      }
      this._searchInfoText?.goBackToInitialState();
      this._groupId = groupId;
      this._pendingPageIndex = 0;
      this._manager.send(new GetGuildMembersMessageComposer(groupId, 0, "", t));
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
  setSearchingIcon(e) {
    let childByName = this._window?.findChildByName("searching_icon");
    if (childByName != null) {
      this._loadingIcon?.setVisible(childByName, e);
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
    this._r6e0a5f3c6c56c1();
    let widget = this._window.findChildByName("group_logo")?.widget;
    if (widget != null) {
      widget.badgeId = this._data.badgeCode;
      widget.groupId = this._data.groupId;
    }
    this._currentPage = this._data.pageIndex;
    if (this._data.pageIndex === this._pendingPageIndex) {
      this._pendingPageIndex = -1;
    }
    this._r5423746e370a98();
  }
  _r6e0a5f3c6c56c1() {
    if (!this._window || !this._data) return;
    let childByName = this._window.findChildByName("members_cont");
    if (childByName != null)
      for (let i = 0; i < this._data.pageSize; i++) this.refreshEntry(childByName, i, this._data.entries[i] ?? null);
  }
  _r5423746e370a98() {
    if (!this._data || !this._manager || !this._window) return;
    let t = this._manager.localization.getLocalization("group.members.pageinfo").split("%page%");
    if (t.length === 2 && this.pageTextStart != null && this.pageTextEnd != null && this.pageNumberInput != null) {
      let r = t[0] ?? "";
      let a = t[1] ?? "";
      this.pageTextStart.text = r.replace("%amount%", `${this._data.totalEntries}`);
      this.pageTextEnd.text = a.replace("%totalPages%", `${this._data.totalPages}`);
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
    let childByName = this._window.findChildByName("filter_members_input");
    if (childByName != null) {
      this._searchInfoText = new InfoText(
        childByName,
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
  refreshEntry(e, t, memberData) {
    let a = e.getChildAt(t);
    if (a == null) {
      if (memberData == null || ((a = this.getListEntry()), a == null)) return;
      a.tags[0] = `${t}`;
      e.addChild(a);
      a.x = t % 2 === 0 ? 0 : a.width + GuildMembersWindowCtrl.MEMBER_SPACING.x;
      a.y = Math.floor(t / 2) * (a.height + GuildMembersWindowCtrl.MEMBER_SPACING.y);
    }
    if (memberData != null) {
      this.refreshUserEntry(a, memberData);
      a.visible = true;
    } else {
      a.visible = false;
    }
  }
  refreshUserEntry(e, memberData) {
    if (this._data == null || this._manager == null) return;
    e.findChildByName("user_name_txt").caption = memberData.userName;
    e.findChildByName("icon_owner").visible = memberData.owner;
    this.setAdminState(memberData.member, memberData.admin, e);
    let r = memberData.userId === this._manager.avatarId;
    let childByName = e.findChildByName("admin_container");
    if (childByName != null) {
      childByName.visible = !memberData.invited && (memberData.admin || this._data.allowedToManage);
    }
    let childByName2 = e.findChildByName("bg_region");
    if (childByName2 != null) {
      childByName2.id = memberData.userId;
    }
    this.setRemoveState(false, e);
    this.setActionLinkState(false, e);
    let childByName3 = e.findChildByName("remove_region");
    if (childByName3 != null) {
      childByName3.toolTipCaption = this._manager.localization.getLocalization(
        memberData.invited
          ? "groups.invitation.cancel"
          : memberData.member
            ? "group.members.kick"
            : "group.members.reject",
      );
      childByName3.visible = !memberData.owner && !r && this._data.allowedToManage && !memberData.blocked;
      childByName3.id = memberData.userId;
      this.setRemoveState(false, childByName3);
      WindowUtils.disableSection(
        childByName3,
        memberData.invited && (this._manager._rffaf8018ec8d7c?._r1e2c504e096f51(memberData._reaf86645649809) ?? false),
      );
    }
    let d = e.findChildByName("block_region");
    if (d != null) {
      d.toolTipCaption = this._manager.localization.getLocalization("group.members.block");
      d.visible =
        memberData.member &&
        !memberData.owner &&
        !r &&
        this._data.allowedToManage &&
        this._manager.getBoolean("group.blocking.enabled") &&
        !memberData.blocked;
      d.id = memberData.userId;
    }
    let c = e.findChildByName("action_link_region");
    if (c != null) {
      c.visible = !memberData.invited && !r && this._data.allowedToManage;
      c.id = memberData.userId;
    }
    let f = e.findChildByName("member_since_txt");
    if (f != null) {
      f.visible = !(c?.visible ?? false) && memberData.memberSince !== "";
      let b = memberData.invited ? "groups.invitation.since" : "group.members.since";
      f.text = this._manager.localization.getLocalizationWithParams(b, "", "date", memberData.memberSince);
    }
    let widget = e.findChildByName("avatar_image")?.widget;
    if (widget != null) {
      widget.figure = memberData.figure;
    }
    if (memberData.blocked) {
      this.setActionLink(e, "group.members.unblock", false);
    } else {
      if (memberData.owner) {
        this.setActionLink(e, "group.members.owner", false);
      } else {
        if (memberData.admin) {
          this.setActionLink(e, "group.members.removerights", true);
        } else {
          if (memberData.member) {
            this.setActionLink(e, "group.members.giverights", true);
          } else {
            this.setActionLink(e, "group.members.accept", true);
          }
        }
      }
    }
  }
  getListEntry() {
    let xmlWindow = this._manager?.getXmlWindow("member_entry");
    if (xmlWindow == null) return null;
    let childByName = xmlWindow.findChildByName("bg_region");
    if (childByName != null) {
      childByName.procedure = this.onBg;
    }
    let childByName2 = xmlWindow.findChildByName("block_region");
    if (childByName2 != null) {
      childByName2.addEventListener(WindowMouseEvent.OVER, this.onRemoveMouseOver);
      childByName2.addEventListener(WindowMouseEvent.OUT, this.onRemoveMouseOut);
      childByName2.addEventListener(WindowMouseEvent.CLICK, this.onBlockMouseClick);
    }
    let childByName3 = xmlWindow.findChildByName("remove_region");
    if (childByName3 != null) {
      childByName3.addEventListener(WindowMouseEvent.OVER, this.onRemoveMouseOver);
      childByName3.addEventListener(WindowMouseEvent.OUT, this.onRemoveMouseOut);
      childByName3.addEventListener(WindowMouseEvent.CLICK, this.onRemoveMouseClick);
    }
    let s = xmlWindow.findChildByName("action_link_region");
    if (s != null) {
      s.addEventListener(WindowMouseEvent.OVER, this.onActionLinkMouseOver);
      s.addEventListener(WindowMouseEvent.OUT, this.onActionLinkMouseOut);
      s.addEventListener(WindowMouseEvent.CLICK, this.onActionLinkClick);
    }
    return xmlWindow;
  }
  setActionLink(e, t, r) {
    let childByName = e.findChildByName("action_link");
    if (childByName != null) {
      childByName.text = this._manager?.localization.getLocalization(t, t) ?? t;
      childByName.underline = r;
    }
  }
  setRemoveState(e, t) {
    t.findChildByName("icon_close_off").visible = !e;
    t.findChildByName("icon_close_over").visible = e;
    t.findChildByName("icon_close_down").visible = false;
  }
  setActionLinkState(e, t) {
    let childByName = t.findChildByName("action_link");
    if (childByName != null) {
      childByName.textColor = e ? 4280984060 : 4285492837;
    }
  }
  setAdminState(e, t, r) {
    r.findChildByName("icon_admin_off").visible = e && t;
    r.findChildByName("icon_admin_over").visible = e && !t;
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
          this._rec63ce17b57835[this.getTypeDropMenu()?.selection ?? 0] ?? 0,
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
  limitPageIndex(e) {
    if (this._data == null) return 0;
    let t = Math.ceil(this._data.totalEntries / this._data.pageSize);
    return Math.max(0, Math.min(e, t - 1));
  }
  populateSearchTypes() {
    if (this._data == null) return;
    this._rec63ce17b57835 = [0, 1];
    let e = ["${group.members.search.all}", "${group.members.search.admins}"];
    if (this._data.allowedToManage) {
      this._rec63ce17b57835.push(2);
      e.push("${group.members.search.pending}");
      if (this._manager?.getBoolean("group.blocking.enabled")) {
        this._rec63ce17b57835.push(3);
        e.push("${group.members.search.blocked}");
      }
      this._rec63ce17b57835.push(4);
      e.push("${group.members.search.invited}");
    }
    let typeDropMenu = this.getTypeDropMenu();
    if (typeDropMenu != null) {
      typeDropMenu.procedure = null;
      typeDropMenu.populate(e);
      typeDropMenu.selection = Math.max(0, this._rec63ce17b57835.indexOf(this._data.searchType));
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
  onPageInputClickAway = __name((e) => {
    if (!(e.related != null && e.related.tags.indexOf("close") !== -1)) {
      this.navigateToInputPage();
    }
  }, "onPageInputClickAway");
  onPageInputDown = __name((e) => {
    if (e.keyCode === 13) {
      this.navigateToInputPage();
    }
  }, "onPageInputDown");
  navigateToInputPage() {
    if (this.pageNumberInput == null) return;
    let e = Number.parseInt(this.pageNumberInput.text, 10) || 0;
    let t = this.limitPageIndex(e - 1) + 1;
    if (t !== e) {
      this.pageNumberInput.text = `${t}`;
    }
    this.doSearch(t - 1);
  }
  onClose = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.close();
    }
  }, "onClose");
  onRemoveMouseOver = __name((e) => {
    let target = e.target;
    if (target?.parent != null) {
      this.setRemoveState(true, target.parent);
    }
  }, "onRemoveMouseOver");
  onRemoveMouseOut = __name((e) => {
    let target = e.target;
    if (target?.parent != null) {
      this.setRemoveState(false, target.parent);
    }
  }, "onRemoveMouseOut");
  onRemoveMouseClick = __name((e) => {
    let target = e.target;
    if (target == null || this._data == null) return;
    let user = this._data.getUser(target.id);
    if (!(user == null || user.owner)) {
      if (user.member) {
        this._manager?.handleUserKick(target.id, this._data.groupId);
      } else {
        if (user.invited) {
          this._manager?._rffaf8018ec8d7c?.cancel(this._data.groupId, user._reaf86645649809);
        } else {
          this._manager?.send(new RejectMembershipRequestMessageComposer(this._data.groupId, user.userId));
        }
      }
    }
  }, "onRemoveMouseClick");
  onBlockMouseClick = __name((e) => {
    let target = e.target;
    if (target == null || this._data == null) return;
    let user = this._data.getUser(target.id);
    if (user != null && !user.owner && user.member) {
      this._manager?.handleUserBlock(target.id, this._data.groupId);
    }
  }, "onBlockMouseClick");
  onActionLinkMouseOver = __name((e) => {
    let target = e.target;
    let r = target != null ? this._data?.getUser(target.id) : null;
    if (!(target == null || r == null || r.owner || target.parent == null)) {
      this.setActionLinkState(true, target.parent);
      this.setAdminState(r.member, !r.admin, target.parent);
    }
  }, "onActionLinkMouseOver");
  onActionLinkMouseOut = __name((e) => {
    let target = e.target;
    let r = target != null ? this._data?.getUser(target.id) : null;
    if (target?.parent != null) {
      this.setActionLinkState(false, target.parent);
      if (r != null) {
        this.setAdminState(r.member, r.admin, target.parent);
      }
    }
  }, "onActionLinkMouseOut");
  onActionLinkClick = __name((e) => {
    let target = e.target;
    let r = target != null ? this._data?.getUser(target.id) : null;
    if (!(r == null || r.owner || this._data == null)) {
      if (r.blocked) {
        this._manager?.send(new UnblockGroupMemberMessageComposer(this._data.groupId, r.userId));
      } else {
        if (r.admin) {
          this._manager?.send(new RemoveAdminRightsFromMemberMessageComposer(this._data.groupId, r.userId));
        } else {
          if (r.member) {
            this._manager?.send(new AddAdminRightsToMemberMessageComposer(this._data.groupId, r.userId));
          } else {
            this._manager?.send(new ApproveMembershipRequestMessageComposer(this._data.groupId, r.userId));
          }
        }
      }
    }
  }, "onActionLinkClick");
  onBg = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._manager?.send(new GetExtendedProfileMessageComposer(t.id));
    }
  }, "onBg");
  onFilterMembers = __name((e, t) => {
    if (e.type === WindowEvent.WINDOW_EVENT_CHANGE) {
      this._r51b633e6d181bf = false;
      this._searchTimer?.reset();
      this._searchTimer?.start();
      this.setSearchingIcon(true);
    }
  }, "onFilterMembers");
  onTypeDropmenu = __name((e, t) => {
    if (e.type === WindowEvent.WINDOW_EVENT_SELECTED) {
      this.doSearch(0);
    }
  }, "onTypeDropmenu");
  onAcceptAll = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK && this._data != null) {
      this._manager?.send(new ApproveAllMembershipRequestsMessageComposer(this._data.groupId));
    }
  }, "onAcceptAll");
  onSearchTimer = __name((e) => {
    if (this._window?.visible) {
      this.doSearch(this._r51b633e6d181bf && this._data ? this.limitPageIndex(this._data.pageIndex) : 0);
    }
    this._r51b633e6d181bf = false;
  }, "onSearchTimer");
  onNextPage = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK && this._data != null) {
      this.doSearch(this.limitPageIndex(this._data.pageIndex + 1));
    }
  }, "onNextPage");
  onPreviousPage = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK && this._data != null) {
      this.doSearch(this.limitPageIndex(this._data.pageIndex - 1));
    }
  }, "onPreviousPage");
};
