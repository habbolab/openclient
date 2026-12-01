var UpdateableExtraInfoListItem = class extends ExtraInfoListItem {
  static {
    __name(this, "UpdateableExtraInfoListItem");
  }
  constructor(e, t, r, a = ExtraInfoListItem.ALIGN_TOP, s = false) {
    super(e, t, r, a, s);
  }
  update(e) {
    this.data = e;
  }
};
