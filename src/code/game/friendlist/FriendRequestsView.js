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
  fillFooter(footer) {
    this._acceptAllBut = footer.findChildByName("accept_all_but");
    this._rejectAllBut = footer.findChildByName("reject_all_but");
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
    for (let request of requests) {
      this.getRequestEntry(request);
      this.refreshRequestEntry(request);
      if (request.view != null) {
        list.addListItem(request.view);
      }
    }
    this._friendList?.friendRequests.refreshShading();
  }
  tabClicked(tabId) {
    if (this._list != null) {
      this._friendList?.friendRequests.clearAndUpdateView(true);
    }
  }
  refreshShading(friendRequest, odd) {
    if (!(this._list == null || this._friendList == null || friendRequest.view == null)) {
      friendRequest.view.color = this._friendList.laf.getRowShadingColor(FriendListTabId.TABID_FRIEND_REQUESTS, odd);
      this.setButtonBg(friendRequest.view, "reject");
      this.setButtonBg(friendRequest.view, "accept");
    }
  }
  refreshRequestEntry(friendRequest) {
    if (this._list == null || this._friendList == null || friendRequest.view == null) return;
    let view = friendRequest.view;
    Util.hideChildren(view);
    let backgroundRegion = view.findChildByName("bg_region");
    if (backgroundRegion != null) {
      backgroundRegion.visible = true;
      backgroundRegion.procedure = this.onEntry.bind(this);
      backgroundRegion.id = friendRequest.requesterUserId;
    }
    let userInfoRegion = view.findChildByName("user_info_region");
    if (userInfoRegion != null) {
      userInfoRegion.visible = true;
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
  acceptRequest(requestId) {
    let request = this._friendList?.friendRequests.getRequest(requestId) ?? null;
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
    this._friendList.events.dispatchEvent(new FriendRequestEvent(FriendRequestEvent.ACCEPTED, requestId));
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
    for (let request of this._friendList.friendRequests.requests)
      if (
        request.state !== FriendListFriendRequest.STATE_ACCEPTED &&
        request.state !== FriendListFriendRequest.STATE_DECLINED
      ) {
        acceptFriendMessageComposer.addAcceptedRequest(request.requestId);
        request.state = FriendListFriendRequest.STATE_ACCEPTED;
        this.refreshRequestEntry(request);
        this._friendList.events.dispatchEvent(new FriendRequestEvent(FriendRequestEvent.ACCEPTED, request.requestId));
      }
    this._friendList.send(acceptFriendMessageComposer);
    this.refresh();
  }
  declineRequest(requestId) {
    let request = this._friendList?.friendRequests.getRequest(requestId) ?? null;
    if (request == null || this._friendList == null) return;
    request.state = FriendListFriendRequest.STATE_DECLINED;
    let declineFriendMessageComposer = new DeclineFriendMessageComposer();
    declineFriendMessageComposer.addDeclinedRequest(requestId);
    this._friendList.send(declineFriendMessageComposer);
    this.refreshRequestEntry(request);
    this.refresh();
    this._friendList.events.dispatchEvent(new FriendRequestEvent(FriendRequestEvent.DECLINED, requestId));
  }
  declineAllRequests() {
    if (this._friendList == null) return;
    let declineFriendMessageComposer = new DeclineFriendMessageComposer();
    this._friendList.send(declineFriendMessageComposer);
    for (let request of this._friendList.friendRequests.requests)
      if (
        request.state !== FriendListFriendRequest.STATE_ACCEPTED &&
        request.state !== FriendListFriendRequest.STATE_DECLINED
      ) {
        request.state = FriendListFriendRequest.STATE_DECLINED;
        this.refreshRequestEntry(request);
        this._friendList.events.dispatchEvent(new FriendRequestEvent(FriendRequestEvent.DECLINED, request.requestId));
      }
    this.refresh();
  }
  setButtonBg(view, name) {
    let childByName = view.findChildByName(name);
    if (childByName != null) {
      childByName.color = view.color;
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
    let hasOpenRequests = (this._friendList?.friendRequests.getCountOfOpenRequests() ?? 0) > 0;
    this.setEnabled(this._acceptAllBut, hasOpenRequests);
    this.setEnabled(this._rejectAllBut, hasOpenRequests);
  }
  setEnabled(unknownICoreWindowComponents5, enabled) {
    if (unknownICoreWindowComponents5 != null) {
      if (enabled) {
        unknownICoreWindowComponents5.enable();
      } else {
        unknownICoreWindowComponents5.disable();
      }
    }
  }
};
