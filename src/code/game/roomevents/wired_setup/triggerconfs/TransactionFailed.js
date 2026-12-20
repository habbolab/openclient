var TransactionFailed = class extends DefaultTriggerConf {
  static {
    __name(this, "TransactionFailed");
  }
  get code() {
    return TriggerConfCodes.TRANSACTION_FAILED;
  }
  get inputMode() {
    return DefaultTriggerConf.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let usageInfoSection = presetManager.createUsageInfoSection("${wiredfurni.params.transaction_failed.usage_info}");
    let textualButtonPreset = presetManager.createTextualButtonPreset(
      this.loc("wiredfurni.view_in_menu"),
      this.viewInMenuCallback,
    );
    wiredUIBuilder.addElements(usageInfoSection, textualButtonPreset.alignCenter());
  }
  viewInMenuCallback = __name(() => {
    this.roomEvents.context.createLinkEvent("wiredmenu/open/variable_overview/@event.transaction_failed.reason");
  }, "viewInMenuCallback");
};
