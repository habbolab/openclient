var PopularTagsListCtrl = class {
  constructor(navigator) {
    this._navigator = navigator;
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
  set content(content) {
    this._content = content;
    this._list = this._content?.findChildByName("item_list");
  }
  get content() {
    return this._content;
  }
  refresh() {
    if (this._navigator?.data.popularTags == null || this._list == null || this._content == null) return;
    this._tagRenderer.useHashTags = true;
    let tags = this._navigator.data.popularTags.tags;
    let row = this._list.getListItemAt(0);
    if (row == null) {
      row = this._navigator.getXmlWindow("grs_popular_tag_row");
      if (row == null) return;
      this._list.addListItem(row);
    }
    NavigatorUtil.hideChildren(row);
    for (let i = 0; i < this._navigator.data.popularTags.tags.length; i++) {
      let tag = this._navigator.data.popularTags.tags[i];
      this._tagRenderer.refreshTag(row, i, tag.tagName);
    }
    NavigatorUtil.layoutChildrenInArea(row, row.width, 18, 3);
    row.height = NavigatorUtil.getLowestPoint(row);
    let noTagsFound = this._content.findChildByName("no_tags_found");
    if (noTagsFound != null) {
      noTagsFound.visible = tags.length < 1;
    }
  }
};
