var PopularTagsListCtrl = class {
  constructor(e) {
    this._navigator = e;
    this._tagRenderer = new TagRenderer(this._navigator);
  }
  static {
    __name(this, "PopularTagsListCtrl");
  }
  _content = null;
  _list = null;
  _tagRenderer;
  dispose() {
    this._tagRenderer.dispose();
    this._navigator = null;
  }
  set content(e) {
    this._content = e;
    this._list = this._content?.findChildByName("item_list");
  }
  get content() {
    return this._content;
  }
  refresh() {
    if (this._navigator?.data.popularTags == null || this._list == null || this._content == null) return;
    this._tagRenderer.useHashTags = true;
    let e = this._navigator.data.popularTags.tags;
    let t = this._list.getListItemAt(0);
    if (t == null) {
      t = this._navigator.getXmlWindow("grs_popular_tag_row");
      if (t == null) return;
      this._list.addListItem(t);
    }
    NavigatorUtil.hideChildren(t);
    for (let a = 0; a < this._navigator.data.popularTags.tags.length; a++) {
      let s = this._navigator.data.popularTags.tags[a];
      this._tagRenderer.refreshTag(t, a, s.tagName);
    }
    NavigatorUtil.layoutChildrenInArea(t, t.width, 18, 3);
    t.height = NavigatorUtil.getLowestPoint(t);
    let r = this._content.findChildByName("no_tags_found");
    if (r != null) {
      r.visible = e.length < 1;
    }
  }
};
