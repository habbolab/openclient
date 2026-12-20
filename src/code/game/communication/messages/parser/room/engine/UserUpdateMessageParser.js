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
  parse(wrapper) {
    if (!wrapper) return false;
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let a = wrapper.readInteger();
      let s = wrapper.readInteger();
      let o = wrapper.readInteger();
      let d = Number(wrapper.readString());
      let c = 0;
      let f = wrapper.readInteger();
      let l = wrapper.readInteger();
      let b = wrapper.readInteger();
      let _ = wrapper.readString();
      let u = wrapper.readInteger();
      let p = false;
      let m = (f % 8) * 45;
      let v = (l % 8) * 45;
      let w = [];
      let I = 0;
      let C = 0;
      let W = 0;
      let T = false;
      let k = false;
      for (let S of _.split("/")) {
        let V = S.split(" ");
        let z = String(V[0] ?? "");
        let X = "";
        if (z !== "") {
          if (z === "wf") {
            k = true;
          }
          if (V.length >= 2)
            switch (((X = String(V[1] ?? "")), z)) {
              case "mv": {
                let Y = X.split(",");
                if (Y.length >= 3) {
                  I = Number.parseInt(Y[0] ?? "0", 10);
                  C = Number.parseInt(Y[1] ?? "0", 10);
                  W = Number(Y[2] ?? "0");
                  T = true;
                }
                break;
              }
              case "sit":
                c = Number(X);
                if (V.length >= 3) {
                  p = V[2] === "1";
                }
                break;
              case "lay":
                c = Math.abs(Number(X));
                break;
            }
          w.push(new AvatarActionMessageData(z, X));
        }
      }
      this._users.push(new UserUpdateMessageData(a, s, o, d, c, v, m, I, C, W, T, p, w, k, b, u));
    }
    return true;
  }
};
