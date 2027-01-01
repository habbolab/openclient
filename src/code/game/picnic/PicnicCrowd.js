var PicnicCrowd = class {
  constructor(users, seed, isUserBlocked, getOwnUserId) {
    this._users = users;
    this._seed = seed;
    this._isUserBlocked = isUserBlocked;
    this._getOwnUserId = getOwnUserId;
    this.snapshot();
  }
  static {
    __name(this, "PicnicCrowd");
  }
  _fireworkSlots = [];
  _purchasePending = [];
  _visible = [];
  snapshot() {
    let ownUserId = this._getOwnUserId();
    if (ownUserId !== null && (ownUserId <= 0 || !this._users.getUserData(ownUserId))) return;
    let randomState = this._seed;
    let userIds = [...new Set(this._users.getAllUserIds())]
      .filter((userId) => userId > 0 && this._users.getUserData(userId) != null)
      .sort((first, second) => first - second);
    for (let i = userIds.length - 1; i > 0; i--) {
      randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0;
      let swapIndex = Math.floor((randomState / 4294967296) * (i + 1));
      [userIds[i], userIds[swapIndex]] = [userIds[swapIndex], userIds[i]];
    }
    let usersPerWave =
      userIds.length <= 12 ? 1 : userIds.length <= 24 ? 2 : userIds.length <= 36 ? 3 : userIds.length <= 60 ? 4 : 5;
    let waveCount = Math.ceil(userIds.length / usersPerWave);
    let waveInterval = 25 / Math.max(1, waveCount);
    for (let i = 0; i < waveCount; i++) {
      let waveStart = Math.round((i * userIds.length) / waveCount);
      let waveSize = Math.round(((i + 1) * userIds.length) / waveCount) - waveStart;
      for (let j = 0; j < waveSize; j++) {
        let userId = userIds[waveStart + j];
        let stagger = (i % 2 ? waveSize - 1 - j : j) * Math.min(0.043, waveInterval / 10);
        let slot = {
          id: userId,
          wave: i,
          lane: j,
          columns: waveSize,
          interval: Math.min(3.6, waveInterval),
          at: 32.5 + i * waveInterval + stagger,
          color: colorOrder[(j + i * 3) % colorOrder.length],
        };
        this._fireworkSlots.push(slot);
        let userData = this._users.getUserData(userId);
        if (userData?.figure && !this.blocked(slot)) {
          this._purchasePending.push({ slot, figure: userData.figure, next: 0 });
        }
      }
    }
  }
  prepare(avatarRenderer, showTime) {
    if ((this._fireworkSlots.length || this.snapshot(), !!avatarRenderer))
      for (; this._purchasePending.length;) {
        let entry = this._purchasePending[0];
        if (entry.next > showTime) return;
        this._purchasePending.shift();
        let { slot } = entry;
        if (showTime >= slot.at || this.blocked(slot)) continue;
        if (!entry.container) {
          if (((entry.container = avatarRenderer.createFigureContainer(entry.figure)), !entry.container)) return;
          avatarRenderer.downloadFigure(entry.container, null);
        }
        if (!avatarRenderer.isFigureReady(entry.container)) {
          ((entry.next = showTime + 0.5), this._purchasePending.push(entry));
          return;
        }
        let direction = Math.sign(2 * slot.lane + 1 - slot.columns);
        renderAvatarHead(avatarRenderer, entry.container, 3 + direction, (headImage) => {
          let facePortrait = portrait(headImage, slot.color, true);
          facePortrait.stars.length && (slot.face = facePortrait);
        });
        return;
      }
  }
  get needsRedraw() {
    return this._visible.some((slot) => this.blocked(slot));
  }
  resetVisible() {
    this._visible.length = 0;
  }
  showFace(slot) {
    if (!(!slot.face || this.blocked(slot))) {
      this._visible.push(slot);
      return slot.face;
    }
  }
  blocked(slot) {
    let userData = this._users.getUserData(slot.id);
    return !userData || userData.isBlocked || this._isUserBlocked(slot.id);
  }
};
