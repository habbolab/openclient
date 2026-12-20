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
    let background = this._content.findChildByName("bg");
    if (background != null) {
      background.width = this._friendList.tabs.tabContentWidth;
    }
    let offsetY = 1;
    for (let tab of this._friendList.tabs.getTabs()) {
      let tabView = this._content.getChildByName(`flt_${tab.id}`);
      if (tabView == null) continue;
      if (!this.isTabVisible(tab.id)) {
        tabView.visible = false;
        continue;
      }
      tabView.visible = true;
      tabView.width = this._friendList.tabs.tabContentWidth;
      tabView.y = offsetY;
      let headerHeight = this.refreshHeader(tab, tabView);
      this.refreshTabContent(tab, tabView);
      tabView.height = headerHeight + (tab.selected ? this._friendList.tabs.tabContentHeight : 0);
      offsetY += tabView.height;
    }
    this._content.height = offsetY + 1;
    if (background != null) {
      background.height = this._content.height;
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
    let header = tabWindow.getChildByName("header");
    if (header == null) return 0;
    header.width = this._friendList.tabs.tabContentWidth;
    this.showBgImage(header, friendListTab.newMessageArrived, "hdr_hilite");
    this.showBgImage(header, !friendListTab.newMessageArrived, friendListTab.headerPicName);
    let blackStyle = friendListTab.id === FriendListTabId.TABID_FRIENDS && !friendListTab.newMessageArrived;
    this.refreshArrowIcon(header, "arrow_down_black", friendListTab.selected && blackStyle, 12);
    this.refreshArrowIcon(header, "arrow_right_black", !friendListTab.selected && blackStyle, 15);
    this.refreshArrowIcon(header, "arrow_down_white", friendListTab.selected && !blackStyle, 12);
    this.refreshArrowIcon(header, "arrow_right_white", !friendListTab.selected && !blackStyle, 15);
    this.refreshTabText(friendListTab, header);
    return header.height;
  }
  showBgImage(header, show, imageName) {
    let backgroundImage = header.getChildByName(imageName);
    if (!show) {
      if (backgroundImage != null) {
        backgroundImage.visible = false;
      }
      return;
    }
    if (backgroundImage != null) {
      if (backgroundImage.bitmap == null) {
        backgroundImage.bitmap = this._friendList.getButtonImage(imageName);
        backgroundImage.height = backgroundImage.bitmap.height;
        header.height = backgroundImage.bitmap.height;
        backgroundImage.procedure = this.onTabClick.bind(this);
      }
      backgroundImage.width = this._friendList.tabs.tabContentWidth;
      backgroundImage.visible = true;
    }
  }
  refreshArrowIcon(header, iconName, visible, offset) {
    this._friendList.refreshButton(header, iconName, visible, null, 0);
    if (!visible) return;
    let captionText = header.findChildByName("caption_text");
    let arrowIcon = header.findChildByName(iconName);
    if (captionText != null && arrowIcon != null) {
      arrowIcon.x = captionText.textWidth + offset;
    }
  }
  refreshTabText(friendListTab, header) {
    let captionText = header.findChildByName("caption_text");
    if (captionText != null) {
      captionText.text = `${friendListTab.name} (${friendListTab.tabView.getEntryCount()})`;
      captionText.textColor = this._friendList.laf.getTabTextColor(friendListTab.newMessageArrived, friendListTab.id);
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
    let listContent = xmlWindow.findChildByName("list_content");
    if (listContent != null) {
      listContent.color = this._friendList.laf.getTabBgColor(friendListTab.id);
      friendListTab.tabView.fillList(listContent);
    }
    return xmlWindow;
  }
  refreshTabContentDims(tabContent) {
    let footer = tabContent.getChildByName("footer");
    let list = tabContent.getChildByName("list");
    if (footer == null || list == null) return;
    let scroller = list.getChildByName("scroller");
    let listContent = list.getChildByName("list_content");
    let parent = list.parent;
    if (scroller == null || listContent == null || parent == null) return;
    let tabContentWidth = this._friendList.tabs.tabContentWidth;
    let tabContentHeight = this._friendList.tabs.tabContentHeight;
    parent.height = Math.max(0, tabContentHeight);
    parent.width = tabContentWidth;
    let listHeight = Math.max(tabContentHeight - list.y - footer.height, 0);
    list.height = listHeight;
    scroller.height = listHeight;
    listContent.height = listHeight;
    list.width = tabContentWidth;
    listContent.width = tabContentWidth;
    scroller.x = tabContentWidth - 27;
    footer.y = tabContentHeight - footer.height;
    footer.width = tabContentWidth;
  }
  refreshScrollBarVisibility(tabContent) {
    let list = tabContent.getChildByName("list");
    if (list == null) return;
    let scroller = list.getChildByName("scroller");
    let listContent = list.getChildByName("list_content");
    if (scroller == null || listContent == null) return;
    let scrollBarNeeded = listContent.scrollableRegion.height > listContent.height;
    let scrollBarWidth = 22;
    let fullWidth = this._friendList.tabs.tabContentWidth - 10;
    let narrowWidth = fullWidth - scrollBarWidth;
    let listWidth = scrollBarNeeded ? narrowWidth : fullWidth;
    scroller.visible = scrollBarNeeded;
    listContent.width = listWidth;
    this.change(listContent, listWidth);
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
