var PicnicFireworks = class {
  constructor(particlePool, config, portraitSource, crowd = null) {
    this._particlePool = particlePool;
    this._crowd = crowd;
    this._portraits = portraitSource ? loadPortraits(portraitSource) : null;
    this._australia = config.australia;
  }
  static {
    __name(this, "PicnicFireworks");
  }
  _portraits;
  _australia;
  get hasFaces() {
    return this._crowd != null || this._portraits != null;
  }
  draw(canvas, showTime, launchPoints, crowdPositions, n) {
    if (this._crowd) {
      this._crowd.resetVisible();
      if (showTime >= 30) {
        this.drawCrowdFinale(canvas, showTime, launchPoints, crowdPositions, this._crowd, n);
      }
      return;
    }
    if (!(showTime < 9 || (showTime > 14.5 && showTime < 27))) {
      if (showTime >= 27 && showTime < 30) {
        this.drawCountdownSparks(n, canvas, showTime, findLaunchPoint(launchPoints, -1, canvas.width), -1);
        this.drawCountdownSparks(n, canvas, showTime, findLaunchPoint(launchPoints, 1, canvas.width), 1);
      }
      for (let [startTime, sideOffset, c, burstRadius] of fireworkSchedule) {
        if (this._portraits && startTime > 32) continue;
        let elapsed = showTime - startTime;
        if (elapsed < -0.79 || elapsed >= 2) continue;
        let side = Math.sign(sideOffset);
        let alternatingSide = Math.floor(startTime) % 2 ? -1 : 1;
        let isFinale = this._australia && startTime >= 30 ? (side === alternatingSide ? 0 : 2) : burstRadius;
        let launchPoint = findLaunchPoint(launchPoints, side, canvas.width);
        let m = startTime >= 30;
        let sideInset = m ? 124 * canvas.layoutScale : 60;
        let spread = Math.min(canvas.width / 2, 278) - sideInset;
        let I = 240 + side * sideInset + sideOffset * spread;
        if (elapsed < 0) {
          this.launch(n, canvas, elapsed, launchPoint, I, c, isFinale, m);
        } else {
          n._rca501a1fdc577c(startTime, elapsed, I, c, isFinale);
        }
      }
      if (!(!this._portraits || showTime < 33))
        for (let {
          side: portraitSide,
          at: portraitStart,
          color: portraitColor,
          height: portraitHeight,
          stars: portraitStars,
        } of this._portraits) {
          let portraitElapsed = showTime - portraitStart;
          if (portraitElapsed < -0.79) continue;
          let portraitX = 240 + portraitSide * Math.min(139, canvas.width * 0.314);
          let portraitY = portraitSide ? 62 : 60;
          let portraitSize = Math.min(portraitSide ? 82 : 94, canvas.width * 0.245);
          if (portraitElapsed < 0) {
            this.launch(
              n,
              canvas,
              portraitElapsed,
              findLaunchPoint(launchPoints, portraitSide, canvas.width),
              portraitX,
              portraitY,
              portraitColor,
              false,
            );
            continue;
          }
          n._rca501a1fdc577c(portraitStart, portraitElapsed, portraitX, portraitY, portraitColor, true);
          for (let i = 0; i < portraitStars.length; i++) {
            let star = portraitStars[i];
            let particle = this._particlePool[i % this._particlePool.length];
            let starTime = portraitElapsed - particle.delay * 0.07;
            if (starTime <= 0) continue;
            let spreadProgress = 1 - Math.exp(-starTime * 5.3);
            let gatherProgress = smoothstep(showTime, 36.12 + 0.97 * particle.delay, 39.15 + 0.69 * particle.size);
            let crowdMember = crowdPositions.length ? crowdPositions[i % crowdPositions.length] : void 0;
            let starScale = portraitSize / portraitHeight;
            let scatterDistance =
              14 * spreadProgress * (1 - spreadProgress) +
              starScale * 0.21 * particle.size +
              66 * gatherProgress * (1 - gatherProgress);
            let formedX = portraitX + star.x * portraitSize * spreadProgress;
            let formedY = portraitY + star.y * portraitSize * spreadProgress + 2.7 * starTime * (starTime - 1.45);
            let emberX = lerp(formedX, crowdMember?.x ?? 240, gatherProgress) + scatterDistance * particle.angleCos;
            let emberY = lerp(formedY, crowdMember?.footY ?? 214, gatherProgress) + scatterDistance * particle.angleSin;
            let twinkle = 0.82 + 0.18 * Math.sin(particle.angle + starTime * (7 + particle.size * 5));
            let emberAlpha = star.brightness * twinkle * (1 - gatherProgress) * smoothstep(starTime, 0, 0.26);
            n._r5aa559134b7eaf(emberX, emberY, gatherProgress > 0.24 ? 2 : star.color, emberAlpha, particle.radius);
            if (i % 5 === 0) {
              let trailPhase = (starTime + particle.delay) % 0.88;
              let trailDistance = Math.min(starTime, trailPhase) * (1 - spreadProgress) * portraitSize;
              let trailOffsetX = trailPhase * 3 * particle.angleCos - star.x * trailDistance;
              let trailOffsetY = trailPhase * trailPhase * (18 + 21 * particle.drift) - star.y * trailDistance;
              n._r5aa559134b7eaf(
                emberX + trailOffsetX,
                emberY + trailOffsetY,
                portraitColor,
                emberAlpha * (1 - trailPhase),
              );
              n._r5aa559134b7eaf(
                emberX + trailOffsetX * 0.94,
                emberY + trailOffsetY * 0.85,
                2,
                emberAlpha * (1 - trailPhase) * 0.69,
              );
            }
          }
        }
    }
  }
  drawCrowdFinale(canvas, showTime, launchPoints, crowdPositions, crowd, o) {
    let finaleTime = showTime - 30;
    let halfWidth = Math.min(244, canvas.width * 0.5);
    for (let side of [-1, 1]) {
      let l = side < 0 ? 0 : 2;
      let burstX = 240 + side * halfWidth * 0.76;
      if (finaleTime < 3) {
        o._rca501a1fdc577c(side, finaleTime, burstX, 47, l);
        let _ = side < 0 ? 7 : 8;
        if (finaleTime < 0.6) {
          this.launch(
            o,
            canvas,
            (finaleTime / 0.6 - 1) * 0.79,
            findLaunchPoint(launchPoints, side, canvas.width),
            burstX,
            88,
            _,
            true,
          );
        } else {
          o._rca501a1fdc577c(2 * side, finaleTime - 0.6, burstX, 88, _);
        }
      }
      if (crowd._fireworkSlots.length < 10)
        for (let i = 0; i < 10; i++) {
          let willowTime = finaleTime - 2.5 - i * 2.5 - (side > 0 ? 0.7 : 0);
          if (willowTime < -0.5) break;
          if (willowTime >= 2) continue;
          let p = 44 + ((i * 17) % 46);
          let sideColor = __Ay[(i + (side > 0 ? 4 : 0)) % __Ay.length];
          if (willowTime < 0) {
            this.launch(
              o,
              canvas,
              (willowTime * 0.79) / 0.5,
              findLaunchPoint(launchPoints, side, canvas.width),
              burstX,
              p,
              sideColor,
              false,
            );
          } else {
            o._rca501a1fdc577c((10 + i) * side, willowTime, burstX, p, sideColor);
          }
        }
    }
    for (let fireworkSlot of crowd._fireworkSlots) {
      let slotElapsed = showTime - fireworkSlot.at;
      if (slotElapsed < -0.5) break;
      if (!(slotElapsed >= fireworkSlot.interval + 0.45)) {
        this.drawCrowdFirework(o, canvas, fireworkSlot, slotElapsed, launchPoints, crowd);
      }
    }
    for (let i = -2; i <= 2; i++) {
      let rocketTime = finaleTime - 27.55 - Math.abs(i) * 0.13;
      if (rocketTime < -0.6) continue;
      let rocketX = 240 + i * halfWidth * 0.366;
      let rocketY = 33 + Math.abs(i) * 15;
      let u = __fQr[i + 2];
      if (rocketTime < 0) {
        this.launch(
          o,
          canvas,
          (rocketTime * 0.79) / 0.6,
          findLaunchPoint(launchPoints, Math.sign(i), canvas.width),
          rocketX,
          rocketY,
          u,
          false,
        );
      } else {
        o._rca501a1fdc577c(30 + i, rocketTime, rocketX, rocketY, u);
      }
    }
    if (!(finaleTime < 27.6))
      for (let i = 0; i < 520; i++) {
        let particle = this._particlePool[i];
        let gatherProgress = smoothstep(finaleTime, 27.6 + particle.delay * 0.66, 29.24 + particle.size * 0.64);
        if (gatherProgress <= 0 || gatherProgress >= 1) continue;
        let crowdMember = crowdPositions[i % crowdPositions.length];
        let emberX = lerp(240 + halfWidth * particle.angleCos * particle.radius, crowdMember?.x ?? 240, gatherProgress);
        let emberY = lerp(44 + 31 * particle.angleSin, crowdMember?.footY ?? 214, gatherProgress * gatherProgress);
        o._r5aa559134b7eaf(
          emberX,
          emberY,
          i % 6 === 0 ? __Ay[i % __Ay.length] : i % 4 ? 2 : 5,
          Math.sin(Math.PI * gatherProgress),
        );
      }
  }
  drawCrowdFirework(e, canvas, slot, elapsed, crowd, o) {
    let { columns, lane, wave, interval, color } = slot;
    let cellWidth = Math.min(canvas.width * 0.91, 430, columns * 109) / columns;
    let laneOffset = lane + 0.5 - columns / 2;
    let burstX = 240 + laneOffset * cellWidth;
    let burstY =
      columns === 1 ? 60 : 56 + 8 * Math.abs(laneOffset) + (wave % 2 ? 1 : -1) * (12 - 11 * Math.abs(laneOffset));
    if (elapsed < 0) {
      this.launch(
        e,
        canvas,
        (elapsed * 0.79) / 0.5,
        findLaunchPoint(crowd, Math.sign(laneOffset), canvas.width),
        burstX,
        burstY,
        color,
        false,
      );
      return;
    }
    let face = o.showFace(slot);
    let seed = 43 + ((wave * 97 + lane * 151) % 1200);
    if (!face) {
      e._rca501a1fdc577c(seed, (elapsed * 2.4) / interval, burstX, burstY, color);
      return;
    }
    let { width: faceWidth, height: faceHeight, stars: faceStars } = face;
    let faceSize = Math.min(1.5 * faceHeight, 62, (cellWidth * 0.77 * faceHeight) / faceWidth);
    let portraitDuration = Math.min(1, interval / 1.25);
    e._rca501a1fdc577c(seed, (elapsed * 2.25) / portraitDuration, burstX, burstY, color, true);
    for (let i = 0; i < faceStars.length; i++) {
      let star = faceStars[i];
      let particle = this._particlePool[(seed + i) % this._particlePool.length];
      let formTime = elapsed / portraitDuration - particle.delay * 0.025;
      if (formTime <= 0) continue;
      let fallTime = Math.max(0, (elapsed - interval) / portraitDuration + 0.46 - 0.24 * particle.delay);
      if (fallTime >= 0.62) continue;
      let formProgress = 1 - Math.exp(-formTime * 15);
      let fallSquared = star.x * faceSize * formProgress + particle.angleCos * 25 * fallTime;
      let offsetY =
        star.y * faceSize * formProgress +
        particle.angleSin * 12 * fallTime +
        fallTime * fallTime * (65 + 96 * particle.size);
      let twinkle = star.brightness ** 0.84 * Math.max(0, 1 - fallTime * 2) * Math.min(1, formTime * 8);
      let be = fallTime > 0.09 ? color : star.color;
      if (be === 2 && star.brightness > 0.82 && particle.drift > 0.8) {
        be = 5;
      }
      if (be === 8 && particle.drift > 0.75) {
        be = 1;
      }
      e._r5aa559134b7eaf(burstX + fallSquared, burstY + offsetY, be, twinkle, particle.radius);
    }
  }
  drawCountdownSparks(canvas, t, showTime, launchPoint, side) {
    let countdownStep = Math.floor(showTime) - 27;
    let secondFraction = showTime % 1;
    let widthScale = Math.min(1, (t.width - 256) / 210);
    let fade = 1 - smoothstep(secondFraction, 0.55, 0.98);
    for (let i = -countdownStep; i <= countdownStep; i++) {
      let targetX = 240 + side * (104 + widthScale * (29 + 36 * i));
      for (let j = 0; j < 68; j++) {
        let sparkTime = secondFraction - j * 0.009;
        if (sparkTime <= 0) break;
        let particle = this._particlePool[(i + 2) * 68 + j];
        let progress = 1 - Math.exp(-sparkTime * 3.8);
        let sparkX = lerp(launchPoint.x, targetX, progress) + j * particle.angleSin * 0.057;
        let sparkY =
          lerp(launchPoint.y, 53 - countdownStep * 14 + Math.abs(i) * 16, progress) +
          32 * sparkTime * sparkTime +
          j * particle.angleCos * 0.08;
        let alpha = (1 - j / 68) * fade;
        canvas._r5aa559134b7eaf(sparkX, sparkY, j < 6 ? 5 : 2, alpha);
      }
    }
  }
  launch(canvas, elapsed, r, launchPoint, targetX, color, isFinale, c) {
    for (let i = 0; i < 31; i++) {
      let progress = 1 + r / 0.79 - i * 0.014;
      if (progress <= 0) break;
      let trailX =
        lerp(launchPoint.x, targetX, progress) + Math.sign(targetX - 240) * 17 * Math.sin(Math.PI * progress);
      let trailY = lerp(launchPoint.y, color, 1 - (1 - progress) ** 1.62);
      let clearance = c ? elapsed.titleClearance(trailX, trailY) : 1;
      canvas._r5aa559134b7eaf(trailX, trailY, isFinale, clearance * (1 - i / 31));
    }
  }
};
