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
  buildInputs(e, t, r) {
    let a = e.createUsageInfoSection("${wiredfurni.params.transaction_failed.usage_info}");
    let s = e.createTextualButtonPreset(this.loc("wiredfurni.view_in_menu"), this.viewInMenuCallback);
    r.addElements(a, s.alignCenter());
  }
  viewInMenuCallback = __name(() => {
    this.roomEvents.context.createLinkEvent("wiredmenu/open/variable_overview/@event.transaction_failed.reason");
  }, "viewInMenuCallback");
};
