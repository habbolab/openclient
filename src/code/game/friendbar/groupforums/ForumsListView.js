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
      let t = this._forums[i];
      let r = this._listItemTemplate.clone();
      r.name = "forum_" + t.groupId;
      this.updateListItem(r, t, i);
      this._list.addListItem(r);
    }
    this.updateItemWidths();
  }
  updateListItem(e, forumData, r) {
    let a = e;
    a.color = (r + 1) % 2 ? 4293852927 : 4289914618;
    let unreadMessages = forumData.unreadMessages;
    let o = a.findChildByName("texts_container");
    o.id = forumData.groupId;
    let d = a.findChildByName("header");
    d.bold = unreadMessages > 0;
    d.text = forumData.name;
    o = a.findChildByName("header_region");
    o.id = forumData.groupId;
    o.removeEventListener(WindowMouseEvent.CLICK, this.onOpenForum);
    o.addEventListener(WindowMouseEvent.CLICK, this.onOpenForum);
    o = a.findChildByName("details");
    o.caption = this._controller.localizationManager.getLocalizationWithParams(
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
    o = a.findChildByName("unread_texts_container");
    o.id = forumData.groupId;
    o = a.findChildByName("unread_region");
    o.id = forumData.groupId;
    o.removeEventListener(WindowMouseEvent.CLICK, this.onOpenForum);
    o.addEventListener(WindowMouseEvent.CLICK, this.onOpenForum);
    d = a.findChildByName("messages1");
    d.bold = unreadMessages > 0;
    d.text = this._controller.localizationManager.getLocalizationWithParams(
      "groupforum.view.thread_details1",
      "",
      "total_messages",
      String(forumData.totalMessages),
      "new_messages",
      String(unreadMessages),
    );
    d = a.findChildByName("messages2");
    d.bold = unreadMessages > 0;
    d.text = this._controller.localizationManager.getLocalizationWithParams(
      "groupforum.view.thread_details2",
      "",
      "total_messages",
      String(forumData.totalMessages),
      "new_messages",
      String(unreadMessages),
    );
    let widget = a.findChildByName("group_icon").widget;
    widget.badgeId = forumData.icon;
    widget.groupId = forumData.groupId;
    widget.type = BadgeImageTypeEnum.GROUP;
  }
  updateItemWidths() {
    for (let i = 0; i < this._list.numListItems; i++)
      this._list.getListItemAt(i).width = this._list.scrollableWindow.width - 2;
  }
  onOpenForum = __name((e) => {
    this._controller.openGroupForum(e.target.id | 0);
  }, "onOpenForum");
};
