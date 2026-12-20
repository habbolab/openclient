var TagRenderer = class {
  constructor(navigator, tagClickCallback = null) {
    this._navigator = navigator;
    this._tagClickCallback = tagClickCallback;
  }
  static {
    __name(this, "TagRenderer");
  }
  _tagClickCallback;
  _useHashTags = false;
  set useHashTags(useHashTags) {
    this._useHashTags = useHashTags;
  }
  dispose() {
    this._navigator = null;
    this._tagClickCallback = null;
  }
  refreshTags(container, tags) {
    let childByName = container.findChildByName("tags");
    if (childByName == null) return;
    for (let i = 0; i < 4; i++) this.refreshTag(childByName, i, tags[i]);
    let width = container.width - childByName.x;
    NavigatorUtil.layoutChildrenInArea(childByName, width, 14);
    childByName.height = NavigatorUtil.getLowestPoint(childByName);
    childByName.visible = tags.length > 0;
  }
  refreshTag(container, index, tag) {
    let name = `tag.${index}`;
    let tagWindow = container.getChildByName(name);
    if (tag == null || tag === "") {
      if (tagWindow != null) {
        tagWindow.visible = false;
      }
      return;
    }
    if (tagWindow == null) {
      tagWindow = this._navigator?.getXmlWindow("iro_tag");
      if (tagWindow == null) return;
      tagWindow.name = name;
      container.addChild(tagWindow);
      tagWindow.procedure = this.tagProcedure;
    }
    let childByName = tagWindow.findChildByName("txt");
    if (childByName != null) {
      childByName.text = `${this._useHashTags ? "#" : ""}${tag}`;
      childByName.width = childByName.textWidth + 5;
      tagWindow.width = childByName.width + 3;
      this.refreshTagBg(tagWindow, false);
      tagWindow.visible = true;
    }
  }
  refreshTagBg(tagWindow, reactive) {
    this.refreshBgPiece(tagWindow, "l", reactive);
    this.refreshBgPiece(tagWindow, "m", reactive);
    this.refreshBgPiece(tagWindow, "r", reactive);
  }
  tagProcedure = __name((...args) => {
    let event = args[0];
    let tagWindow = args[1];
    if (tagWindow != null) {
      if (event.type === WindowMouseEvent.OVER) this.refreshTagBg(tagWindow, true);
      else if (event.type === WindowMouseEvent.OUT) this.refreshTagBg(tagWindow, false);
      else if (event.type === WindowMouseEvent.CLICK) {
        let childByName = tagWindow.findChildByName("txt");
        let tag = childByName == null ? "" : this._useHashTags ? childByName.text.substring(1) : childByName.text;
        this._navigator?.performTagSearch(tag);
        this._tagClickCallback?.();
      }
    }
  }, "tagProcedure");
  refreshBgPiece(tagWindow, piece, reactive) {
    let childByName = tagWindow.findChildByName(`bg_${piece}`);
    if (childByName == null || childByName.tags[0] === `${reactive}`) return;
    childByName.tags.splice(0, childByName.tags.length);
    childByName.tags.push(`${reactive}`);
    let imageName = `tag_${piece}${reactive ? "_reactive" : ""}`;
    childByName.bitmap = this._navigator?.getButtonImage(imageName) ?? null;
    childByName.disposesBitmap = false;
    childByName.invalidate();
  }
};
