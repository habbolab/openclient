var HabboFriendBar = class extends Component {
  static {
    __name(this, "HabboFriendBar");
  }
  constructor(e, t = 0, assetLibraryCollection = null) {
    super(e, t, assetLibraryCollection);
    e.attachComponent(new HabboFriendBarData(e, 0, assetLibraryCollection), [new IIDHabboFriendBarData()]);
    e.attachComponent(new HabboFriendBarView(e, 0, assetLibraryCollection), [new IIDHabboFriendBarView()]);
    e.attachComponent(new HabboLandingView(e, 0, assetLibraryCollection), [new IIDHabboLandingView()]);
    e.attachComponent(new HabboTalent(e, 0, assetLibraryCollection), [new IIDHabboTalent()]);
    e.attachComponent(new HabboEpicPopupView(e, 0, assetLibraryCollection), [new IIDHabboEpicPopupView()]);
    e.attachComponent(new GroupForumController(e, 0, assetLibraryCollection), [new IIDHabboGroupForumController()]);
  }
  set visible(e) {
    let t = this.queueInterface(new IIDHabboFriendBarView());
    if (t != null) {
      t.visible = e;
      t.release(new IIDHabboFriendBarView());
    }
  }
};
