var PicnicDuckScene = class {
  constructor(heartPoints) {
    this._heart = heartPoints;
    let cells = heartPoints.map((point) => Math.round(point.x / heartScale) + 64 * Math.round(point.y / heartScale));
    let cellSet = new Set(cells);
    let neighborOffsets = [-128, -65, -63, -2, 2, 63, 65, 128];
    this._isEdge = cells.map((cell) => neighborOffsets.some((offset) => !cellSet.has(cell + offset)));
  }
  static {
    __name(this, "PicnicDuckScene");
  }
  _depth = new Float32Array(1880);
  _grid = Array.from({ length: 1880 }, (unused, index) => ({
    x: ((index % 47) - 23) * 2.12,
    y: (Math.floor(index / 47) - 21) * 2.12,
    color: "",
    opacity: 1,
  }));
  _visible = [];
  _pool = [];
  _count = 0;
  _isEdge;
  drift(rawProgress) {
    let progress = Math.max(0, rawProgress);
    return -2 + 22 * Math.sin(Math.PI * progress) - 3.2 * Math.sin(tau * progress) - 16 * smoothstep(progress, 0.53, 1);
  }
  project(time) {
    let progress = (time - 9.21) / 3.81;
    let wavePhase = progress * tau;
    let tilt = -0.16 - (Math.PI - 0.32) * lerp(progress, smoothstep(progress), 0.68);
    let waterBase = 22 * (1 - smoothstep(time, 7.42, 8.64));
    let tiltSinSquared = Math.sin(tilt) ** 2;
    let driftX = this.drift(progress);
    this._count = 0;
    if (time < 8.94) {
      this.meltHeart(time, wavePhase, waterBase);
    }
    if (time > 7.74) {
      this.float(tilt, wavePhase, driftX, time, waterBase);
    }
    if (time > 7.37) {
      this.water(driftX, wavePhase, tiltSinSquared, time, waterBase);
    }
    this._visible.length = this._count;
    return this._visible;
  }
  meltHeart(time, wavePhase, waterBase) {
    let swell = smoothstep(time, 7.24, 8.53);
    let dissolve = smoothstep(time, 8.49, 8.94);
    for (let i = 0; i < this._heart.length; i++) {
      let point = this._heart[i];
      let isEdge = this._isEdge[i];
      let distance = Math.hypot(point.x, point.y + 4);
      let localTime = time - 0.008 * distance - 0.04 * Math.sin(i * 3.38);
      let opacity = isEdge ? 1 - dissolve : 1 - smoothstep(localTime, 7.62, 7.94);
      if (opacity <= 0) continue;
      let scale = 1 + 0.18 * swell + dissolve * (0.07 + 0.06 * Math.sin(i * 3.38));
      let x = point.x * scale + dissolve * 6 * Math.sin(i * 2.8);
      let y = -1 + point.y * scale - 2 * swell + 4 * dissolve * Math.cos(i * 1.8);
      let waterDepth = waterBase + this.waveHeight(x, wavePhase) - y;
      let submergeFade = 1 - smoothstep(time, 7.36, 7.97) * (1 - clamp(waterDepth / 3));
      let color = isEdge || localTime < 7.57 ? point.color : localTime < 7.7 ? "#ff8b38" : goldPalette[1];
      this.point(x, y, color, opacity * submergeFade * (isEdge ? 1 - 0.18 * swell : 1));
    }
  }
  float(tilt, wavePhase, driftX, time, waterBase) {
    let bobAngle = wavePhase * 1.91 + 0.52 + 0.29 * Math.sin(wavePhase);
    let duckY =
      -4 - 4.7 * Math.cos(bobAngle) + 1.4 * Math.sin(wavePhase * 2.8) + 6 * (1 - smoothstep(time, 8.48, 9.21));
    let pitch = 0.105 * Math.sin(bobAngle - 0.9) - 0.042 * Math.cos(wavePhase * 2.6);
    let wingOffset = 2.1 * Math.sin(bobAngle - 1.6);
    let stretch = 1 + 0.075 * Math.sin(tilt) ** 2;
    let scaledCos = stretch * Math.cos(pitch);
    let scaledSin = stretch * Math.sin(pitch);
    this.surface(tilt, wingOffset);
    for (let i = 0; i < this._grid.length; i++) {
      if (this._depth[i] === -1 / 0) continue;
      let gridPoint = this._grid[i];
      let x = driftX + gridPoint.x * scaledCos - (gridPoint.y - 15) * scaledSin;
      let y = duckY + 15 + gridPoint.x * scaledSin + (gridPoint.y - 15) * scaledCos;
      let waterDepth = waterBase + this.waveHeight(x, wavePhase) - y;
      if (waterDepth <= 0) continue;
      let revealDelay = 0.0065 * Math.hypot(x, y + 4);
      let reveal = smoothstep(time, 7.74 + revealDelay, 8.04 + revealDelay);
      this.point(x, y, gridPoint.color, gridPoint.opacity * clamp(waterDepth / 2) * reveal);
    }
  }
  point(x, y, color, opacity) {
    let entry = (this._pool[this._count] ??= { x, y, color, opacity });
    this._visible[this._count++] = entry;
    entry.x = x;
    entry.y = y;
    entry.color = color;
    entry.opacity = opacity;
  }
  waveHeight(x, phase) {
    return 22 - 2.4 * Math.cos(x * 0.087 - 2 * phase) + 1.15 * Math.sin(x * 0.18 + phase);
  }
  water(driftX, wavePhase, tiltSinSquared, time, waterBase) {
    let duckShiftX = (driftX - 4 * Math.cos(wavePhase / 2)) * smoothstep(time, 7.9, 8.55);
    for (let i = -48; i <= 48; i++) {
      let x = i * 2;
      let waveY = waterBase + this.waveHeight(x, wavePhase);
      let edgeDelay = Math.abs(x) * 0.0065;
      let alpha = (1 - smoothstep(Math.abs(x), 67, 97)) * smoothstep(time, 7.37 + edgeDelay, 7.92 + edgeDelay);
      this.point(x, waveY, icePalette[0], alpha * (0.83 + 0.17 * Math.cos(i * 0.44 + wavePhase * 3)));
      this.point(x, waveY + 2, "#21eacb", alpha);
      this.point(x, waveY + 4, icePalette[2], 0.73 * alpha);
      for (let j = 0; j < 6; j++) {
        let ripple = Math.sin(i / 5 + wavePhase * 2 + j * 1.4);
        let flicker = Math.cos(wavePhase * 3 - i * 0.45 + j * 4);
        let distanceFromDuck = Math.abs(x - duckShiftX - 4 * ripple);
        let reach = 32 - 9 * tiltSinSquared - 2.7 * j;
        let insideDuck = distanceFromDuck < reach + flicker * 5;
        let dropAlpha = alpha * (1 - j / 6) * (0.52 + 0.46 * flicker);
        let accentColor = time < 7.94 + 0.09 * ripple + 0.035 * j ? "#ff4975" : goldPalette[(j % 3) + 1];
        let dropColor = insideDuck ? accentColor : icePalette[(j % 2) + 2];
        this.point(x + 2 * ripple, waterBase + 30 + 4 * j + ripple * 1.7, dropColor, dropAlpha);
      }
    }
    for (let cyclePosition of [0.19, 0.755]) {
      let splashProgress = (wavePhase / tau - cyclePosition) / 0.24;
      if (splashProgress <= 0 || splashProgress >= 1) continue;
      let splashX = this.drift(cyclePosition);
      for (let i = 0; i < 6; i++) {
        let dropProgress = (splashProgress - 0.045 * (i % 3)) / 0.54;
        if (dropProgress <= 0 || dropProgress >= 1) continue;
        let dropX = splashX + (i % 2 ? 1 : -1) * (31 + dropProgress * (14 + 5 * (i % 3)));
        let dropY = 24 - (11 + (i % 3) * 5) * 4 * dropProgress * (1 - dropProgress);
        this.point(dropX, dropY, icePalette[0], Math.sin(Math.PI * dropProgress));
        this.point(dropX, dropY + 2, icePalette[2], 0.6 * Math.sin(Math.PI * dropProgress));
      }
      let ringRadius = 28 + 60 * splashProgress;
      let ringAlpha = 0.78 * smoothstep(splashProgress, 0, 0.13) * (1 - smoothstep(splashProgress, 0.32, 1));
      for (let i = 0; i < 100; i++) {
        let ringAngle = (tau * i) / 100;
        let ringX = ringRadius * Math.cos(ringAngle);
        let ringY = ringRadius * 0.17 * Math.sin(ringAngle);
        if (!(ringY < 0 && Math.abs(ringX) < 43)) {
          this.point(splashX + ringX, 27 + ringY, icePalette[1], ringAlpha);
        }
      }
    }
  }
  surface(tilt, wingOffset) {
    let cosTilt = Math.cos(tilt);
    let sinTilt = Math.sin(tilt);
    let grid = this._grid;
    let depth = this._depth;
    depth.fill(-1 / 0);
    function solid(centerX, centerY, centerZ, radiusX, radiusY, radiusZ, fixedColor = "", alpha = 1, shadeBias = 0) {
      let rotatedX = cosTilt * centerX + sinTilt * centerZ;
      let rotatedZ = -sinTilt * centerX + cosTilt * centerZ;
      let quadA = sinTilt ** 2 / radiusX ** 2 + cosTilt ** 2 / radiusZ ** 2;
      let quadB = cosTilt * sinTilt * (1 / radiusZ ** 2 - 1 / radiusX ** 2);
      let quadC = cosTilt ** 2 / radiusX ** 2 + sinTilt ** 2 / radiusZ ** 2;
      let halfExtent = Math.hypot(cosTilt * radiusX, sinTilt * radiusZ);
      let firstColumn = Math.max(0, Math.ceil((rotatedX - halfExtent) / 2.12) + 23);
      let lastColumn = Math.min(46, Math.floor((rotatedX + halfExtent) / 2.12) + 23);
      for (let i = 0; i < 40; i++) {
        let normalizedY = (grid[i * 47].y - centerY) / radiusY;
        if (!(Math.abs(normalizedY) > 1))
          for (let cellIndex = i * 47 + firstColumn; cellIndex <= i * 47 + lastColumn; cellIndex++) {
            let cell = grid[cellIndex];
            let dx = cell.x - rotatedX;
            let discriminant = (dx * quadB) ** 2 - quadA * (dx ** 2 * quadC + normalizedY ** 2 - 1);
            if (discriminant < 0) continue;
            let zOffset = (Math.sqrt(discriminant) - dx * quadB) / quadA;
            if (zOffset + rotatedZ <= depth[cellIndex]) continue;
            depth[cellIndex] = zOffset + rotatedZ;
            let light = shadeBias - normalizedY * 0.8 - (quadC * dx + quadB * zOffset) * radiusX * 0.38;
            cell.color = fixedColor || goldPalette[light > 0.74 ? 0 : light > 0.18 ? 1 : light > -0.51 ? 2 : 3];
            cell.opacity = alpha;
          }
      }
    }
    __name(solid, "solid");
    solid(-5, 15, 0, 34, 21, 24);
    solid(-27, 10, 0, 14, 13, 16);
    solid(-35, 4, 0, 8, 7, 9);
    solid(-41, 0, 0, 4.6, 4.4, 6);
    solid(11, -15, 0, 22, 22, 21);
    solid(4, -34, 0, 7, 5, 6);
    solid(-1, -38, 0, 4, 3.8, 4);
    solid(31, -8, 0, 12, 4.6, 11, "#fb3e18", 0.64);
    solid(34, -12, 0, 13, 3.8, 12.7, "#ff751c");
    let sinTiltSquared = sinTilt ** 2;
    for (let i = -1; i <= 1; i += 2) {
      solid(-8, 14, i * 19, 18, 11, 6.6, "", 1, 0.16);
      solid(-18, 10 + wingOffset, i * 20, 11, 6, 5, "", 1, 0.16);
      let sideX = 21 + 9 * sinTiltSquared;
      let sideZ = i * (17.8 - 7 * sinTiltSquared);
      solid(sideX, -20, sideZ, 4.4, 5.2, 4.4, "#354075", 0.14);
      let sideAngle = Math.atan2(sideZ, sideX - 11);
      if (Math.sin(sideAngle - tilt) > 0.48) {
        solid(sideX - 3.6 * sinTilt - cosTilt, -22, sideZ + 3.6 * cosTilt - sinTilt, 1.65, 1.65, 1.65, "#fffcea");
      }
      solid(14 + 12 * sinTiltSquared, -12, i * (19 - 3 * sinTiltSquared), 3.4, 2.3, 3.2, "#ff7841");
    }
  }
};
var PicnicShow = class {
  constructor(stop, assets, crowd = null) {
    this.crowd = crowd;
    this.durationMs = crowd ? 6e4 : staffPreviewDurationMs;
    this._destination = new PicnicLandmark(stop);
    if (stop.australia) {
      for (let point of this._year) {
        point.x *= 0.88;
        point.y = point.y * 0.88 + 11;
      }
      this._year.push(...title("CRIKEY!", 20, 1.67, ["#fff9c4", "#baff71", "#51ffc0", "#14d997"]));
    }
    this._particles = particles(
      Math.max(
        this._heart.length,
        this._year.length,
        ...this._digits.map((digit) => digit.length),
        1880,
        this._duckPoints.length,
        this._destination.project(0).length,
      ),
    );
    this._burst = new PicnicFireworks(this._particles, stop, assets, crowd);
  }
  static {
    __name(this, "PicnicShow");
  }
  durationMs;
  _heart = heart();
  _digits = Array.from({ length: 11 }, (unused, digit) => numberPoints(digit));
  _year = numberPoints(2027);
  _destination;
  _duckScene = new PicnicDuckScene(this._heart);
  _duckPoints = this._duckScene.project(13.02).map((point) => ({ ...point }));
  _particles;
  _glows = new PicnicGlowAtlas();
  _burst;
  dispose() {
    this._glows?.dispose();
    this._glows = null;
  }
  draw(context, timeMs, guests, lamps, buildings = [], width = 480, debugOverlay = null) {
    if (!this._glows || !Number.isFinite(timeMs) || timeMs < 0 || timeMs > this.durationMs) return;
    let seconds = timeMs / 1e3;
    let painter = new PicnicPainter(context, this._glows, width);
    context.save();
    for (let building of buildings) this.drawBuilding(context, painter, seconds, building);
    context.globalCompositeOperation = "lighter";
    context.imageSmoothingEnabled = true;
    if (debugOverlay) {
      debugOverlay.begin(seconds);
      this._burst.draw(painter, seconds, buildings, guests, debugOverlay);
      debugOverlay.end();
    }
    this.drawLamps(painter, seconds, lamps, guests[0]);
    if (seconds < 6.1) {
      this.signs(painter, seconds, guests);
    }
    if (this.crowd && seconds >= 30) {
      let yearTime = seconds + 1.6 * smoothstep(seconds, 31.35, 32.5);
      if (yearTime < 34) {
        this.drawYear(painter, yearTime, guests);
      }
    } else if (seconds >= 1.5) {
      this.drawSequence(painter, seconds, guests);
      this.drawOrbits(painter, seconds);
    }
    this.land(painter, seconds, guests);
    context.restore();
  }
  drawBuilding(context, painter, seconds, building) {
    let layout = buildingLayouts.get(building.name);
    if (!layout) return;
    context.save();
    context.translate(building.x, building.y);
    context.scale(building.scale, building.scale);
    let finaleGlow = smoothstep(seconds, 29.8, 30.2);
    let durationSeconds = this.durationMs / 1e3;
    let fadeOut = 1 - smoothstep(seconds, durationSeconds - 2.1, durationSeconds - 0.35);
    for (let [paneX, paneY, paneWidth, paneHeight, paneIndex] of layout.panes) {
      let paneAlpha = fadeOut * smoothstep(seconds, 0.6 + paneIndex * 0.23, 1.1 + paneIndex * 0.23);
      if (paneAlpha) {
        context.save();
        context.transform(1, Math.sign(paneWidth) / 2, 0, 1, paneX, paneY);
        context.globalAlpha = paneAlpha * (0.72 + finaleGlow * 0.13);
        context.fillStyle = paneIndex % 3 === 0 ? "#ffd06b" : "#ffae55";
        context.fillRect(0, 0, Math.abs(paneWidth), paneHeight);
        context.fillStyle = "#fff1aa";
        context.fillRect(0, paneHeight * 0.42, Math.abs(paneWidth), paneHeight * 0.58);
        if (Math.abs(paneWidth) > 30) {
          context.fillStyle = "#ac561299";
          context.fillRect(Math.floor(Math.abs(paneWidth) / 2), 0, 2, paneHeight);
          context.fillRect(0, 5, Math.abs(paneWidth), 2);
        }
        context.restore();
        context.globalCompositeOperation = "lighter";
        painter.halo(
          paneX + Math.abs(paneWidth) / 2,
          paneY + paneWidth / 4 + paneHeight / 2,
          Math.abs(paneWidth) * 1.4,
          colorAmber,
          0.32 * paneAlpha,
        );
        context.globalCompositeOperation = "source-over";
      }
    }
    context.globalCompositeOperation = "lighter";
    for (let i = 1; i < layout.roof.length; i++) {
      let [startX, startY] = layout.roof[i - 1];
      let [endX, endY] = layout.roof[i];
      let segmentCount = Math.round((endX - startX) / 17);
      for (let j = 0; j < segmentCount; j++) {
        let lightX = lerp(startX, endX, j / segmentCount);
        let lightY = lerp(startY, endY, j / segmentCount);
        let lightIndex = i * 7 + j;
        let lightAlpha =
          fadeOut *
          smoothstep(seconds, 1.6, 3.2) *
          (0.68 + 0.2 * Math.cos(seconds * 3 - lightIndex * 0.5) + 0.12 * finaleGlow);
        painter.light(lightX, lightY, lightIndex % 4 === 1 ? "#82eeff" : colorPaleYellow, 3.9, lightAlpha);
      }
    }
    context.restore();
  }
  drawLamps(painter, seconds, lamps, target) {
    for (let i = 0; i < 75; i++) {
      let particle = this._particles[i];
      let x = 240 + 221 * particle.angleCos * particle.size + 4 * Math.sin(seconds + particle.angle);
      let pulse = Math.sin(seconds * 1.7 + particle.angle);
      painter.light(
        x,
        166 + particle.radius * 136 + 7 * pulse,
        i % 3 === 0 ? "#62f9ed" : "#ffda56",
        0.76 + 0.51 * particle.drift,
        0.43 + 0.39 * pulse,
      );
    }
    for (let i = 0; i < lamps.length; i++) {
      let lamp = lamps[i];
      if (lamp.footY != null) {
        painter.halo(lamp.x, lamp.footY, 20, colorAmber, 0.24);
      }
      let countdownPulse = seconds >= 27 && seconds < 30 ? 1 - smoothstep(seconds % 1, 0, 0.6) : 0;
      painter.halo(
        lamp.x,
        lamp.y,
        25 + countdownPulse * 14,
        "#fe9629",
        0.44 + 0.16 * Math.sin(seconds * 4) + countdownPulse * 0.33,
      );
      painter.sparkle(lamp.x, lamp.y, 4 + countdownPulse * 3);
      if (!(seconds > 3.12 || !target || i >= 2))
        for (let j = 0; j < 88; j++) {
          let progress = (seconds - 0.23 * i - j * 0.007) / 2.19;
          if (progress < 0 || progress > 1) continue;
          let eased = smoothstep(progress);
          let arc = Math.sin(eased * Math.PI);
          let sparkParticle = this._particles[10 + i * 240 + j];
          let x = lerp(lamp.x, target.x, eased) + arc * (i ? 36 : -36) + j * 0.062 * sparkParticle.angleCos;
          let y = lerp(lamp.y, target.y, eased) - arc * (i ? 139 : 98) + j * 0.06 * sparkParticle.angleSin;
          painter.light(
            x,
            y,
            j < 12 ? colorCream : i ? colorAmber : "#7bfff6",
            1.73 - sparkParticle.delay * 0.74,
            (1 - j / 88) * clamp((1 - progress) * 7),
          );
          if (j === 0) {
            painter.sparkle(x, y, 6);
          }
        }
    }
  }
  drawSequence(painter, seconds, guests) {
    if (seconds < 7.15) this.rise(painter, seconds, guests);
    else if (seconds < 13.02) {
      painter.halo(240, 56, 70, "#ffaa21", 0.12 * smoothstep(seconds, 7.54, 8.12));
      this.drawPoints_(painter, seconds, this._duckScene.project(seconds), 240, 64, 1, false);
      let flash = smoothstep(seconds, 7.48, 7.75) * (1 - smoothstep(seconds, 7.75, 8.06));
      if (flash > 0) {
        painter.sparkle(240, 60, 10 * flash, 0.92 * flash);
      }
    } else if (seconds < 20) {
      let landmarkPoints = this._destination.project(clamp((seconds - 14.4) / 4.4));
      if (seconds < 14.4) {
        this.shift(painter, this._duckPoints, landmarkPoints, smoothstep(seconds, 13.02, 14.4), 71);
      } else {
        if (seconds < 18.8) {
          this.drawPoints_(painter, seconds, landmarkPoints, 240, 64, 1);
        } else {
          this.shift(painter, landmarkPoints, this._digits[10], smoothstep(seconds, 18.8, 20), 54);
        }
      }
    } else if (seconds < 30) {
      this.countdown(painter, seconds);
    } else {
      this.drawYear(painter, seconds, guests);
    }
  }
  signs(painter, seconds, guests) {
    for (let i = 0; i < guests.length; i++) {
      let guest = guests[i];
      if (guest.startMs == null) continue;
      let elapsed = seconds - guest.startMs / 1e3;
      if (elapsed < 0 || elapsed > 1.6) continue;
      let heartPoint = this._heart[(i * 317) % this._heart.length];
      for (let j = 0; j < 18; j++) {
        let progress = (elapsed - j * 0.013) / 1.35;
        if (progress < 0 || progress >= 1) continue;
        let x =
          lerp(guest.x, 240 + heartPoint.x, smoothstep(progress)) + Math.sin(progress * Math.PI) * (i % 2 ? 26 : -26);
        let y = lerp(guest.y, 63 + heartPoint.y, progress) - Math.sin(Math.PI * progress) * 22;
        let alpha = (1 - j / 18) * (1 - smoothstep(progress, 0.8, 1));
        painter.light(x, y, j < 2 ? colorCream : heartPoint.color, 1.7 - j * 0.05, alpha);
        if (j === 0) {
          painter.sparkle(x, y, 4, alpha);
        }
      }
    }
  }
  rise(painter, seconds, guests) {
    let beat = Math.max(0, Math.cos((seconds - 5.7) * tau)) ** 6;
    let beatScale = 1 + 0.088 * beat;
    if (seconds > 4.7) {
      let glow = smoothstep(seconds, 4.7, 5.5) * (1 - smoothstep(seconds, 6.84, 7.15));
      painter.halo(240, 64, 106, "#ff234d", (0.12 + beat * 0.23) * glow);
      for (let guest of guests)
        if (guest.startMs == null) {
          painter.halo(guest.x, guest.y, 28, "#ff4975", 0.32 * beat * glow);
        }
    }
    for (let i = 0; i < this._particles.length; i++) {
      let particle = this._particles[i];
      let startTime = 1.5 + 3.1 * particle.delay;
      if (seconds < startTime) continue;
      let startedCount = guests.length;
      for (; startedCount > 0 && (guests[startedCount - 1].startMs ?? 0) > startTime * 1e3;) startedCount--;
      let launcher = startedCount > 0 ? guests[i % startedCount] : void 0;
      let fadeIn = launcher ? smoothstep(seconds, startTime, startTime + 0.14) : smoothstep(seconds, 4, 5.8);
      if (!fadeIn) continue;
      let travel = launcher ? smoothstep(seconds, startTime, 5 + 0.84 * particle.drift) : 1;
      if (i >= this._heart.length && travel === 1) continue;
      let heartPoint = this._heart[i % this._heart.length];
      let arc = Math.sin(travel * Math.PI);
      let x =
        lerp(launcher?.x ?? 240, 240 + heartPoint.x * beatScale, travel) +
        Math.sin(particle.angle + travel * 5) * (4 + arc * 52) * (1 - travel);
      let y = lerp(launcher?.y ?? 64, 63 + heartPoint.y * beatScale, travel) - arc * particle.radius * 47;
      let alpha = fadeIn * (i >= this._heart.length ? 1 - travel : 1);
      painter.light(
        x,
        y,
        travel < 0.46 ? particle.color : heartPoint.color,
        0.83 + particle.size * 0.36,
        alpha * (0.7 + 0.29 * Math.sin(seconds * 4 + particle.angle) ** 2),
      );
      if (i % 109 === 0 && travel < 1) {
        painter.sparkle(x, y, 4, alpha);
      }
    }
  }
  shift(painter, fromPoints, toPoints, progress, spread) {
    let count = Math.max(fromPoints.length, toPoints.length);
    let fromDuck = fromPoints === this._duckPoints;
    for (let i = 0; i < count; i++) {
      let particle = this._particles[i];
      let eased = smoothstep(progress, particle.drift * 0.19, particle.drift * 0.19 + 0.81);
      let fromPoint = fromPoints[i % fromPoints.length];
      let toPoint = toPoints[i % toPoints.length];
      let arc = 4 * eased * (1 - eased);
      let opacity = lerp(
        i < fromPoints.length ? fromPoint.opacity : 0,
        i < toPoints.length ? toPoint.opacity : 0,
        eased,
      );
      let x = 240 + lerp(fromPoint.x, toPoint.x, eased) + arc * spread * particle.angleCos * particle.radius;
      let isRising = fromDuck && fromPoint.y > 18;
      let lift = isRising
        ? 17 + particle.size * (6 + (64 + toPoint.y) * 0.39)
        : -spread * particle.angleSin * particle.size * 0.51;
      let y = lerp(64 + fromPoint.y, 64 + toPoint.y, eased) - arc * lift;
      if (isRising && i % 23 === 0 && arc > 0.5) {
        painter.sparkle(x, y, 3, (arc - 0.5) * 1.4 * opacity);
      }
      painter.light(
        x,
        y,
        eased < particle.delay ? fromPoint.color : toPoint.color,
        1.05,
        0.94 * opacity * (1 - arc * 0.28),
      );
    }
  }
  drawPoints_(painter, seconds, points, centerX, centerY, scale, withSparkles = true) {
    for (let i = 0; i < points.length; i++) {
      let point = points[i];
      let angle = this._particles[i % this._particles.length].angle;
      let x = centerX + point.x * scale;
      let y = centerY + point.y * scale;
      painter.light(x, y, point.color, 1.02 * scale, point.opacity * (0.81 + 0.19 * Math.sin(angle + 4 * seconds)));
      if (withSparkles && i % 53 === 1 && point.opacity === 1) {
        let twinkle = Math.sin(angle + seconds * 3);
        if (twinkle > 0.86) {
          painter.sparkle(x, y, 3, (0.83 * (twinkle - 0.86)) / 0.14);
        }
      }
    }
  }
  countdown(painter, seconds) {
    let secondsLeft = 30 - Math.floor(seconds);
    let fraction = seconds % 1;
    if (secondsLeft > 1 && fraction > 0.69)
      this.shift(painter, this._digits[secondsLeft], this._digits[secondsLeft - 1], smoothstep(fraction, 0.69, 1), 16);
    else if (secondsLeft === 1 && fraction > 0.76) {
      let fade = 1 - smoothstep(fraction, 0.76, 0.98);
      for (let digitPoint of this._digits[1])
        painter.light(240 + digitPoint.x * fade, 64 + digitPoint.y * fade, digitPoint.color, fade, 0.8 * fade);
      painter.sparkle(240, 64, 15 * (1 - fade), 1 - fade);
    } else
      this.drawPoints_(
        painter,
        seconds,
        this._digits[secondsLeft],
        240,
        64,
        1 + 0.07 * (1 - smoothstep(fraction, 0, 0.37)),
      );
    let ringAlpha = 1 - smoothstep(seconds, 29.3, 29.84);
    let markerAngle = ((30 - seconds) / 10) * tau - Math.PI / 2;
    painter.sparkle(240 + Math.cos(markerAngle) * 54, 64 + Math.sin(markerAngle) * 54, 4.5, ringAlpha);
    for (let i = 0; i < 180; i++) {
      let angle = (i / 180) * tau - Math.PI / 2;
      let isFilled = i / 180 < (30 - seconds) / 10;
      painter.light(
        240 + Math.cos(angle) * 54,
        64 + Math.sin(angle) * 54,
        isFilled ? (secondsLeft <= 3 ? colorAmber : "#85eeff") : "#7f8fff",
        i % 18 === 0 ? 1.55 : 0.96,
        ringAlpha * (isFilled ? 0.9 : 0.28),
      );
    }
  }
  drawYear(painter, seconds, guests) {
    if (seconds < 30.65)
      for (let i = 0; i < this._year.length; i++) {
        let point = this._year[i];
        let particle = this._particles[i];
        let progress = 1 - (1 - clamp((seconds - 30 - 0.08 * particle.delay) / 0.57)) ** 3;
        let burst = Math.sin(progress * Math.PI) * particle.radius;
        painter.light(
          240 + point.x * progress * painter.layoutScale + particle.angleCos * burst * 84,
          64 + point.y * progress * painter.layoutScale + particle.angleSin * burst * 56,
          point.color,
          painter.layoutScale,
          clamp(progress * 4),
        );
      }
    else if (this._burst.hasFaces && seconds >= 32.95) {
      if (seconds < 34)
        for (let [index, point] of this._year.entries()) {
          let particle = this._particles[index];
          let fall = smoothstep(seconds, 32.95 + particle.delay * 0.45, 34);
          painter.light(
            240 + point.x * painter.layoutScale + particle.angleCos * fall * 18,
            64 + point.y * painter.layoutScale + fall * fall * 73,
            point.color,
            painter.layoutScale,
            0.85 * (1 - fall),
          );
        }
    } else if (seconds < 36.6) this.drawPoints_(painter, seconds, this._year, 240, 64, painter.layoutScale);
    else
      for (let i = 0; i < this._year.length; i++) {
        let point = this._year[i];
        let particle = this._particles[i];
        let guest = guests.length ? guests[i % guests.length] : void 0;
        let progress = smoothstep(seconds, 36.6 + 0.7 * particle.delay, 39.3 + particle.drift * 0.68);
        let arc = Math.sin(progress * Math.PI);
        let x = lerp(240 + point.x * painter.layoutScale, guest?.x ?? 240, progress) + arc * particle.angleCos * 51;
        let y =
          lerp(64 + point.y * painter.layoutScale, guest ? (guest.footY ?? guest.y + 28) - 6 : 210, progress) -
          arc * 38 * particle.drift;
        painter.light(x, y, point.color, painter.layoutScale, 0.91 * (1 - progress));
      }
    for (let i = 0; i < 150; i++) {
      let particle = this._particles[i];
      let elapsed = seconds - 30 - particle.delay * 2.7;
      if (elapsed < 0) continue;
      let y = -7 + 36 * elapsed + 9 * Math.sin(elapsed * 3 + particle.angle);
      let x = particle.radius * 480 + 15 * Math.cos(elapsed * 2 + particle.angle);
      painter.light(x, y, particle.color, 0.95, painter.titleClearance(x, y) * (1 - smoothstep(seconds, 37, 39)));
    }
  }
  land(painter, seconds, guests) {
    let durationSeconds = this.durationMs / 1e3;
    let fade = smoothstep(seconds, durationSeconds - 1.55, durationSeconds - 0.44);
    if (fade > 0) {
      let index = guests.findIndex((guest) => guest.startMs != null);
      let first = Math.max(0, index);
      let last = Math.min(first + 24, guests.length) - 1;
      let index2 = guests.findIndex((guest) => guest.ownAvatar);
      for (let i = first; i <= last; i++) {
        let guest = guests[i === last && index2 > last ? index2 : i];
        painter.duck_(guest.x + 8, (guest.footY ?? guest.y + 28) - Math.sin(seconds * 6) * 0.8, fade);
      }
    }
  }
  drawOrbits(painter, seconds) {
    let earlyFade = smoothstep(seconds, 3.3, 5.9) * (1 - smoothstep(seconds, 7.15, 7.77));
    let finaleFade =
      smoothstep(seconds, 30, 31.25) *
      (1 - (this._burst.hasFaces ? smoothstep(seconds, 32.7, 33.5) : smoothstep(seconds, 36.2, 38)));
    if (!(earlyFade + finaleFade < 0.01))
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 148; j++) {
          let angle = seconds * 1.6 + Math.PI * i - j * 0.018;
          let particle = this._particles[j + 140 * i];
          let x =
            240 +
            (78 + Math.sin(angle * 0.5) * 7 + finaleFade * (157 * painter.layoutScale - 78)) * Math.cos(angle) +
            particle.size * j * 0.031;
          let y = 65 + Math.sin(angle) * (26 + finaleFade * 24) - Math.cos(angle) * 15 + particle.delay * j * 0.025;
          if (
            (finaleFade && painter.titleClearance(x, y) < 0.5) ||
            (Math.sin(angle) < 0 && Math.abs(x - 240) < 47 + finaleFade * 75)
          )
            continue;
          let alpha = (1 - j / 150) * (earlyFade + finaleFade) * 0.83;
          painter.light(x, y, j < 8 ? colorCream : i ? "#84f6ff" : "#ff9b48", j < 6 ? 1.65 : 0.89, alpha);
          if (j === 0) {
            painter.sparkle(x, y, 4, alpha);
          }
        }
  }
};
