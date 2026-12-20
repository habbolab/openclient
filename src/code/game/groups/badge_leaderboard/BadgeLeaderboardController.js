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
  constructor(groupsManager, context, flags = 0, assetLibraryCollection = null) {
    super(context, flags);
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
  showBadgeLeaderboard(type, rarity = -1, page = 0) {
    if (this._view == null && this._windowManager != null) {
      this._view = new BadgeLeaderboardView(this, this._windowManager);
    }
    !(this._view == null || this._dataServer == null) &&
      ((this._currentType = this.normalizeType(type, rarity)),
      (this._currentRarity = this.normalizeRarity(this._currentType, rarity)),
      (this._currentPage = Math.max(0, page)),
      this.clearVisibleData(),
      this.updateChrome(),
      this._dataServer.requestPage(this._currentType, this._currentRarity, this._currentPage, this.onPageData),
      this._view.show());
  }
  get linkPattern() {
    return BadgeLeaderboardUtil.LINK_PATTERN;
  }
  linkReceived(link) {
    let linkParts = link == null ? [] : link.split("/");
    if (!(linkParts.length === 0 || linkParts[0] !== BadgeLeaderboardUtil.LINK_ID)) {
      this.showBadgeLeaderboard(
        this.getLinkIntValue(linkParts, 1, BadgeLeaderboardUtil.TOTAL_BADGES),
        this.getLinkIntValue(linkParts, 2, BadgeLeaderboardUtil.DEFAULT_RARITY),
        this.getLinkIntValue(linkParts, 3, BadgeLeaderboardUtil.DEFAULT_PAGE),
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
    let entry = null;
    if (event === -1) {
      entry = this._currentPageData.ownEntry;
    } else {
      if (event >= 0 && event < this._currentPageData.entries.length) {
        entry = this._currentPageData.entries[event] ?? null;
      }
    }
    if (entry != null) {
      this._groupsManager?.showExtendedProfile(entry.userId);
    }
  }
  avatarImageReady(figureString) {
    if (!(this.disposed || this._currentPageData == null || !this.currentPageContainsFigure(figureString))) {
      this.renderEntryFacesForFigure(figureString);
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
        for (let messageEvent of this._messageEvents)
          this._communicationManager.removeHabboConnectionMessageEvent(messageEvent);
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
  onBadgeLeaderboardResult = __name((resultEvent) => {
    this._dataServer?.onBadgeLeaderboardResult(resultEvent.getParser());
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
    let entries = this._currentPageData == null ? [] : this._currentPageData.entries;
    let rowAssetUri = this.getRowAssetUri(this._currentType, this._currentRarity);
    for (let i = 0; i < this._view.entryViews.length; i++) {
      let entryView = this._view.entryViews[i];
      let entry = i < entries.length ? (entries[i] ?? null) : null;
      if (entry == null) {
        this._view.setEntryVisible(i, false);
        this.clearFaceBitmap(entryView.profileCanvas);
        continue;
      }
      let isEvenRow = (this._currentPage * BadgeLeaderboardController.PAGE_SIZE + i) % 2 === 0;
      this._view.setEntryVisible(i, true);
      if (entryView.evenBackground != null) {
        entryView.evenBackground.visible = isEvenRow;
      }
      if (entryView.unevenBackground != null) {
        entryView.unevenBackground.visible = !isEvenRow;
      }
      if (entryView.rankText != null) {
        entryView.rankText.text = this.getRankText(entry.rank);
      }
      if (entryView.usernameText != null) {
        entryView.usernameText.text = entry.userName;
      }
      if (entryView.scoreText != null) {
        entryView.scoreText.text = String(entry.score);
      }
      this.applyRankBorderColor(entryView, entry.rank);
      if (entryView.rankTypeImage != null) {
        entryView.rankTypeImage.assetUri = rowAssetUri;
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
    let entries = this._currentPageData == null ? [] : this._currentPageData.entries;
    for (let i = 0; i < this._view.entryViews.length; i++) {
      let entry = i < entries.length ? (entries[i] ?? null) : null;
      this.renderEntryFace(this._view.entryViews[i], entry);
    }
    this.renderEntryFace(this._view.ownEntryView, this._currentPageData?.ownEntry ?? null);
  }
  renderEntryFacesForFigure(figureString) {
    let entries = this._currentPageData == null ? [] : this._currentPageData.entries;
    if (this._view == null || figureString == null) return;
    for (let i = 0; i < this._view.entryViews.length; i++) {
      let entry = i < entries.length ? (entries[i] ?? null) : null;
      if (entry != null && entry.figureString === figureString) {
        this.renderEntryFace(this._view.entryViews[i], entry);
      }
    }
    let ownEntry = this._currentPageData?.ownEntry ?? null;
    if (ownEntry != null && ownEntry.figureString === figureString) {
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
    let faceImage = HabboFaceFocuser.focusUserFace(avatarImage, AvatarSetType.HEAD, 2, 1);
    avatarImage.dispose();
    if (faceImage != null) {
      this.setFaceBitmap(badgeLeaderboardEntryView.profileCanvas, faceImage);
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
  currentPageContainsFigure(figureString) {
    if (this._currentPageData == null || figureString == null) return false;
    for (let entry of this._currentPageData.entries)
      if (entry != null && entry.figureString === figureString) return true;
    return this._currentPageData.ownEntry?.figureString === figureString;
  }
  getLinkIntValue(linkParts, index, defaultValue) {
    if (linkParts == null || index < 0 || index >= linkParts.length) return defaultValue;
    let linkValue = linkParts[index];
    if (linkValue == null || linkValue.length === 0) return defaultValue;
    let value = Number(linkValue);
    return Number.isNaN(value) ? defaultValue : Math.trunc(value);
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
  normalizeType(type, rarity) {
    return type === BadgeLeaderboardType.ACHIEVEMENT_LEVEL ||
      (type === BadgeLeaderboardType.BADGES_BY_RARITY && this.isSupportedRarity(rarity))
      ? type
      : BadgeLeaderboardType.TOTAL_BADGES;
  }
  normalizeRarity(type, rarity) {
    return type === BadgeLeaderboardType.BADGES_BY_RARITY ? rarity : -1;
  }
  isSupportedRarity(rarity) {
    return this.getSupportedRarities().indexOf(rarity) >= 0;
  }
  getDropdownOptions() {
    let options = [
      this.localizationManager.getLocalization("badge_leaderboard.option.total_badges"),
      this.localizationManager.getLocalization("badge_leaderboard.option.achievement_level"),
    ];
    for (let rarity of this.getSupportedRarities())
      options.push(
        this.localizationManager.getLocalizationWithParams(
          "badge_leaderboard.option.rarity",
          "",
          "rarity",
          this.getRarityText(rarity),
        ),
      );
    return options;
  }
  getDropdownSelectionIndex(type, rarity) {
    if (type === BadgeLeaderboardType.TOTAL_BADGES) return 0;
    if (type === BadgeLeaderboardType.ACHIEVEMENT_LEVEL) return 1;
    let index = this.getSupportedRarities().indexOf(rarity);
    return index < 0 ? 0 : index + 2;
  }
  getTypeByDropdownIndex(index) {
    return index <= 0
      ? BadgeLeaderboardType.TOTAL_BADGES
      : index === 1
        ? BadgeLeaderboardType.ACHIEVEMENT_LEVEL
        : BadgeLeaderboardType.BADGES_BY_RARITY;
  }
  getRarityByDropdownIndex(index) {
    return index <= 1 || index > this.getSupportedRarities().length + 1 ? -1 : this.getSupportedRarities()[index - 2];
  }
  getTitleText(type, rarity) {
    return type === BadgeLeaderboardType.BADGES_BY_RARITY
      ? this.localizationManager.getLocalizationWithParams(
          "badge_leaderboard.title.rarity",
          "",
          "rarity",
          this.getRarityText(rarity),
        )
      : type === BadgeLeaderboardType.ACHIEVEMENT_LEVEL
        ? this.localizationManager.getLocalization("badge_leaderboard.title.achievement_level")
        : this.localizationManager.getLocalization("badge_leaderboard.title.total_badges");
  }
  getInfoText(type, rarity) {
    return type === BadgeLeaderboardType.BADGES_BY_RARITY
      ? this.localizationManager.getLocalization(this.getInfoLocalizationKey(rarity))
      : type === BadgeLeaderboardType.ACHIEVEMENT_LEVEL
        ? this.localizationManager.getLocalization("badge_leaderboard.info.achievement_level")
        : this.localizationManager.getLocalization("badge_leaderboard.info.total_badges");
  }
  getInfoLocalizationKey(rarity) {
    switch (rarity) {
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
  getRarityText(rarity) {
    return this.localizationManager.getLocalization(
      BadgeRarity.getLocalizationKey(rarity, this.isUncommonBadgeRarityEnabled()),
    );
  }
  getHeaderAssetUri(type, rarity) {
    return type === BadgeLeaderboardType.BADGES_BY_RARITY
      ? `${this.getRarityAssetBase(rarity)}_extended`
      : type === BadgeLeaderboardType.ACHIEVEMENT_LEVEL
        ? "badges_emblem_achievement_extended"
        : "badge_rarity_badges_emblem";
  }
  getFrameStyle(type, rarity) {
    if (type === BadgeLeaderboardType.BADGES_BY_RARITY)
      switch (rarity) {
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
    return type === BadgeLeaderboardType.ACHIEVEMENT_LEVEL
      ? BadgeLeaderboardUtil.FRAME_STYLE_ACHIEVEMENT_LEVEL
      : BadgeLeaderboardUtil.FRAME_STYLE_TOTAL_BADGES;
  }
  getHeaderAssetYOffset(type, rarity) {
    return type === BadgeLeaderboardType.TOTAL_BADGES ||
      (type === BadgeLeaderboardType.BADGES_BY_RARITY && rarity === BadgeRarity.UNCOMMON)
      ? -9
      : type === BadgeLeaderboardType.ACHIEVEMENT_LEVEL
        ? -7
        : 0;
  }
  getRowAssetUri(type, rarity) {
    return type === BadgeLeaderboardType.BADGES_BY_RARITY
      ? this.getRarityAssetBase(rarity)
      : type === BadgeLeaderboardType.ACHIEVEMENT_LEVEL
        ? "badges_emblem_achievement"
        : "badge_rarity_badges_emblem";
  }
  getRarityAssetBase(rarity) {
    switch (rarity) {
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
    let rarities = BadgeLeaderboardController.BASE_SUPPORTED_RARITIES.concat();
    if (this.isUncommonBadgeRarityEnabled()) {
      rarities.unshift(BadgeRarity.UNCOMMON);
    }
    return rarities;
  }
  isUncommonBadgeRarityEnabled() {
    return this._groupsManager?.getBoolean("badge_rarity.uncommon") ?? false;
  }
  getRankText(rank) {
    return rank < 0 ? "--" : String(rank);
  }
  applyRankBorderColor(badgeLeaderboardEntryView, rank) {
    if (badgeLeaderboardEntryView?.rankBorder != null) {
      badgeLeaderboardEntryView.rankBorder.color = this.getRankBorderColor(rank);
    }
  }
  getRankBorderColor(rank) {
    switch (rank) {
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
  sendMessage = __name((message) => {
    this._communicationManager?.connection.send(message);
  }, "sendMessage");
};
