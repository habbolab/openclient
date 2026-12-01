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
  constructor(e, t) {
    super(e.roomEvents, t);
    this._parentController = e;
    this._textPreset = t.createText("", TextParam.DEFAULT);
    this._nodeOverview = t.createNodeOverviewPreset("${wiredrewards.title}", this.onClickNode);
    this._earningsHtml = t.createHtml(
      this.localization.getLocalization("wiredrewards.earnings"),
      HtmlTextParam.DEFAULT,
    );
    this._earningsHtml.window.initializeLinkStyle();
    this._okButton = t.createButton("${wiredrewards.ok}", this.onClickButton);
    let r = t.createSimpleListView(true, [this._textPreset, this._nodeOverview, this._earningsHtml, this._okButton]);
    let a = t.createPaddedContainerPreset(r, 7, 7, 7, 7);
    this.framePreset = t.createFramePreset([a], this.onCloseClicked);
    this.framePreset.resizeToWidth(276);
    this.framePreset.title = "${wiredrewards.title}";
  }
  onClickNode = __name((e) => {
    this._parentController.context.createLinkEvent(
      e.type === TradeRequirementNode.TYPE_COIN ? "habboUI/open/vault" : "inventory/open",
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
  show(e, t, r, a) {
    this._contents = e;
    this._textPreset.text = (e.rewardText ?? "").length === 0 ? "${wiredrewards.desc_default}" : e.rewardText;
    this._nodeOverview.rule = e.rewardContents;
    this._earningsHtml.visible = RewardNotificationView.hasCreditNode(e.rewardContents);
    this.showFrame();
    this.window.x += t;
    this.window.y += r;
    this._viewIndex = a;
  }
  get viewIndex() {
    return this._viewIndex;
  }
  static hasCreditNode(e) {
    for (let t of e.nodes) if (t.type === TradeRequirementNode.TYPE_COIN) return true;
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
