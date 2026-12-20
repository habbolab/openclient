var FriendsView = class FriendsView {
  static {
    __name(this, "FriendsView");
  }
  static BG_NAME = "bg";
  static VIP_ICON_STYLE = 14;
  static ROOM_INVITATION_DELAY = 6e4;
  static SELECT_ALL_MIN_FRIENDS = 5;
  _friendList = null;
  _minimailButton = null;
  _homeButton = null;
  _inviteButton = null;
  _searchButton = null;
  _searchInput = null;
  _clearInputRegion = null;
  _removeButton = null;
  _list = null;
  _relationshipStatusSelector = null;
  _selectAllEnabled = false;
  init(friendList) {
    this._friendList = friendList;
    this._selectAllEnabled = this._friendList.getBoolean("friend_list.select_all.enabled");
  }
  getEntryCount() {
    return this._friendList?.categories.getFriendCount(true) ?? 0;
  }
  fillFooter(footer) {
    this._minimailButton = this.initButton("open_minimail", this.onMinimailButtonClick.bind(this), footer);
    this._homeButton = this.initButton("open_homepage", this.onHomeButtonClick.bind(this), footer);
    this._inviteButton = this.initButton("room_invite", this.onInviteButtonClick.bind(this), footer);
    this._searchButton = this.initButton("search", this.onSearchButtonClick.bind(this), footer);
    this._removeButton = this.initButton("remove_friend", this.onRemoveButtonClick.bind(this), footer);
    this._searchInput = footer.findChildByName("friend_search");
    this._clearInputRegion = footer.findChildByName("clear_input_region");
    if (this._searchInput != null) {
      this._searchInput.procedure = this.searchInputProcedure.bind(this);
    }
    if (this._clearInputRegion != null) {
      this._clearInputRegion.procedure = this.clearInputProcedure.bind(this);
    }
    this.refreshButtons();
  }
  fillList(list) {
    this._list = list;
    this.refreshList();
  }
  tabClicked(tabId) {
    this._relationshipStatusSelector?.disappear();
  }
  setNewMessageArrived() {
    this._friendList?.tabs.findTab(FriendListTabId.TABID_FRIENDS)?.setNewMessageArrived(true);
  }
  refreshList() {
    if (this._list == null || this._friendList == null) return;
    let filter = this._searchInput != null && this._searchInput.visible ? this._searchInput.text.toLowerCase() : "";
    if (this._relationshipStatusSelector == null) {
      this._relationshipStatusSelector = new RelationshipStatusSelector(this._friendList);
    }
    this._relationshipStatusSelector.disappear();
    this._list.autoArrangeItems = false;
    let entryIndex = 0;
    for (let category of this._friendList.categories.getCategories())
      if (
        ((category.filter = filter), this.refreshEntry(true, entryIndex, category, null), entryIndex++, category.open)
      ) {
        let startFriendIndex = category.getStartFriendIndex();
        let endFriendIndex = category.getEndFriendIndex();
        for (let i = startFriendIndex; i < endFriendIndex; i++) {
          this.refreshEntry(true, entryIndex, category, category.filteredFriends[i] ?? null);
          entryIndex++;
        }
      }
    for (; !this.refreshEntry(false, entryIndex, null, null);) entryIndex++;
    this._list.autoArrangeItems = true;
    this.refreshButtons();
  }
  refreshed() {
    this._relationshipStatusSelector?.disappear();
  }
  initButton(name, callback, footer) {
    let childByName = footer.findChildByName(`button_${name}`);
    if (childByName == null) return null;
    childByName.procedure = callback;
    let icon = childByName.findChildByName("icon");
    if (icon != null) {
      icon.bitmap = this._friendList?.getButtonImage(name) ?? null;
      if (icon.bitmap != null) {
        icon.width = icon.bitmap.width;
        icon.height = icon.bitmap.height;
      }
    }
    return childByName;
  }
  refreshEntry(show, index, friendCategory, friend) {
    if (this._list == null || this._friendList == null) return true;
    let item = this._list.getListItemAt(index);
    let odd = index % 2 === 1;
    if (item == null) {
      if (!show || ((item = this._friendList.getXmlWindow("friend_entry")), item == null)) return true;
      let userInfoRegion = item.findChildByName("user_info_region");
      if (userInfoRegion != null) {
        userInfoRegion.procedure = this.onUserInfo.bind(this);
      }
      this._list.addListItem(item);
    }
    Util.hideChildren(item);
    return show
      ? ((item.height = 20),
        (item.visible = true),
        (item.color = this._friendList.laf.getRowShadingColor(FriendListTabId.TABID_FRIENDS, odd)),
        friend == null && friendCategory != null
          ? ((friendCategory.view = item), this.refreshCategoryEntry(friendCategory, odd))
          : friend != null &&
            friendCategory != null &&
            ((friend.view = item), this.refreshFriendEntry(friendCategory, friend, odd)),
        false)
      : ((item.height = 0), (item.visible = false), false);
  }
  refreshCategoryEntry(friendCategory, odd) {
    if (this._list == null || friendCategory.view == null || this._friendList == null) return;
    let view = friendCategory.view;
    view.tags.splice(0, view.tags.length);
    view.tags.push(String(friendCategory.id));
    this._friendList.refreshText(
      view,
      "caption",
      true,
      `${friendCategory.name} (${friendCategory.filteredFriends.length})`,
    );
    this.refreshCatIcon(view, "arrow_down_black", friendCategory.open, friendCategory.id, 6);
    this.refreshCatIcon(view, "arrow_right_black", !friendCategory.open, friendCategory.id, 9);
    let selectAllRegion = view.findChildByName("select_all_region");
    if (this._selectAllEnabled && selectAllRegion != null) {
      selectAllRegion.visible =
        friendCategory.open &&
        friendCategory.filteredFriends.length >= FriendsView.SELECT_ALL_MIN_FRIENDS &&
        friendCategory.id === FriendCategory.CATID_ONLINE;
      if (selectAllRegion.visible) {
        let selectAllText = selectAllRegion.getChildByName("select_all_text");
        if (selectAllText != null) {
          selectAllText.caption = this.areAllFriendsSelected(friendCategory)
            ? "${friendlist.unselect_all}"
            : "${friendlist.select_all}";
        }
      }
      selectAllRegion.procedure = this.onSelectAllClick.bind(this);
    } else if (selectAllRegion != null) {
      selectAllRegion.visible = false;
    }
    view.procedure = this.onCategoryClick.bind(this);
    view.visible = false;
    this.refreshPager(friendCategory, odd);
    view.height = Math.max(Util.getLowestPoint(view), 20);
    view.visible = true;
  }
  areAllFriendsSelected(friendCategory) {
    for (let friend of friendCategory.friends) if (!friend.selected) return false;
    return true;
  }
  refreshFriendEntry(friendCategory, friend, odd = false) {
    if (friend.view == null || this._friendList == null) return;
    let view = friend.view;
    view.id = friend.id;
    view.procedure = this.onFriendClick.bind(this);
    view.visible = true;
    if (friend.selected) {
      view.color = this._friendList.laf.getSelectedEntryBgColor();
    } else {
      if (odd) {
        view.color = this._friendList.laf.getRowShadingColor(FriendListTabId.TABID_FRIENDS, true);
      }
    }
    let name = view.findChildByName("name");
    if (name != null) {
      name.textColor = this._friendList.laf.getFriendTextColor(friend.selected);
    }
    let displayName = friend.name;
    if (friend.realName != null && friend.realName !== "") {
      displayName = `${displayName} (${friend.realName})`;
    }
    this._friendList.refreshText(view, "name", true, displayName);
    let canChat = this._friendList.isMessagesPersisted() && (friend.persistedMessageUser || friend.pocketHabboUser);
    this._friendList.refreshButton(
      view,
      "start_chat",
      friend.online || canChat,
      this.onChatButtonClick.bind(this),
      friend.id,
    );
    this._friendList.refreshButton(
      view,
      "follow_friend",
      friend.followingAllowed,
      this.onFollowButtonClick.bind(this),
      friend.id,
    );
    this._friendList.refreshRelationshipRegion(
      view,
      "relationship_status",
      friend.relationshipStatus,
      this.onRelationshipStatusRegion.bind(this),
      friend.id,
    );
    this.refreshFigure(view, friend);
    let userInfoRegion = view.findChildByName("user_info_region");
    if (userInfoRegion != null) {
      userInfoRegion.visible = true;
      userInfoRegion.id = friend.id;
    }
    ExtendedProfileIcon.setUserInfoState(false, view);
  }
  refreshCatIcon(view, iconName, visible, categoryId, offset) {
    this._friendList?.refreshButton(view, iconName, visible, this.onCategoryClick.bind(this), categoryId);
    if (!visible) return;
    let caption = view.findChildByName("caption");
    let childByName2 = view.findChildByName(iconName);
    if (caption != null && childByName2 != null) {
      childByName2.x = caption.textWidth + offset;
    }
  }
  refreshFigure(view, friend) {
    if (!view) {
      ErrorReportStorage.addDebugData("FriendsView", "refreshFigure: e is null!");
    }
    let face2 = view.getChildByName("face");
    if (face2 == null) {
      ErrorReportStorage.addDebugData("FriendsView", "refreshFigure: child is null!");
      return;
    }
    if (!friend.online || friend.figure == null || friend.figure === "") {
      face2.visible = false;
      return;
    }
    if (friend.face == null && this._friendList != null) {
      friend.face = friend.isGroupFriend()
        ? this._friendList.getSmallGroupBadgeBitmap(friend.figure)
        : this._friendList.getAvatarFaceBitmap(friend.figure);
    }
    if (face2.bitmap == null) {
      face2.bitmap = new BitmapData(face2.width, face2.height);
    }
    if (face2.tags[0] !== friend.figure) {
      face2.tags.splice(0, face2.tags.length);
      face2.tags.push(friend.figure);
      face2.bitmap.fillRect(face2.bitmap.rect, 0);
      let face = friend.face;
      if (face != null) {
        face2.bitmap.copyPixels(face, face.rect, new FlashPoint(0, 0), null, null, true);
      }
    }
    face2.visible = true;
  }
  refreshButtons() {
    if (this._friendList == null) return;
    let selectedFriends = this._friendList.categories.getSelectedFriends();
    this.setEnabled(this._minimailButton, this.isEnableMinimailButton(selectedFriends));
    this.setEnabled(this._homeButton, this.isEnableHomeButton(selectedFriends));
    this.setEnabled(this._inviteButton, this.isEnableInviteButton(selectedFriends));
    this.setEnabled(this._removeButton, this.isEnableRemoveButton(selectedFriends));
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
  isEnableMinimailButton(selectedFriends) {
    return (this._friendList?.isEmbeddedMinimailEnabled() ?? false) || selectedFriends.length === 1;
  }
  isEnableHomeButton(selectedFriends) {
    return selectedFriends.length === 1;
  }
  isEnableInviteButton(selectedFriends) {
    return selectedFriends.length > 0;
  }
  isEnableRemoveButton(selectedFriends) {
    return selectedFriends.length > 0;
  }
  onSelectAllClick(windowEvent, windowModel) {
    if (windowEvent.type !== WindowMouseEvent.CLICK || this._friendList == null) return;
    let region = windowModel;
    for (; region != null && region.tags.length === 0;) region = region.parent;
    let categoryId = Number(region?.tags[0] ?? NaN);
    let category = this._friendList.categories.findCategory(categoryId);
    if (category != null) {
      if (this.areAllFriendsSelected(category)) for (let o of category.filteredFriends) o.selected = false;
      else for (let o of category.filteredFriends) o.selected = true;
      this.refreshList();
      this._friendList.view.refresh("Selected/unselected all");
    }
  }
  onCategoryClick(windowEvent, windowModel) {
    if (windowEvent.type !== WindowMouseEvent.CLICK || this._friendList == null) return;
    let target = windowModel;
    if (target.tags.length === 0) {
      target = target.parent;
    }
    let categoryId = Number(target?.tags[0] ?? NaN);
    let category = this._friendList.categories.findCategory(categoryId);
    if (category != null) {
      category.setOpen(!category.open);
      this.refreshList();
      this._friendList.view.refresh("Cat open/closed");
    }
  }
  onFriendClick(windowEvent, windowModel) {
    if (windowModel == null || this._friendList == null) return;
    let target = windowModel;
    if (target.id === 0) {
      target = target.parent;
    }
    if (
      target != null &&
      (windowEvent.type === WindowMouseEvent.CLICK || windowEvent.type === WindowMouseEvent.DOUBLE_CLICK)
    ) {
      let friend = this._friendList.categories.findFriend(target.id);
      if (friend != null && friend.id > 0) {
        friend.selected = !friend.selected;
        this.refreshButtons();
        this.refreshList();
      }
      if (windowEvent.type === WindowMouseEvent.DOUBLE_CLICK && friend != null && friend.online) {
        this._friendList.messenger.startConversation(friend.id);
      }
    }
  }
  onChatButtonClick(windowEvent, windowModel) {
    this._friendList?.view.showInfo(windowEvent, "${friendlist.tip.im}");
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this._friendList?.messenger.startConversation(windowModel.id);
    }
  }
  onFollowButtonClick(windowEvent, windowModel) {
    this._friendList?.view.showInfo(windowEvent, "${friendlist.tip.follow}");
    !(windowEvent.type !== WindowMouseEvent.CLICK || this._friendList == null) &&
      (this._friendList.send(new FollowFriendMessageComposer(windowModel.id)),
      this._friendList.send(new EventLogMessageComposer("Navigation", "Friend List", "go.friendlist")));
  }
  onRelationshipStatusRegion(windowEvent, windowModel) {
    if (this._friendList == null) return;
    let target = windowModel;
    if (target.id === 0) {
      target = target.parent;
    }
    if (target != null) {
      this._friendList.view.showInfo(windowEvent, "${friendlist.tip.relationship}");
      if (windowEvent.type === WindowMouseEvent.CLICK && this._relationshipStatusSelector != null) {
        this._relationshipStatusSelector.friendId = target.id;
        this._relationshipStatusSelector.appearAt(target, this._friendList.view.mainWindow ?? target);
      }
    }
  }
  onUserInfo(windowEvent, windowModel) {
    this._friendList?.view.showInfo(windowEvent, "${infostand.profile.link.tooltip}");
    if (windowModel instanceof Object) {
      if (windowEvent.type === WindowMouseEvent.OVER) {
        ExtendedProfileIcon.setUserInfoState(true, windowModel);
      } else {
        if (windowEvent.type === WindowMouseEvent.OUT) {
          ExtendedProfileIcon.setUserInfoState(false, windowModel);
        } else {
          if (windowEvent.type === WindowMouseEvent.CLICK && this._friendList != null) {
            this._friendList.trackGoogle("extendedProfile", "friendList_friendsView");
            this._friendList.send(new GetExtendedProfileMessageComposer((windowModel.parent ?? windowModel).id));
          }
        }
      }
    }
  }
  onMinimailButtonClick(windowEvent, windowModel) {
    this._friendList?.view.showInfo(windowEvent, "${friendlist.tip.compose}");
    if (windowEvent.type !== WindowMouseEvent.CLICK || this._friendList == null) return;
    let selectedFriends = this._friendList.categories.getSelectedFriends();
    if (selectedFriends.length === 0) {
      if (this._friendList.isEmbeddedMinimailEnabled()) {
        HabboWebTools.openMinimail("#mail/inbox/");
      }
      return;
    }
    let map = new Map();
    let ids = [];
    for (let d = 0; d < selectedFriends.length && d < 50; d++) ids.push(String(selectedFriends[d].id));
    map.set("recipientid", ids.join(","));
    map.set("random", `${Math.round(Math.random() * 1e8)}`);
    let mouseEvent = windowEvent;
    if (this._friendList.isEmbeddedMinimailEnabled()) {
      HabboWebTools.openMinimail(`#mail/compose/${map.get("recipientid")}/${map.get("random")}/`);
    } else {
      this._friendList.openHabboWebPage("link.format.mail.compose", map, mouseEvent.stageX, mouseEvent.stageY);
    }
  }
  onHomeButtonClick(windowEvent, windowModel) {
    this._friendList?.view.showInfo(windowEvent, "${friendlist.tip.home}");
    if (windowEvent.type !== WindowMouseEvent.CLICK || this._friendList == null) return;
    let selectedFriend = this._friendList.categories.getSelectedFriend();
    if (selectedFriend == null) return;
    let map = new Map();
    map.set("ID", `${selectedFriend.id}`);
    map.set("username", selectedFriend.name);
    let mouseEvent = windowEvent;
    this._friendList.openHabboWebPage("link.format.userpage", map, mouseEvent.stageX, mouseEvent.stageY);
  }
  onInviteButtonClick(windowEvent, windowModel) {
    this._friendList?.view.showInfo(windowEvent, "${friendlist.tip.invite}");
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._friendList == null)) {
      if (getTimer() - this._friendList.lastRoomInvitationTime < FriendsView.ROOM_INVITATION_DELAY) {
        this._friendList.simpleAlert(
          "${friendlist.invite.frequentalert.title}",
          "${friendlist.invite.frequentalert.text}",
        );
        return;
      }
      new RoomInviteView(this._friendList).show();
    }
  }
  onSearchButtonClick(windowEvent, windowModel) {
    if (this._searchButton != null) {
      this._friendList?.view.showInfo(windowEvent, "${friendlist.tip.search}");
      !(windowEvent.type !== WindowMouseEvent.CLICK || this._searchInput == null || this._clearInputRegion == null) &&
        ((this._searchButton.visible = false),
        (this._searchInput.visible = true),
        (this._clearInputRegion.visible = true),
        this._searchInput.focus());
    }
  }
  searchInputProcedure(windowEvent, windowModel) {
    if (this._searchButton == null || this._friendList == null) return;
    this._friendList.view.showInfo(windowEvent, "${friendlist.tip.search}");
    let keyEvent = windowEvent;
    if (keyEvent == null) return;
    let isEnter = keyEvent.keyCode === 13;
    if (keyEvent.keyCode === 27) {
      this.clearInput();
    } else {
      if (isEnter) {
        this.refreshList();
        this._friendList.view.refresh("Apply filter");
        this._searchInput?.focus();
      }
    }
  }
  clearInputProcedure(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this.clearInput();
    }
  }
  clearInput() {
    if (!(this._searchInput == null || this._searchButton == null || this._clearInputRegion == null)) {
      this._searchInput.text = "";
      this._searchButton.visible = true;
      this._searchInput.visible = false;
      this._clearInputRegion.visible = false;
      this.refreshList();
      this._friendList?.view.refresh("Clear filter");
    }
  }
  onRemoveButtonClick(windowEvent, windowModel) {
    this._friendList?.view.showInfo(windowEvent, "${friendlist.tip.remove}");
    !(windowEvent.type !== WindowMouseEvent.CLICK || this._friendList == null) &&
      new FriendRemoveView(this._friendList).show();
  }
  refreshPager(friendCategory, odd) {
    if (friendCategory.view == null || this._friendList == null) return;
    let pager = friendCategory.view.findChildByName("pager");
    if (pager != null) {
      if (friendCategory.getPageCount() < 2 || !friendCategory.open) {
        pager.visible = false;
        return;
      }
      pager.visible = true;
      Util.hideChildren(pager);
      for (let i = 0; i < friendCategory.getPageCount(); i++)
        this.refreshPageLink(pager, i, friendCategory.pageIndex, odd);
      Util.layoutChildrenInArea(pager, pager.width, 15);
      pager.height = Util.getLowestPoint(pager);
    }
  }
  refreshPageLink(pager, pageIndex, currentPage, odd) {
    if (this._friendList == null) return;
    let linkName = `page.${pageIndex}`;
    let link = pager.getChildByName(linkName);
    if (link == null) {
      link = this._friendList.getXmlWindow("pagelink");
      if (link == null) return;
      link.name = linkName;
      pager.addChild(link);
    }
    link.underline = pageIndex !== currentPage;
    link.text = `${pageIndex * FriendCategory.PAGE_SIZE + 1}-${(pageIndex + 1) * FriendCategory.PAGE_SIZE}`;
    link.id = pageIndex;
    link.procedure = this.onPageLinkClick.bind(this);
    link.width = link.textWidth + 5;
    link.color = this._friendList.laf.getRowShadingColor(FriendListTabId.TABID_FRIENDS, odd);
    link.visible = true;
  }
  onPageLinkClick(windowEvent, windowModel) {
    if (windowEvent.type !== WindowMouseEvent.CLICK || this._friendList == null) return;
    let link = windowModel;
    let categoryId = Number(link.parent?.parent?.tags[0] ?? NaN);
    let pageIndex = link.id;
    let category = this._friendList.categories.findCategory(categoryId);
    if (category != null) {
      category.pageIndex = pageIndex;
      this.refreshList();
    }
  }
};
