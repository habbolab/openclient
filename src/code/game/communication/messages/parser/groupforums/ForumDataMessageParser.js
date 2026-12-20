var ForumDataMessageParser = class {
  static {
    __name(this, "ForumDataMessageParser");
  }
  _forumData = null;
  get forumData() {
    return this._forumData;
  }
  flush() {
    this._forumData = null;
    return true;
  }
  parse(wrapper) {
    this._forumData = ExtendedForumData.readFromMessage(wrapper);
    return true;
  }
};
