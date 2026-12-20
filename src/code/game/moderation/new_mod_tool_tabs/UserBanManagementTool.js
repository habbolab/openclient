var UserBanManagementTool = class extends AbstractModToolTab {
  static {
    __name(this, "UserBanManagementTool");
  }
  constructor(newModerationTool, window) {
    super(newModerationTool, window);
    this.getBanRadio.select();
    this.performBanAction.addEventListener(WindowMouseEvent.CLICK, this.onBanClick);
  }
  onBanClick = __name(() => {
    this.usernameInput.text = this.tool.sessionDataManager.userName;
    this.getBanRadio.select();
    this.getDurationSelector.selection = this.getDurationSelector.numMenuItems - 1;
    this.tool.windowManager.confirm(
      "${moderation.ban_management.do.title}",
      this.tool.localizationManager.getLocalizationWithParams(
        "moderation.ban_management.do.desc",
        "",
        "action",
        this.getBanRadio.isSelected ? "BAN" : "UNBAN",
        "user",
        this.usernameInput.text,
        "duration",
        String(this.getDurationSelector.enumerateSelection()[this.getDurationSelector.selection] ?? ""),
      ),
      0,
      this.onBanConfirmClicked,
    );
  }, "onBanClick");
  onBanConfirmClicked = __name((alert, event) => {
    alert.dispose();
    this.tool.setToolCompletion(0);
  }, "onBanConfirmClicked");
  get usernameInput() {
    return this.window.findChildByName("ban_username_input");
  }
  get getBanRadio() {
    return this.window.findChildByName("ban_radio");
  }
  get getDurationSelector() {
    return this.window.findChildByName("duration_selector");
  }
  get performBanAction() {
    return this.window.findChildByName("ban_btn");
  }
};
