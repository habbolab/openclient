var HabboGroupBrowser = class HabboGroupBrowser extends Component {
  constructor(t, r) {
    super(r);
    this._manager = t;
    this._r0aa70290ff1bed = new GroupBrowserDataServer((a) => this.send(a));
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
      new ComponentDependency(new IIDHabboCommunicationManager(), (t) => {
        this._communication = t;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (t) => {
        this._localization = t;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (t) => {
        this._windowManager = t;
      }),
      new ComponentDependency(new IIDHabboNotifications(), (t) => {
        this._notifications = t;
      }),
      new ComponentDependency(new IIDAvatarRenderManager(), (t) => {
        this._avatarRenderManager = t;
      }),
    ]);
  }
  initComponent() {
    this._messageEvents = [
      new GroupSearchResultMessageEvent((t) => this._r0aa70290ff1bed.onResult(t.getParser())),
      new GroupInvitationActionResultMessageEvent((t) => this._re084a3559d3f95(t)),
      new GroupInvitationUpdateMessageEvent((t) => this._r3206be394577a4(t)),
      new GroupInvitationCountMessageEvent((t) => this._r73aa3dbe56a6f7(t.getParser()._r95e301e53ba056)),
      new AuthenticationOKMessageEvent(() => this.handleAuthenticated()),
      new GuildMembershipsMessageEvent(() => {
        if (this._r3a04dac2dd688d <= HabboGroupBrowser._r8d3fc4a4212b5a) {
          this._rc496ecd0420608();
        }
      }),
      new GuildMembershipUpdatedMessageEvent((t) => {
        if (t.data.userId === this._manager.avatarId) {
          this._rc496ecd0420608();
        }
      }),
      new GuildMembershipRejectedMessageEvent((t) => {
        if (t.getParser().userId === this._manager.avatarId) {
          this._rc496ecd0420608();
        }
      }),
      new GroupDetailsChangedMessageEvent(() => this._rc496ecd0420608()),
      new HabboGroupDeactivatedMessageEvent(() => this._rc496ecd0420608()),
      new GroupInvitationSettingsMessageEvent((t) => this._r3b446218d92014(t)),
      new GroupInviteFriendResultMessageEvent((t) => this._rf80328f56bcf81(t)),
      new HabboGroupDetailsMessageEvent((t) => this._rf66fd6941a6454(t)),
      new FriendListUpdateEvent((t) => this._r7464a3eccd5be4(t)),
      new FriendListFragmentMessageEvent(() => this._r7464a3eccd5be4(null)),
    ];
    for (let t of this._messageEvents) this._communication.addHabboConnectionMessageEvent(t);
    this.context.addLinkEventTracker(this);
  }
  createFrame(t) {
    let r = this._manager.assets.getAssetByName(t).content;
    return this._windowManager.buildFromXML(r);
  }
  get linkPattern() {
    return "groups/";
  }
  linkReceived(t) {
    let [, r, a] = t.split("/");
    if (r === "invite-room" && a != null) {
      this._r7e26f3a2c7fbec(Number(a) | 0);
      return;
    }
    if (r === "invite-friends" && a != null) {
      this._r3cdf102628dce0 = Number(a) | 0;
      if (this._r3cdf102628dce0 > 0) {
        this.send(new GetHabboGroupDetailsMessageComposer(this._r3cdf102628dce0, false));
      }
      return;
    }
    if (!(r !== "open" && r !== "invites")) {
      this._view ??= new GroupsOverviewView(this);
      this._searchTimer.reset();
      if (r === "invites" || this._rb3c5ea2c6f681a > 0) {
        this._r3a04dac2dd688d = HabboGroupBrowser._r5d98e69577a1e4;
        this._pageIndex = 0;
        this._r8c2c67631ebfcd = "";
      }
      this._view.show();
      this._view._r910673c045d2f1();
      this.requestPage();
    }
  }
  _rf61bc14e417e21(t) {
    if (t !== this._r3a04dac2dd688d) {
      this._r3a04dac2dd688d = t;
      this._pageIndex = 0;
      this._r8c2c67631ebfcd = "";
      this._searchTimer.reset();
      this._view._r910673c045d2f1();
      this.requestPage();
    }
  }
  _r5bca366628dcf2(t) {
    this._r8c2c67631ebfcd = t.trim().slice(0, 30);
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
  _r0dc84b238e8cc7(t) {
    let r = Math.max(0, Math.min(this.pageCount - 1, this._pageIndex + t));
    if (!(this._pendingRequest || r === this._pageIndex)) {
      this._pageIndex = r;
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
  onPageData = __name((t, r, a) => {
    this._pendingRequest = false;
    if (this._r7e8c83dda93458) {
      this._r0aa70290ff1bed.invalidate();
      this.requestPage();
      return;
    }
    this._view._r50f00f6bf9b58c(false);
    this._entries = t;
    this._pageIndex = r;
    this._r8455a8b05fce49 = a;
    this._rcf7e718ff6a698 = true;
    this._view._r0c69eb42798070();
  }, "onPageData");
  _r696c2d6f84bb37 = __name((t) => {
    this._pendingRequest = false;
    if (this._r7e8c83dda93458) {
      this._r0aa70290ff1bed.invalidate();
      this.requestPage();
      return;
    }
    this._view._r50f00f6bf9b58c(false);
    this._view.showError(t);
  }, "_r696c2d6f84bb37");
  respond(t, r) {
    if (!(this._r6e6f09aee9f3c8 || this._rf7fa13e0afd543.has(t))) {
      this._rf7fa13e0afd543.add(t);
      this.updateActionState(t, true);
      this.send(new RespondToGroupInvitationMessageComposer(t, r ? 0 : 1));
    }
  }
  cancel(t, r) {
    if (!this._rf7fa13e0afd543.has(r)) {
      this._rf7fa13e0afd543.add(r);
      this._manager.guildMembersWindowCtrl?._r09ea3d71a1ee68(r, true);
      this.send(new CancelGroupInvitationMessageComposer(t, r));
    }
  }
  _re084a3559d3f95(t) {
    let r = t.getParser();
    if (r.action === 3) {
      this._r6e6f09aee9f3c8 = false;
      if (this._r25470a40b3fa5d) {
        this._popup?._rc89e32e6426729(this._r1e2c504e096f51(this._r25470a40b3fa5d._reaf86645649809));
      }
      if (r._r259bb35b19426e) {
        this._r73aa3dbe56a6f7(r._r95e301e53ba056);
      }
      this._view?._r2deaebabbb77e0();
      if (r.resultCode === 0) {
        this._rfb3edbc8895be2.length = 0;
        this._r25470a40b3fa5d = null;
        this._popup?.hide();
        if (this._r3a04dac2dd688d === HabboGroupBrowser._r5d98e69577a1e4) {
          this._pageIndex = 0;
          this._rc496ecd0420608();
        }
        this.notify("${groups.invitation.reject_all.done}");
      } else {
        this._rd05cc6ca88ccb6(r.resultCode);
      }
      return;
    }
    this._rf7fa13e0afd543.delete(r._reaf86645649809);
    this.updateActionState(r._reaf86645649809, false);
    this._manager.guildMembersWindowCtrl?._r09ea3d71a1ee68(r._reaf86645649809, false);
    if (r._r259bb35b19426e) {
      this._r73aa3dbe56a6f7(r._r95e301e53ba056);
    }
    if (!r._rd62d24a99e78c3) {
      if (r.action === 2) {
        this._manager.guildMembersWindowCtrl?._rd7154aa8614d1f(r.groupId, r._reaf86645649809);
      } else {
        this._rde1a57a0731286(r._reaf86645649809);
      }
    }
    if (r._r50844456676fa9 && r.group) {
      this._view?._ra95c81d45e15ff(r.group);
    }
    if (r.resultCode !== 0) {
      if (this._popup && this._r25470a40b3fa5d?._reaf86645649809 === r._reaf86645649809) {
        this._popup.showError(r.resultCode);
      } else {
        this.notify("${groups.result." + r.resultCode + "}", "groups/invites");
      }
    }
  }
  updateActionState(t, r) {
    this._view?._rc89e32e6426729(t, r);
    if (this._r25470a40b3fa5d?._reaf86645649809 === t) {
      this._popup?._rc89e32e6426729(r || this._r6e6f09aee9f3c8);
    }
  }
  _r3206be394577a4(t) {
    let r = t.getParser();
    this._r73aa3dbe56a6f7(r._r95e301e53ba056);
    if (r.changeType === 1) {
      this._rde1a57a0731286(r._reaf86645649809);
      return;
    }
    if (
      !(
        this._r25470a40b3fa5d?._reaf86645649809 === r._reaf86645649809 ||
        this._rfb3edbc8895be2.some((a) => a._reaf86645649809 === r._reaf86645649809)
      ) &&
      r.group
    ) {
      this._r9e46f6ed08fb4a(r._reaf86645649809, r.group, r._rb2032b854dff7d, r._r1a3bb10bc46251);
      if (r._rdeb9381208b880 === 0 || this._r98124440fae749 || this._r749397bc4be456.has(r._rdeb9381208b880)) {
        this.notify("${groups.invitation.notification}", "groups/invites");
        return;
      }
      this._rfb3edbc8895be2.push(new PendingGroupInvitation(r._reaf86645649809, r._rdeb9381208b880, r.group));
      this._r411e012d73f5fa();
    }
  }
  _r9e46f6ed08fb4a(t, r, a, s) {
    if (this._r3a04dac2dd688d !== HabboGroupBrowser._r5d98e69577a1e4) return;
    if (!this._view?.isShowing) {
      this._r0aa70290ff1bed.invalidate();
      this._pendingRequest = false;
      return;
    }
    if (!r.name.toLowerCase().includes(this._r8c2c67631ebfcd.toLowerCase())) return;
    if (!this._rcf7e718ff6a698 || this._pageIndex !== 0) {
      this._rc496ecd0420608();
      return;
    }
    this._r0aa70290ff1bed.invalidate();
    if (this._entries.some((d) => d._reaf86645649809 === t)) return;
    let o = HabboGroupBrowserEntryData._rd98e549eaadd1c(r, t, a, s);
    this._entries.unshift(o);
    this._r8455a8b05fce49++;
    this._view._r1a725ed4733423(o);
    if (this._entries.length > HabboGroupBrowser.PAGE_SIZE) {
      this._view._rde1a57a0731286(this._entries.pop()._reaf86645649809);
    }
    this._view.updatePaging();
  }
  _rde1a57a0731286(t) {
    if (this._r97a9dfe44d8c20.has(t)) return;
    this._r97a9dfe44d8c20.add(t);
    for (let a = this._rfb3edbc8895be2.length - 1; a >= 0; a--)
      if (this._rfb3edbc8895be2[a]._reaf86645649809 === t) {
        this._rfb3edbc8895be2.splice(a, 1);
      }
    if (this._r25470a40b3fa5d?._reaf86645649809 === t) {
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
    let r = this._entries.findIndex((a) => a._reaf86645649809 === t);
    if (r !== -1) {
      this._entries.splice(r, 1);
      this._r8455a8b05fce49 = Math.max(0, this._r8455a8b05fce49 - 1);
      this._view?._rde1a57a0731286(t);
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
        let t = this._rfb3edbc8895be2.shift();
        if (this._r98124440fae749 || this._r749397bc4be456.has(t._rdeb9381208b880)) {
          this.notify("${groups.invitation.notification}", "groups/invites");
          continue;
        }
        this._r25470a40b3fa5d = t;
        this._popup ??= new GroupInvitationPopup(this);
        this._popup.show(t.group);
        this._popup._rc89e32e6426729(this._r6e6f09aee9f3c8 || this._r1e2c504e096f51(t._reaf86645649809));
        return;
      }
  }
  _r2454ae92c50b15() {
    this._r25470a40b3fa5d = null;
    this._popup.hide();
    this._r411e012d73f5fa();
  }
  _r747a94dfe40e55(t) {
    if (this._r25470a40b3fa5d) {
      this.respond(this._r25470a40b3fa5d._reaf86645649809, t);
    }
  }
  _r59eb8abd379fc5(t) {
    if (this._r25470a40b3fa5d) {
      if (t) {
        this._r749397bc4be456.add(this._r25470a40b3fa5d._rdeb9381208b880);
      } else {
        this._r749397bc4be456.delete(this._r25470a40b3fa5d._rdeb9381208b880);
      }
    }
  }
  _r2f702155bda759(t) {
    this._r98124440fae749 = t;
  }
  _r73aa3dbe56a6f7(t) {
    if (this._rb3c5ea2c6f681a !== t) {
      this._rb3c5ea2c6f681a = t;
      this._manager.events.dispatchEvent?.(new GroupInvitationCountUpdatedEvent(t));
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
        (t, r) => {
          t.dispose();
          this._r48c8e2bc724328 = null;
          !(r.type !== WindowEvent.WINDOW_EVENT_OK || !this._rb3c5ea2c6f681a || this._r6e6f09aee9f3c8) &&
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
  _rc6c347809a8bf6(t) {
    if (!(this._r167b4b75bc0707 || t < 0 || t > 2)) {
      this._r167b4b75bc0707 = true;
      this._labelSettingsView._r37fe89f03964c1(true);
      this.send(new SetGroupInvitationSettingsMessageComposer(t));
    }
  }
  _r3b446218d92014(t) {
    let r = t.getParser();
    this._r167b4b75bc0707 = false;
    this._labelSettingsView?._r5b727feb4a44b0(r.resultCode, r.mode);
    if (r.resultCode !== 0) {
      this._rd05cc6ca88ccb6(r.resultCode);
    }
  }
  _rcaf31cac9864bf(t, r) {
    for (let [a, s] of this._r46668adcc72637)
      if (a.startsWith(t + ":") && s === 2) {
        this._r46668adcc72637.delete(a);
      }
    this._rcc6ed80001c4ea ??= new GroupInviteFriendsView(this);
    this._rcc6ed80001c4ea.show(t, r);
  }
  _rf66fd6941a6454(t) {
    if (!(!this._r3cdf102628dce0 || t.data.groupId !== this._r3cdf102628dce0)) {
      this._r3cdf102628dce0 = 0;
      if (!t.data.isOwner && !t.data.isAdmin) {
        this._rd05cc6ca88ccb6(3);
        return;
      }
      this._rcaf31cac9864bf(t.data.groupId, t.data.groupName);
    }
  }
  _r7464a3eccd5be4(t) {
    if (this._rcc6ed80001c4ea?.isShowing) {
      if (t) {
        let r = t.getParser();
        if (!r.addedFriends.length && !r.removedFriendIds.length) {
          this._rcc6ed80001c4ea._r11d5cf63dff6dc();
          return;
        }
      }
      this._rcc6ed80001c4ea._rb5f9a2a6c2bac0();
    }
  }
  _r72e6a022792ad8(t, r) {
    if (this._r5d16e4091959c5(t, r) === 0) {
      this._r46668adcc72637.set(t + ":" + r, 1);
      this._rcc6ed80001c4ea?._r2f31fc399e038c(t, r);
      this.send(new InviteFriendToGroupMessageComposer(t, r));
    }
  }
  _r7e26f3a2c7fbec(t) {
    if (!(t <= 0 || this._rc1220133c46958.has(t))) {
      this._rc1220133c46958.add(t);
      this.send(new InviteRoomUserToGroupMessageComposer(t));
    }
  }
  _rf80328f56bcf81(t) {
    let { groupId: r, userId: a, resultCode: s } = t.getParser();
    this._rc1220133c46958.delete(a);
    let o = r + ":" + a;
    if (this._r46668adcc72637.get(o) === 1) {
      if (s === 0 || s === 12) {
        this._r46668adcc72637.set(o, 2);
      } else {
        this._r46668adcc72637.delete(o);
      }
      this._rcc6ed80001c4ea?._r2f31fc399e038c(r, a);
    }
    this.notify(s === 0 ? "${groups.invite_friends.success}" : "${groups.invite_friends.result." + s + "}");
  }
  notify(t, r = null) {
    this._notifications.addItem(t, NotificationType.INFO, null, r);
  }
  _rd05cc6ca88ccb6(t) {
    this.notify("${groups.result." + t + "}");
  }
  _r5d16e4091959c5(t, r) {
    return this._r46668adcc72637.get(t + ":" + r) ?? 0;
  }
  get friends() {
    return this._manager.friendlist?.getFriends() ?? [];
  }
  getFriend(t) {
    return this._manager.friendlist?.getFriend(t) ?? null;
  }
  get _re290057eafffdf() {
    return this._r6e6f09aee9f3c8;
  }
  _rc140d12c67d3a9(t) {
    this.context.createLinkEvent("group/" + t);
  }
  openProfile(t) {
    this._manager.showExtendedProfile(t);
  }
  _r0322066bb2df91(t) {
    if (t > 0) {
      this.context.createLinkEvent("navigator/goto/" + t);
    }
  }
  send(t) {
    this._communication.connection.send(t);
  }
  _r1e2c504e096f51(t) {
    return this._rf7fa13e0afd543.has(t);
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
      for (let t of this._messageEvents ?? []) this._communication.removeHabboConnectionMessageEvent(t);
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
