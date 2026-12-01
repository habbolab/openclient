var FriendRequestsView = class {
  static {
    __name(this, "FriendRequestsView");
  }
  _friendList = null;
  _list = null;
  _acceptAllBut = null;
  _rejectAllBut = null;
  init(e) {
    this._friendList = e;
  }
  getEntryCount() {
    return this._friendList?.friendRequests.getCountOfOpenRequests() ?? 0;
  }
  fillFooter(e) {
    this._acceptAllBut = e.findChildByName("accept_all_but");
    this._rejectAllBut = e.findChildByName("reject_all_but");
    if (this._rejectAllBut != null) {
      this._rejectAllBut.procedure = this.onDismissAllButtonClick.bind(this);
    }
    if (this._acceptAllBut != null) {
      this._acceptAllBut.procedure = this.onAcceptAllButtonClick.bind(this);
    }
    this.refreshButtons();
  }
  fillList(e) {
    this._list = e;
    let t = this._friendList?.friendRequests.requests ?? [];
    for (let r of t) {
      this.getRequestEntry(r);
      this.refreshRequestEntry(r);
      if (r.view != null) {
        e.addListItem(r.view);
      }
    }
    this._friendList?.friendRequests.refreshShading();
  }
  tabClicked(e) {
    if (this._list != null) {
      this._friendList?.friendRequests.clearAndUpdateView(true);
    }
  }
  refreshShading(e, t) {
    if (!(this._list == null || this._friendList == null || e.view == null)) {
      e.view.color = this._friendList.laf.getRowShadingColor(FriendListTabId.TABID_FRIEND_REQUESTS, t);
      this.setButtonBg(e.view, "reject");
      this.setButtonBg(e.view, "accept");
    }
  }
  refreshRequestEntry(e) {
    if (this._list == null || this._friendList == null || e.view == null) return;
    let t = e.view;
    Util.hideChildren(t);
    let r = t.findChildByName("bg_region");
    if (r != null) {
      r.visible = true;
      r.procedure = this.onEntry.bind(this);
      r.id = e.requesterUserId;
    }
    let a = t.findChildByName("user_info_region");
    if (a != null) {
      a.visible = true;
    }
    ExtendedProfileIcon.setUserInfoState(false, t);
    this._friendList.refreshText(t, "requester_name_text", true, e.requesterName);
    if (e.state === FriendListFriendRequest.STATE_OPEN) {
      this._friendList.refreshIcon(t, "accept", true, this.onAcceptButtonClick.bind(this), e.requestId);
      this._friendList.refreshIcon(t, "reject", true, this.onDeclineButtonClick.bind(this), e.requestId);
    } else {
      if (e.state === FriendListFriendRequest.STATE_ACCEPTED) {
        this._friendList.refreshText(t, "info_text", true, "${friendlist.request.accepted}");
      } else {
        if (e.state === FriendListFriendRequest.STATE_DECLINED) {
          this._friendList.refreshText(t, "info_text", true, "${friendlist.request.declined}");
        } else {
          if (e.state === FriendListFriendRequest.STATE_FAILED) {
            this._friendList.refreshText(t, "info_text", true, "${friendlist.request.failed}");
          }
        }
      }
    }
  }
  addRequest(e) {
    if (this._list != null) {
      this.getRequestEntry(e);
      this.refreshRequestEntry(e);
      if (e.view != null) {
        this._list.addListItem(e.view);
      }
      this._friendList?.friendRequests.refreshShading();
      this.refreshButtons();
    }
  }
  removeRequest(e) {
    if (!(this._list == null || e.view == null)) {
      this._list.removeListItem(e.view);
      this.refreshButtons();
    }
  }
  acceptRequest(e) {
    let t = this._friendList?.friendRequests.getRequest(e) ?? null;
    if (t == null || this._friendList == null) return;
    t.state = FriendListFriendRequest.STATE_ACCEPTED;
    if (this._friendList.categories.getFriendCount(false) >= this._friendList.friendRequests.limit) {
      this._friendList.showLimitReachedAlert();
      return;
    }
    let r = new AcceptFriendMessageComposer();
    r.addAcceptedRequest(t.requestId);
    this._friendList.send(r);
    this.refreshRequestEntry(t);
    this.refresh();
    this._friendList.events.dispatchEvent(new FriendRequestEvent(FriendRequestEvent.ACCEPTED, e));
  }
  acceptAllRequests() {
    if (this._friendList == null) return;
    if (
      this._friendList.categories.getFriendCount(false) + this._friendList.friendRequests.requests.length >
      this._friendList.friendRequests.limit
    ) {
      this._friendList.showLimitReachedAlert();
      return;
    }
    let e = new AcceptFriendMessageComposer();
    for (let t of this._friendList.friendRequests.requests)
      if (t.state !== FriendListFriendRequest.STATE_ACCEPTED && t.state !== FriendListFriendRequest.STATE_DECLINED) {
        e.addAcceptedRequest(t.requestId);
        t.state = FriendListFriendRequest.STATE_ACCEPTED;
        this.refreshRequestEntry(t);
        this._friendList.events.dispatchEvent(new FriendRequestEvent(FriendRequestEvent.ACCEPTED, t.requestId));
      }
    this._friendList.send(e);
    this.refresh();
  }
  declineRequest(e) {
    let t = this._friendList?.friendRequests.getRequest(e) ?? null;
    if (t == null || this._friendList == null) return;
    t.state = FriendListFriendRequest.STATE_DECLINED;
    let r = new DeclineFriendMessageComposer();
    r.addDeclinedRequest(e);
    this._friendList.send(r);
    this.refreshRequestEntry(t);
    this.refresh();
    this._friendList.events.dispatchEvent(new FriendRequestEvent(FriendRequestEvent.DECLINED, e));
  }
  declineAllRequests() {
    if (this._friendList == null) return;
    let e = new DeclineFriendMessageComposer();
    this._friendList.send(e);
    for (let t of this._friendList.friendRequests.requests)
      if (t.state !== FriendListFriendRequest.STATE_ACCEPTED && t.state !== FriendListFriendRequest.STATE_DECLINED) {
        t.state = FriendListFriendRequest.STATE_DECLINED;
        this.refreshRequestEntry(t);
        this._friendList.events.dispatchEvent(new FriendRequestEvent(FriendRequestEvent.DECLINED, t.requestId));
      }
    this.refresh();
  }
  setButtonBg(e, t) {
    let r = e.findChildByName(t);
    if (r != null) {
      r.color = e.color;
    }
  }
  getRequestEntry(e) {
    let t = this._friendList?.getXmlWindow("friend_request_entry");
    if (t != null) {
      e.view = t;
    }
  }
  onAcceptButtonClick(e, t) {
    this._friendList?.view.showInfo(e, "${friendlist.tip.accept}");
    if (e.type === WindowMouseEvent.CLICK) {
      this.acceptRequest(t.id);
    }
  }
  onDeclineButtonClick(e, t) {
    this._friendList?.view.showInfo(e, "${friendlist.tip.decline}");
    if (e.type === WindowMouseEvent.CLICK) {
      this.declineRequest(t.id);
    }
  }
  onEntry(e, t) {
    this._friendList?.view.showInfo(e, "${infostand.profile.link.tooltip}");
    ExtendedProfileIcon.onEntry(e, t);
    if (e.type === WindowMouseEvent.CLICK && this._friendList != null) {
      this._friendList.trackGoogle("extendedProfile", "friendList_friendRequests");
      this._friendList.send(new GetExtendedProfileMessageComposer(t.id));
    }
  }
  onDismissAllButtonClick(e, t) {
    this._friendList?.view.showInfo(e, "${friendlist.tip.declineall}");
    if (e.type === WindowMouseEvent.CLICK) {
      this.declineAllRequests();
    }
  }
  onAcceptAllButtonClick(e, t) {
    this._friendList?.view.showInfo(e, "${friendlist.tip.acceptall}");
    if (e.type === WindowMouseEvent.CLICK) {
      this.acceptAllRequests();
    }
  }
  refresh() {
    this.refreshButtons();
  }
  refreshButtons() {
    let e = (this._friendList?.friendRequests.getCountOfOpenRequests() ?? 0) > 0;
    this.setEnabled(this._acceptAllBut, e);
    this.setEnabled(this._rejectAllBut, e);
  }
  setEnabled(e, t) {
    if (e != null) {
      if (t) {
        e.enable();
      } else {
        e.disable();
      }
    }
  }
};
