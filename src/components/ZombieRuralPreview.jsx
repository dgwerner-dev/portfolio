import PropTypes from "prop-types";
import { useEffect, useRef } from "react";
import playerIdleSrc from "@/assets/projects/zombierural/player-idle.png";
import playerRunLeftSrc from "@/assets/projects/zombierural/player-run-left.png";
import playerRunRightSrc from "@/assets/projects/zombierural/player-run-right.png";
import zombie1Src from "@/assets/projects/zombierural/zombie-walk-left.png";
import zombie2Src from "@/assets/projects/zombierural/zombie2-walk-left.png";
import zombie3Src from "@/assets/projects/zombierural/zombie3-walk-left.png";

const PLAYER_FRAMES = { idle: 4, run: 8 };
const ZOMBIE_FRAMES = 8;

const loadStrip = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

const ZombieRuralPreview = ({ hint, badge }) => {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return undefined;

    const ctx = canvas.getContext("2d");
    const keys = new Set();
    let raf = 0;
    let running = true;
    let last = performance.now();
    let spawnTimer = 0;
    let animT = 0;
    let shots = [];
    let zombies = [];
    let score = 0;
    let pointer = { x: 0, y: 0, active: false };

    const state = {
      x: 120,
      y: 0,
      vx: 0,
      vy: 0,
      facing: 1,
      moving: false,
      w: 0,
      h: 0,
      dpr: 1,
    };

    let sheets = null;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.w = Math.max(280, Math.floor(rect.width));
      state.h = Math.max(180, Math.floor(rect.height));
      state.dpr = dpr;
      canvas.width = Math.floor(state.w * dpr);
      canvas.height = Math.floor(state.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!state.y) state.y = state.h * 0.62;
      state.y = Math.max(state.h * 0.48, Math.min(state.h * 0.86, state.y));
      state.x = Math.max(40, Math.min(state.w - 40, state.x || state.w * 0.25));
    };

    const spawnZombie = () => {
      const variants = [0, 1, 2];
      const kind = variants[Math.floor(Math.random() * variants.length)];
      const speeds = [38, 52, 28];
      const hp = [2, 1, 3];
      zombies.push({
        x: state.w + 40 + Math.random() * 40,
        y: state.h * 0.55 + Math.random() * state.h * 0.2,
        speed: speeds[kind],
        hp: hp[kind],
        kind,
        frame: Math.floor(Math.random() * ZOMBIE_FRAMES),
        dead: false,
        flash: 0,
      });
    };

    const shoot = () => {
      const dir = state.facing;
      shots.push({
        x: state.x + dir * 28,
        y: state.y - 10,
        vx: dir * 420,
        life: 0.55,
      });
    };

    const typingTarget = (target) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable;
    };
    const controlsGame = (event) => {
      if (document.querySelector("[data-search-dialog]")) return false;
      if (typingTarget(event.target) || typingTarget(document.activeElement)) return false;
      const active = document.activeElement;
      return active === canvas || wrap.contains(active);
    };
    const onKeyDown = (e) => {
      if (!controlsGame(e)) return;
      const k = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "w", "a", "s", "d"].includes(k) || e.code === "Space") {
        e.preventDefault();
      }
      keys.add(k);
      if (k === " " || e.code === "Space") shoot();
    };
    const onKeyUp = (e) => keys.delete(e.key.toLowerCase());
    const onBlur = () => keys.clear();

    const pointerPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: ((clientX - rect.left) / rect.width) * state.w,
        y: ((clientY - rect.top) / rect.height) * state.h,
      };
    };

    const onPointerDown = (e) => {
      canvas.focus({ preventScroll: true });
      e.preventDefault();
      pointer = { ...pointerPos(e), active: true };
      shoot();
    };
    const onPointerMove = (e) => {
      if (!pointer.active && !e.touches) {
        const p = pointerPos(e);
        pointer.x = p.x;
        pointer.y = p.y;
        return;
      }
      if (!pointer.active) return;
      pointer = { ...pointerPos(e), active: true };
    };
    const onPointerUp = () => {
      pointer.active = false;
    };

    const drawStrip = (img, frameCount, frame, x, y, scale = 1) => {
      if (!img) return;
      const fw = img.width / frameCount;
      const fh = img.height;
      const dw = fw * scale;
      const dh = fh * scale;
      ctx.drawImage(
        img,
        Math.floor(frame) * fw,
        0,
        fw,
        fh,
        x - dw / 2,
        y - dh / 2,
        dw,
        dh,
      );
    };

    const drawGround = () => {
      const g = ctx.createLinearGradient(0, 0, 0, state.h);
      g.addColorStop(0, "#1a120c");
      g.addColorStop(0.45, "#2a1c12");
      g.addColorStop(1, "#3d2918");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, state.w, state.h);

      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.fillRect(0, state.h * 0.72, state.w, state.h * 0.28);

      ctx.strokeStyle = "rgba(255,255,255,0.04)";
      for (let x = 0; x < state.w; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, state.h * 0.72);
        ctx.lineTo(x + 40, state.h);
        ctx.stroke();
      }

      // distant hills
      ctx.fillStyle = "#15100c";
      ctx.beginPath();
      ctx.moveTo(0, state.h * 0.55);
      ctx.quadraticCurveTo(state.w * 0.25, state.h * 0.35, state.w * 0.5, state.h * 0.5);
      ctx.quadraticCurveTo(state.w * 0.75, state.h * 0.32, state.w, state.h * 0.48);
      ctx.lineTo(state.w, state.h * 0.72);
      ctx.lineTo(0, state.h * 0.72);
      ctx.fill();
    };

    const loop = (now) => {
      if (!running) return;
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      animT += dt;
      spawnTimer += dt;

      let ax = 0;
      let ay = 0;
      if (keys.has("arrowleft") || keys.has("a")) ax -= 1;
      if (keys.has("arrowright") || keys.has("d")) ax += 1;
      if (keys.has("arrowup") || keys.has("w")) ay -= 1;
      if (keys.has("arrowdown") || keys.has("s")) ay += 1;

      if (pointer.active) {
        const dx = pointer.x - state.x;
        const dy = pointer.y - state.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist > 18) {
          ax = dx / dist;
          ay = dy / dist;
        }
      }

      // idle auto-demo when no input
      const hasInput = ax !== 0 || ay !== 0 || keys.size > 0 || pointer.active;
      if (!hasInput) {
        ax = Math.sin(animT * 0.7) * 0.35;
        if (zombies.length === 0 && spawnTimer > 0.8) spawnTimer = 1.2;
        if (Math.floor(animT * 2) % 5 === 0 && shots.length < 1) {
          // occasional auto shot toward nearest zombie
          const target = zombies.find((z) => !z.dead);
          if (target) {
            state.facing = target.x >= state.x ? 1 : -1;
            if (Math.random() < 0.04) shoot();
          }
        }
      }

      const speed = 145;
      state.vx = ax * speed;
      state.vy = ay * speed * 0.7;
      state.x = Math.max(40, Math.min(state.w - 40, state.x + state.vx * dt));
      state.y = Math.max(state.h * 0.48, Math.min(state.h * 0.86, state.y + state.vy * dt));
      state.moving = Math.abs(ax) + Math.abs(ay) > 0.08;
      if (Math.abs(ax) > 0.05) state.facing = ax >= 0 ? 1 : -1;

      if (spawnTimer > 1.6 && zombies.filter((z) => !z.dead).length < 5) {
        spawnZombie();
        spawnTimer = 0;
      }

      shots = shots
        .map((b) => ({ ...b, x: b.x + b.vx * dt, life: b.life - dt }))
        .filter((b) => b.life > 0 && b.x > -20 && b.x < state.w + 20);

      zombies.forEach((z) => {
        if (z.dead) return;
        z.x -= z.speed * dt;
        z.frame = (z.frame + dt * 8) % ZOMBIE_FRAMES;
        if (z.flash > 0) z.flash -= dt;
        // chase a bit vertically
        z.y += (state.y - z.y) * 0.4 * dt;
        shots.forEach((b) => {
          if (Math.hypot(b.x - z.x, b.y - z.y) < 28) {
            z.hp -= 1;
            z.flash = 0.12;
            b.life = 0;
            if (z.hp <= 0) {
              z.dead = true;
              score += 10;
            }
          }
        });
      });
      zombies = zombies.filter((z) => z.x > -60 && (!z.dead || z.flash > -1));
      zombies = zombies.filter((z) => !z.dead);

      drawGround();

      // muzzle flashes / bullets
      shots.forEach((b) => {
        ctx.fillStyle = "#fde68a";
        ctx.shadowColor = "#f59e0b";
        ctx.shadowBlur = 8;
        ctx.fillRect(b.x, b.y, 10, 2);
        ctx.shadowBlur = 0;
      });

      const scale = Math.max(1.8, Math.min(2.6, state.w / 320));
      zombies
        .slice()
        .sort((a, b) => a.y - b.y)
        .forEach((z) => {
          const img = sheets.zombies[z.kind];
          if (z.flash > 0) ctx.globalAlpha = 0.55;
          drawStrip(img, ZOMBIE_FRAMES, z.frame, z.x, z.y, scale);
          ctx.globalAlpha = 1;
        });

      const playerSheet = state.moving
        ? state.facing >= 0
          ? sheets.playerRunRight
          : sheets.playerRunLeft
        : sheets.playerIdle;
      const pFrames = state.moving ? PLAYER_FRAMES.run : PLAYER_FRAMES.idle;
      const pFrame = (animT * (state.moving ? 10 : 4)) % pFrames;
      drawStrip(playerSheet, pFrames, pFrame, state.x, state.y, scale * 1.08);

      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(10, 10, 92, 28);
      ctx.fillStyle = "#f5f5f4";
      ctx.font = "600 12px Inter, system-ui, sans-serif";
      ctx.fillText(`SCORE ${score}`, 18, 28);

      raf = requestAnimationFrame(loop);
    };

    let cleanup = () => {};

    (async () => {
      sheets = {
        playerIdle: await loadStrip(playerIdleSrc),
        playerRunRight: await loadStrip(playerRunRightSrc),
        playerRunLeft: await loadStrip(playerRunLeftSrc),
        zombies: [
          await loadStrip(zombie1Src),
          await loadStrip(zombie2Src),
          await loadStrip(zombie3Src),
        ],
      };
      resize();
      spawnZombie();
      spawnZombie();
      window.addEventListener("resize", resize);
      window.addEventListener("keydown", onKeyDown);
      window.addEventListener("keyup", onKeyUp);
      canvas.addEventListener("blur", onBlur);
      canvas.addEventListener("pointerdown", onPointerDown);
      canvas.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
      canvas.addEventListener("touchstart", onPointerDown, { passive: false });
      canvas.addEventListener("touchmove", onPointerMove, { passive: false });
      canvas.addEventListener("touchend", onPointerUp);
      raf = requestAnimationFrame(loop);

      cleanup = () => {
        running = false;
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", resize);
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("keyup", onKeyUp);
        canvas.removeEventListener("blur", onBlur);
        canvas.removeEventListener("pointerdown", onPointerDown);
        canvas.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
        canvas.removeEventListener("touchstart", onPointerDown);
        canvas.removeEventListener("touchmove", onPointerMove);
        canvas.removeEventListener("touchend", onPointerUp);
      };
    })();

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      cleanup();
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className="relative w-full h-56 sm:h-64 md:h-72 overflow-hidden bg-[#1a120c] select-none"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full touch-none cursor-crosshair focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-amber-200/80"
        tabIndex={0}
        aria-label={hint}
      />
      <div className="pointer-events-none absolute top-3 right-3 rounded-full bg-black/55 px-3 py-1 text-[11px] font-medium tracking-wide text-amber-100/90 border border-white/10">
        {badge}
      </div>
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 text-[11px] sm:text-xs text-white/80 drop-shadow">
        {hint}
      </div>
    </div>
  );
};

ZombieRuralPreview.propTypes = {
  hint: PropTypes.string.isRequired,
  badge: PropTypes.string.isRequired,
};

export default ZombieRuralPreview;
