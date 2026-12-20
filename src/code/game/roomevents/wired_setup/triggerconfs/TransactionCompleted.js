var TransactionCompleted = class extends DefaultTriggerConf {
  static {
    __name(this, "TransactionCompleted");
  }
  get code() {
    return TriggerConfCodes.TRANSACTION_COMPLETED;
  }
  get inputMode() {
    return DefaultTriggerConf.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let usageInfoSection = presetManager.createUsageInfoSection("${wiredfurni.params.transaction_complete.usage_info}");
    wiredUIBuilder.addElements(usageInfoSection);
  }
};
