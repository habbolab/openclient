var TagListRenderer = class {
  static {
    __name(this, "TagListRenderer");
  }
  MARGIN_X = 5;
  MARGIN_Y = 5;
  _widget;
  _messageListener;
  _offsetX = 0;
  _offsetY = 0;
  _rect = null;
  _suggestionCount = 0;
  _highlightedTags = null;
  constructor(widget, messageListener) {
    this._widget = widget;
    this._messageListener = messageListener;
  }
  dispose() {
    this._widget = null;
    this._messageListener = null;
  }
  renderTags(tags, container, highlightedTags) {
    this._highlightedTags = highlightedTags;
    if (this._highlightedTags != null) {
      let sortedTags = [];
      let remainingTags = tags.slice();
      for (; remainingTags.length > 0;) {
        let tagName = remainingTags.pop();
        if (tagName != null) {
          if (this._highlightedTags.indexOf(tagName) !== -1) {
            sortedTags.unshift(tagName);
          } else {
            sortedTags.push(tagName);
          }
        }
      }
      tags = sortedTags;
    }
    for (; container.removeChildAt(0) != null;);
    this._suggestionCount = 0;
    this._offsetX = 0;
    this._offsetY = 0;
    this._rect = container.rectangle;
    this._rect.height = 150;
    for (let tagName of tags) {
      let tag = this.createTag(tagName);
      if (tag != null) {
        if (this.fit(tag)) {
          container.addChild(tag);
        } else {
          tag.dispose();
        }
      }
    }
    return container.numChildren === 0 ? 0 : (container.getChildAt(container.numChildren - 1)?.bottom ?? 0);
  }
  fit(windowModel) {
    return this._rect == null ||
      windowModel.width > this._rect.width ||
      this._offsetY + windowModel.height > this._rect.height
      ? false
      : this._offsetX + windowModel.width > this._rect.width
        ? ((this._offsetX = 0), (this._offsetY += windowModel.height + this.MARGIN_Y), this.fit(windowModel))
        : (windowModel.offset(this._offsetX, this._offsetY),
          (this._offsetX += windowModel.width + this.MARGIN_X),
          true);
  }
  createTag(tagName) {
    let assets = this._widget?.assets;
    let windowManager = this._widget?.windowManager;
    if (assets == null || windowManager == null) return null;
    let asset =
      this._highlightedTags != null && this._highlightedTags.indexOf(tagName) !== -1
        ? assets.getAssetByName("user_tag_highlighted")
        : assets.getAssetByName("user_tag");
    if (asset == null) return null;
    let tagWindow = windowManager.buildFromXML(asset.content);
    if (tagWindow == null) throw new Error("Failed to construct window from XML!");
    if (this._messageListener != null) {
      tagWindow.addEventListener(WindowMouseEvent.CLICK, this._messageListener);
    }
    tagWindow.caption = tagName;
    return tagWindow;
  }
};
