var DeflateExport = PakoDeflate;
var deflateExport = pakoDeflateBuffer;
var deflateRawFunction = pakoDeflateRaw;
var gzipExport = pakoGzip;
var deflateApiConstants = pakoZlibConstants;
var deflateModule = {
  Deflate: DeflateExport,
  deflate: deflateExport,
  deflateRaw: deflateRawFunction,
  gzip: gzipExport,
  constants: deflateApiConstants,
};
var FAST_BAD = 16209;
var FAST_TYPE = 16191;
var inflateFast = __name(function (stream, start) {
  let inPos;
  let lastIn;
  let outPos;
  let outStart;
  let outEnd;
  let maxDist;
  let windowSize;
  let windowHave;
  let windowNext;
  let slidingWindow;
  let hold;
  let bits;
  let lenCode;
  let distCode;
  let lenMask;
  let distMask;
  let here;
  let op;
  let len;
  let dist;
  let copyFrom;
  let copySource;
  let input;
  let output;
  let state = stream.state;
  inPos = stream.next_in;
  input = stream.input;
  lastIn = inPos + (stream.avail_in - 5);
  outPos = stream.next_out;
  output = stream.output;
  outStart = outPos - (start - stream.avail_out);
  outEnd = outPos + (stream.avail_out - 257);
  maxDist = state.dmax;
  windowSize = state.wsize;
  windowHave = state.whave;
  windowNext = state.wnext;
  slidingWindow = state.window;
  hold = state.hold;
  bits = state.bits;
  lenCode = state.lencode;
  distCode = state.distcode;
  lenMask = (1 << state.lenbits) - 1;
  distMask = (1 << state.distbits) - 1;
  e: do {
    if (bits < 15) {
      hold += input[inPos++] << bits;
      bits += 8;
      hold += input[inPos++] << bits;
      bits += 8;
    }
    here = lenCode[hold & lenMask];
    t: for (;;) {
      op = here >>> 24;
      hold >>>= op;
      bits -= op;
      op = (here >>> 16) & 255;
      if (op === 0) output[outPos++] = here & 65535;
      else if (op & 16) {
        len = here & 65535;
        op &= 15;
        if (op) {
          if (bits < op) {
            hold += input[inPos++] << bits;
            bits += 8;
          }
          len += hold & ((1 << op) - 1);
          hold >>>= op;
          bits -= op;
        }
        if (bits < 15) {
          hold += input[inPos++] << bits;
          bits += 8;
          hold += input[inPos++] << bits;
          bits += 8;
        }
        here = distCode[hold & distMask];
        r: for (;;) {
          op = here >>> 24;
          hold >>>= op;
          bits -= op;
          op = (here >>> 16) & 255;
          if (op & 16) {
            dist = here & 65535;
            op &= 15;
            if (bits < op) {
              hold += input[inPos++] << bits;
              bits += 8;
              if (bits < op) {
                hold += input[inPos++] << bits;
                bits += 8;
              }
            }
            dist += hold & ((1 << op) - 1);
            if (dist > maxDist) {
              stream.msg = "invalid distance too far back";
              state.mode = FAST_BAD;
              break e;
            }
            hold >>>= op;
            bits -= op;
            op = outPos - outStart;
            if (dist > op) {
              op = dist - op;
              if (op > windowHave && state.sane) {
                stream.msg = "invalid distance too far back";
                state.mode = FAST_BAD;
                break e;
              }
              copyFrom = 0;
              copySource = slidingWindow;
              if (windowNext === 0) {
                copyFrom += windowSize - op;
                if (op < len) {
                  len -= op;
                  do output[outPos++] = slidingWindow[copyFrom++];
                  while (--op);
                  copyFrom = outPos - dist;
                  copySource = output;
                }
              } else if (windowNext < op) {
                copyFrom += windowSize + windowNext - op;
                op -= windowNext;
                if (op < len) {
                  len -= op;
                  do output[outPos++] = slidingWindow[copyFrom++];
                  while (--op);
                  copyFrom = 0;
                  if (windowNext < len) {
                    op = windowNext;
                    len -= op;
                    do output[outPos++] = slidingWindow[copyFrom++];
                    while (--op);
                    copyFrom = outPos - dist;
                    copySource = output;
                  }
                }
              } else if (((copyFrom += windowNext - op), op < len)) {
                len -= op;
                do output[outPos++] = slidingWindow[copyFrom++];
                while (--op);
                copyFrom = outPos - dist;
                copySource = output;
              }
              for (; len > 2;) {
                output[outPos++] = copySource[copyFrom++];
                output[outPos++] = copySource[copyFrom++];
                output[outPos++] = copySource[copyFrom++];
                len -= 3;
              }
              if (len) {
                output[outPos++] = copySource[copyFrom++];
                if (len > 1) {
                  output[outPos++] = copySource[copyFrom++];
                }
              }
            } else {
              copyFrom = outPos - dist;
              do {
                output[outPos++] = output[copyFrom++];
                output[outPos++] = output[copyFrom++];
                output[outPos++] = output[copyFrom++];
                len -= 3;
              } while (len > 2);
              if (len) {
                output[outPos++] = output[copyFrom++];
                if (len > 1) {
                  output[outPos++] = output[copyFrom++];
                }
              }
            }
          } else if ((op & 64) === 0) {
            here = distCode[(here & 65535) + (hold & ((1 << op) - 1))];
            continue r;
          } else {
            stream.msg = "invalid distance code";
            state.mode = FAST_BAD;
            break e;
          }
          break;
        }
      } else if ((op & 64) === 0) {
        here = lenCode[(here & 65535) + (hold & ((1 << op) - 1))];
        continue t;
      } else if (op & 32) {
        state.mode = FAST_TYPE;
        break e;
      } else {
        stream.msg = "invalid literal/length code";
        state.mode = FAST_BAD;
        break e;
      }
      break;
    }
  } while (inPos < lastIn && outPos < outEnd);
  len = bits >> 3;
  inPos -= len;
  bits -= len << 3;
  hold &= (1 << bits) - 1;
  stream.next_in = inPos;
  stream.next_out = outPos;
  stream.avail_in = inPos < lastIn ? 5 + (lastIn - inPos) : 5 - (inPos - lastIn);
  stream.avail_out = outPos < outEnd ? 257 + (outEnd - outPos) : 257 - (outPos - outEnd);
  state.hold = hold;
  state.bits = bits;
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
var inflateTable = __name((codeType, lens, lensIndex, codes, table, tableIndex, work, options) => {
  let bits = options.bits;
  let len = 0;
  let sym = 0;
  let minLen = 0;
  let maxLen = 0;
  let rootBits = 0;
  let currBits = 0;
  let dropBits = 0;
  let left = 0;
  let used = 0;
  let huff = 0;
  let incr;
  let fill;
  let low;
  let mask;
  let nextIndex;
  let base = null;
  let matchSymbol;
  let uint16Array = new Uint16Array(MAXBITS + 1);
  let uint16Array2 = new Uint16Array(MAXBITS + 1);
  let extra = null;
  let hereBits;
  let hereOp;
  let hereVal;
  for (len = 0; len <= MAXBITS; len++) uint16Array[len] = 0;
  for (sym = 0; sym < codes; sym++) uint16Array[lens[lensIndex + sym]]++;
  for (rootBits = bits, maxLen = MAXBITS; maxLen >= 1 && uint16Array[maxLen] === 0; maxLen--);
  if (rootBits > maxLen) {
    rootBits = maxLen;
  }
  if (maxLen === 0) {
    table[tableIndex++] = (1 << 24) | (64 << 16) | 0;
    table[tableIndex++] = (1 << 24) | (64 << 16) | 0;
    options.bits = 1;
    return 0;
  }
  for (minLen = 1; minLen < maxLen && uint16Array[minLen] === 0; minLen++);
  for (rootBits < minLen && (rootBits = minLen), left = 1, len = 1; len <= MAXBITS; len++)
    if (((left <<= 1), (left -= uint16Array[len]), left < 0)) return -1;
  if (left > 0 && (codeType === CODES || maxLen !== 1)) return -1;
  for (uint16Array2[1] = 0, len = 1; len < MAXBITS; len++) uint16Array2[len + 1] = uint16Array2[len] + uint16Array[len];
  for (sym = 0; sym < codes; sym++)
    if (lens[lensIndex + sym] !== 0) {
      work[uint16Array2[lens[lensIndex + sym]]++] = sym;
    }
  if (codeType === CODES) {
    base = extra = work;
    matchSymbol = 20;
  } else {
    if (codeType === LENS) {
      base = lbase;
      extra = lext;
      matchSymbol = 257;
    } else {
      base = dbase;
      extra = dext;
      matchSymbol = 0;
    }
  }
  huff = 0;
  sym = 0;
  len = minLen;
  nextIndex = tableIndex;
  currBits = rootBits;
  dropBits = 0;
  low = -1;
  used = 1 << rootBits;
  mask = used - 1;
  if ((codeType === LENS && used > ENOUGH_LENS) || (codeType === DISTS && used > ENOUGH_DISTS)) return 1;
  for (;;) {
    hereBits = len - dropBits;
    if (work[sym] + 1 < matchSymbol) {
      hereOp = 0;
      hereVal = work[sym];
    } else {
      if (work[sym] >= matchSymbol) {
        hereOp = extra[work[sym] - matchSymbol];
        hereVal = base[work[sym] - matchSymbol];
      } else {
        hereOp = 96;
        hereVal = 0;
      }
    }
    incr = 1 << (len - dropBits);
    fill = 1 << currBits;
    minLen = fill;
    do {
      fill -= incr;
      table[nextIndex + (huff >> dropBits) + fill] = (hereBits << 24) | (hereOp << 16) | hereVal | 0;
    } while (fill !== 0);
    for (incr = 1 << (len - 1); huff & incr;) incr >>= 1;
    if (incr !== 0) {
      huff &= incr - 1;
      huff += incr;
    } else {
      huff = 0;
    }
    sym++;
    if (--uint16Array[len] === 0) {
      if (len === maxLen) break;
      len = lens[lensIndex + work[sym]];
    }
    if (len > rootBits && (huff & mask) !== low) {
      for (
        dropBits === 0 && (dropBits = rootBits), nextIndex += minLen, currBits = len - dropBits, left = 1 << currBits;
        currBits + dropBits < maxLen && ((left -= uint16Array[currBits + dropBits]), !(left <= 0));
      ) {
        currBits++;
        left <<= 1;
      }
      used += 1 << currBits;
      if ((codeType === LENS && used > ENOUGH_LENS) || (codeType === DISTS && used > ENOUGH_DISTS)) return 1;
      low = huff & mask;
      table[low] = (rootBits << 24) | (currBits << 16) | (nextIndex - tableIndex) | 0;
    }
  }
  if (huff !== 0) {
    table[nextIndex + huff] = ((len - dropBits) << 24) | (64 << 16) | 0;
  }
  options.bits = rootBits;
  return 0;
}, "inflate_table");
var inftrees = inflateTable;
var INFLATE_CODES = 0;
var INFLATE_LENS = 1;
var INFLATE_DISTS = 2;
var {
  Z_FINISH: INFLATE_Z_FINISH,
  Z_BLOCK: INFLATE_Z_BLOCK,
  Z_TREES: INFLATE_Z_TREES,
  Z_OK: INFLATE_Z_OK,
  Z_STREAM_END: INFLATE_Z_STREAM_END,
  Z_NEED_DICT: INFLATE_Z_NEED_DICT,
  Z_STREAM_ERROR: INFLATE_Z_STREAM_ERROR,
  Z_DATA_ERROR: INFLATE_Z_DATA_ERROR,
  Z_MEM_ERROR: INFLATE_Z_MEM_ERROR,
  Z_BUF_ERROR: INFLATE_Z_BUF_ERROR,
  Z_DEFLATED: INFLATE_Z_DEFLATED,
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
var DIST = 16202;
var DISTEXT = 16203;
var MATCH = 16204;
var LIT = 16205;
var CHECK = 16206;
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
  (value) => ((value >>> 24) & 255) + ((value >>> 8) & 65280) + ((value & 65280) << 8) + ((value & 255) << 24),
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
