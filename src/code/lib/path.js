function assertPath(i) {
  if (typeof i != "string") throw new TypeError(`Path must be a string. Received ${JSON.stringify(i)}`);
}
function removeUrlParams(i) {
  return i.split("?")[0].split("#")[0];
}
function escapeRegExp(i) {
  return i.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function replaceAll(i, e, t) {
  return i.replace(new RegExp(escapeRegExp(e), "g"), t);
}
function normalizeStringPosix(i, e) {
  let t = "";
  let r = 0;
  let a = -1;
  let s = 0;
  let o = -1;
  for (let d = 0; d <= i.length; ++d) {
    if (d < i.length) o = i.charCodeAt(d);
    else {
      if (o === 47) break;
      o = 47;
    }
    if (o === 47) {
      if (!(a === d - 1 || s === 1))
        if (a !== d - 1 && s === 2) {
          if (t.length < 2 || r !== 2 || t.charCodeAt(t.length - 1) !== 46 || t.charCodeAt(t.length - 2) !== 46) {
            if (t.length > 2) {
              let c = t.lastIndexOf("/");
              if (c !== t.length - 1) {
                if (c === -1) {
                  t = "";
                  r = 0;
                } else {
                  t = t.slice(0, c);
                  r = t.length - 1 - t.lastIndexOf("/");
                }
                a = d;
                s = 0;
                continue;
              }
            } else if (t.length === 2 || t.length === 1) {
              t = "";
              r = 0;
              a = d;
              s = 0;
              continue;
            }
          }
          if (e) {
            if (t.length > 0) {
              t += "/..";
            } else {
              t = "..";
            }
            r = 2;
          }
        } else {
          if (t.length > 0) {
            t += `/${i.slice(a + 1, d)}`;
          } else {
            t = i.slice(a + 1, d);
          }
          r = d - a - 1;
        }
      a = d;
      s = 0;
    } else if (o === 46 && s !== -1) {
      ++s;
    } else {
      s = -1;
    }
  }
  return t;
}
var path;
var initPath = __esm(() => {
  "use strict";

  initDOMAdapter();
  __name(assertPath, "assertPath");
  __name(removeUrlParams, "removeUrlParams");
  __name(escapeRegExp, "escapeRegExp");
  __name(replaceAll, "replaceAll");
  __name(normalizeStringPosix, "normalizeStringPosix");
  path = {
    toPosix(i) {
      return replaceAll(i, "\\", "/");
    },
    isUrl(i) {
      return /^https?:/.test(this.toPosix(i));
    },
    isDataUrl(i) {
      return /^data:([a-z]+\/[a-z0-9-+.]+(;[a-z0-9-.!#$%*+.{}|~`]+=[a-z0-9-.!#$%*+.{}()_|~`]+)*)?(;base64)?,([a-z0-9!$&',()*+;=\-._~:@\/?%\s<>]*?)$/i.test(
        i,
      );
    },
    isBlobUrl(i) {
      return i.startsWith("blob:");
    },
    hasProtocol(i) {
      return /^[^/:]+:/.test(this.toPosix(i));
    },
    getProtocol(i) {
      assertPath(i);
      i = this.toPosix(i);
      let e = /^file:\/\/\//.exec(i);
      if (e) return e[0];
      let t = /^[^/:]+:\/{0,2}/.exec(i);
      return t ? t[0] : "";
    },
    toAbsolute(i, e, t) {
      assertPath(i);
      if (this.isDataUrl(i) || this.isBlobUrl(i)) return i;
      let r = removeUrlParams(this.toPosix(e ?? DOMAdapter.get().getBaseUrl()));
      let a = removeUrlParams(this.toPosix(t ?? this.rootname(r)));
      i = this.toPosix(i);
      return i.startsWith("/") ? path.join(a, i.slice(1)) : this.isAbsolute(i) ? i : this.join(r, i);
    },
    normalize(i) {
      assertPath(i);
      if (i.length === 0) return ".";
      if (this.isDataUrl(i) || this.isBlobUrl(i)) return i;
      i = this.toPosix(i);
      let e = "";
      let t = i.startsWith("/");
      if (this.hasProtocol(i)) {
        e = this.rootname(i);
        i = i.slice(e.length);
      }
      let r = i.endsWith("/");
      i = normalizeStringPosix(i, false);
      if (i.length > 0 && r) {
        i += "/";
      }
      return t ? `/${i}` : e + i;
    },
    isAbsolute(i) {
      assertPath(i);
      i = this.toPosix(i);
      return this.hasProtocol(i) ? true : i.startsWith("/");
    },
    join(...i) {
      if (i.length === 0) return ".";
      let e;
      for (let t = 0; t < i.length; ++t) {
        let r = i[t];
        assertPath(r);
        if (r.length > 0)
          if (e === void 0) e = r;
          else {
            let a = i[t - 1] ?? "";
            if (this.joinExtensions.includes(this.extname(a).toLowerCase())) {
              e += `/../${r}`;
            } else {
              e += `/${r}`;
            }
          }
      }
      return e === void 0 ? "." : this.normalize(e);
    },
    dirname(i) {
      assertPath(i);
      if (i.length === 0) return ".";
      i = this.toPosix(i);
      let e = i.charCodeAt(0);
      let t = e === 47;
      let r = -1;
      let a = true;
      let protocol = this.getProtocol(i);
      let o = i;
      i = i.slice(protocol.length);
      for (let d = i.length - 1; d >= 1; --d)
        if (((e = i.charCodeAt(d)), e === 47)) {
          if (!a) {
            r = d;
            break;
          }
        } else a = false;
      return r === -1
        ? t
          ? "/"
          : this.isUrl(o)
            ? protocol + i
            : protocol
        : t && r === 1
          ? "//"
          : protocol + i.slice(0, r);
    },
    rootname(i) {
      assertPath(i);
      i = this.toPosix(i);
      let e = "";
      if (i.startsWith("/")) {
        e = "/";
      } else {
        e = this.getProtocol(i);
      }
      if (this.isUrl(i)) {
        let index = i.indexOf("/", e.length);
        if (index !== -1) {
          e = i.slice(0, index);
        } else {
          e = i;
        }
        if (!e.endsWith("/")) {
          e += "/";
        }
      }
      return e;
    },
    basename(i, e) {
      assertPath(i);
      if (e) {
        assertPath(e);
      }
      i = removeUrlParams(this.toPosix(i));
      let t = 0;
      let r = -1;
      let a = true;
      let s;
      if (e !== void 0 && e.length > 0 && e.length <= i.length) {
        if (e.length === i.length && e === i) return "";
        let o = e.length - 1;
        let d = -1;
        for (s = i.length - 1; s >= 0; --s) {
          let c = i.charCodeAt(s);
          if (c === 47) {
            if (!a) {
              t = s + 1;
              break;
            }
          } else {
            if (d === -1) {
              a = false;
              d = s + 1;
            }
            if (o >= 0) {
              if (c === e.charCodeAt(o)) {
                if (--o === -1) {
                  r = s;
                }
              } else {
                o = -1;
                r = d;
              }
            }
          }
        }
        if (t === r) {
          r = d;
        } else {
          if (r === -1) {
            r = i.length;
          }
        }
        return i.slice(t, r);
      }
      for (s = i.length - 1; s >= 0; --s)
        if (i.charCodeAt(s) === 47) {
          if (!a) {
            t = s + 1;
            break;
          }
        } else if (r === -1) {
          a = false;
          r = s + 1;
        }
      return r === -1 ? "" : i.slice(t, r);
    },
    extname(i) {
      assertPath(i);
      i = removeUrlParams(this.toPosix(i));
      let e = -1;
      let t = 0;
      let r = -1;
      let a = true;
      let s = 0;
      for (let o = i.length - 1; o >= 0; --o) {
        let d = i.charCodeAt(o);
        if (d === 47) {
          if (!a) {
            t = o + 1;
            break;
          }
          continue;
        }
        if (r === -1) {
          a = false;
          r = o + 1;
        }
        if (d === 46) {
          if (e === -1) {
            e = o;
          } else {
            if (s !== 1) {
              s = 1;
            }
          }
        } else {
          if (e !== -1) {
            s = -1;
          }
        }
      }
      return e === -1 || r === -1 || s === 0 || (s === 1 && e === r - 1 && e === t + 1) ? "" : i.slice(e, r);
    },
    parse(i) {
      assertPath(i);
      let e = { root: "", dir: "", base: "", ext: "", name: "" };
      if (i.length === 0) return e;
      i = removeUrlParams(this.toPosix(i));
      let t = i.charCodeAt(0);
      let r = this.isAbsolute(i);
      let a;
      let s = "";
      e.root = this.rootname(i);
      if (r || this.hasProtocol(i)) {
        a = 1;
      } else {
        a = 0;
      }
      let o = -1;
      let d = 0;
      let c = -1;
      let f = true;
      let l = i.length - 1;
      let b = 0;
      for (; l >= a; --l) {
        t = i.charCodeAt(l);
        if (t === 47) {
          if (!f) {
            d = l + 1;
            break;
          }
          continue;
        }
        if (c === -1) {
          f = false;
          c = l + 1;
        }
        if (t === 46) {
          if (o === -1) {
            o = l;
          } else {
            if (b !== 1) {
              b = 1;
            }
          }
        } else {
          if (o !== -1) {
            b = -1;
          }
        }
      }
      if (o === -1 || c === -1 || b === 0 || (b === 1 && o === c - 1 && o === d + 1)) {
        if (c !== -1) {
          if (d === 0 && r) {
            e.base = e.name = i.slice(1, c);
          } else {
            e.base = e.name = i.slice(d, c);
          }
        }
      } else {
        if (d === 0 && r) {
          e.name = i.slice(1, o);
          e.base = i.slice(1, c);
        } else {
          e.name = i.slice(d, o);
          e.base = i.slice(d, c);
        }
        e.ext = i.slice(o, c);
      }
      e.dir = this.dirname(i);
      if (s) {
        e.dir = s + e.dir;
      }
      return e;
    },
    sep: "/",
    delimiter: ":",
    joinExtensions: [".html"],
  };
});
