var SynchronizedGameArena = class {
  static {
    __name(this, "SynchronizedGameArena");
  }
  _gameEngine = null;
  _turnEventQueues = null;
  _turn = 0;
  _subturn = 0;
  _checksumTurnInterval = 1;
  _currentStage = null;
  _extension = null;
  _checkSums = null;
  _disposed = false;
  _skipStageSubturn = false;
  _numberOfTeams = 0;
  _teamScores = [];
  dispose() {
    this._disposed = true;
    this._gameEngine = null;
    this._turnEventQueues = null;
    this._currentStage = null;
    this._extension?.dispose();
    this._extension = null;
    this._checkSums = null;
  }
  get disposed() {
    return this._disposed;
  }
  initialize(gameEngine, numberOfTeams) {
    this._gameEngine = gameEngine;
    this._currentStage = new SnowWarGameStage();
    this._checkSums = new HabboMap();
    this._turnEventQueues = [];
    this._numberOfTeams = numberOfTeams;
    this._turn = 0;
    this._subturn = 0;
    this._turnEventQueues[this._turn] = this.createEmptyEventQueue();
    this._checkSums = new HabboMap();
    this.resetTeamScores();
  }
  get gameEngine() {
    return this._gameEngine;
  }
  pulse() {
    this.gamePulse();
  }
  gamePulse() {
    let currentStage = this.getCurrentStage();
    let t = this._turnEventQueues?.[this._turn];
    if (t != null) {
      let r = t[this._subturn] ?? [];
      for (; r.length > 0;) (r.shift() ?? null)?.apply(currentStage);
    }
    if (!this._skipStageSubturn) {
      currentStage.subturn();
    }
    if (this._subturn >= this.getNumberOfSubTurns() - 1) {
      if (this._turn % this._checksumTurnInterval === 0) {
        this._checkSums?.setProperty(this._turn, this.getCurrentStage().calculateChecksum(this._turn));
      }
      this._turn++;
      this._skipStageSubturn = false;
    }
    this._subturn++;
    if (this._subturn >= this.getNumberOfSubTurns()) {
      this._subturn = 0;
    }
  }
  addGameEvent(e, t, synchronizedGameEvent) {
    if (this._turnEventQueues == null) return;
    let a = this._turnEventQueues[e];
    if (a == null) {
      a = this.createEmptyEventQueue();
      this._turnEventQueues[e] = a;
    }
    a[t].push(synchronizedGameEvent);
  }
  getNumberOfSubTurns() {
    return this.getExtension().getNumberOfSubTurns();
  }
  getTurnNumber() {
    return this._turn;
  }
  get subturn() {
    return this._subturn;
  }
  getCurrentStage() {
    return this._currentStage;
  }
  getExtension() {
    return this._extension;
  }
  setExtension(extension) {
    this._extension = extension;
    extension.gameArena = this;
  }
  getCheckSum(e) {
    return this._checkSums?.getValue(e);
  }
  seekToTurn(turn, t) {
    this._turn = turn;
    this._subturn = 0;
    this._checkSums?.setProperty(turn, t);
    this._turnEventQueues = [];
    this._turnEventQueues[this._turn] = this.createEmptyEventQueue();
    this._skipStageSubturn = true;
  }
  createEmptyEventQueue() {
    let e = [];
    for (let i = 0; i < this.getNumberOfSubTurns(); i++) e[i] = [];
    return e;
  }
  get teamCount() {
    return this._numberOfTeams;
  }
  resetTeamScores() {
    this._teamScores = [];
    for (let i = 0; i < this._numberOfTeams; i++) this._teamScores[i] = 0;
  }
  addTeamScore(e, t) {
    if (e > 0 && e <= this._numberOfTeams) {
      this._teamScores[e - 1] += t;
    }
  }
  getTeamScores() {
    return this._teamScores;
  }
};
