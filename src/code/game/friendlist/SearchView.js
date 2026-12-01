var SearchView = class {
  static {
    __name(this, "SearchView");
  }
  _friendList = null;
  _searchStr = null;
  _list = null;
  init(e) {
    this._friendList = e;
  }
  getEntryCount() {
    return this._friendList?.searchResults.friends == null
      ? 0
      : this._friendList.searchResults.friends.length + this._friendList.searchResults.others.length;
  }
  fillList(e) {
    this._list = e;
  }
  fillFooter(e) {
    this._searchStr = e.findChildByName("search_str");
    if (this._searchStr != null) {
      this._searchStr.procedure = this.onSearchInput.bind(this);
      this._searchStr.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onSearchStrInput);
    }
    let t = e.findChildByName("search_but");
    if (t != null) {
      t.procedure = this.onSearchButtonClick.bind(this);
    }
    this._friendList?.refreshButton(e, "search", true, null, 0);
  }
  tabClicked(e) {}
  refreshList() {
    if (this._list == null || this._friendList == null) return;
    this._list.autoArrangeItems = false;
    let e = this._friendList.searchResults;
    for (let t = 0; ; t++) {
      let r = this._friendList.isMessagesPersisted();
      if (t === 0) this.refreshEntry(true, t, null, null, this.getFriendsCaption(), false, false, 0);
      else if (t <= e.friends.length) {
        let a = e.friends[t - 1];
        this.refreshEntry(true, t, a.avatarFigure, a.avatarName, null, a.isAvatarOnline || r, false, a.avatarId);
      } else if (t === e.friends.length + 1)
        this.refreshEntry(true, t, null, null, this.getOthersCaption(), false, false, 0);
      else if (t <= e.friends.length + e.others.length + 1) {
        let a = e.others[t - 2 - e.friends.length];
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
      for (let e = 0; e < this._list.numListItems; e++) {
        let t = this._list.getListItemAt(e);
        if (t != null) {
          t.color = this._friendList.laf.getRowShadingColor(FriendListTabId.TABID_SEARCH, e % 2 === 1);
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
      let _ = f.findChildByName("bg_region");
      if (_ != null) {
        _.procedure = this.onSearchEntry.bind(this);
      }
      this._list.addListItem(f);
    }
    f.height = e ? 20 : 0;
    f.visible = e;
    f.id = c;
    let l = f.findChildByName("bg_region");
    if (l != null) {
      l.id = c;
    }
    this.refreshFigure(f, r, c < 0);
    this._friendList.refreshText(f, "name", a != null, a ?? "");
    this._friendList.refreshText(f, "caption", s != null, s ?? "");
    this._friendList.refreshButton(f, "start_chat", o, this.onChatButtonClick.bind(this), c);
    this._friendList.refreshButton(f, "ask_for_friend", d, this.onAskForFriendButtonClick.bind(this), c);
    ExtendedProfileIcon.setUserInfoState(false, f);
    let b = f.findChildByName("user_info_region");
    if (b != null) {
      b.visible = c > 0;
    }
    return false;
  }
  refreshFigure(e, t, r = false) {
    let a = e.getChildByName("face");
    if (a != null) {
      if (t == null || t === "") {
        a.visible = false;
        return;
      }
      a.bitmap = r
        ? (this._friendList?.getSmallGroupBadgeBitmap(t) ?? null)
        : (this._friendList?.getAvatarFaceBitmap(t) ?? null);
      if (a.bitmap != null) {
        a.width = a.bitmap.width;
        a.height = a.bitmap.height;
        a.visible = true;
      } else {
        a.visible = false;
      }
    }
  }
  onSearchEntry(e, t) {
    if (!(t.id < 1)) {
      this._friendList?.view.showInfo(e, "${infostand.profile.link.tooltip}");
      if (e.type === WindowMouseEvent.OVER) {
        ExtendedProfileIcon.setUserInfoState(true, t.parent);
      } else {
        if (e.type === WindowMouseEvent.OUT) {
          ExtendedProfileIcon.setUserInfoState(false, t.parent);
        } else {
          if (e.type === WindowMouseEvent.CLICK && this._friendList != null) {
            this._friendList.trackGoogle("extendedProfile", "friendList_friendsSearch");
            this._friendList.send(new GetExtendedProfileMessageComposer(t.id));
          }
        }
      }
    }
  }
  onSearchButtonClick(e, t) {
    this._friendList?.view.showInfo(e, "${friendlist.tip.search}");
    if (e.type === WindowMouseEvent.CLICK) {
      this.searchAvatar();
    }
  }
  onAskForFriendButtonClick(e, t) {
    this._friendList?.view.showInfo(e, "${friendlist.tip.addfriend}");
    if (e.type !== WindowMouseEvent.CLICK || this._friendList == null) return;
    let r = this._friendList.searchResults.getResult(t.id);
    if (r == null) return;
    if (this._friendList.askForAFriend(r.avatarId, r.avatarName)) {
      this._friendList.showFriendRequestSentAlert(r.avatarName);
      this.refreshEntry(
        true,
        this.findIndexFor(r.avatarId),
        r.avatarFigure,
        r.avatarName,
        null,
        false,
        false,
        r.avatarId,
      );
    } else {
      this._friendList.showLimitReachedAlert();
    }
  }
  findIndexFor(e) {
    if (this._list == null) return -1;
    for (let t = 0; t < this._list.numListItems; t++) if (this._list.getListItemAt(t)?.id === e) return t;
    return -1;
  }
  onChatButtonClick(e, t) {
    this._friendList?.view.showInfo(e, "${friendlist.tip.im}");
    if (e.type !== WindowMouseEvent.CLICK) return;
    let r = this._friendList?.searchResults.getResult(t.id) ?? null;
    if (r != null) {
      this._friendList?.messenger.startConversation(r.avatarId);
    }
  }
  onSearchInput(e, t) {
    this._friendList?.view.showInfo(e, "${friendlist.tip.searchstr}");
  }
  onSearchStrInput = __name((...e) => {
    this.handleSearchStrInput(e[0]);
  }, "onSearchStrInput");
  handleSearchStrInput(e) {
    if (e.keyCode === 13) {
      this.searchAvatar();
      return;
    }
    let t = this._searchStr?.text ?? "";
    if (t.length > 25 && this._searchStr != null) {
      this._searchStr.text = t.substring(0, 25);
    }
  }
  searchAvatar() {
    let e = this._searchStr?.text ?? "";
    if (e !== "") {
      this._friendList?.send(new HabboSearchMessageComposer(e));
    }
  }
};
