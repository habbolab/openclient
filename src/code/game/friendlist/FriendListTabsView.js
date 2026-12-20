var FriendListTabsView = class {
  static {
    __name(this, "FriendListTabsView");
  }
  _friendList;
  _content = null;
  constructor(friendList) {
    this._friendList = friendList;
  }
  prepare(content) {
    this._content = content;
    this.refresh("prepare");
  }
  refresh(reason) {
    if (this._content == null) return;
    this._content.width = this._friendList.tabs.tabContentWidth;
    let childByName = this._content.findChildByName("bg");
    if (childByName != null) {
      childByName.width = this._friendList.tabs.tabContentWidth;
    }
    let offsetY = 1;
    for (let tab of this._friendList.tabs.getTabs()) {
      let childByName = this._content.getChildByName(`flt_${tab.id}`);
      if (childByName == null) continue;
      if (!this.isTabVisible(tab.id)) {
        childByName.visible = false;
        continue;
      }
      childByName.visible = true;
      childByName.width = this._friendList.tabs.tabContentWidth;
      childByName.y = offsetY;
      let headerHeight = this.refreshHeader(tab, childByName);
      this.refreshTabContent(tab, childByName);
      childByName.height = headerHeight + (tab.selected ? this._friendList.tabs.tabContentHeight : 0);
      offsetY += childByName.height;
    }
    this._content.height = offsetY + 1;
    if (childByName != null) {
      childByName.height = this._content.height;
    }
  }
  isTabVisible(tabId) {
    return tabId !== FriendListTabId.TABID_FRIEND_REQUESTS ? true : this._friendList.friendRequests.requests.length > 0;
  }
  refreshTabContent(friendListTab, tabWindow) {
    if (friendListTab.selected) {
      if (friendListTab.view == null) {
        friendListTab.view = this.getTabContent(friendListTab);
      }
      if (friendListTab.view != null) {
        this.refreshTabContentDims(friendListTab.view);
        this.refreshScrollBarVisibility(friendListTab.view);
        tabWindow.addChild(friendListTab.view);
      }
    } else {
      if (friendListTab.view != null) {
        tabWindow.removeChild(friendListTab.view);
      }
    }
  }
  refreshHeader(friendListTab, tabWindow) {
    let childByName = tabWindow.getChildByName("header");
    if (childByName == null) return 0;
    childByName.width = this._friendList.tabs.tabContentWidth;
    this.showBgImage(childByName, friendListTab.newMessageArrived, "hdr_hilite");
    this.showBgImage(childByName, !friendListTab.newMessageArrived, friendListTab.headerPicName);
    let blackStyle = friendListTab.id === FriendListTabId.TABID_FRIENDS && !friendListTab.newMessageArrived;
    this.refreshArrowIcon(childByName, "arrow_down_black", friendListTab.selected && blackStyle, 12);
    this.refreshArrowIcon(childByName, "arrow_right_black", !friendListTab.selected && blackStyle, 15);
    this.refreshArrowIcon(childByName, "arrow_down_white", friendListTab.selected && !blackStyle, 12);
    this.refreshArrowIcon(childByName, "arrow_right_white", !friendListTab.selected && !blackStyle, 15);
    this.refreshTabText(friendListTab, childByName);
    return childByName.height;
  }
  showBgImage(header, show, imageName) {
    let childByName = header.getChildByName(imageName);
    if (!show) {
      if (childByName != null) {
        childByName.visible = false;
      }
      return;
    }
    if (childByName != null) {
      if (childByName.bitmap == null) {
        childByName.bitmap = this._friendList.getButtonImage(imageName);
        childByName.height = childByName.bitmap.height;
        header.height = childByName.bitmap.height;
        childByName.procedure = this.onTabClick.bind(this);
      }
      childByName.width = this._friendList.tabs.tabContentWidth;
      childByName.visible = true;
    }
  }
  refreshArrowIcon(header, iconName, visible, offset) {
    this._friendList.refreshButton(header, iconName, visible, null, 0);
    if (!visible) return;
    let childByName = header.findChildByName("caption_text");
    let childByName2 = header.findChildByName(iconName);
    if (childByName != null && childByName2 != null) {
      childByName2.x = childByName.textWidth + offset;
    }
  }
  refreshTabText(friendListTab, header) {
    let childByName = header.findChildByName("caption_text");
    if (childByName != null) {
      childByName.text = `${friendListTab.name} (${friendListTab.tabView.getEntryCount()})`;
      childByName.textColor = this._friendList.laf.getTabTextColor(friendListTab.newMessageArrived, friendListTab.id);
    }
  }
  onTabClick(windowEvent, windowModel) {
    this._friendList.view.showInfo(windowEvent, `\${friendlist.tip.tab.${windowModel.id}}`);
    if (windowEvent.type !== WindowMouseEvent.CLICK) return;
    let tab = this._friendList.tabs.findTab(windowModel.id);
    if (tab != null) {
      for (let otherTab of this._friendList.tabs.getTabs()) otherTab.tabView.tabClicked(tab.id);
      this._friendList.tabs.toggleSelected(tab);
      this._friendList.view.refresh("tabClick");
      if (tab.selected)
        switch (tab.id) {
          case FriendListTabId.TABID_FRIENDS:
            this._friendList.trackFriendListEvent(HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_FRIENDS);
            break;
          case FriendListTabId.TABID_SEARCH:
            this._friendList.trackFriendListEvent(HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_SEARCH);
            break;
          case FriendListTabId.TABID_FRIEND_REQUESTS:
            this._friendList.trackFriendListEvent(HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_REQUEST);
            break;
        }
      else
        this._friendList.trackFriendListEvent(HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_MINIMIZED);
    }
  }
  getTabContent(friendListTab) {
    let xmlWindow = this._friendList.getXmlWindow("tab_content");
    if (xmlWindow == null) return null;
    xmlWindow.background = true;
    xmlWindow.color = this._friendList.laf.getTabBgColor(friendListTab.id);
    let tabContentFooter = this.getTabContentFooter(friendListTab);
    if (tabContentFooter != null) {
      xmlWindow.addChild(tabContentFooter);
    }
    let childByName = xmlWindow.findChildByName("list_content");
    if (childByName != null) {
      childByName.color = this._friendList.laf.getTabBgColor(friendListTab.id);
      friendListTab.tabView.fillList(childByName);
    }
    return xmlWindow;
  }
  refreshTabContentDims(tabContent) {
    let childByName = tabContent.getChildByName("footer");
    let childByName2 = tabContent.getChildByName("list");
    if (childByName == null || childByName2 == null) return;
    let childByName3 = childByName2.getChildByName("scroller");
    let listContent = childByName2.getChildByName("list_content");
    let parent = childByName2.parent;
    if (childByName3 == null || listContent == null || parent == null) return;
    let tabContentWidth = this._friendList.tabs.tabContentWidth;
    let tabContentHeight = this._friendList.tabs.tabContentHeight;
    parent.height = Math.max(0, tabContentHeight);
    parent.width = tabContentWidth;
    let listHeight = Math.max(tabContentHeight - childByName2.y - childByName.height, 0);
    childByName2.height = listHeight;
    childByName3.height = listHeight;
    listContent.height = listHeight;
    childByName2.width = tabContentWidth;
    listContent.width = tabContentWidth;
    childByName3.x = tabContentWidth - 27;
    childByName.y = tabContentHeight - childByName.height;
    childByName.width = tabContentWidth;
  }
  refreshScrollBarVisibility(tabContent) {
    let childByName = tabContent.getChildByName("list");
    if (childByName == null) return;
    let childByName2 = childByName.getChildByName("scroller");
    let childByName3 = childByName.getChildByName("list_content");
    if (childByName2 == null || childByName3 == null) return;
    let scrollBarNeeded = childByName3.scrollableRegion.height > childByName3.height;
    let scrollBarWidth = 22;
    let fullWidth = this._friendList.tabs.tabContentWidth - 10;
    let narrowWidth = fullWidth - scrollBarWidth;
    let listWidth = scrollBarNeeded ? narrowWidth : fullWidth;
    childByName2.visible = scrollBarNeeded;
    childByName3.width = listWidth;
    this.change(childByName3, listWidth);
  }
  change(itemListWindow, width) {
    for (let i = 0; i < itemListWindow.numListItems; i++) {
      let item = itemListWindow.getListItemAt(i);
      if (item != null) {
        item.width = width;
      }
    }
  }
  getTabContentFooter(friendListTab) {
    let xmlWindow = this._friendList.getXmlWindow(friendListTab.footerName);
    return xmlWindow == null ? null : (friendListTab.tabView.fillFooter(xmlWindow), xmlWindow);
  }
};
