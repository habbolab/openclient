var UserUpdateMessageParser = class {
  static {
    __name(this, "UserUpdateMessageParser");
  }
  _users = [];
  get userUpdateCount() {
    return this._users.length;
  }
  flush() {
    this._users = [];
    return true;
  }
  getUserUpdateData(e) {
    return e < 0 || e >= this.userUpdateCount ? null : (this._users[e] ?? null);
  }
  parse(e) {
    if (!e) return false;
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readInteger();
      let s = e.readInteger();
      let o = e.readInteger();
      let d = Number(e.readString());
      let c = 0;
      let f = e.readInteger();
      let l = e.readInteger();
      let b = e.readInteger();
      let _ = e.readString();
      e.readInteger();
      let u = false;
      let p = (f % 8) * 45;
      let m = (l % 8) * 45;
      let v = [];
      let w = 0;
      let I = 0;
      let C = 0;
      let E = false;
      let R = false;
      for (let k of _.split("/")) {
        let S = k.split(" ");
        let G = String(S[0] ?? "");
        let z = "";
        if (G !== "") {
          if (G === "wf") {
            R = true;
          }
          if (S.length >= 2)
            switch (((z = String(S[1] ?? "")), G)) {
              case "mv": {
                let Y = z.split(",");
                if (Y.length >= 3) {
                  w = Number.parseInt(Y[0] ?? "0", 10);
                  I = Number.parseInt(Y[1] ?? "0", 10);
                  C = Number(Y[2] ?? "0");
                  E = true;
                }
                break;
              }
              case "sit":
                c = Number(z);
                if (S.length >= 3) {
                  u = S[2] === "1";
                }
                break;
              case "lay":
                c = Math.abs(Number(z));
                break;
            }
          v.push(new AvatarActionMessageData(G, z));
        }
      }
      this._users.push(new UserUpdateMessageData(a, s, o, d, c, m, p, w, I, C, E, u, v, R, b));
    }
    return true;
  }
};
