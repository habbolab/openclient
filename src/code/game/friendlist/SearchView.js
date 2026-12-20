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
  fillFooter(container) {
    this._searchStr = container.findChildByName("search_str");
    if (this._searchStr != null) {
      this._searchStr.procedure = this.onSearchInput.bind(this);
      this._searchStr.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onSearchStrInput);
    }
    let searchButton = container.findChildByName("search_but");
    if (searchButton != null) {
      searchButton.procedure = this.onSearchButtonClick.bind(this);
    }
    this._friendList?.refreshButton(container, "search", true, null, 0);
  }
  tabClicked(tabId) {}
  refreshList() {
    if (this._list == null || this._friendList == null) return;
    this._list.autoArrangeItems = false;
    let searchResults = this._friendList.searchResults;
    for (let index = 0; ; index++) {
      let persisted = this._friendList.isMessagesPersisted();
      if (index === 0) this.refreshEntry(true, index, null, null, this.getFriendsCaption(), false, false, 0);
      else if (index <= searchResults.friends.length) {
        let friend = searchResults.friends[index - 1];
        this.refreshEntry(
          true,
          index,
          friend.avatarFigure,
          friend.avatarName,
          null,
          friend.isAvatarOnline || persisted,
          false,
          friend.avatarId,
        );
      } else if (index === searchResults.friends.length + 1)
        this.refreshEntry(true, index, null, null, this.getOthersCaption(), false, false, 0);
      else if (index <= searchResults.friends.length + searchResults.others.length + 1) {
        let other = searchResults.others[index - 2 - searchResults.friends.length];
        this.refreshEntry(
          true,
          index,
          other.avatarFigure,
          other.avatarName,
          null,
          false,
          other.avatarId !== this._friendList.avatarId &&
            !this._friendList.searchResults.isFriendRequestSent(other.avatarId),
          other.avatarId,
        );
      } else if (this.refreshEntry(false, index, null, null, null, false, false, 0)) break;
    }
    this.refreshShading();
    this._list.autoArrangeItems = true;
  }
  setSearchStr(text) {
    if (this._searchStr != null) {
      this._searchStr.text = text;
    }
  }
  focus() {
    this._searchStr?.focus();
  }
  refreshShading() {
    if (!(this._list == null || this._friendList == null))
      for (let i = 0; i < this._list.numListItems; i++) {
        let listItem = this._list.getListItemAt(i);
        if (listItem != null) {
          listItem.color = this._friendList.laf.getRowShadingColor(FriendListTabId.TABID_SEARCH, i % 2 === 1);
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
  refreshEntry(visible, index, figure, name, caption, chatVisible, askVisible, avatarId) {
    if (this._list == null || this._friendList == null) return true;
    let item = this._list.getListItemAt(index);
    if (item == null) {
      if (!visible || ((item = this._friendList.getXmlWindow("search_entry")), item == null)) return true;
      let backgroundRegion = item.findChildByName("bg_region");
      if (backgroundRegion != null) {
        backgroundRegion.procedure = this.onSearchEntry.bind(this);
      }
      this._list.addListItem(item);
    }
    item.height = visible ? 20 : 0;
    item.visible = visible;
    item.id = avatarId;
    let backgroundRegion = item.findChildByName("bg_region");
    if (backgroundRegion != null) {
      backgroundRegion.id = avatarId;
    }
    this.refreshFigure(item, figure, avatarId < 0);
    this._friendList.refreshText(item, "name", name != null, name ?? "");
    this._friendList.refreshText(item, "caption", caption != null, caption ?? "");
    this._friendList.refreshButton(item, "start_chat", chatVisible, this.onChatButtonClick.bind(this), avatarId);
    this._friendList.refreshButton(
      item,
      "ask_for_friend",
      askVisible,
      this.onAskForFriendButtonClick.bind(this),
      avatarId,
    );
    ExtendedProfileIcon.setUserInfoState(false, item);
    let userInfoRegion = item.findChildByName("user_info_region");
    if (userInfoRegion != null) {
      userInfoRegion.visible = avatarId > 0;
    }
    return false;
  }
  refreshFigure(item, figure, isGroup = false) {
    let face = item.getChildByName("face");
    if (face != null) {
      if (figure == null || figure === "") {
        face.visible = false;
        return;
      }
      face.bitmap = isGroup
        ? (this._friendList?.getSmallGroupBadgeBitmap(figure) ?? null)
        : (this._friendList?.getAvatarFaceBitmap(figure) ?? null);
      if (face.bitmap != null) {
        face.width = face.bitmap.width;
        face.height = face.bitmap.height;
        face.visible = true;
      } else {
        face.visible = false;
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
  findIndexFor(avatarId) {
    if (this._list == null) return -1;
    for (let i = 0; i < this._list.numListItems; i++) if (this._list.getListItemAt(i)?.id === avatarId) return i;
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
  onSearchStrInput = __name((...args) => {
    this.handleSearchStrInput(args[0]);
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
