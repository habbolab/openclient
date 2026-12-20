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
  static requestExtraDataUrl(furnitureExternalImageVisualization) {
    this.getInstance().inputVisualizationQueue.push(furnitureExternalImageVisualization);
  }
  static furnitureDisposed(furnitureExternalImageVisualization) {
    this.getInstance().removeFurniFromManager(furnitureExternalImageVisualization);
  }
  static getInstance() {
    if (this._instance == null) {
      this._instance = new ExtraDataManager();
    }
    return this._instance;
  }
  removeFurniFromManager(furnitureExternalImageVisualization) {
    let index = this.inputVisualizationQueue.indexOf(furnitureExternalImageVisualization);
    if (index !== -1) {
      this.inputVisualizationQueue.splice(index, 1);
    }
    let outputIndex = this.outputVisualizationQueue.indexOf(furnitureExternalImageVisualization);
    if (outputIndex !== -1) {
      this.outputVisualizationQueue.splice(outputIndex, 1);
    }
  }
  async handleBatch() {
    if (this.inputVisualizationQueue.length === 0) return;
    let extraDataUrl = "";
    let externalImageUUIDs = [];
    for (let i = 0; i < ExtraDataManager.BATCH_MAX_QUERY_AMOUNT && this.inputVisualizationQueue.length > 0; i++) {
      let visualization = this.inputVisualizationQueue.shift();
      if (visualization == null) continue;
      let externalImageUUID = visualization.getExternalImageUUID();
      if (externalImageUUID.length !== 0) {
        externalImageUUIDs.push(externalImageUUID);
        extraDataUrl = visualization.getExtraDataUrl();
        this.outputVisualizationQueue.push(visualization);
      }
    }
    if (!(externalImageUUIDs.length === 0 || extraDataUrl.length === 0))
      try {
        let response = await fetch(extraDataUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(externalImageUUIDs),
        });
        if (!response.ok) throw new Error(`Failed with HTTP ${response.status}`);
        this.processExtraDataResponse(await response.text());
      } catch {}
  }
  processExtraDataResponse(responseText) {
    if (responseText.length !== 0)
      try {
        let entries = JSON.parse(responseText);
        for (let entry of entries) {
          let entryId = typeof entry.id == "string" ? entry.id : null;
          if (entryId != null)
            for (let visualization of [...this.outputVisualizationQueue])
              if (visualization.getExternalImageUUID() === entryId) {
                if (entry.status === ExtraDataManager.STATUS_REJECTED) {
                  visualization.onUrlFromExtraDataService(ExtraDataManager.STATUS_REJECTED);
                } else {
                  visualization.onUrlFromExtraDataService(typeof entry.url == "string" ? entry.url : "");
                }
                this.removeFurniFromManager(visualization);
              }
        }
      } catch {}
  }
};
