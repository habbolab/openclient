function earcut(data, holeIndices, dim = 2) {
  let hasHoles = holeIndices && holeIndices.length;
  let outerLen = hasHoles ? holeIndices[0] * dim : data.length;
  let outerNode = linkedList(data, 0, outerLen, dim, true);
  let triangles = [];
  if (!outerNode || outerNode.next === outerNode.prev) return triangles;
  let minX;
  let minY;
  let invSize;
  if (hasHoles) {
    outerNode = eliminateHoles(data, holeIndices, outerNode, dim);
  }
  if (data.length > 80 * dim) {
    minX = data[0];
    minY = data[1];
    let maxX = minX;
    let maxY = minY;
    for (let offset = dim; offset < outerLen; offset += dim) {
      let x = data[offset];
      let y = data[offset + 1];
      if (x < minX) {
        minX = x;
      }
      if (y < minY) {
        minY = y;
      }
      if (x > maxX) {
        maxX = x;
      }
      if (y > maxY) {
        maxY = y;
      }
    }
    invSize = Math.max(maxX - minX, maxY - minY);
    invSize = invSize !== 0 ? 32767 / invSize : 0;
  }
  earcutLinked(outerNode, triangles, dim, minX, minY, invSize, 0);
  return triangles;
}
function linkedList(data, start, end, dim, clockwise) {
  let last;
  if (clockwise === signedArea(data, start, end, dim) > 0)
    for (let i = start; i < end; i += dim) last = insertNode((i / dim) | 0, data[i], data[i + 1], last);
  else for (let i = end - dim; i >= start; i -= dim) last = insertNode((i / dim) | 0, data[i], data[i + 1], last);
  if (last && equals(last, last.next)) {
    removeNode(last);
    last = last.next;
  }
  return last;
}
function filterPoints(start, end) {
  if (!start) return start;
  if (!end) {
    end = start;
  }
  let node = start;
  let again;
  do
    if (((again = false), !node.steiner && (equals(node, node.next) || area(node.prev, node, node.next) === 0))) {
      removeNode(node);
      node = end = node.prev;
      if (node === node.next) break;
      again = true;
    } else node = node.next;
  while (again || node !== end);
  return end;
}
function earcutLinked(ear, triangles, dim, minX, minY, invSize, pass) {
  if (!ear) return;
  if (!pass && invSize) {
    indexCurve(ear, minX, minY, invSize);
  }
  let stop = ear;
  for (; ear.prev !== ear.next;) {
    let prev = ear.prev;
    let next = ear.next;
    if (invSize ? isEarHashed(ear, minX, minY, invSize) : isEar(ear)) {
      triangles.push(prev.i, ear.i, next.i);
      removeNode(ear);
      ear = next.next;
      stop = next.next;
      continue;
    }
    ear = next;
    if (ear === stop) {
      if (pass) {
        if (pass === 1) {
          ear = cureLocalIntersections(filterPoints(ear), triangles);
          earcutLinked(ear, triangles, dim, minX, minY, invSize, 2);
        } else {
          if (pass === 2) {
            splitEarcut(ear, triangles, dim, minX, minY, invSize);
          }
        }
      } else {
        earcutLinked(filterPoints(ear), triangles, dim, minX, minY, invSize, 1);
      }
      break;
    }
  }
}
function isEar(ear) {
  let prev = ear.prev;
  let center = ear;
  let next = ear.next;
  if (area(prev, center, next) >= 0) return false;
  let ax = prev.x;
  let bx = center.x;
  let cx = next.x;
  let ay = prev.y;
  let by = center.y;
  let cy = next.y;
  let minTX = Math.min(ax, bx, cx);
  let minTY = Math.min(ay, by, cy);
  let maxTX = Math.max(ax, bx, cx);
  let maxTY = Math.max(ay, by, cy);
  let node = next.next;
  for (; node !== prev;) {
    if (
      node.x >= minTX &&
      node.x <= maxTX &&
      node.y >= minTY &&
      node.y <= maxTY &&
      pointInTriangleExceptFirst(ax, ay, bx, by, cx, cy, node.x, node.y) &&
      area(node.prev, node, node.next) >= 0
    )
      return false;
    node = node.next;
  }
  return true;
}
function isEarHashed(ear, minX, minY, invSize) {
  let prev = ear.prev;
  let center = ear;
  let next = ear.next;
  if (area(prev, center, next) >= 0) return false;
  let ax = prev.x;
  let bx = center.x;
  let cx = next.x;
  let ay = prev.y;
  let by = center.y;
  let cy = next.y;
  let minTX = Math.min(ax, bx, cx);
  let minTY = Math.min(ay, by, cy);
  let maxTX = Math.max(ax, bx, cx);
  let maxTY = Math.max(ay, by, cy);
  let minZ = zOrder(minTX, minTY, minX, minY, invSize);
  let maxZ = zOrder(maxTX, maxTY, minX, minY, invSize);
  let prevNode = ear.prevZ;
  let nextNode = ear.nextZ;
  for (; prevNode && prevNode.z >= minZ && nextNode && nextNode.z <= maxZ;) {
    if (
      (prevNode.x >= minTX &&
        prevNode.x <= maxTX &&
        prevNode.y >= minTY &&
        prevNode.y <= maxTY &&
        prevNode !== prev &&
        prevNode !== next &&
        pointInTriangleExceptFirst(ax, ay, bx, by, cx, cy, prevNode.x, prevNode.y) &&
        area(prevNode.prev, prevNode, prevNode.next) >= 0) ||
      ((prevNode = prevNode.prevZ),
      nextNode.x >= minTX &&
        nextNode.x <= maxTX &&
        nextNode.y >= minTY &&
        nextNode.y <= maxTY &&
        nextNode !== prev &&
        nextNode !== next &&
        pointInTriangleExceptFirst(ax, ay, bx, by, cx, cy, nextNode.x, nextNode.y) &&
        area(nextNode.prev, nextNode, nextNode.next) >= 0)
    )
      return false;
    nextNode = nextNode.nextZ;
  }
  for (; prevNode && prevNode.z >= minZ;) {
    if (
      prevNode.x >= minTX &&
      prevNode.x <= maxTX &&
      prevNode.y >= minTY &&
      prevNode.y <= maxTY &&
      prevNode !== prev &&
      prevNode !== next &&
      pointInTriangleExceptFirst(ax, ay, bx, by, cx, cy, prevNode.x, prevNode.y) &&
      area(prevNode.prev, prevNode, prevNode.next) >= 0
    )
      return false;
    prevNode = prevNode.prevZ;
  }
  for (; nextNode && nextNode.z <= maxZ;) {
    if (
      nextNode.x >= minTX &&
      nextNode.x <= maxTX &&
      nextNode.y >= minTY &&
      nextNode.y <= maxTY &&
      nextNode !== prev &&
      nextNode !== next &&
      pointInTriangleExceptFirst(ax, ay, bx, by, cx, cy, nextNode.x, nextNode.y) &&
      area(nextNode.prev, nextNode, nextNode.next) >= 0
    )
      return false;
    nextNode = nextNode.nextZ;
  }
  return true;
}
function cureLocalIntersections(start, triangles) {
  let node = start;
  do {
    let prev = node.prev;
    let next = node.next.next;
    if (
      !equals(prev, next) &&
      intersects(prev, node, node.next, next) &&
      locallyInside(prev, next) &&
      locallyInside(next, prev)
    ) {
      triangles.push(prev.i, node.i, next.i);
      removeNode(node);
      removeNode(node.next);
      node = start = next;
    }
    node = node.next;
  } while (node !== start);
  return filterPoints(node);
}
function splitEarcut(start, triangles, dim, minX, minY, invSize) {
  let node = start;
  do {
    let diagonalEnd = node.next.next;
    for (; diagonalEnd !== node.prev;) {
      if (node.i !== diagonalEnd.i && isValidDiagonal(node, diagonalEnd)) {
        let splitHalf = splitPolygon(node, diagonalEnd);
        node = filterPoints(node, node.next);
        splitHalf = filterPoints(splitHalf, splitHalf.next);
        earcutLinked(node, triangles, dim, minX, minY, invSize, 0);
        earcutLinked(splitHalf, triangles, dim, minX, minY, invSize, 0);
        return;
      }
      diagonalEnd = diagonalEnd.next;
    }
    node = node.next;
  } while (node !== start);
}
function eliminateHoles(data, holeIndices, outerNode, dim) {
  let queue = [];
  for (let holeIndex = 0, length = holeIndices.length; holeIndex < length; holeIndex++) {
    let start = holeIndices[holeIndex] * dim;
    let end = holeIndex < length - 1 ? holeIndices[holeIndex + 1] * dim : data.length;
    let list = linkedList(data, start, end, dim, false);
    if (list === list.next) {
      list.steiner = true;
    }
    queue.push(getLeftmost(list));
  }
  queue.sort(compareXYSlope);
  for (let i = 0; i < queue.length; i++) outerNode = eliminateHole(queue[i], outerNode);
  return outerNode;
}
function compareXYSlope(first, second) {
  let delta = first.x - second.x;
  if (delta === 0 && ((delta = first.y - second.y), delta === 0)) {
    let firstSlope = (first.next.y - first.y) / (first.next.x - first.x);
    let secondSlope = (second.next.y - second.y) / (second.next.x - second.x);
    delta = firstSlope - secondSlope;
  }
  return delta;
}
function eliminateHole(hole, outerNode) {
  let holeBridge = findHoleBridge(hole, outerNode);
  if (!holeBridge) return outerNode;
  let bridgeCopy = splitPolygon(holeBridge, hole);
  filterPoints(bridgeCopy, bridgeCopy.next);
  return filterPoints(holeBridge, holeBridge.next);
}
function findHoleBridge(hole, outerNode) {
  let node = outerNode;
  let holeX = hole.x;
  let holeY = hole.y;
  let intersectionX = -1 / 0;
  let bridge;
  if (equals(hole, node)) return node;
  do {
    if (equals(hole, node.next)) return node.next;
    if (holeY <= node.y && holeY >= node.next.y && node.next.y !== node.y) {
      let edgeX = node.x + ((holeY - node.y) * (node.next.x - node.x)) / (node.next.y - node.y);
      if (
        edgeX <= holeX &&
        edgeX > intersectionX &&
        ((intersectionX = edgeX), (bridge = node.x < node.next.x ? node : node.next), edgeX === holeX)
      )
        return bridge;
    }
    node = node.next;
  } while (node !== outerNode);
  if (!bridge) return null;
  let stop = bridge;
  let bridgeX = bridge.x;
  let bridgeY = bridge.y;
  let tanMin = 1 / 0;
  node = bridge;
  do {
    if (
      holeX >= node.x &&
      node.x >= bridgeX &&
      holeX !== node.x &&
      pointInTriangle(
        holeY < bridgeY ? holeX : intersectionX,
        holeY,
        bridgeX,
        bridgeY,
        holeY < bridgeY ? intersectionX : holeX,
        holeY,
        node.x,
        node.y,
      )
    ) {
      let tangent = Math.abs(holeY - node.y) / (holeX - node.x);
      if (
        locallyInside(node, hole) &&
        (tangent < tanMin ||
          (tangent === tanMin && (node.x > bridge.x || (node.x === bridge.x && sectorContainsSector(bridge, node)))))
      ) {
        bridge = node;
        tanMin = tangent;
      }
    }
    node = node.next;
  } while (node !== stop);
  return bridge;
}
function sectorContainsSector(first, second) {
  return area(first.prev, first, second.prev) < 0 && area(second.next, first, first.next) < 0;
}
function indexCurve(start, minX, minY, invSize) {
  let node = start;
  do {
    if (node.z === 0) {
      node.z = zOrder(node.x, node.y, minX, minY, invSize);
    }
    node.prevZ = node.prev;
    node.nextZ = node.next;
    node = node.next;
  } while (node !== start);
  node.prevZ.nextZ = null;
  node.prevZ = null;
  sortLinked(node);
}
function sortLinked(list) {
  let numMerges;
  let inSize = 1;
  do {
    let leftNode = list;
    let selected;
    list = null;
    let tail = null;
    for (numMerges = 0; leftNode;) {
      numMerges++;
      let rightNode = leftNode;
      let leftSize = 0;
      for (let step = 0; step < inSize && (leftSize++, (rightNode = rightNode.nextZ), !!rightNode); step++);
      let rightSize = inSize;
      for (; leftSize > 0 || (rightSize > 0 && rightNode);) {
        if (leftSize !== 0 && (rightSize === 0 || !rightNode || leftNode.z <= rightNode.z)) {
          selected = leftNode;
          leftNode = leftNode.nextZ;
          leftSize--;
        } else {
          selected = rightNode;
          rightNode = rightNode.nextZ;
          rightSize--;
        }
        if (tail) {
          tail.nextZ = selected;
        } else {
          list = selected;
        }
        selected.prevZ = tail;
        tail = selected;
      }
      leftNode = rightNode;
    }
    tail.nextZ = null;
    inSize *= 2;
  } while (numMerges > 1);
  return list;
}
function zOrder(x, y, minX, minY, invSize) {
  x = ((x - minX) * invSize) | 0;
  y = ((y - minY) * invSize) | 0;
  x = (x | (x << 8)) & 16711935;
  x = (x | (x << 4)) & 252645135;
  x = (x | (x << 2)) & 858993459;
  x = (x | (x << 1)) & 1431655765;
  y = (y | (y << 8)) & 16711935;
  y = (y | (y << 4)) & 252645135;
  y = (y | (y << 2)) & 858993459;
  y = (y | (y << 1)) & 1431655765;
  return x | (y << 1);
}
function getLeftmost(start) {
  let node = start;
  let leftmost = start;
  do {
    if (node.x < leftmost.x || (node.x === leftmost.x && node.y < leftmost.y)) {
      leftmost = node;
    }
    node = node.next;
  } while (node !== start);
  return leftmost;
}
function pointInTriangle(ax, ay, bx, by, cx, cy, px, py) {
  return (
    (cx - px) * (ay - py) >= (ax - px) * (cy - py) &&
    (ax - px) * (by - py) >= (bx - px) * (ay - py) &&
    (bx - px) * (cy - py) >= (cx - px) * (by - py)
  );
}
function pointInTriangleExceptFirst(ax, ay, bx, by, cx, cy, px, py) {
  return !(ax === px && ay === py) && pointInTriangle(ax, ay, bx, by, cx, cy, px, py);
}
function isValidDiagonal(first, second) {
  return (
    first.next.i !== second.i &&
    first.prev.i !== second.i &&
    !intersectsPolygon(first, second) &&
    ((locallyInside(first, second) &&
      locallyInside(second, first) &&
      middleInside(first, second) &&
      (area(first.prev, first, second.prev) || area(first, second.prev, second))) ||
      (equals(first, second) && area(first.prev, first, first.next) > 0 && area(second.prev, second, second.next) > 0))
  );
}
function area(first, second, third) {
  return (second.y - first.y) * (third.x - second.x) - (second.x - first.x) * (third.y - second.y);
}
function equals(first, second) {
  return first.x === second.x && first.y === second.y;
}
function intersects(firstStart, firstEnd, secondStart, secondEnd) {
  let orientation1 = sign(area(firstStart, firstEnd, secondStart));
  let orientation2 = sign(area(firstStart, firstEnd, secondEnd));
  let orientation3 = sign(area(secondStart, secondEnd, firstStart));
  let orientation4 = sign(area(secondStart, secondEnd, firstEnd));
  return !!(
    (orientation1 !== orientation2 && orientation3 !== orientation4) ||
    (orientation1 === 0 && onSegment(firstStart, secondStart, firstEnd)) ||
    (orientation2 === 0 && onSegment(firstStart, secondEnd, firstEnd)) ||
    (orientation3 === 0 && onSegment(secondStart, firstStart, secondEnd)) ||
    (orientation4 === 0 && onSegment(secondStart, firstEnd, secondEnd))
  );
}
function onSegment(start, point, end) {
  return (
    point.x <= Math.max(start.x, end.x) &&
    point.x >= Math.min(start.x, end.x) &&
    point.y <= Math.max(start.y, end.y) &&
    point.y >= Math.min(start.y, end.y)
  );
}
function sign(value) {
  return value > 0 ? 1 : value < 0 ? -1 : 0;
}
function intersectsPolygon(first, second) {
  let node = first;
  do {
    if (
      node.i !== first.i &&
      node.next.i !== first.i &&
      node.i !== second.i &&
      node.next.i !== second.i &&
      intersects(node, node.next, first, second)
    )
      return true;
    node = node.next;
  } while (node !== first);
  return false;
}
function locallyInside(first, second) {
  return area(first.prev, first, first.next) < 0
    ? area(first, second, first.next) >= 0 && area(first, first.prev, second) >= 0
    : area(first, second, first.prev) < 0 || area(first, first.next, second) < 0;
}
function middleInside(first, second) {
  let node = first;
  let inside = false;
  let midX = (first.x + second.x) / 2;
  let midY = (first.y + second.y) / 2;
  do {
    if (
      node.y > midY != node.next.y > midY &&
      node.next.y !== node.y &&
      midX < ((node.next.x - node.x) * (midY - node.y)) / (node.next.y - node.y) + node.x
    ) {
      inside = !inside;
    }
    node = node.next;
  } while (node !== first);
  return inside;
}
function splitPolygon(first, second) {
  let node = createNode(first.i, first.x, first.y);
  let secondCopy = createNode(second.i, second.x, second.y);
  let next = first.next;
  let prev = second.prev;
  first.next = second;
  second.prev = first;
  node.next = next;
  next.prev = node;
  secondCopy.next = node;
  node.prev = secondCopy;
  prev.next = secondCopy;
  secondCopy.prev = prev;
  return secondCopy;
}
function insertNode(index, x, y, last) {
  let node = createNode(index, x, y);
  if (last) {
    node.next = last.next;
    node.prev = last;
    last.next.prev = node;
    last.next = node;
  } else {
    node.prev = node;
    node.next = node;
  }
  return node;
}
function removeNode(node) {
  node.next.prev = node.prev;
  node.prev.next = node.next;
  if (node.prevZ) {
    node.prevZ.nextZ = node.nextZ;
  }
  if (node.nextZ) {
    node.nextZ.prevZ = node.prevZ;
  }
}
function createNode(index, x, y) {
  return { i: index, x, y, prev: null, next: null, z: 0, prevZ: null, nextZ: null, steiner: false };
}
function signedArea(data, start, end, dim) {
  let sum = 0;
  for (let index = start, previousIndex = end - dim; index < end; index += dim) {
    sum += (data[previousIndex] - data[index]) * (data[index + 1] + data[previousIndex + 1]);
    previousIndex = index;
  }
  return sum;
}
var initEarcut = __esm(() => {
  "use strict";

  __name(earcut, "earcut");
  __name(linkedList, "linkedList");
  __name(filterPoints, "filterPoints");
  __name(earcutLinked, "earcutLinked");
  __name(isEar, "isEar");
  __name(isEarHashed, "isEarHashed");
  __name(cureLocalIntersections, "cureLocalIntersections");
  __name(splitEarcut, "splitEarcut");
  __name(eliminateHoles, "eliminateHoles");
  __name(compareXYSlope, "compareXYSlope");
  __name(eliminateHole, "eliminateHole");
  __name(findHoleBridge, "findHoleBridge");
  __name(sectorContainsSector, "sectorContainsSector");
  __name(indexCurve, "indexCurve");
  __name(sortLinked, "sortLinked");
  __name(zOrder, "zOrder");
  __name(getLeftmost, "getLeftmost");
  __name(pointInTriangle, "pointInTriangle");
  __name(pointInTriangleExceptFirst, "pointInTriangleExceptFirst");
  __name(isValidDiagonal, "isValidDiagonal");
  __name(area, "area");
  __name(equals, "equals");
  __name(intersects, "intersects");
  __name(onSegment, "onSegment");
  __name(sign, "sign");
  __name(intersectsPolygon, "intersectsPolygon");
  __name(locallyInside, "locallyInside");
  __name(middleInside, "middleInside");
  __name(splitPolygon, "splitPolygon");
  __name(insertNode, "insertNode");
  __name(removeNode, "removeNode");
  __name(createNode, "createNode");
  __name(signedArea, "signedArea");
});
