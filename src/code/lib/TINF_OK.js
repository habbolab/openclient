if (!String.prototype.codePointAt) {
  (function () {
    var i = (function () {
      try {
        var t = {};
        var r = Object.defineProperty;
        var a = r(t, t, t) && r;
      } catch {}
      return a;
    })();
    var e = __name(function (t) {
      if (this == null) throw TypeError();
      var r = String(this);
      var a = r.length;
      var s = t ? Number(t) : 0;
      if (s != s) {
        s = 0;
      }
      if (!(s < 0 || s >= a)) {
        var o = r.charCodeAt(s);
        var d;
        return o >= 55296 && o <= 56319 && a > s + 1 && ((d = r.charCodeAt(s + 1)), d >= 56320 && d <= 57343)
          ? (o - 55296) * 1024 + d - 56320 + 65536
          : o;
      }
    }, "codePointAt");
    if (i) {
      i(String.prototype, "codePointAt", { value: e, configurable: true, writable: true });
    } else {
      String.prototype.codePointAt = e;
    }
  })();
}
var TINF_OK = 0;
var TINF_DATA_ERROR = -3;
function Tree() {
  this.table = new Uint16Array(16);
  this.trans = new Uint16Array(288);
}
__name(Tree, "Tree");
function Data(i, e) {
  this.source = i;
  this.sourceIndex = 0;
  this.tag = 0;
  this.bitcount = 0;
  this.dest = e;
  this.destLen = 0;
  this.ltree = new Tree();
  this.dtree = new Tree();
}
__name(Data, "Data");
