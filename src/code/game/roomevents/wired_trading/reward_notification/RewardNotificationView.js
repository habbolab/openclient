var RewardNotificationView = class RewardNotificationView extends AbstractUbuntuWiredUI {
  static {
    __name(this, "RewardNotificationView");
  }
  _parentController;
  _contents = null;
  _textPreset;
  _nodeOverview;
  _earningsHtml;
  _okButton;
  _viewIndex = 0;
  constructor(parentController, presetManager) {
    super(parentController.roomEvents, presetManager);
    this._parentController = parentController;
    this._textPreset = presetManager.createText("", TextParam.DEFAULT);
    this._nodeOverview = presetManager.createNodeOverviewPreset("${wiredrewards.title}", this.onClickNode);
    this._earningsHtml = presetManager.createHtml(
      this.localization.getLocalization("wiredrewards.earnings"),
      HtmlTextParam.DEFAULT,
    );
    this._earningsHtml.window.initializeLinkStyle();
    this._okButton = presetManager.createButton("${wiredrewards.ok}", this.onClickButton);
    let simpleListView = presetManager.createSimpleListView(true, [
      this._textPreset,
      this._nodeOverview,
      this._earningsHtml,
      this._okButton,
    ]);
    let paddedContainerPreset = presetManager.createPaddedContainerPreset(simpleListView, 7, 7, 7, 7);
    this.framePreset = presetManager.createFramePreset([paddedContainerPreset], this.onCloseClicked);
    this.framePreset.resizeToWidth(276);
    this.framePreset.title = "${wiredrewards.title}";
  }
  onClickNode = __name((node) => {
    this._parentController.context.createLinkEvent(
      node.type === TradeRequirementNode.TYPE_COIN ? "habboUI/open/vault" : "inventory/open",
    );
  }, "onClickNode");
  onClickButton = __name(() => {
    this.onCloseClicked();
  }, "onClickButton");
  hideFrame() {
    super.hideFrame();
    this._parentController?.closeRewardView(this);
  }
  get isBoundToParentRect() {
    return true;
  }
  show(contents, offsetX, offsetY, viewIndex) {
    this._contents = contents;
    this._textPreset.text =
      (contents.rewardText ?? "").length === 0 ? "${wiredrewards.desc_default}" : contents.rewardText;
    this._nodeOverview.rule = contents.rewardContents;
    this._earningsHtml.visible = RewardNotificationView.hasCreditNode(contents.rewardContents);
    this.showFrame();
    this.window.x += offsetX;
    this.window.y += offsetY;
    this._viewIndex = viewIndex;
  }
  get viewIndex() {
    return this._viewIndex;
  }
  static hasCreditNode(tradeRequirementRule) {
    for (let node of tradeRequirementRule.nodes) if (node.type === TradeRequirementNode.TYPE_COIN) return true;
    return false;
  }
  get contents() {
    return this._contents;
  }
  dispose() {
    if (!this.disposed) {
      if (this.isShowing()) {
        this.hide();
      }
      this._okButton = null;
      this._nodeOverview = null;
      this._textPreset = null;
      this._earningsHtml = null;
      this._parentController = null;
      super.dispose();
    }
  }
};
