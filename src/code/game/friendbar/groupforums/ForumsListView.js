var ForumsListView = class {
  static {
    __name(this, "ForumsListView");
  }
  _controller;
  _mainView;
  _list;
  _listItemTemplate;
  _forums;
  constructor(e, t, r) {
    this._mainView = e;
    this._controller = this._mainView.controller;
    this._list = t;
    this._listItemTemplate = this._controller.windowManager.buildFromXML(
      this._controller.assets.getAssetByName("groupforum_forum_list_item_xml")?.content,
    );
    this._forums = r;
  }
  update() {
    this._list.invalidate();
    for (let e = 0; e < this._forums.length; e++) {
      let t = this._forums[e];
      let r = this._listItemTemplate.clone();
      r.name = "forum_" + t.groupId;
      this.updateListItem(r, t, e);
      this._list.addListItem(r);
    }
    this.updateItemWidths();
  }
  updateListItem(e, t, r) {
    let a = e;
    a.color = (r + 1) % 2 ? 4293852927 : 4289914618;
    let s = t.unreadMessages;
    let o = a.findChildByName("texts_container");
    o.id = t.groupId;
    let d = a.findChildByName("header");
    d.bold = s > 0;
    d.text = t.name;
    o = a.findChildByName("header_region");
    o.id = t.groupId;
    o.removeEventListener(WindowMouseEvent.CLICK, this.onOpenForum);
    o.addEventListener(WindowMouseEvent.CLICK, this.onOpenForum);
    o = a.findChildByName("details");
    o.caption = this._controller.localizationManager.getLocalizationWithParams(
      "groupforum.view.forum_details",
      "",
      "rating",
      String(t.leaderboardScore),
      "last_author_id",
      String(t.lastMessageAuthorId),
      "last_author_name",
      t.lastMessageAuthorName,
      "update_time",
      this._mainView.getAsDaysHoursMinutes(t.lastMessageTimeAsSecondsAgo),
    );
    o = a.findChildByName("unread_texts_container");
    o.id = t.groupId;
    o = a.findChildByName("unread_region");
    o.id = t.groupId;
    o.removeEventListener(WindowMouseEvent.CLICK, this.onOpenForum);
    o.addEventListener(WindowMouseEvent.CLICK, this.onOpenForum);
    d = a.findChildByName("messages1");
    d.bold = s > 0;
    d.text = this._controller.localizationManager.getLocalizationWithParams(
      "groupforum.view.thread_details1",
      "",
      "total_messages",
      String(t.totalMessages),
      "new_messages",
      String(s),
    );
    d = a.findChildByName("messages2");
    d.bold = s > 0;
    d.text = this._controller.localizationManager.getLocalizationWithParams(
      "groupforum.view.thread_details2",
      "",
      "total_messages",
      String(t.totalMessages),
      "new_messages",
      String(s),
    );
    let f = a.findChildByName("group_icon").widget;
    f.badgeId = t.icon;
    f.groupId = t.groupId;
    f.type = BadgeImageTypeEnum.GROUP;
  }
  updateItemWidths() {
    for (let e = 0; e < this._list.numListItems; e++)
      this._list.getListItemAt(e).width = this._list.scrollableWindow.width - 2;
  }
  onOpenForum = __name((e) => {
    this._controller.openGroupForum(e.target.id | 0);
  }, "onOpenForum");
};
