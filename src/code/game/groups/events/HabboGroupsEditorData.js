var HabboGroupsEditorData = class HabboGroupsEditorData extends FlashEvent {
  static {
    __name(this, "HabboGroupsEditorData");
  }
  static EDIT_INFO = "HGE_EDIT_INFO";
  constructor(e = false, t = false) {
    super(HabboGroupsEditorData.EDIT_INFO, e, t);
  }
};
