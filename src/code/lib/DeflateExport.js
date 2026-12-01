var DeflateExport = PakoDeflate;
var deflateExport = pakoDeflateBuffer;
var ___5r = pakoDeflateRaw;
var gzipExport = pakoGzip;
var deflateApiConstants = pakoZlibConstants;
var deflateModule = {
  Deflate: DeflateExport,
  deflate: deflateExport,
  deflateRaw: ___5r,
  gzip: gzipExport,
  constants: deflateApiConstants,
};
var FAST_BAD = 16209;
var FAST_TYPE = 16191;
var inflateFast = __name(function (e, t) {
  let r;
  let a;
  let s;
  let o;
  let d;
  let c;
  let f;
  let l;
  let b;
  let _;
  let u;
  let p;
  let m;
  let v;
  let w;
  let I;
  let C;
  let E;
  let R;
  let k;
  let S;
  let G;
  let z;
  let Y;
  let X = e.state;
  r = e.next_in;
  z = e.input;
  a = r + (e.avail_in - 5);
  s = e.next_out;
  Y = e.output;
  o = s - (t - e.avail_out);
  d = s + (e.avail_out - 257);
  c = X.dmax;
  f = X.wsize;
  l = X.whave;
  b = X.wnext;
  _ = X.window;
  u = X.hold;
  p = X.bits;
  m = X.lencode;
  v = X.distcode;
  w = (1 << X.lenbits) - 1;
  I = (1 << X.distbits) - 1;
  e: do {
    if (p < 15) {
      u += z[r++] << p;
      p += 8;
      u += z[r++] << p;
      p += 8;
    }
    C = m[u & w];
    t: for (;;) {
      E = C >>> 24;
      u >>>= E;
      p -= E;
      E = (C >>> 16) & 255;
      if (E === 0) Y[s++] = C & 65535;
      else if (E & 16) {
        R = C & 65535;
        E &= 15;
        if (E) {
          if (p < E) {
            u += z[r++] << p;
            p += 8;
          }
          R += u & ((1 << E) - 1);
          u >>>= E;
          p -= E;
        }
        if (p < 15) {
          u += z[r++] << p;
          p += 8;
          u += z[r++] << p;
          p += 8;
        }
        C = v[u & I];
        r: for (;;) {
          E = C >>> 24;
          u >>>= E;
          p -= E;
          E = (C >>> 16) & 255;
          if (E & 16) {
            k = C & 65535;
            E &= 15;
            if (p < E) {
              u += z[r++] << p;
              p += 8;
              if (p < E) {
                u += z[r++] << p;
                p += 8;
              }
            }
            k += u & ((1 << E) - 1);
            if (k > c) {
              e.msg = "invalid distance too far back";
              X.mode = FAST_BAD;
              break e;
            }
            u >>>= E;
            p -= E;
            E = s - o;
            if (k > E) {
              E = k - E;
              if (E > l && X.sane) {
                e.msg = "invalid distance too far back";
                X.mode = FAST_BAD;
                break e;
              }
              S = 0;
              G = _;
              if (b === 0) {
                S += f - E;
                if (E < R) {
                  R -= E;
                  do Y[s++] = _[S++];
                  while (--E);
                  S = s - k;
                  G = Y;
                }
              } else if (b < E) {
                S += f + b - E;
                E -= b;
                if (E < R) {
                  R -= E;
                  do Y[s++] = _[S++];
                  while (--E);
                  S = 0;
                  if (b < R) {
                    E = b;
                    R -= E;
                    do Y[s++] = _[S++];
                    while (--E);
                    S = s - k;
                    G = Y;
                  }
                }
              } else if (((S += b - E), E < R)) {
                R -= E;
                do Y[s++] = _[S++];
                while (--E);
                S = s - k;
                G = Y;
              }
              for (; R > 2;) {
                Y[s++] = G[S++];
                Y[s++] = G[S++];
                Y[s++] = G[S++];
                R -= 3;
              }
              if (R) {
                Y[s++] = G[S++];
                if (R > 1) {
                  Y[s++] = G[S++];
                }
              }
            } else {
              S = s - k;
              do {
                Y[s++] = Y[S++];
                Y[s++] = Y[S++];
                Y[s++] = Y[S++];
                R -= 3;
              } while (R > 2);
              if (R) {
                Y[s++] = Y[S++];
                if (R > 1) {
                  Y[s++] = Y[S++];
                }
              }
            }
          } else if ((E & 64) === 0) {
            C = v[(C & 65535) + (u & ((1 << E) - 1))];
            continue r;
          } else {
            e.msg = "invalid distance code";
            X.mode = FAST_BAD;
            break e;
          }
          break;
        }
      } else if ((E & 64) === 0) {
        C = m[(C & 65535) + (u & ((1 << E) - 1))];
        continue t;
      } else if (E & 32) {
        X.mode = FAST_TYPE;
        break e;
      } else {
        e.msg = "invalid literal/length code";
        X.mode = FAST_BAD;
        break e;
      }
      break;
    }
  } while (r < a && s < d);
  R = p >> 3;
  r -= R;
  p -= R << 3;
  u &= (1 << p) - 1;
  e.next_in = r;
  e.next_out = s;
  e.avail_in = r < a ? 5 + (a - r) : 5 - (r - a);
  e.avail_out = s < d ? 257 + (d - s) : 257 - (s - d);
  X.hold = u;
  X.bits = p;
}, "inflate_fast");
var MAXBITS = 15;
var ENOUGH_LENS = 852;
var ENOUGH_DISTS = 592;
var CODES = 0;
var LENS = 1;
var DISTS = 2;
var lbase = new Uint16Array([
  3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258, 0,
  0,
]);
var lext = new Uint8Array([
  16, 16, 16, 16, 16, 16, 16, 16, 17, 17, 17, 17, 18, 18, 18, 18, 19, 19, 19, 19, 20, 20, 20, 20, 21, 21, 21, 21, 16,
  72, 78,
]);
var dbase = new Uint16Array([
  1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145,
  8193, 12289, 16385, 24577, 0, 0,
]);
var dext = new Uint8Array([
  16, 16, 16, 16, 17, 17, 18, 18, 19, 19, 20, 20, 21, 21, 22, 22, 23, 23, 24, 24, 25, 25, 26, 26, 27, 27, 28, 28, 29,
  29, 64, 64,
]);
var inflateTable = __name((i, e, t, r, a, s, o, d) => {
  let c = d.bits;
  let f = 0;
  let l = 0;
  let b = 0;
  let _ = 0;
  let u = 0;
  let p = 0;
  let m = 0;
  let v = 0;
  let w = 0;
  let I = 0;
  let C;
  let E;
  let R;
  let k;
  let S;
  let G = null;
  let z;
  let Y = new Uint16Array(MAXBITS + 1);
  let X = new Uint16Array(MAXBITS + 1);
  let ee = null;
  let te;
  let oe;
  let He;
  for (f = 0; f <= MAXBITS; f++) Y[f] = 0;
  for (l = 0; l < r; l++) Y[e[t + l]]++;
  for (u = c, _ = MAXBITS; _ >= 1 && Y[_] === 0; _--);
  if (u > _) {
    u = _;
  }
  if (_ === 0) {
    a[s++] = (1 << 24) | (64 << 16) | 0;
    a[s++] = (1 << 24) | (64 << 16) | 0;
    d.bits = 1;
    return 0;
  }
  for (b = 1; b < _ && Y[b] === 0; b++);
  for (u < b && (u = b), v = 1, f = 1; f <= MAXBITS; f++) if (((v <<= 1), (v -= Y[f]), v < 0)) return -1;
  if (v > 0 && (i === CODES || _ !== 1)) return -1;
  for (X[1] = 0, f = 1; f < MAXBITS; f++) X[f + 1] = X[f] + Y[f];
  for (l = 0; l < r; l++)
    if (e[t + l] !== 0) {
      o[X[e[t + l]]++] = l;
    }
  if (i === CODES) {
    G = ee = o;
    z = 20;
  } else {
    if (i === LENS) {
      G = lbase;
      ee = lext;
      z = 257;
    } else {
      G = dbase;
      ee = dext;
      z = 0;
    }
  }
  I = 0;
  l = 0;
  f = b;
  S = s;
  p = u;
  m = 0;
  R = -1;
  w = 1 << u;
  k = w - 1;
  if ((i === LENS && w > ENOUGH_LENS) || (i === DISTS && w > ENOUGH_DISTS)) return 1;
  for (;;) {
    te = f - m;
    if (o[l] + 1 < z) {
      oe = 0;
      He = o[l];
    } else {
      if (o[l] >= z) {
        oe = ee[o[l] - z];
        He = G[o[l] - z];
      } else {
        oe = 96;
        He = 0;
      }
    }
    C = 1 << (f - m);
    E = 1 << p;
    b = E;
    do {
      E -= C;
      a[S + (I >> m) + E] = (te << 24) | (oe << 16) | He | 0;
    } while (E !== 0);
    for (C = 1 << (f - 1); I & C;) C >>= 1;
    if (C !== 0) {
      I &= C - 1;
      I += C;
    } else {
      I = 0;
    }
    l++;
    if (--Y[f] === 0) {
      if (f === _) break;
      f = e[t + o[l]];
    }
    if (f > u && (I & k) !== R) {
      for (m === 0 && (m = u), S += b, p = f - m, v = 1 << p; p + m < _ && ((v -= Y[p + m]), !(v <= 0));) {
        p++;
        v <<= 1;
      }
      w += 1 << p;
      if ((i === LENS && w > ENOUGH_LENS) || (i === DISTS && w > ENOUGH_DISTS)) return 1;
      R = I & k;
      a[R] = (u << 24) | (p << 16) | (S - s) | 0;
    }
  }
  if (I !== 0) {
    a[S + I] = ((f - m) << 24) | (64 << 16) | 0;
  }
  d.bits = u;
  return 0;
}, "inflate_table");
var inftrees = inflateTable;
var INFLATE_CODES = 0;
var INFLATE_LENS = 1;
var INFLATE_DISTS = 2;
var {
  Z_FINISH: Qst,
  Z_BLOCK: T6t,
  Z_TREES: pde,
  Z_OK: Ry,
  Z_STREAM_END: R6t,
  Z_NEED_DICT: k6t,
  Z_STREAM_ERROR: xu,
  Z_DATA_ERROR: Got,
  Z_MEM_ERROR: zot,
  Z_BUF_ERROR: S6t,
  Z_DEFLATED: Yst,
} = pakoZlibConstants;
var HEAD = 16180;
var FLAGS = 16181;
var TIME = 16182;
var INFLATE_MODE_OS = 16183;
var EXLEN = 16184;
var EXTRA = 16185;
var NAME = 16186;
var COMMENT = 16187;
var HCRC = 16188;
var DICTID = 16189;
var DICT = 16190;
var TYPE = 16191;
var TYPEDO = 16192;
var STORED = 16193;
var COPY_ = 16194;
var COPY = 16195;
var TABLE = 16196;
var LENLENS = 16197;
var CODELENS = 16198;
var LEN_ = 16199;
var LEN = 16200;
var LENEXT = 16201;
var ___ir = 16202;
var DISTEXT = 16203;
var MATCH = 16204;
var LIT = 16205;
var ___Ve = 16206;
var LENGTH = 16207;
var DONE = 16208;
var BAD = 16209;
var MEM = 16210;
var SYNC = 16211;
var INFLATE_ENOUGH_LENS = 852;
var INFLATE_ENOUGH_DISTS = 592;
var INFLATE_MAX_WBITS = 15;
var DEF_WBITS = INFLATE_MAX_WBITS;
var zswap32 = __name(
  (i) => ((i >>> 24) & 255) + ((i >>> 8) & 65280) + ((i & 65280) << 8) + ((i & 255) << 24),
  "zswap32",
);
function InflateState() {
  this.strm = null;
  this.mode = 0;
  this.last = false;
  this.wrap = 0;
  this.havedict = false;
  this.flags = 0;
  this.dmax = 0;
  this.check = 0;
  this.total = 0;
  this.head = null;
  this.wbits = 0;
  this.wsize = 0;
  this.whave = 0;
  this.wnext = 0;
  this.window = null;
  this.hold = 0;
  this.bits = 0;
  this.length = 0;
  this.offset = 0;
  this.extra = 0;
  this.lencode = null;
  this.distcode = null;
  this.lenbits = 0;
  this.distbits = 0;
  this.ncode = 0;
  this.nlen = 0;
  this.ndist = 0;
  this.have = 0;
  this.next = null;
  this.lens = new Uint16Array(320);
  this.work = new Uint16Array(288);
  this.lendyn = null;
  this.distdyn = null;
  this.sane = 0;
  this.back = 0;
  this.was = 0;
}
__name(InflateState, "InflateState");
