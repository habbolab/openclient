var HabboFriendBar = class extends Component {
  static {
    __name(this, "HabboFriendBar");
  }
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    context.attachComponent(new HabboFriendBarData(context, 0, assetLibraryCollection), [new IIDHabboFriendBarData()]);
    context.attachComponent(new HabboFriendBarView(context, 0, assetLibraryCollection), [new IIDHabboFriendBarView()]);
    context.attachComponent(new HabboLandingView(context, 0, assetLibraryCollection), [new IIDHabboLandingView()]);
    context.attachComponent(new HabboTalent(context, 0, assetLibraryCollection), [new IIDHabboTalent()]);
    context.attachComponent(new HabboEpicPopupView(context, 0, assetLibraryCollection), [new IIDHabboEpicPopupView()]);
    context.attachComponent(new GroupForumController(context, 0, assetLibraryCollection), [
      new IIDHabboGroupForumController(),
    ]);
  }
  set visible(visible) {
    let friendBarView = this.queueInterface(new IIDHabboFriendBarView());
    if (friendBarView != null) {
      friendBarView.visible = visible;
      friendBarView.release(new IIDHabboFriendBarView());
    }
  }
};
