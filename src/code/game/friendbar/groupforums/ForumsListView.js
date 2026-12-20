var ForumsListView = class {
  static {
    __name(this, "ForumsListView");
  }
  _controller;
  _mainView;
  _list;
  _listItemTemplate;
  _forums;
  constructor(mainView, list, forums) {
    this._mainView = mainView;
    this._controller = this._mainView.controller;
    this._list = list;
    this._listItemTemplate = this._controller.windowManager.buildFromXML(
      this._controller.assets.getAssetByName("groupforum_forum_list_item_xml")?.content,
    );
    this._forums = forums;
  }
  update() {
    this._list.invalidate();
    for (let i = 0; i < this._forums.length; i++) {
      let forumData = this._forums[i];
      let listItem = this._listItemTemplate.clone();
      listItem.name = "forum_" + forumData.groupId;
      this.updateListItem(listItem, forumData, i);
      this._list.addListItem(listItem);
    }
    this.updateItemWidths();
  }
  updateListItem(itemWindow, forumData, index) {
    let listItem = itemWindow;
    listItem.color = (index + 1) % 2 ? 4293852927 : 4289914618;
    let unreadMessages = forumData.unreadMessages;
    let childWindow = listItem.findChildByName("texts_container");
    childWindow.id = forumData.groupId;
    let textWindow = listItem.findChildByName("header");
    textWindow.bold = unreadMessages > 0;
    textWindow.text = forumData.name;
    childWindow = listItem.findChildByName("header_region");
    childWindow.id = forumData.groupId;
    childWindow.removeEventListener(WindowMouseEvent.CLICK, this.onOpenForum);
    childWindow.addEventListener(WindowMouseEvent.CLICK, this.onOpenForum);
    childWindow = listItem.findChildByName("details");
    childWindow.caption = this._controller.localizationManager.getLocalizationWithParams(
      "groupforum.view.forum_details",
      "",
      "rating",
      String(forumData.leaderboardScore),
      "last_author_id",
      String(forumData.lastMessageAuthorId),
      "last_author_name",
      forumData.lastMessageAuthorName,
      "update_time",
      this._mainView.getAsDaysHoursMinutes(forumData.lastMessageTimeAsSecondsAgo),
    );
    childWindow = listItem.findChildByName("unread_texts_container");
    childWindow.id = forumData.groupId;
    childWindow = listItem.findChildByName("unread_region");
    childWindow.id = forumData.groupId;
    childWindow.removeEventListener(WindowMouseEvent.CLICK, this.onOpenForum);
    childWindow.addEventListener(WindowMouseEvent.CLICK, this.onOpenForum);
    textWindow = listItem.findChildByName("messages1");
    textWindow.bold = unreadMessages > 0;
    textWindow.text = this._controller.localizationManager.getLocalizationWithParams(
      "groupforum.view.thread_details1",
      "",
      "total_messages",
      String(forumData.totalMessages),
      "new_messages",
      String(unreadMessages),
    );
    textWindow = listItem.findChildByName("messages2");
    textWindow.bold = unreadMessages > 0;
    textWindow.text = this._controller.localizationManager.getLocalizationWithParams(
      "groupforum.view.thread_details2",
      "",
      "total_messages",
      String(forumData.totalMessages),
      "new_messages",
      String(unreadMessages),
    );
    let widget = listItem.findChildByName("group_icon").widget;
    widget.badgeId = forumData.icon;
    widget.groupId = forumData.groupId;
    widget.type = BadgeImageTypeEnum.GROUP;
  }
  updateItemWidths() {
    for (let i = 0; i < this._list.numListItems; i++)
      this._list.getListItemAt(i).width = this._list.scrollableWindow.width - 2;
  }
  onOpenForum = __name((event) => {
    this._controller.openGroupForum(event.target.id | 0);
  }, "onOpenForum");
};
