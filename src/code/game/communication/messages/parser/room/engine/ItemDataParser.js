var ItemDataParser = class {
  static {
    __name(this, "ItemDataParser");
  }
  static parseItemData(wrapper) {
    let t = Number.parseInt(wrapper.readString(), 10);
    let r = wrapper.readInteger();
    let a = wrapper.readString();
    let s = wrapper.readString();
    let o = wrapper.readInteger();
    let d = wrapper.readInteger();
    let c = wrapper.readInteger();
    let f = 0;
    if (!Number.isNaN(Number.parseFloat(s))) {
      f = Number.parseInt(s, 10);
    }
    let l;
    if (a.indexOf(":") === 0) {
      l = new ItemMessageData(t, r, false);
      let b = a.split(" ");
      if (b.length >= 3) {
        let _ = String(b[0]);
        let u = String(b[1]);
        let p = String(b[2]);
        if (_.length > 3 && u.length > 2) {
          _ = _.substring(3);
          u = u.substring(2);
          let m = _.split(",");
          if (m.length >= 2) {
            let v = u.split(",");
            if (v.length >= 2) {
              l.wallX = Number.parseInt(m[0] ?? "0", 10);
              l.wallY = Number.parseInt(m[1] ?? "0", 10);
              l.localX = Number.parseInt(v[0] ?? "0", 10);
              l.localY = Number.parseInt(v[1] ?? "0", 10);
              l.dir = p;
              l.data = s;
              l.state = f;
            }
          }
        }
      }
    } else {
      l = new ItemMessageData(t, r, true);
      let b = a.split(" ");
      if (b.length >= 2) {
        let _ = String(b[0]);
        _ = _ === "rightwall" || _ === "frontwall" ? "r" : "l";
        let p = String(b[1]).split(",");
        if (p.length >= 3) {
          l.y = Number.parseFloat(p[0] ?? "0");
          l.z = Number.parseFloat(p[1] ?? "0");
          l.dir = _;
          l.data = s;
          l.state = f;
        }
      }
    }
    l.usagePolicy = d;
    l.ownerId = c;
    l.secondsToExpiration = o;
    return l;
  }
};
