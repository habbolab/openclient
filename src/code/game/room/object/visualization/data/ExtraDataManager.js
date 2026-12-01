var ExtraDataManager = class ExtraDataManager {
  static {
    __name(this, "ExtraDataManager");
  }
  static STATUS_REJECTED = "REJECTED";
  static BATCH_MAX_QUERY_AMOUNT = 50;
  static _instance = null;
  inputVisualizationQueue = [];
  outputVisualizationQueue = [];
  constructor() {
    setInterval(() => {
      this.handleBatch();
    }, 200);
  }
  static requestExtraDataUrl(e) {
    this.getInstance().inputVisualizationQueue.push(e);
  }
  static furnitureDisposed(e) {
    this.getInstance().removeFurniFromManager(e);
  }
  static getInstance() {
    if (this._instance == null) {
      this._instance = new ExtraDataManager();
    }
    return this._instance;
  }
  removeFurniFromManager(e) {
    let t = this.inputVisualizationQueue.indexOf(e);
    if (t !== -1) {
      this.inputVisualizationQueue.splice(t, 1);
    }
    let r = this.outputVisualizationQueue.indexOf(e);
    if (r !== -1) {
      this.outputVisualizationQueue.splice(r, 1);
    }
  }
  async handleBatch() {
    if (this.inputVisualizationQueue.length === 0) return;
    let e = "";
    let t = [];
    for (let r = 0; r < ExtraDataManager.BATCH_MAX_QUERY_AMOUNT && this.inputVisualizationQueue.length > 0; r++) {
      let a = this.inputVisualizationQueue.shift();
      if (a == null) continue;
      let s = a.getExternalImageUUID();
      if (s.length !== 0) {
        t.push(s);
        e = a.getExtraDataUrl();
        this.outputVisualizationQueue.push(a);
      }
    }
    if (!(t.length === 0 || e.length === 0))
      try {
        let r = await fetch(e, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(t),
        });
        if (!r.ok) throw new Error(`Failed with HTTP ${r.status}`);
        this.processExtraDataResponse(await r.text());
      } catch {}
  }
  processExtraDataResponse(e) {
    if (e.length !== 0)
      try {
        let t = JSON.parse(e);
        for (let r of t) {
          let a = typeof r.id == "string" ? r.id : null;
          if (a != null)
            for (let s of [...this.outputVisualizationQueue])
              if (s.getExternalImageUUID() === a) {
                if (r.status === ExtraDataManager.STATUS_REJECTED) {
                  s.onUrlFromExtraDataService(ExtraDataManager.STATUS_REJECTED);
                } else {
                  s.onUrlFromExtraDataService(typeof r.url == "string" ? r.url : "");
                }
                this.removeFurniFromManager(s);
              }
        }
      } catch {}
  }
};
