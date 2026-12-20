var HabboGroupBrowser = class HabboGroupBrowser extends Component {
  constructor(manager, context) {
    super(context);
    this._manager = manager;
    this._r0aa70290ff1bed = new GroupBrowserDataServer((message) => this.send(message));
    this._searchTimer.addEventListener(TimerEvent.TIMER, this.onSearchTimer);
  }
  static {
    __name(this, "HabboGroupBrowser");
  }
  static ALL = 0;
  static OWNED = 1;
  static _r8d3fc4a4212b5a = 2;
  static _r5d98e69577a1e4 = 3;
  static _r3e251f92f49029 = 4;
  static NEW = 5;
  static PAGE_SIZE = GroupBrowserDataServer.PAGE_SIZE;
  _view = null;
  _popup = null;
  _searchTimer = new Timer(300, 1);
  _r3a04dac2dd688d = HabboGroupBrowser._r3e251f92f49029;
  _pageIndex = 0;
  _r8c2c67631ebfcd = "";
  _r0aa70290ff1bed;
  _pendingRequest = false;
  _rcf7e718ff6a698 = false;
  _r7e8c83dda93458 = false;
  _r8455a8b05fce49 = 0;
  _entries = [];
  _rb3c5ea2c6f681a = 0;
  _rf7fa13e0afd543 = new Set();
  _r97a9dfe44d8c20 = new Set();
  _rfb3edbc8895be2 = [];
  _r25470a40b3fa5d = null;
  _r749397bc4be456 = new Set();
  _r98124440fae749 = false;
  _labelSettingsView = null;
  _rcc6ed80001c4ea = null;
  _r48c8e2bc724328 = null;
  _r6e6f09aee9f3c8 = false;
  _r167b4b75bc0707 = false;
  _r3cdf102628dce0 = 0;
  _r46668adcc72637 = new Map();
  _rc1220133c46958 = new Set();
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
      new GroupSearchResultMessageEvent((event) => this._r0aa70290ff1bed.onResult(event.getParser())),
      new GroupInvitationActionResultMessageEvent((event) => this._re084a3559d3f95(event)),
      new GroupInvitationUpdateMessageEvent((event) => this._r3206be394577a4(event)),
      new GroupInvitationCountMessageEvent((event) => this._r73aa3dbe56a6f7(event.getParser()._r95e301e53ba056)),
      new AuthenticationOKMessageEvent(() => this.handleAuthenticated()),
      new GuildMembershipsMessageEvent(() => {
        if (this._r3a04dac2dd688d <= HabboGroupBrowser._r8d3fc4a4212b5a) {
          this._rc496ecd0420608();
        }
      }),
      new GuildMembershipUpdatedMessageEvent((event) => {
        if (event.data.userId === this._manager.avatarId) {
          this._rc496ecd0420608();
        }
      }),
      new GuildMembershipRejectedMessageEvent((event) => {
        if (event.getParser().userId === this._manager.avatarId) {
          this._rc496ecd0420608();
        }
      }),
      new GroupDetailsChangedMessageEvent(() => this._rc496ecd0420608()),
      new HabboGroupDeactivatedMessageEvent(() => this._rc496ecd0420608()),
      new GroupInvitationSettingsMessageEvent((event) => this._r3b446218d92014(event)),
      new GroupInviteFriendResultMessageEvent((event) => this._rf80328f56bcf81(event)),
      new HabboGroupDetailsMessageEvent((event) => this._rf66fd6941a6454(event)),
      new FriendListUpdateEvent((event) => this._r7464a3eccd5be4(event)),
      new FriendListFragmentMessageEvent(() => this._r7464a3eccd5be4(null)),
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
      this._r7e26f3a2c7fbec(Number(argument) | 0);
      return;
    }
    if (action === "invite-friends" && argument != null) {
      this._r3cdf102628dce0 = Number(argument) | 0;
      if (this._r3cdf102628dce0 > 0) {
        this.send(new GetHabboGroupDetailsMessageComposer(this._r3cdf102628dce0, false));
      }
      return;
    }
    if (!(action !== "open" && action !== "invites")) {
      this._view ??= new GroupsOverviewView(this);
      this._searchTimer.reset();
      if (action === "invites" || this._rb3c5ea2c6f681a > 0) {
        this._r3a04dac2dd688d = HabboGroupBrowser._r5d98e69577a1e4;
        this._pageIndex = 0;
        this._r8c2c67631ebfcd = "";
      }
      this._view.show();
      this._view._r910673c045d2f1();
      this.requestPage();
    }
  }
  _rf61bc14e417e21(r3a04dac2dd688d) {
    if (r3a04dac2dd688d !== this._r3a04dac2dd688d) {
      this._r3a04dac2dd688d = r3a04dac2dd688d;
      this._pageIndex = 0;
      this._r8c2c67631ebfcd = "";
      this._searchTimer.reset();
      this._view._r910673c045d2f1();
      this.requestPage();
    }
  }
  _r5bca366628dcf2(search) {
    this._r8c2c67631ebfcd = search.trim().slice(0, 30);
    this._r0aa70290ff1bed.invalidate();
    this._rcf7e718ff6a698 = false;
    this._pendingRequest = false;
    this._view._r50f00f6bf9b58c(true);
    this._searchTimer.reset();
    this._searchTimer.start();
  }
  _r40b8dd90f85489() {
    this._searchTimer.reset();
    this._pageIndex = 0;
    this.requestPage();
  }
  onSearchTimer = __name(() => this._r40b8dd90f85489(), "onSearchTimer");
  _r0dc84b238e8cc7(delta) {
    let newPageIndex = Math.max(0, Math.min(this.pageCount - 1, this._pageIndex + delta));
    if (!(this._pendingRequest || newPageIndex === this._pageIndex)) {
      this._pageIndex = newPageIndex;
      this.requestPage();
    }
  }
  requestPage() {
    this._searchTimer.reset();
    this._pendingRequest = true;
    this._rcf7e718ff6a698 = false;
    this._r7e8c83dda93458 = false;
    this._view._r50f00f6bf9b58c(true);
    this._r0aa70290ff1bed.requestPage(
      this._r3a04dac2dd688d,
      this._r8c2c67631ebfcd,
      this._pageIndex,
      this.onPageData,
      this._r696c2d6f84bb37,
    );
  }
  _rc496ecd0420608() {
    if (!this._view?.isShowing || this._searchTimer.running) {
      this._r0aa70290ff1bed.invalidate();
      this._pendingRequest = false;
      return;
    }
    if (this._pendingRequest) {
      this._r7e8c83dda93458 = true;
    } else {
      this._r0aa70290ff1bed.invalidate();
      this.requestPage();
    }
  }
  onPageData = __name((entries, pageIndex, r8455a8b05fce49) => {
    this._pendingRequest = false;
    if (this._r7e8c83dda93458) {
      this._r0aa70290ff1bed.invalidate();
      this.requestPage();
      return;
    }
    this._view._r50f00f6bf9b58c(false);
    this._entries = entries;
    this._pageIndex = pageIndex;
    this._r8455a8b05fce49 = r8455a8b05fce49;
    this._rcf7e718ff6a698 = true;
    this._view._r0c69eb42798070();
  }, "onPageData");
  _r696c2d6f84bb37 = __name((resultCode) => {
    this._pendingRequest = false;
    if (this._r7e8c83dda93458) {
      this._r0aa70290ff1bed.invalidate();
      this.requestPage();
      return;
    }
    this._view._r50f00f6bf9b58c(false);
    this._view.showError(resultCode);
  }, "_r696c2d6f84bb37");
  respond(groupId, accept) {
    if (!(this._r6e6f09aee9f3c8 || this._rf7fa13e0afd543.has(groupId))) {
      this._rf7fa13e0afd543.add(groupId);
      this.updateActionState(groupId, true);
      this.send(new RespondToGroupInvitationMessageComposer(groupId, accept ? 0 : 1));
    }
  }
  cancel(groupId, userId) {
    if (!this._rf7fa13e0afd543.has(userId)) {
      this._rf7fa13e0afd543.add(userId);
      this._manager.guildMembersWindowCtrl?._r09ea3d71a1ee68(userId, true);
      this.send(new CancelGroupInvitationMessageComposer(groupId, userId));
    }
  }
  _re084a3559d3f95(event) {
    let parser = event.getParser();
    if (parser.action === 3) {
      this._r6e6f09aee9f3c8 = false;
      if (this._r25470a40b3fa5d) {
        this._popup?._rc89e32e6426729(this._r1e2c504e096f51(this._r25470a40b3fa5d._reaf86645649809));
      }
      if (parser._r259bb35b19426e) {
        this._r73aa3dbe56a6f7(parser._r95e301e53ba056);
      }
      this._view?._r2deaebabbb77e0();
      if (parser.resultCode === 0) {
        this._rfb3edbc8895be2.length = 0;
        this._r25470a40b3fa5d = null;
        this._popup?.hide();
        if (this._r3a04dac2dd688d === HabboGroupBrowser._r5d98e69577a1e4) {
          this._pageIndex = 0;
          this._rc496ecd0420608();
        }
        this.notify("${groups.invitation.reject_all.done}");
      } else {
        this._rd05cc6ca88ccb6(parser.resultCode);
      }
      return;
    }
    this._rf7fa13e0afd543.delete(parser._reaf86645649809);
    this.updateActionState(parser._reaf86645649809, false);
    this._manager.guildMembersWindowCtrl?._r09ea3d71a1ee68(parser._reaf86645649809, false);
    if (parser._r259bb35b19426e) {
      this._r73aa3dbe56a6f7(parser._r95e301e53ba056);
    }
    if (!parser._rd62d24a99e78c3) {
      if (parser.action === 2) {
        this._manager.guildMembersWindowCtrl?._rd7154aa8614d1f(parser.groupId, parser._reaf86645649809);
      } else {
        this._rde1a57a0731286(parser._reaf86645649809);
      }
    }
    if (parser._r50844456676fa9 && parser.group) {
      this._view?._ra95c81d45e15ff(parser.group);
    }
    if (parser.resultCode !== 0) {
      if (this._popup && this._r25470a40b3fa5d?._reaf86645649809 === parser._reaf86645649809) {
        this._popup.showError(parser.resultCode);
      } else {
        this.notify("${groups.result." + parser.resultCode + "}", "groups/invites");
      }
    }
  }
  updateActionState(groupId, disabled) {
    this._view?._rc89e32e6426729(groupId, disabled);
    if (this._r25470a40b3fa5d?._reaf86645649809 === groupId) {
      this._popup?._rc89e32e6426729(disabled || this._r6e6f09aee9f3c8);
    }
  }
  _r3206be394577a4(event) {
    let parser = event.getParser();
    this._r73aa3dbe56a6f7(parser._r95e301e53ba056);
    if (parser.changeType === 1) {
      this._rde1a57a0731286(parser._reaf86645649809);
      return;
    }
    if (
      !(
        this._r25470a40b3fa5d?._reaf86645649809 === parser._reaf86645649809 ||
        this._rfb3edbc8895be2.some((invitation) => invitation._reaf86645649809 === parser._reaf86645649809)
      ) &&
      parser.group
    ) {
      this._r9e46f6ed08fb4a(parser._reaf86645649809, parser.group, parser._rb2032b854dff7d, parser._r1a3bb10bc46251);
      if (
        parser._rdeb9381208b880 === 0 ||
        this._r98124440fae749 ||
        this._r749397bc4be456.has(parser._rdeb9381208b880)
      ) {
        this.notify("${groups.invitation.notification}", "groups/invites");
        return;
      }
      this._rfb3edbc8895be2.push(
        new PendingGroupInvitation(parser._reaf86645649809, parser._rdeb9381208b880, parser.group),
      );
      this._r411e012d73f5fa();
    }
  }
  _r9e46f6ed08fb4a(groupId, group, a, s) {
    if (this._r3a04dac2dd688d !== HabboGroupBrowser._r5d98e69577a1e4) return;
    if (!this._view?.isShowing) {
      this._r0aa70290ff1bed.invalidate();
      this._pendingRequest = false;
      return;
    }
    if (!group.name.toLowerCase().includes(this._r8c2c67631ebfcd.toLowerCase())) return;
    if (!this._rcf7e718ff6a698 || this._pageIndex !== 0) {
      this._rc496ecd0420608();
      return;
    }
    this._r0aa70290ff1bed.invalidate();
    if (this._entries.some((entry) => entry._reaf86645649809 === groupId)) return;
    let newEntry = HabboGroupBrowserEntryData._rd98e549eaadd1c(group, groupId, a, s);
    this._entries.unshift(newEntry);
    this._r8455a8b05fce49++;
    this._view._r1a725ed4733423(newEntry);
    if (this._entries.length > HabboGroupBrowser.PAGE_SIZE) {
      this._view._rde1a57a0731286(this._entries.pop()._reaf86645649809);
    }
    this._view.updatePaging();
  }
  _rde1a57a0731286(groupId) {
    if (this._r97a9dfe44d8c20.has(groupId)) return;
    this._r97a9dfe44d8c20.add(groupId);
    for (let i = this._rfb3edbc8895be2.length - 1; i >= 0; i--)
      if (this._rfb3edbc8895be2[i]._reaf86645649809 === groupId) {
        this._rfb3edbc8895be2.splice(i, 1);
      }
    if (this._r25470a40b3fa5d?._reaf86645649809 === groupId) {
      this._r25470a40b3fa5d = null;
      this._popup.hide();
      this._r411e012d73f5fa();
    }
    if (this._r3a04dac2dd688d !== HabboGroupBrowser._r5d98e69577a1e4) return;
    if (!this._rcf7e718ff6a698) {
      this._rc496ecd0420608();
      return;
    }
    this._r0aa70290ff1bed.invalidate();
    let index = this._entries.findIndex((entry) => entry._reaf86645649809 === groupId);
    if (index !== -1) {
      this._entries.splice(index, 1);
      this._r8455a8b05fce49 = Math.max(0, this._r8455a8b05fce49 - 1);
      this._view?._rde1a57a0731286(groupId);
      this._view?.updatePaging();
      if (this._pageIndex >= this.pageCount) {
        this._pageIndex = this.pageCount - 1;
        this._rc496ecd0420608();
      } else {
        if ((this._pageIndex + 1) * HabboGroupBrowser.PAGE_SIZE <= this._r8455a8b05fce49) {
          this._rc496ecd0420608();
        }
      }
      return;
    }
    if (!this._r8c2c67631ebfcd.length && this._pageIndex === 0) {
      this._r8455a8b05fce49 = this._rb3c5ea2c6f681a;
      this._view?.updatePaging();
    } else {
      this._rc496ecd0420608();
    }
  }
  _r411e012d73f5fa() {
    if (!this._r25470a40b3fa5d)
      for (; this._rfb3edbc8895be2.length;) {
        let invitation = this._rfb3edbc8895be2.shift();
        if (this._r98124440fae749 || this._r749397bc4be456.has(invitation._rdeb9381208b880)) {
          this.notify("${groups.invitation.notification}", "groups/invites");
          continue;
        }
        this._r25470a40b3fa5d = invitation;
        this._popup ??= new GroupInvitationPopup(this);
        this._popup.show(invitation.group);
        this._popup._rc89e32e6426729(this._r6e6f09aee9f3c8 || this._r1e2c504e096f51(invitation._reaf86645649809));
        return;
      }
  }
  _r2454ae92c50b15() {
    this._r25470a40b3fa5d = null;
    this._popup.hide();
    this._r411e012d73f5fa();
  }
  _r747a94dfe40e55(accept) {
    if (this._r25470a40b3fa5d) {
      this.respond(this._r25470a40b3fa5d._reaf86645649809, accept);
    }
  }
  _r59eb8abd379fc5(selected) {
    if (this._r25470a40b3fa5d) {
      if (selected) {
        this._r749397bc4be456.add(this._r25470a40b3fa5d._rdeb9381208b880);
      } else {
        this._r749397bc4be456.delete(this._r25470a40b3fa5d._rdeb9381208b880);
      }
    }
  }
  _r2f702155bda759(r98124440fae749) {
    this._r98124440fae749 = r98124440fae749;
  }
  _r73aa3dbe56a6f7(rb3c5ea2c6f681a) {
    if (this._rb3c5ea2c6f681a !== rb3c5ea2c6f681a) {
      this._rb3c5ea2c6f681a = rb3c5ea2c6f681a;
      this._manager.events.dispatchEvent?.(new GroupInvitationCountUpdatedEvent(rb3c5ea2c6f681a));
      this._view?._r873d88e2ffb96e();
    }
  }
  handleAuthenticated() {
    this._r48c8e2bc724328?.dispose();
    this._r48c8e2bc724328 = null;
    this._r6e6f09aee9f3c8 = false;
    this._r167b4b75bc0707 = false;
    this._r3cdf102628dce0 = 0;
    this._r46668adcc72637.clear();
    this._rc1220133c46958.clear();
    this._labelSettingsView?.hide();
    this._rcc6ed80001c4ea?.hide();
    this._searchTimer.reset();
    this._r3a04dac2dd688d = HabboGroupBrowser._r3e251f92f49029;
    this._pageIndex = 0;
    this._r8c2c67631ebfcd = "";
    this._entries.length = 0;
    this._r8455a8b05fce49 = 0;
    this._rcf7e718ff6a698 = false;
    this._r7e8c83dda93458 = false;
    this._r749397bc4be456.clear();
    this._r98124440fae749 = false;
    this._rfb3edbc8895be2.length = 0;
    this._r25470a40b3fa5d = null;
    this._rf7fa13e0afd543.clear();
    this._r97a9dfe44d8c20.clear();
    this._r0aa70290ff1bed.invalidate();
    this._pendingRequest = false;
    this._popup?.hide();
    this._view?._r0c69eb42798070();
    this._view?._r910673c045d2f1();
    this._view?.hide();
    this._manager.guildMembersWindowCtrl?._r16f86373b69fdc();
    this._r73aa3dbe56a6f7(0);
  }
  createGroup() {
    if (!this._manager.hasVip) {
      this.context.createLinkEvent("habboUI/open/hccenter");
      this.notify("${groups.create.hc_required}");
      return;
    }
    this.send(new GetGuildCreationInfoMessageComposer());
  }
  _re5a6cd9e780296() {
    if (!(!this._rb3c5ea2c6f681a || this._r6e6f09aee9f3c8 || this._r48c8e2bc724328)) {
      this._r48c8e2bc724328 = this._windowManager.confirm(
        "${groups.invitation.reject_all.title}",
        "${groups.invitation.reject_all.confirm}",
        0,
        (alert, event) => {
          alert.dispose();
          this._r48c8e2bc724328 = null;
          !(event.type !== WindowEvent.WINDOW_EVENT_OK || !this._rb3c5ea2c6f681a || this._r6e6f09aee9f3c8) &&
            ((this._r6e6f09aee9f3c8 = true),
            this._popup?._rc89e32e6426729(true),
            this._view?._r2deaebabbb77e0(),
            this.send(new RejectAllGroupInvitationsMessageComposer()));
        },
      );
    }
  }
  _r6798271014b170() {
    this._labelSettingsView ??= new GroupInvitationSettingsView(this);
    this._labelSettingsView.show();
    !this._r167b4b75bc0707 &&
      ((this._r167b4b75bc0707 = true),
      this._labelSettingsView._r37fe89f03964c1(true),
      this.send(new GetGroupInvitationSettingsMessageComposer()));
  }
  _rc6c347809a8bf6(mode) {
    if (!(this._r167b4b75bc0707 || mode < 0 || mode > 2)) {
      this._r167b4b75bc0707 = true;
      this._labelSettingsView._r37fe89f03964c1(true);
      this.send(new SetGroupInvitationSettingsMessageComposer(mode));
    }
  }
  _r3b446218d92014(event) {
    let parser = event.getParser();
    this._r167b4b75bc0707 = false;
    this._labelSettingsView?._r5b727feb4a44b0(parser.resultCode, parser.mode);
    if (parser.resultCode !== 0) {
      this._rd05cc6ca88ccb6(parser.resultCode);
    }
  }
  _rcaf31cac9864bf(groupId, groupName) {
    for (let [key, state] of this._r46668adcc72637)
      if (key.startsWith(groupId + ":") && state === 2) {
        this._r46668adcc72637.delete(key);
      }
    this._rcc6ed80001c4ea ??= new GroupInviteFriendsView(this);
    this._rcc6ed80001c4ea.show(groupId, groupName);
  }
  _rf66fd6941a6454(event) {
    if (!(!this._r3cdf102628dce0 || event.data.groupId !== this._r3cdf102628dce0)) {
      this._r3cdf102628dce0 = 0;
      if (!event.data.isOwner && !event.data.isAdmin) {
        this._rd05cc6ca88ccb6(3);
        return;
      }
      this._rcaf31cac9864bf(event.data.groupId, event.data.groupName);
    }
  }
  _r7464a3eccd5be4(event) {
    if (this._rcc6ed80001c4ea?.isShowing) {
      if (event) {
        let parser = event.getParser();
        if (!parser.addedFriends.length && !parser.removedFriendIds.length) {
          this._rcc6ed80001c4ea._r11d5cf63dff6dc();
          return;
        }
      }
      this._rcc6ed80001c4ea._rb5f9a2a6c2bac0();
    }
  }
  _r72e6a022792ad8(groupId, userId) {
    if (this._r5d16e4091959c5(groupId, userId) === 0) {
      this._r46668adcc72637.set(groupId + ":" + userId, 1);
      this._rcc6ed80001c4ea?._r2f31fc399e038c(groupId, userId);
      this.send(new InviteFriendToGroupMessageComposer(groupId, userId));
    }
  }
  _r7e26f3a2c7fbec(userId) {
    if (!(userId <= 0 || this._rc1220133c46958.has(userId))) {
      this._rc1220133c46958.add(userId);
      this.send(new InviteRoomUserToGroupMessageComposer(userId));
    }
  }
  _rf80328f56bcf81(event) {
    let { groupId, userId, resultCode } = event.getParser();
    this._rc1220133c46958.delete(userId);
    let key = groupId + ":" + userId;
    if (this._r46668adcc72637.get(key) === 1) {
      if (resultCode === 0 || resultCode === 12) {
        this._r46668adcc72637.set(key, 2);
      } else {
        this._r46668adcc72637.delete(key);
      }
      this._rcc6ed80001c4ea?._r2f31fc399e038c(groupId, userId);
    }
    this.notify(
      resultCode === 0 ? "${groups.invite_friends.success}" : "${groups.invite_friends.result." + resultCode + "}",
    );
  }
  notify(message, link = null) {
    this._notifications.addItem(message, NotificationType.INFO, null, link);
  }
  _rd05cc6ca88ccb6(resultCode) {
    this.notify("${groups.result." + resultCode + "}");
  }
  _r5d16e4091959c5(groupId, userId) {
    return this._r46668adcc72637.get(groupId + ":" + userId) ?? 0;
  }
  get friends() {
    return this._manager.friendlist?.getFriends() ?? [];
  }
  getFriend(userId) {
    return this._manager.friendlist?.getFriend(userId) ?? null;
  }
  get _re290057eafffdf() {
    return this._r6e6f09aee9f3c8;
  }
  _rc140d12c67d3a9(groupId) {
    this.context.createLinkEvent("group/" + groupId);
  }
  openProfile(userId) {
    this._manager.showExtendedProfile(userId);
  }
  _r0322066bb2df91(roomId) {
    if (roomId > 0) {
      this.context.createLinkEvent("navigator/goto/" + roomId);
    }
  }
  send(message) {
    this._communication.connection.send(message);
  }
  _r1e2c504e096f51(groupId) {
    return this._rf7fa13e0afd543.has(groupId);
  }
  get _r95e301e53ba056() {
    return this._rb3c5ea2c6f681a;
  }
  get _r29479b22697430() {
    return this._r3a04dac2dd688d;
  }
  get pageIndex() {
    return this._pageIndex;
  }
  get pageCount() {
    return Math.max(1, Math.ceil(this._r8455a8b05fce49 / HabboGroupBrowser.PAGE_SIZE));
  }
  get _r64bc5e13ca9876() {
    return this._r8455a8b05fce49;
  }
  get search() {
    return this._r8c2c67631ebfcd;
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
      this._r0aa70290ff1bed.dispose();
      this._view?.dispose();
      this._popup?.dispose();
      this._labelSettingsView?.dispose();
      this._rcc6ed80001c4ea?.dispose();
      this._r48c8e2bc724328?.dispose();
      this._rfb3edbc8895be2.length = 0;
      this._r25470a40b3fa5d = null;
      this._entries.length = 0;
      super.dispose();
    }
  }
};
