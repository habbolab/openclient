var FriendRequestsView = class {
  static {
    __name(this, "FriendRequestsView");
  }
  _friendList = null;
  _list = null;
  _acceptAllBut = null;
  _rejectAllBut = null;
  init(friendList) {
    this._friendList = friendList;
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
  fillList(list) {
    this._list = list;
    let requests = this._friendList?.friendRequests.requests ?? [];
    for (let r of requests) {
      this.getRequestEntry(r);
      this.refreshRequestEntry(r);
      if (r.view != null) {
        list.addListItem(r.view);
      }
    }
    this._friendList?.friendRequests.refreshShading();
  }
  tabClicked(e) {
    if (this._list != null) {
      this._friendList?.friendRequests.clearAndUpdateView(true);
    }
  }
  refreshShading(friendRequest, t) {
    if (!(this._list == null || this._friendList == null || friendRequest.view == null)) {
      friendRequest.view.color = this._friendList.laf.getRowShadingColor(FriendListTabId.TABID_FRIEND_REQUESTS, t);
      this.setButtonBg(friendRequest.view, "reject");
      this.setButtonBg(friendRequest.view, "accept");
    }
  }
  refreshRequestEntry(friendRequest) {
    if (this._list == null || this._friendList == null || friendRequest.view == null) return;
    let view = friendRequest.view;
    Util.hideChildren(view);
    let childByName = view.findChildByName("bg_region");
    if (childByName != null) {
      childByName.visible = true;
      childByName.procedure = this.onEntry.bind(this);
      childByName.id = friendRequest.requesterUserId;
    }
    let childByName2 = view.findChildByName("user_info_region");
    if (childByName2 != null) {
      childByName2.visible = true;
    }
    ExtendedProfileIcon.setUserInfoState(false, view);
    this._friendList.refreshText(view, "requester_name_text", true, friendRequest.requesterName);
    if (friendRequest.state === FriendListFriendRequest.STATE_OPEN) {
      this._friendList.refreshIcon(view, "accept", true, this.onAcceptButtonClick.bind(this), friendRequest.requestId);
      this._friendList.refreshIcon(view, "reject", true, this.onDeclineButtonClick.bind(this), friendRequest.requestId);
    } else {
      if (friendRequest.state === FriendListFriendRequest.STATE_ACCEPTED) {
        this._friendList.refreshText(view, "info_text", true, "${friendlist.request.accepted}");
      } else {
        if (friendRequest.state === FriendListFriendRequest.STATE_DECLINED) {
          this._friendList.refreshText(view, "info_text", true, "${friendlist.request.declined}");
        } else {
          if (friendRequest.state === FriendListFriendRequest.STATE_FAILED) {
            this._friendList.refreshText(view, "info_text", true, "${friendlist.request.failed}");
          }
        }
      }
    }
  }
  addRequest(friendRequest) {
    if (this._list != null) {
      this.getRequestEntry(friendRequest);
      this.refreshRequestEntry(friendRequest);
      if (friendRequest.view != null) {
        this._list.addListItem(friendRequest.view);
      }
      this._friendList?.friendRequests.refreshShading();
      this.refreshButtons();
    }
  }
  removeRequest(friendRequest) {
    if (!(this._list == null || friendRequest.view == null)) {
      this._list.removeListItem(friendRequest.view);
      this.refreshButtons();
    }
  }
  acceptRequest(e) {
    let request = this._friendList?.friendRequests.getRequest(e) ?? null;
    if (request == null || this._friendList == null) return;
    request.state = FriendListFriendRequest.STATE_ACCEPTED;
    if (this._friendList.categories.getFriendCount(false) >= this._friendList.friendRequests.limit) {
      this._friendList.showLimitReachedAlert();
      return;
    }
    let acceptFriendMessageComposer = new AcceptFriendMessageComposer();
    acceptFriendMessageComposer.addAcceptedRequest(request.requestId);
    this._friendList.send(acceptFriendMessageComposer);
    this.refreshRequestEntry(request);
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
    let acceptFriendMessageComposer = new AcceptFriendMessageComposer();
    for (let t of this._friendList.friendRequests.requests)
      if (t.state !== FriendListFriendRequest.STATE_ACCEPTED && t.state !== FriendListFriendRequest.STATE_DECLINED) {
        acceptFriendMessageComposer.addAcceptedRequest(t.requestId);
        t.state = FriendListFriendRequest.STATE_ACCEPTED;
        this.refreshRequestEntry(t);
        this._friendList.events.dispatchEvent(new FriendRequestEvent(FriendRequestEvent.ACCEPTED, t.requestId));
      }
    this._friendList.send(acceptFriendMessageComposer);
    this.refresh();
  }
  declineRequest(e) {
    let request = this._friendList?.friendRequests.getRequest(e) ?? null;
    if (request == null || this._friendList == null) return;
    request.state = FriendListFriendRequest.STATE_DECLINED;
    let declineFriendMessageComposer = new DeclineFriendMessageComposer();
    declineFriendMessageComposer.addDeclinedRequest(e);
    this._friendList.send(declineFriendMessageComposer);
    this.refreshRequestEntry(request);
    this.refresh();
    this._friendList.events.dispatchEvent(new FriendRequestEvent(FriendRequestEvent.DECLINED, e));
  }
  declineAllRequests() {
    if (this._friendList == null) return;
    let declineFriendMessageComposer = new DeclineFriendMessageComposer();
    this._friendList.send(declineFriendMessageComposer);
    for (let t of this._friendList.friendRequests.requests)
      if (t.state !== FriendListFriendRequest.STATE_ACCEPTED && t.state !== FriendListFriendRequest.STATE_DECLINED) {
        t.state = FriendListFriendRequest.STATE_DECLINED;
        this.refreshRequestEntry(t);
        this._friendList.events.dispatchEvent(new FriendRequestEvent(FriendRequestEvent.DECLINED, t.requestId));
      }
    this.refresh();
  }
  setButtonBg(e, t) {
    let childByName = e.findChildByName(t);
    if (childByName != null) {
      childByName.color = e.color;
    }
  }
  getRequestEntry(friendRequest) {
    let xmlWindow = this._friendList?.getXmlWindow("friend_request_entry");
    if (xmlWindow != null) {
      friendRequest.view = xmlWindow;
    }
  }
  onAcceptButtonClick(windowEvent, windowModel) {
    this._friendList?.view.showInfo(windowEvent, "${friendlist.tip.accept}");
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this.acceptRequest(windowModel.id);
    }
  }
  onDeclineButtonClick(windowEvent, windowModel) {
    this._friendList?.view.showInfo(windowEvent, "${friendlist.tip.decline}");
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this.declineRequest(windowModel.id);
    }
  }
  onEntry(windowEvent, windowModel) {
    this._friendList?.view.showInfo(windowEvent, "${infostand.profile.link.tooltip}");
    ExtendedProfileIcon.onEntry(windowEvent, windowModel);
    if (windowEvent.type === WindowMouseEvent.CLICK && this._friendList != null) {
      this._friendList.trackGoogle("extendedProfile", "friendList_friendRequests");
      this._friendList.send(new GetExtendedProfileMessageComposer(windowModel.id));
    }
  }
  onDismissAllButtonClick(windowEvent, windowModel) {
    this._friendList?.view.showInfo(windowEvent, "${friendlist.tip.declineall}");
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this.declineAllRequests();
    }
  }
  onAcceptAllButtonClick(windowEvent, windowModel) {
    this._friendList?.view.showInfo(windowEvent, "${friendlist.tip.acceptall}");
    if (windowEvent.type === WindowMouseEvent.CLICK) {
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
  setEnabled(unknownICoreWindowComponents5, t) {
    if (unknownICoreWindowComponents5 != null) {
      if (t) {
        unknownICoreWindowComponents5.enable();
      } else {
        unknownICoreWindowComponents5.disable();
      }
    }
  }
};
