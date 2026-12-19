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
  init(e) {
    this._friendList = e;
    this._selectAllEnabled = this._friendList.getBoolean("friend_list.select_all.enabled");
  }
  getEntryCount() {
    return this._friendList?.categories.getFriendCount(true) ?? 0;
  }
  fillFooter(e) {
    this._minimailButton = this.initButton("open_minimail", this.onMinimailButtonClick.bind(this), e);
    this._homeButton = this.initButton("open_homepage", this.onHomeButtonClick.bind(this), e);
    this._inviteButton = this.initButton("room_invite", this.onInviteButtonClick.bind(this), e);
    this._searchButton = this.initButton("search", this.onSearchButtonClick.bind(this), e);
    this._removeButton = this.initButton("remove_friend", this.onRemoveButtonClick.bind(this), e);
    this._searchInput = e.findChildByName("friend_search");
    this._clearInputRegion = e.findChildByName("clear_input_region");
    if (this._searchInput != null) {
      this._searchInput.procedure = this.searchInputProcedure.bind(this);
    }
    if (this._clearInputRegion != null) {
      this._clearInputRegion.procedure = this.clearInputProcedure.bind(this);
    }
    this.refreshButtons();
  }
  fillList(e) {
    this._list = e;
    this.refreshList();
  }
  tabClicked(e) {
    this._relationshipStatusSelector?.disappear();
  }
  setNewMessageArrived() {
    this._friendList?.tabs.findTab(FriendListTabId.TABID_FRIENDS)?.setNewMessageArrived(true);
  }
  refreshList() {
    if (this._list == null || this._friendList == null) return;
    let e = this._searchInput != null && this._searchInput.visible ? this._searchInput.text.toLowerCase() : "";
    if (this._relationshipStatusSelector == null) {
      this._relationshipStatusSelector = new RelationshipStatusSelector(this._friendList);
    }
    this._relationshipStatusSelector.disappear();
    this._list.autoArrangeItems = false;
    let t = 0;
    for (let r of this._friendList.categories.getCategories())
      if (((r.filter = e), this.refreshEntry(true, t, r, null), t++, r.open)) {
        let a = r.getStartFriendIndex();
        let s = r.getEndFriendIndex();
        for (let o = a; o < s; o++) {
          this.refreshEntry(true, t, r, r.filteredFriends[o] ?? null);
          t++;
        }
      }
    for (; !this.refreshEntry(false, t, null, null);) t++;
    this._list.autoArrangeItems = true;
    this.refreshButtons();
  }
  refreshed() {
    this._relationshipStatusSelector?.disappear();
  }
  initButton(e, t, r) {
    let a = r.findChildByName(`button_${e}`);
    if (a == null) return null;
    a.procedure = t;
    let s = a.findChildByName("icon");
    if (s != null) {
      s.bitmap = this._friendList?.getButtonImage(e) ?? null;
      if (s.bitmap != null) {
        s.width = s.bitmap.width;
        s.height = s.bitmap.height;
      }
    }
    return a;
  }
  refreshEntry(e, t, r, a) {
    if (this._list == null || this._friendList == null) return true;
    let s = this._list.getListItemAt(t);
    let o = t % 2 === 1;
    if (s == null) {
      if (!e || ((s = this._friendList.getXmlWindow("friend_entry")), s == null)) return true;
      let d = s.findChildByName("user_info_region");
      if (d != null) {
        d.procedure = this.onUserInfo.bind(this);
      }
      this._list.addListItem(s);
    }
    Util.hideChildren(s);
    return e
      ? ((s.height = 20),
        (s.visible = true),
        (s.color = this._friendList.laf.getRowShadingColor(FriendListTabId.TABID_FRIENDS, o)),
        a == null && r != null
          ? ((r.view = s), this.refreshCategoryEntry(r, o))
          : a != null && r != null && ((a.view = s), this.refreshFriendEntry(r, a, o)),
        false)
      : ((s.height = 0), (s.visible = false), false);
  }
  refreshCategoryEntry(e, t) {
    if (this._list == null || e.view == null || this._friendList == null) return;
    let r = e.view;
    r.tags.splice(0, r.tags.length);
    r.tags.push(String(e.id));
    this._friendList.refreshText(r, "caption", true, `${e.name} (${e.filteredFriends.length})`);
    this.refreshCatIcon(r, "arrow_down_black", e.open, e.id, 6);
    this.refreshCatIcon(r, "arrow_right_black", !e.open, e.id, 9);
    let a = r.findChildByName("select_all_region");
    if (this._selectAllEnabled && a != null) {
      a.visible =
        e.open &&
        e.filteredFriends.length >= FriendsView.SELECT_ALL_MIN_FRIENDS &&
        e.id === FriendCategory.CATID_ONLINE;
      if (a.visible) {
        let s = a.getChildByName("select_all_text");
        if (s != null) {
          s.caption = this.areAllFriendsSelected(e) ? "${friendlist.unselect_all}" : "${friendlist.select_all}";
        }
      }
      a.procedure = this.onSelectAllClick.bind(this);
    } else if (a != null) {
      a.visible = false;
    }
    r.procedure = this.onCategoryClick.bind(this);
    r.visible = false;
    this.refreshPager(e, t);
    r.height = Math.max(Util.getLowestPoint(r), 20);
    r.visible = true;
  }
  areAllFriendsSelected(e) {
    for (let t of e.friends) if (!t.selected) return false;
    return true;
  }
  refreshFriendEntry(e, t, r = false) {
    if (t.view == null || this._friendList == null) return;
    let a = t.view;
    a.id = t.id;
    a.procedure = this.onFriendClick.bind(this);
    a.visible = true;
    if (t.selected) {
      a.color = this._friendList.laf.getSelectedEntryBgColor();
    } else {
      if (r) {
        a.color = this._friendList.laf.getRowShadingColor(FriendListTabId.TABID_FRIENDS, true);
      }
    }
    let s = a.findChildByName("name");
    if (s != null) {
      s.textColor = this._friendList.laf.getFriendTextColor(t.selected);
    }
    let o = t.name;
    if (t.realName != null && t.realName !== "") {
      o = `${o} (${t.realName})`;
    }
    this._friendList.refreshText(a, "name", true, o);
    let d = this._friendList.isMessagesPersisted() && (t.persistedMessageUser || t.pocketHabboUser);
    this._friendList.refreshButton(a, "start_chat", t.online || d, this.onChatButtonClick.bind(this), t.id);
    this._friendList.refreshButton(a, "follow_friend", t.followingAllowed, this.onFollowButtonClick.bind(this), t.id);
    this._friendList.refreshRelationshipRegion(
      a,
      "relationship_status",
      t.relationshipStatus,
      this.onRelationshipStatusRegion.bind(this),
      t.id,
    );
    this.refreshFigure(a, t);
    let c = a.findChildByName("user_info_region");
    if (c != null) {
      c.visible = true;
      c.id = t.id;
    }
    ExtendedProfileIcon.setUserInfoState(false, a);
  }
  refreshCatIcon(e, t, r, a, s) {
    this._friendList?.refreshButton(e, t, r, this.onCategoryClick.bind(this), a);
    if (!r) return;
    let o = e.findChildByName("caption");
    let d = e.findChildByName(t);
    if (o != null && d != null) {
      d.x = o.textWidth + s;
    }
  }
  refreshFigure(e, t) {
    if (!e) {
      ErrorReportStorage.addDebugData("FriendsView", "refreshFigure: e is null!");
    }
    let r = e.getChildByName("face");
    if (r == null) {
      ErrorReportStorage.addDebugData("FriendsView", "refreshFigure: child is null!");
      return;
    }
    if (!t.online || t.figure == null || t.figure === "") {
      r.visible = false;
      return;
    }
    if (t.face == null && this._friendList != null) {
      t.face = t.isGroupFriend()
        ? this._friendList.getSmallGroupBadgeBitmap(t.figure)
        : this._friendList.getAvatarFaceBitmap(t.figure);
    }
    if (r.bitmap == null) {
      r.bitmap = new BitmapData(r.width, r.height);
    }
    if (r.tags[0] !== t.figure) {
      r.tags.splice(0, r.tags.length);
      r.tags.push(t.figure);
      r.bitmap.fillRect(r.bitmap.rect, 0);
      let a = t.face;
      if (a != null) {
        r.bitmap.copyPixels(a, a.rect, new FlashPoint(0, 0), null, null, true);
      }
    }
    r.visible = true;
  }
  refreshButtons() {
    if (this._friendList == null) return;
    let e = this._friendList.categories.getSelectedFriends();
    this.setEnabled(this._minimailButton, this.isEnableMinimailButton(e));
    this.setEnabled(this._homeButton, this.isEnableHomeButton(e));
    this.setEnabled(this._inviteButton, this.isEnableInviteButton(e));
    this.setEnabled(this._removeButton, this.isEnableRemoveButton(e));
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
  isEnableMinimailButton(e) {
    return (this._friendList?.isEmbeddedMinimailEnabled() ?? false) || e.length === 1;
  }
  isEnableHomeButton(e) {
    return e.length === 1;
  }
  isEnableInviteButton(e) {
    return e.length > 0;
  }
  isEnableRemoveButton(e) {
    return e.length > 0;
  }
  onSelectAllClick(e, t) {
    if (e.type !== WindowMouseEvent.CLICK || this._friendList == null) return;
    let r = t;
    for (; r != null && r.tags.length === 0;) r = r.parent;
    let a = Number(r?.tags[0] ?? NaN);
    let s = this._friendList.categories.findCategory(a);
    if (s != null) {
      if (this.areAllFriendsSelected(s)) for (let o of s.filteredFriends) o.selected = false;
      else for (let o of s.filteredFriends) o.selected = true;
      this.refreshList();
      this._friendList.view.refresh("Selected/unselected all");
    }
  }
  onCategoryClick(e, t) {
    if (e.type !== WindowMouseEvent.CLICK || this._friendList == null) return;
    let r = t;
    if (r.tags.length === 0) {
      r = r.parent;
    }
    let a = Number(r?.tags[0] ?? NaN);
    let s = this._friendList.categories.findCategory(a);
    if (s != null) {
      s.setOpen(!s.open);
      this.refreshList();
      this._friendList.view.refresh("Cat open/closed");
    }
  }
  onFriendClick(e, t) {
    if (t == null || this._friendList == null) return;
    let r = t;
    if (r.id === 0) {
      r = r.parent;
    }
    if (r != null && (e.type === WindowMouseEvent.CLICK || e.type === WindowMouseEvent.DOUBLE_CLICK)) {
      let a = this._friendList.categories.findFriend(r.id);
      if (a != null && a.id > 0) {
        a.selected = !a.selected;
        this.refreshButtons();
        this.refreshList();
      }
      if (e.type === WindowMouseEvent.DOUBLE_CLICK && a != null && a.online) {
        this._friendList.messenger.startConversation(a.id);
      }
    }
  }
  onChatButtonClick(e, t) {
    this._friendList?.view.showInfo(e, "${friendlist.tip.im}");
    if (e.type === WindowMouseEvent.CLICK) {
      this._friendList?.messenger.startConversation(t.id);
    }
  }
  onFollowButtonClick(e, t) {
    this._friendList?.view.showInfo(e, "${friendlist.tip.follow}");
    !(e.type !== WindowMouseEvent.CLICK || this._friendList == null) &&
      (this._friendList.send(new FollowFriendMessageComposer(t.id)),
      this._friendList.send(new EventLogMessageComposer("Navigation", "Friend List", "go.friendlist")));
  }
  onRelationshipStatusRegion(e, t) {
    if (this._friendList == null) return;
    let r = t;
    if (r.id === 0) {
      r = r.parent;
    }
    if (r != null) {
      this._friendList.view.showInfo(e, "${friendlist.tip.relationship}");
      if (e.type === WindowMouseEvent.CLICK && this._relationshipStatusSelector != null) {
        this._relationshipStatusSelector.friendId = r.id;
        this._relationshipStatusSelector.appearAt(r, this._friendList.view.mainWindow ?? r);
      }
    }
  }
  onUserInfo(e, t) {
    this._friendList?.view.showInfo(e, "${infostand.profile.link.tooltip}");
    if (t instanceof Object) {
      if (e.type === WindowMouseEvent.OVER) {
        ExtendedProfileIcon.setUserInfoState(true, t);
      } else {
        if (e.type === WindowMouseEvent.OUT) {
          ExtendedProfileIcon.setUserInfoState(false, t);
        } else {
          if (e.type === WindowMouseEvent.CLICK && this._friendList != null) {
            this._friendList.trackGoogle("extendedProfile", "friendList_friendsView");
            this._friendList.send(new GetExtendedProfileMessageComposer((t.parent ?? t).id));
          }
        }
      }
    }
  }
  onMinimailButtonClick(e, t) {
    this._friendList?.view.showInfo(e, "${friendlist.tip.compose}");
    if (e.type !== WindowMouseEvent.CLICK || this._friendList == null) return;
    let r = this._friendList.categories.getSelectedFriends();
    if (r.length === 0) {
      if (this._friendList.isEmbeddedMinimailEnabled()) {
        HabboWebTools.openMinimail("#mail/inbox/");
      }
      return;
    }
    let a = new Map();
    let s = [];
    for (let d = 0; d < r.length && d < 50; d++) s.push(String(r[d].id));
    a.set("recipientid", s.join(","));
    a.set("random", `${Math.round(Math.random() * 1e8)}`);
    let o = e;
    if (this._friendList.isEmbeddedMinimailEnabled()) {
      HabboWebTools.openMinimail(`#mail/compose/${a.get("recipientid")}/${a.get("random")}/`);
    } else {
      this._friendList.openHabboWebPage("link.format.mail.compose", a, o.stageX, o.stageY);
    }
  }
  onHomeButtonClick(e, t) {
    this._friendList?.view.showInfo(e, "${friendlist.tip.home}");
    if (e.type !== WindowMouseEvent.CLICK || this._friendList == null) return;
    let r = this._friendList.categories.getSelectedFriend();
    if (r == null) return;
    let a = new Map();
    a.set("ID", `${r.id}`);
    a.set("username", r.name);
    let s = e;
    this._friendList.openHabboWebPage("link.format.userpage", a, s.stageX, s.stageY);
  }
  onInviteButtonClick(e, t) {
    this._friendList?.view.showInfo(e, "${friendlist.tip.invite}");
    if (!(e.type !== WindowMouseEvent.CLICK || this._friendList == null)) {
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
  onSearchButtonClick(e, t) {
    if (this._searchButton != null) {
      this._friendList?.view.showInfo(e, "${friendlist.tip.search}");
      !(e.type !== WindowMouseEvent.CLICK || this._searchInput == null || this._clearInputRegion == null) &&
        ((this._searchButton.visible = false),
        (this._searchInput.visible = true),
        (this._clearInputRegion.visible = true),
        this._searchInput.focus());
    }
  }
  searchInputProcedure(e, t) {
    if (this._searchButton == null || this._friendList == null) return;
    this._friendList.view.showInfo(e, "${friendlist.tip.search}");
    let r = e;
    if (r == null) return;
    let a = r.keyCode === 13;
    if (r.keyCode === 27) {
      this.clearInput();
    } else {
      if (a) {
        this.refreshList();
        this._friendList.view.refresh("Apply filter");
        this._searchInput?.focus();
      }
    }
  }
  clearInputProcedure(e, t) {
    if (e.type === WindowMouseEvent.CLICK) {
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
  onRemoveButtonClick(e, t) {
    this._friendList?.view.showInfo(e, "${friendlist.tip.remove}");
    !(e.type !== WindowMouseEvent.CLICK || this._friendList == null) && new FriendRemoveView(this._friendList).show();
  }
  refreshPager(e, t) {
    if (e.view == null || this._friendList == null) return;
    let r = e.view.findChildByName("pager");
    if (r != null) {
      if (e.getPageCount() < 2 || !e.open) {
        r.visible = false;
        return;
      }
      r.visible = true;
      Util.hideChildren(r);
      for (let a = 0; a < e.getPageCount(); a++) this.refreshPageLink(r, a, e.pageIndex, t);
      Util.layoutChildrenInArea(r, r.width, 15);
      r.height = Util.getLowestPoint(r);
    }
  }
  refreshPageLink(e, t, r, a) {
    if (this._friendList == null) return;
    let s = `page.${t}`;
    let o = e.getChildByName(s);
    if (o == null) {
      o = this._friendList.getXmlWindow("pagelink");
      if (o == null) return;
      o.name = s;
      e.addChild(o);
    }
    o.underline = t !== r;
    o.text = `${t * FriendCategory.PAGE_SIZE + 1}-${(t + 1) * FriendCategory.PAGE_SIZE}`;
    o.id = t;
    o.procedure = this.onPageLinkClick.bind(this);
    o.width = o.textWidth + 5;
    o.color = this._friendList.laf.getRowShadingColor(FriendListTabId.TABID_FRIENDS, a);
    o.visible = true;
  }
  onPageLinkClick(e, t) {
    if (e.type !== WindowMouseEvent.CLICK || this._friendList == null) return;
    let r = t;
    let a = Number(r.parent?.parent?.tags[0] ?? NaN);
    let s = r.id;
    let o = this._friendList.categories.findCategory(a);
    if (o != null) {
      o.pageIndex = s;
      this.refreshList();
    }
  }
};
