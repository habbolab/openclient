var BadgeLeaderboardController = class BadgeLeaderboardController extends Component {
  static {
    __name(this, "BadgeLeaderboardController");
  }
  static PAGE_SIZE = BadgeLeaderboardUtil.PAGE_SIZE;
  static DEFAULT_RANK_BORDER_COLOR = 6521514;
  static FIRST_PLACE_RANK_BORDER_COLOR = 13938487;
  static SECOND_PLACE_RANK_BORDER_COLOR = 12632256;
  static THIRD_PLACE_RANK_BORDER_COLOR = 13467442;
  static BASE_SUPPORTED_RARITIES = [
    BadgeRarity.RARE,
    BadgeRarity.VERY_RARE,
    BadgeRarity.MYTHICAL,
    BadgeRarity.LEGENDARY,
    BadgeRarity.UNIQUE,
  ];
  _groupsManager = null;
  _view = null;
  _dataServer = null;
  _currentType = BadgeLeaderboardType.TOTAL_BADGES;
  _currentRarity = -1;
  _currentPage = 0;
  _currentPageData = null;
  constructor(groupsManager, t, r = 0, assetLibraryCollection = null) {
    super(t, r);
    this._groupsManager = groupsManager;
    this._messageEvents ??= [];
    this._dataServer = new BadgeLeaderboardDataServer(this.sendMessage);
  }
  get assets() {
    return this._groupsManager?.assets ?? super.assets;
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (communicationManager) => {
          this._communicationManager = communicationManager;
          this.registerMessageEvents();
        },
        true,
      ),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localizationManager) => {
        this._localizationManager = localizationManager;
      }),
      new ComponentDependency(
        new IIDAvatarRenderManager(),
        (avatarRenderManager) => {
          this._avatarRenderManager = avatarRenderManager;
        },
        false,
      ),
    ]);
  }
  showBadgeLeaderboard(e, t = -1, r = 0) {
    if (this._view == null && this._windowManager != null) {
      this._view = new BadgeLeaderboardView(this, this._windowManager);
    }
    !(this._view == null || this._dataServer == null) &&
      ((this._currentType = this.normalizeType(e, t)),
      (this._currentRarity = this.normalizeRarity(this._currentType, t)),
      (this._currentPage = Math.max(0, r)),
      this.clearVisibleData(),
      this.updateChrome(),
      this._dataServer.requestPage(this._currentType, this._currentRarity, this._currentPage, this.onPageData),
      this._view.show());
  }
  get linkPattern() {
    return BadgeLeaderboardUtil.LINK_PATTERN;
  }
  linkReceived(e) {
    let t = e == null ? [] : e.split("/");
    if (!(t.length === 0 || t[0] !== BadgeLeaderboardUtil.LINK_ID)) {
      this.showBadgeLeaderboard(
        this.getLinkIntValue(t, 1, BadgeLeaderboardUtil.TOTAL_BADGES),
        this.getLinkIntValue(t, 2, BadgeLeaderboardUtil.DEFAULT_RARITY),
        this.getLinkIntValue(t, 3, BadgeLeaderboardUtil.DEFAULT_PAGE),
      );
    }
  }
  hide() {
    this._view?.hide();
  }
  onDropdownOpenClicked() {
    this._view?.openDropdownMenu();
  }
  onDropdownSelectionChanged(event) {
    this.showBadgeLeaderboard(this.getTypeByDropdownIndex(event), this.getRarityByDropdownIndex(event), 0);
  }
  onPreviousPageClicked() {
    if (this._currentPage > 0) {
      this.showBadgeLeaderboard(this._currentType, this._currentRarity, this._currentPage - 1);
    }
  }
  onNextPageClicked() {
    if (
      this._currentPageData != null &&
      (this._currentPage + 1) * BadgeLeaderboardController.PAGE_SIZE < this._currentPageData.totalEntries
    ) {
      this.showBadgeLeaderboard(this._currentType, this._currentRarity, this._currentPage + 1);
    }
  }
  onProfileRegionClicked(event) {
    if (this._currentPageData == null) return;
    let t = null;
    if (event === -1) {
      t = this._currentPageData.ownEntry;
    } else {
      if (event >= 0 && event < this._currentPageData.entries.length) {
        t = this._currentPageData.entries[event] ?? null;
      }
    }
    if (t != null) {
      this._groupsManager?.showExtendedProfile(t.userId);
    }
  }
  avatarImageReady(e) {
    if (!(this.disposed || this._currentPageData == null || !this.currentPageContainsFigure(e))) {
      this.renderEntryFacesForFigure(e);
    }
  }
  dispose() {
    if (!this.disposed) {
      this.clearVisibleData();
      this._view?.dispose();
      this._view = null;
      this._dataServer?.dispose();
      this._dataServer = null;
      if (this._messageEvents != null && this._communicationManager != null)
        for (let e of this._messageEvents) this._communicationManager.removeHabboConnectionMessageEvent(e);
      this._messageEvents = null;
      this._communicationManager = null;
      this._localizationManager = null;
      this._windowManager = null;
      this._avatarRenderManager = null;
      this._groupsManager = null;
      this._currentPageData = null;
      super.dispose();
    }
  }
  registerMessageEvents() {
    if (!(this.disposed || this._communicationManager == null)) {
      if (this._messageEvents == null) {
        this._messageEvents = [];
      }
      !(this._messageEvents.length > 0) &&
        this._messageEvents.push(
          this._communicationManager.addHabboConnectionMessageEvent(
            new BadgeLeaderboardResultMessageEvent((event) => this.onBadgeLeaderboardResult(event)),
          ),
        );
    }
  }
  onBadgeLeaderboardResult = __name((e) => {
    this._dataServer?.onBadgeLeaderboardResult(e.getParser());
  }, "onBadgeLeaderboardResult");
  onPageData = __name((currentPageData) => {
    if (!this.disposed) {
      this._currentPageData = currentPageData;
      this.updateChrome();
      this.renderEntries();
    }
  }, "onPageData");
  updateChrome() {
    if (this._view != null) {
      this._view.setFrameStyle(this.getFrameStyle(this._currentType, this._currentRarity));
      this._view.setDropdownOptions(
        this.getDropdownOptions(),
        this.getDropdownSelectionIndex(this._currentType, this._currentRarity),
      );
      this._view.setTitle(this.getTitleText(this._currentType, this._currentRarity));
      this._view.setInfo(
        this.getHeaderAssetUri(this._currentType, this._currentRarity),
        this.getInfoText(this._currentType, this._currentRarity),
      );
      this._view.setRankTypeExtendedImageYOffset(this.getHeaderAssetYOffset(this._currentType, this._currentRarity));
      this._view.setPagerEnabled(this.canGoPrevious(), this.canGoNext());
    }
  }
  renderEntries() {
    if (this._view == null) return;
    let e = this._currentPageData == null ? [] : this._currentPageData.entries;
    let rowAssetUri = this.getRowAssetUri(this._currentType, this._currentRarity);
    for (let i = 0; i < this._view.entryViews.length; i++) {
      let s = this._view.entryViews[i];
      let o = i < e.length ? (e[i] ?? null) : null;
      if (o == null) {
        this._view.setEntryVisible(i, false);
        this.clearFaceBitmap(s.profileCanvas);
        continue;
      }
      let d = (this._currentPage * BadgeLeaderboardController.PAGE_SIZE + i) % 2 === 0;
      this._view.setEntryVisible(i, true);
      if (s.evenBackground != null) {
        s.evenBackground.visible = d;
      }
      if (s.unevenBackground != null) {
        s.unevenBackground.visible = !d;
      }
      if (s.rankText != null) {
        s.rankText.text = this.getRankText(o.rank);
      }
      if (s.usernameText != null) {
        s.usernameText.text = o.userName;
      }
      if (s.scoreText != null) {
        s.scoreText.text = String(o.score);
      }
      this.applyRankBorderColor(s, o.rank);
      if (s.rankTypeImage != null) {
        s.rankTypeImage.assetUri = rowAssetUri;
      }
    }
    let ownEntry = this._currentPageData?.ownEntry ?? null;
    this._view.setOwnEntryVisible(ownEntry != null);
    if (ownEntry != null && this._view.ownEntryView != null) {
      if (this._view.ownEntryView.rankText != null) {
        this._view.ownEntryView.rankText.text = this.getRankText(ownEntry.rank);
      }
      if (this._view.ownEntryView.usernameText != null) {
        this._view.ownEntryView.usernameText.text = ownEntry.userName;
      }
      if (this._view.ownEntryView.scoreText != null) {
        this._view.ownEntryView.scoreText.text = String(ownEntry.score);
      }
      this.applyRankBorderColor(this._view.ownEntryView, ownEntry.rank);
      if (this._view.ownEntryView.rankTypeImage != null) {
        this._view.ownEntryView.rankTypeImage.assetUri = rowAssetUri;
      }
    } else {
      this.clearFaceBitmap(this._view.ownEntryView?.profileCanvas ?? null);
    }
    this.renderEntryFaces();
    this._view.setPagerEnabled(this.canGoPrevious(), this.canGoNext());
  }
  renderEntryFaces() {
    if (this._view == null) return;
    let e = this._currentPageData == null ? [] : this._currentPageData.entries;
    for (let i = 0; i < this._view.entryViews.length; i++) {
      let r = i < e.length ? (e[i] ?? null) : null;
      this.renderEntryFace(this._view.entryViews[i], r);
    }
    this.renderEntryFace(this._view.ownEntryView, this._currentPageData?.ownEntry ?? null);
  }
  renderEntryFacesForFigure(e) {
    let t = this._currentPageData == null ? [] : this._currentPageData.entries;
    if (this._view == null || e == null) return;
    for (let i = 0; i < this._view.entryViews.length; i++) {
      let s = i < t.length ? (t[i] ?? null) : null;
      if (s != null && s.figureString === e) {
        this.renderEntryFace(this._view.entryViews[i], s);
      }
    }
    let ownEntry = this._currentPageData?.ownEntry ?? null;
    if (ownEntry != null && ownEntry.figureString === e) {
      this.renderEntryFace(this._view.ownEntryView, ownEntry);
    }
  }
  renderEntryFace(badgeLeaderboardEntryView, badgeLeaderboardEntryData) {
    if (
      badgeLeaderboardEntryView == null ||
      (this.clearFaceBitmap(badgeLeaderboardEntryView.profileCanvas),
      badgeLeaderboardEntryData == null ||
        this._avatarRenderManager == null ||
        badgeLeaderboardEntryData.figureString == null ||
        badgeLeaderboardEntryData.figureString.length === 0)
    )
      return;
    let avatarImage = this._avatarRenderManager.createAvatarImage(
      badgeLeaderboardEntryData.figureString,
      AvatarScaleType.LARGE,
      null,
      this,
    );
    if (avatarImage == null) return;
    let a = HabboFaceFocuser.focusUserFace(avatarImage, AvatarSetType.HEAD, 2, 1);
    avatarImage.dispose();
    if (a != null) {
      this.setFaceBitmap(badgeLeaderboardEntryView.profileCanvas, a);
    }
  }
  setFaceBitmap(bitmapWrapperController, bitmapData) {
    this.clearFaceBitmap(bitmapWrapperController);
    if (bitmapWrapperController != null) {
      bitmapWrapperController.bitmap = bitmapData;
      bitmapWrapperController.width = bitmapData.width;
      bitmapWrapperController.height = bitmapData.height;
      bitmapWrapperController.invalidate();
    }
  }
  clearFaceBitmap(bitmapWrapperController) {
    if (bitmapWrapperController != null) {
      if (bitmapWrapperController.bitmap != null) {
        bitmapWrapperController.bitmap.dispose();
        bitmapWrapperController.bitmap = null;
      }
      bitmapWrapperController.invalidate();
    }
  }
  clearVisibleData() {
    this._currentPageData = null;
    if (this._view != null) {
      for (let i = 0; i < this._view.entryViews.length; i++) {
        this._view.setEntryVisible(i, false);
        this.clearFaceBitmap(this._view.entryViews[i].profileCanvas);
      }
      this._view.setOwnEntryVisible(false);
      this.clearFaceBitmap(this._view.ownEntryView?.profileCanvas ?? null);
      this._view.setPagerEnabled(this.canGoPrevious(), false);
    }
  }
  currentPageContainsFigure(e) {
    if (this._currentPageData == null || e == null) return false;
    for (let t of this._currentPageData.entries) if (t != null && t.figureString === e) return true;
    return this._currentPageData.ownEntry?.figureString === e;
  }
  getLinkIntValue(e, t, r) {
    if (e == null || t < 0 || t >= e.length) return r;
    let a = e[t];
    if (a == null || a.length === 0) return r;
    let s = Number(a);
    return Number.isNaN(s) ? r : Math.trunc(s);
  }
  canGoPrevious() {
    return this._currentPage > 0;
  }
  canGoNext() {
    return (
      this._currentPageData != null &&
      (this._currentPage + 1) * BadgeLeaderboardController.PAGE_SIZE < this._currentPageData.totalEntries
    );
  }
  normalizeType(e, t) {
    return e === BadgeLeaderboardType.ACHIEVEMENT_LEVEL ||
      (e === BadgeLeaderboardType.BADGES_BY_RARITY && this.isSupportedRarity(t))
      ? e
      : BadgeLeaderboardType.TOTAL_BADGES;
  }
  normalizeRarity(e, t) {
    return e === BadgeLeaderboardType.BADGES_BY_RARITY ? t : -1;
  }
  isSupportedRarity(e) {
    return this.getSupportedRarities().indexOf(e) >= 0;
  }
  getDropdownOptions() {
    let e = [
      this.localizationManager.getLocalization("badge_leaderboard.option.total_badges"),
      this.localizationManager.getLocalization("badge_leaderboard.option.achievement_level"),
    ];
    for (let t of this.getSupportedRarities())
      e.push(
        this.localizationManager.getLocalizationWithParams(
          "badge_leaderboard.option.rarity",
          "",
          "rarity",
          this.getRarityText(t),
        ),
      );
    return e;
  }
  getDropdownSelectionIndex(e, t) {
    if (e === BadgeLeaderboardType.TOTAL_BADGES) return 0;
    if (e === BadgeLeaderboardType.ACHIEVEMENT_LEVEL) return 1;
    let index = this.getSupportedRarities().indexOf(t);
    return index < 0 ? 0 : index + 2;
  }
  getTypeByDropdownIndex(e) {
    return e <= 0
      ? BadgeLeaderboardType.TOTAL_BADGES
      : e === 1
        ? BadgeLeaderboardType.ACHIEVEMENT_LEVEL
        : BadgeLeaderboardType.BADGES_BY_RARITY;
  }
  getRarityByDropdownIndex(e) {
    return e <= 1 || e > this.getSupportedRarities().length + 1 ? -1 : this.getSupportedRarities()[e - 2];
  }
  getTitleText(e, t) {
    return e === BadgeLeaderboardType.BADGES_BY_RARITY
      ? this.localizationManager.getLocalizationWithParams(
          "badge_leaderboard.title.rarity",
          "",
          "rarity",
          this.getRarityText(t),
        )
      : e === BadgeLeaderboardType.ACHIEVEMENT_LEVEL
        ? this.localizationManager.getLocalization("badge_leaderboard.title.achievement_level")
        : this.localizationManager.getLocalization("badge_leaderboard.title.total_badges");
  }
  getInfoText(e, t) {
    return e === BadgeLeaderboardType.BADGES_BY_RARITY
      ? this.localizationManager.getLocalization(this.getInfoLocalizationKey(t))
      : e === BadgeLeaderboardType.ACHIEVEMENT_LEVEL
        ? this.localizationManager.getLocalization("badge_leaderboard.info.achievement_level")
        : this.localizationManager.getLocalization("badge_leaderboard.info.total_badges");
  }
  getInfoLocalizationKey(e) {
    switch (e) {
      case BadgeRarity.UNCOMMON:
        return "badge_leaderboard.info.rarity.uncommon";
      case BadgeRarity.RARE:
        return "badge_leaderboard.info.rarity.rare";
      case BadgeRarity.VERY_RARE:
        return "badge_leaderboard.info.rarity.epic";
      case BadgeRarity.MYTHICAL:
        return "badge_leaderboard.info.rarity.mythical";
      case BadgeRarity.LEGENDARY:
        return "badge_leaderboard.info.rarity.legendary";
      case BadgeRarity.UNIQUE:
        return "badge_leaderboard.info.rarity.unique";
      default:
        return "badge_leaderboard.info.total_badges";
    }
  }
  getRarityText(e) {
    return this.localizationManager.getLocalization(
      BadgeRarity.getLocalizationKey(e, this.isUncommonBadgeRarityEnabled()),
    );
  }
  getHeaderAssetUri(e, t) {
    return e === BadgeLeaderboardType.BADGES_BY_RARITY
      ? `${this.getRarityAssetBase(t)}_extended`
      : e === BadgeLeaderboardType.ACHIEVEMENT_LEVEL
        ? "badges_emblem_achievement_extended"
        : "badge_rarity_badges_emblem";
  }
  getFrameStyle(e, t) {
    if (e === BadgeLeaderboardType.BADGES_BY_RARITY)
      switch (t) {
        case BadgeRarity.UNCOMMON:
          return BadgeLeaderboardUtil.FRAME_STYLE_UNCOMMON;
        case BadgeRarity.RARE:
          return BadgeLeaderboardUtil.FRAME_STYLE_RARE;
        case BadgeRarity.VERY_RARE:
          return BadgeLeaderboardUtil.FRAME_STYLE_VERY_RARE;
        case BadgeRarity.MYTHICAL:
          return BadgeLeaderboardUtil.FRAME_STYLE_MYTHICAL;
        case BadgeRarity.LEGENDARY:
          return BadgeLeaderboardUtil.FRAME_STYLE_LEGENDARY;
        case BadgeRarity.UNIQUE:
          return BadgeLeaderboardUtil.FRAME_STYLE_UNIQUE;
      }
    return e === BadgeLeaderboardType.ACHIEVEMENT_LEVEL
      ? BadgeLeaderboardUtil.FRAME_STYLE_ACHIEVEMENT_LEVEL
      : BadgeLeaderboardUtil.FRAME_STYLE_TOTAL_BADGES;
  }
  getHeaderAssetYOffset(e, t) {
    return e === BadgeLeaderboardType.TOTAL_BADGES ||
      (e === BadgeLeaderboardType.BADGES_BY_RARITY && t === BadgeRarity.UNCOMMON)
      ? -9
      : e === BadgeLeaderboardType.ACHIEVEMENT_LEVEL
        ? -7
        : 0;
  }
  getRowAssetUri(e, t) {
    return e === BadgeLeaderboardType.BADGES_BY_RARITY
      ? this.getRarityAssetBase(t)
      : e === BadgeLeaderboardType.ACHIEVEMENT_LEVEL
        ? "badges_emblem_achievement"
        : "badge_rarity_badges_emblem";
  }
  getRarityAssetBase(e) {
    switch (e) {
      case BadgeRarity.UNCOMMON:
        return "badge_rarity_badges_emblem_uncommon";
      case BadgeRarity.RARE:
        return "badge_rarity_badges_emblem_rare";
      case BadgeRarity.VERY_RARE:
        return "badge_rarity_badges_emblem_very_rare";
      case BadgeRarity.MYTHICAL:
        return "badge_rarity_badges_emblem_mythical";
      case BadgeRarity.LEGENDARY:
        return "badge_rarity_badges_emblem_legendary";
      case BadgeRarity.UNIQUE:
        return "badge_rarity_badges_emblem_unique";
      default:
        return "badge_rarity_badges_emblem";
    }
  }
  getSupportedRarities() {
    let e = BadgeLeaderboardController.BASE_SUPPORTED_RARITIES.concat();
    if (this.isUncommonBadgeRarityEnabled()) {
      e.unshift(BadgeRarity.UNCOMMON);
    }
    return e;
  }
  isUncommonBadgeRarityEnabled() {
    return this._groupsManager?.getBoolean("badge_rarity.uncommon") ?? false;
  }
  getRankText(e) {
    return e < 0 ? "--" : String(e);
  }
  applyRankBorderColor(badgeLeaderboardEntryView, t) {
    if (badgeLeaderboardEntryView?.rankBorder != null) {
      badgeLeaderboardEntryView.rankBorder.color = this.getRankBorderColor(t);
    }
  }
  getRankBorderColor(e) {
    switch (e) {
      case 1:
        return BadgeLeaderboardController.FIRST_PLACE_RANK_BORDER_COLOR;
      case 2:
        return BadgeLeaderboardController.SECOND_PLACE_RANK_BORDER_COLOR;
      case 3:
        return BadgeLeaderboardController.THIRD_PLACE_RANK_BORDER_COLOR;
      default:
        return BadgeLeaderboardController.DEFAULT_RANK_BORDER_COLOR;
    }
  }
  get localizationManager() {
    if (this._localizationManager == null)
      throw new Error("BadgeLeaderboardController localizationManager is not available.");
    return this._localizationManager;
  }
  sendMessage = __name((e) => {
    this._communicationManager?.connection.send(e);
  }, "sendMessage");
};
