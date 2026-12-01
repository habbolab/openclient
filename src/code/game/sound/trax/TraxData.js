var TraxData = class {
  static {
    __name(this, "TraxData");
  }
  _channels = [];
  _metaData = new HabboMap();
  constructor(e) {
    let t = e.split(":");
    let r = String(t[t.length - 1] ?? "");
    let a;
    if (r.indexOf("meta") !== -1) {
      let s = r.split(";");
      for (let o of s) {
        let [d = "", c = ""] = String(o).split(",");
        this._metaData.add(d, c);
      }
      a = t.slice(0, t.length - 1);
    } else a = t;
    for (let s = 0; s < a.length / 2; s++) {
      let o = a[s * 2]?.toString() ?? "";
      if (o.length === 0) continue;
      let d = Number.parseInt(o, 10);
      let c = (a[s * 2 + 1]?.toString() ?? "").split(";");
      let f = new TraxChannel(d);
      for (let l of c) {
        let b = l.toString().split(",");
        if (b.length !== 2) return;
        let _ = Number.parseInt(b[0] ?? "0", 10);
        let u = Number.parseInt(b[1] ?? "0", 10);
        f.addChannelItem(new TraxChannelItem(_, u));
      }
      this._channels.push(f);
    }
  }
  get channels() {
    return this._channels;
  }
  getSampleIds() {
    let e = [];
    for (let t of this._channels)
      for (let r = 0; r < t.itemCount; r++) {
        let a = t.getItem(r);
        if (a != null && !e.includes(a.id)) {
          e.push(a.id);
        }
      }
    return e;
  }
  get hasMetaData() {
    return this._metaData.getValue("meta") != null;
  }
  get metaCutMode() {
    return this._metaData.getValue("c") === "1";
  }
  get metaTempo() {
    return Number(this._metaData.getValue("t") ?? 0);
  }
};
