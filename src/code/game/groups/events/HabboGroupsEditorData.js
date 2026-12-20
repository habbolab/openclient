var HabboGroupsEditorData = class HabboGroupsEditorData extends FlashEvent {
  static {
    __name(this, "HabboGroupsEditorData");
  }
  static EDIT_INFO = "HGE_EDIT_INFO";
  constructor(bubbles = false, cancelable = false) {
    super(HabboGroupsEditorData.EDIT_INFO, bubbles, cancelable);
  }
};
