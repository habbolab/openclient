var SearchView = class {
  static {
    __name(this, "SearchView");
  }
  _friendList = null;
  _searchStr = null;
  _list = null;
  init(friendList) {
    this._friendList = friendList;
  }
  getEntryCount() {
    return this._friendList?.searchResults.friends == null
      ? 0
      : this._friendList.searchResults.friends.length + this._friendList.searchResults.others.length;
  }
  fillList(list) {
    this._list = list;
  }
  fillFooter(e) {
    this._searchStr = e.findChildByName("search_str");
    if (this._searchStr != null) {
      this._searchStr.procedure = this.onSearchInput.bind(this);
      this._searchStr.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onSearchStrInput);
    }
    let childByName = e.findChildByName("search_but");
    if (childByName != null) {
      childByName.procedure = this.onSearchButtonClick.bind(this);
    }
    this._friendList?.refreshButton(e, "search", true, null, 0);
  }
  tabClicked(e) {}
  refreshList() {
    if (this._list == null || this._friendList == null) return;
    this._list.autoArrangeItems = false;
    let searchResults = this._friendList.searchResults;
    for (let t = 0; ; t++) {
      let r = this._friendList.isMessagesPersisted();
      if (t === 0) this.refreshEntry(true, t, null, null, this.getFriendsCaption(), false, false, 0);
      else if (t <= searchResults.friends.length) {
        let a = searchResults.friends[t - 1];
        this.refreshEntry(true, t, a.avatarFigure, a.avatarName, null, a.isAvatarOnline || r, false, a.avatarId);
      } else if (t === searchResults.friends.length + 1)
        this.refreshEntry(true, t, null, null, this.getOthersCaption(), false, false, 0);
      else if (t <= searchResults.friends.length + searchResults.others.length + 1) {
        let a = searchResults.others[t - 2 - searchResults.friends.length];
        this.refreshEntry(
          true,
          t,
          a.avatarFigure,
          a.avatarName,
          null,
          false,
          a.avatarId !== this._friendList.avatarId && !this._friendList.searchResults.isFriendRequestSent(a.avatarId),
          a.avatarId,
        );
      } else if (this.refreshEntry(false, t, null, null, null, false, false, 0)) break;
    }
    this.refreshShading();
    this._list.autoArrangeItems = true;
  }
  setSearchStr(e) {
    if (this._searchStr != null) {
      this._searchStr.text = e;
    }
  }
  focus() {
    this._searchStr?.focus();
  }
  refreshShading() {
    if (!(this._list == null || this._friendList == null))
      for (let i = 0; i < this._list.numListItems; i++) {
        let t = this._list.getListItemAt(i);
        if (t != null) {
          t.color = this._friendList.laf.getRowShadingColor(FriendListTabId.TABID_SEARCH, i % 2 === 1);
        }
      }
  }
  getFriendsCaption() {
    return (this._friendList?.searchResults.friends.length ?? 0) === 0
      ? "${friendlist.search.nofriendsfound}"
      : (this._friendList?.registerParameter(
          "friendlist.search.friendscaption",
          "cnt",
          `${this._friendList.searchResults.friends.length}`,
        ),
        "${friendlist.search.friendscaption}");
  }
  getOthersCaption() {
    return (this._friendList?.searchResults.others.length ?? 0) === 0
      ? "${friendlist.search.noothersfound}"
      : (this._friendList?.registerParameter(
          "friendlist.search.otherscaption",
          "cnt",
          `${this._friendList.searchResults.others.length}`,
        ),
        "${friendlist.search.otherscaption}");
  }
  refreshEntry(e, t, r, a, s, o, d, c) {
    if (this._list == null || this._friendList == null) return true;
    let f = this._list.getListItemAt(t);
    if (f == null) {
      if (!e || ((f = this._friendList.getXmlWindow("search_entry")), f == null)) return true;
      let childByName = f.findChildByName("bg_region");
      if (childByName != null) {
        childByName.procedure = this.onSearchEntry.bind(this);
      }
      this._list.addListItem(f);
    }
    f.height = e ? 20 : 0;
    f.visible = e;
    f.id = c;
    let childByName = f.findChildByName("bg_region");
    if (childByName != null) {
      childByName.id = c;
    }
    this.refreshFigure(f, r, c < 0);
    this._friendList.refreshText(f, "name", a != null, a ?? "");
    this._friendList.refreshText(f, "caption", s != null, s ?? "");
    this._friendList.refreshButton(f, "start_chat", o, this.onChatButtonClick.bind(this), c);
    this._friendList.refreshButton(f, "ask_for_friend", d, this.onAskForFriendButtonClick.bind(this), c);
    ExtendedProfileIcon.setUserInfoState(false, f);
    let childByName2 = f.findChildByName("user_info_region");
    if (childByName2 != null) {
      childByName2.visible = c > 0;
    }
    return false;
  }
  refreshFigure(e, t, r = false) {
    let childByName = e.getChildByName("face");
    if (childByName != null) {
      if (t == null || t === "") {
        childByName.visible = false;
        return;
      }
      childByName.bitmap = r
        ? (this._friendList?.getSmallGroupBadgeBitmap(t) ?? null)
        : (this._friendList?.getAvatarFaceBitmap(t) ?? null);
      if (childByName.bitmap != null) {
        childByName.width = childByName.bitmap.width;
        childByName.height = childByName.bitmap.height;
        childByName.visible = true;
      } else {
        childByName.visible = false;
      }
    }
  }
  onSearchEntry(windowEvent, windowModel) {
    if (!(windowModel.id < 1)) {
      this._friendList?.view.showInfo(windowEvent, "${infostand.profile.link.tooltip}");
      if (windowEvent.type === WindowMouseEvent.OVER) {
        ExtendedProfileIcon.setUserInfoState(true, windowModel.parent);
      } else {
        if (windowEvent.type === WindowMouseEvent.OUT) {
          ExtendedProfileIcon.setUserInfoState(false, windowModel.parent);
        } else {
          if (windowEvent.type === WindowMouseEvent.CLICK && this._friendList != null) {
            this._friendList.trackGoogle("extendedProfile", "friendList_friendsSearch");
            this._friendList.send(new GetExtendedProfileMessageComposer(windowModel.id));
          }
        }
      }
    }
  }
  onSearchButtonClick(windowEvent, windowModel) {
    this._friendList?.view.showInfo(windowEvent, "${friendlist.tip.search}");
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this.searchAvatar();
    }
  }
  onAskForFriendButtonClick(windowEvent, windowModel) {
    this._friendList?.view.showInfo(windowEvent, "${friendlist.tip.addfriend}");
    if (windowEvent.type !== WindowMouseEvent.CLICK || this._friendList == null) return;
    let result = this._friendList.searchResults.getResult(windowModel.id);
    if (result == null) return;
    if (this._friendList.askForAFriend(result.avatarId, result.avatarName)) {
      this._friendList.showFriendRequestSentAlert(result.avatarName);
      this.refreshEntry(
        true,
        this.findIndexFor(result.avatarId),
        result.avatarFigure,
        result.avatarName,
        null,
        false,
        false,
        result.avatarId,
      );
    } else {
      this._friendList.showLimitReachedAlert();
    }
  }
  findIndexFor(e) {
    if (this._list == null) return -1;
    for (let i = 0; i < this._list.numListItems; i++) if (this._list.getListItemAt(i)?.id === e) return i;
    return -1;
  }
  onChatButtonClick(windowEvent, windowModel) {
    this._friendList?.view.showInfo(windowEvent, "${friendlist.tip.im}");
    if (windowEvent.type !== WindowMouseEvent.CLICK) return;
    let result = this._friendList?.searchResults.getResult(windowModel.id) ?? null;
    if (result != null) {
      this._friendList?.messenger.startConversation(result.avatarId);
    }
  }
  onSearchInput(windowEvent, windowModel) {
    this._friendList?.view.showInfo(windowEvent, "${friendlist.tip.searchstr}");
  }
  onSearchStrInput = __name((...e) => {
    this.handleSearchStrInput(e[0]);
  }, "onSearchStrInput");
  handleSearchStrInput(event) {
    if (event.keyCode === 13) {
      this.searchAvatar();
      return;
    }
    let text = this._searchStr?.text ?? "";
    if (text.length > 25 && this._searchStr != null) {
      this._searchStr.text = text.substring(0, 25);
    }
  }
  searchAvatar() {
    let text = this._searchStr?.text ?? "";
    if (text !== "") {
      this._friendList?.send(new HabboSearchMessageComposer(text));
    }
  }
};
