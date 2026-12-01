import React, { useEffect, useRef } from 'react';

interface HubNorm {
  x: number;
  y: number;
  radius: number;
  kind: 'primary' | 'channel' | 'audience';
  labelPhase: number;
}

interface ConnectionDef {
  from: number;
  to: number;
  bend: number;
  dashed?: boolean;
  signalSpeed: number;
  signalOffset: number;
}

interface NetworkStateDef {
  hubs: HubNorm[];
}

// Three meaningful PR communication states that transition calmly:
// 0: Distribusi Informasi (Broadcast from central PR hub)
// 1: Interaksi Pemangku Kepentingan (Multi-stakeholder dialogue)
// 2: Konvergensi Evaluasi (Measurement & impact convergence)
const NETWORK_STATES: NetworkStateDef[] = [
  {
    hubs: [
      { x: 0.56, y: 0.48, radius: 5.2, kind: 'primary', labelPhase: 0.0 },
      { x: 0.72, y: 0.24, radius: 4.0, kind: 'channel', labelPhase: 0.8 },
      { x: 0.76, y: 0.52, radius: 4.4, kind: 'channel', labelPhase: 1.5 },
      { x: 0.70, y: 0.79, radius: 3.8, kind: 'channel', labelPhase: 2.2 },
      { x: 0.89, y: 0.19, radius: 3.4, kind: 'audience', labelPhase: 3.0 },
      { x: 0.93, y: 0.46, radius: 4.2, kind: 'audience', labelPhase: 3.7 },
      { x: 0.88, y: 0.74, radius: 3.6, kind: 'audience', labelPhase: 4.4 },
      { x: 0.62, y: 0.20, radius: 3.0, kind: 'audience', labelPhase: 5.1 },
    ],
  },
  {
    hubs: [
      { x: 0.59, y: 0.40, radius: 5.0, kind: 'primary', labelPhase: 0.0 },
      { x: 0.74, y: 0.21, radius: 4.2, kind: 'channel', labelPhase: 0.8 },
      { x: 0.78, y: 0.57, radius: 4.5, kind: 'channel', labelPhase: 1.5 },
      { x: 0.66, y: 0.77, radius: 3.9, kind: 'channel', labelPhase: 2.2 },
      { x: 0.91, y: 0.28, radius: 3.8, kind: 'audience', labelPhase: 3.0 },
      { x: 0.92, y: 0.59, radius: 4.0, kind: 'audience', labelPhase: 3.7 },
      { x: 0.82, y: 0.82, radius: 3.6, kind: 'audience', labelPhase: 4.4 },
      { x: 0.54, y: 0.66, radius: 3.1, kind: 'audience', labelPhase: 5.1 },
    ],
  },
  {
    hubs: [
      { x: 0.63, y: 0.49, radius: 5.4, kind: 'primary', labelPhase: 0.0 },
      { x: 0.76, y: 0.28, radius: 4.1, kind: 'channel', labelPhase: 0.8 },
      { x: 0.81, y: 0.50, radius: 4.6, kind: 'channel', labelPhase: 1.5 },
      { x: 0.74, y: 0.74, radius: 4.0, kind: 'channel', labelPhase: 2.2 },
      { x: 0.90, y: 0.23, radius: 3.5, kind: 'audience', labelPhase: 3.0 },
      { x: 0.94, y: 0.49, radius: 3.9, kind: 'audience', labelPhase: 3.7 },
      { x: 0.89, y: 0.77, radius: 3.5, kind: 'audience', labelPhase: 4.4 },
      { x: 0.55, y: 0.26, radius: 3.2, kind: 'audience', labelPhase: 5.1 },
    ],
  },
];

const CONNECTIONS: ConnectionDef[] = [
  { from: 0, to: 1, bend: -26, signalSpeed: 0.12, signalOffset: 0.0 },
  { from: 0, to: 2, bend: 14, signalSpeed: 0.1, signalOffset: 0.35 },
  { from: 0, to: 3, bend: 24, signalSpeed: 0.11, signalOffset: 0.68 },
  { from: 1, to: 4, bend: -16, signalSpeed: 0.13, signalOffset: 0.2 },
  { from: 1, to: 5, bend: -20, dashed: true, signalSpeed: 0.09, signalOffset: 0.55 },
  { from: 2, to: 4, bend: 18, dashed: true, signalSpeed: 0.09, signalOffset: 0.12 },
  { from: 2, to: 5, bend: -12, signalSpeed: 0.14, signalOffset: 0.45 },
  { from: 2, to: 6, bend: 18, signalSpeed: 0.11, signalOffset: 0.82 },
  { from: 3, to: 6, bend: 16, signalSpeed: 0.12, signalOffset: 0.3 },
  { from: 3, to: 2, bend: -18, dashed: true, signalSpeed: 0.08, signalOffset: 0.6 },
  { from: 0, to: 7, bend: -14, dashed: true, signalSpeed: 0.1, signalOffset: 0.5 },
  { from: 7, to: 1, bend: -16, signalSpeed: 0.11, signalOffset: 0.85 },
];

const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

const getQuadPoint = (
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  t: number
): { x: number; y: number } => {
  const inv = 1 - t;
  return {
    x: inv * inv * x0 + 2 * inv * t * cx + t * t * x1,
    y: inv * inv * y0 + 2 * inv * t * cy + t * t * y1,
  };
};

interface MatrixPoint {
  x: number;
  y: number;
  baseAlpha: number;
  phase: number;
}

export const SeekNetworkCanvas: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = motionQuery.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let animationFrameId: number | null = null;
    let offscreenCanvas: HTMLCanvasElement | null = null;
    let matrixPoints: MatrixPoint[] = [];

    const pointer = {
      targetX: 0,
      targetY: 0,
      x: 0,
      y: 0,
      targetStrength: 0,
      strength: 0,
    };

    const buildOffscreenMatrix = () => {
      if (width <= 0 || height <= 0) return;
      offscreenCanvas = document.createElement('canvas');
      offscreenCanvas.width = Math.max(1, Math.floor(width * dpr));
      offscreenCanvas.height = Math.max(1, Math.floor(height * dpr));
      const octx = offscreenCanvas.getContext('2d');
      if (!octx) return;

      octx.setTransform(dpr, 0, 0, dpr, 0, 0);
      octx.clearRect(0, 0, width, height);

      // Adapt dot-matrix spacing cleanly by viewport width
      const spacing = width >= 1024 ? 19 : width >= 640 ? 21 : 23;
      const cols = Math.floor(width / spacing);
      const rows = Math.floor(height / spacing);
      const offsetX = (width - (cols - 1) * spacing) / 2;
      const offsetY = (height - (rows - 1) * spacing) / 2;

      matrixPoints = [];

      // Subtle architectural coordinate arcs on the right side
      const anchorX = width * (width >= 640 ? 0.77 : 0.78);
      const anchorY = height * 0.49;
      const ringRadii = width >= 640 ? [62, 114, 168] : [48, 92];

      octx.save();
      ringRadii.forEach((r, idx) => {
        octx.beginPath();
        octx.arc(anchorX, anchorY, r, 0, Math.PI * 2);
        octx.strokeStyle =
          idx === 1 ? 'rgba(167, 199, 231, 0.38)' : 'rgba(214, 231, 245, 0.55)';
        octx.lineWidth = 0.85;
        if (idx % 2 === 0) {
          octx.setLineDash([3, 5]);
        } else {
          octx.setLineDash([]);
        }
        octx.stroke();
      });
      octx.restore();

      // Structured dot-matrix field
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = offsetX + c * spacing;
          const y = offsetY + r * spacing;
          const normX = x / width;
          const normY = y / height;

          // Keep left prose region light & airy, denser toward center-right
          const xWeight = Math.max(0, Math.min(1, (normX - 0.12) / 0.65));
          const edgeFadeY = 1 - Math.pow(Math.abs(normY - 0.5) * 1.85, 2) * 0.45;
          const baseAlpha = Math.max(0.06, xWeight * edgeFadeY * 0.62);

          matrixPoints.push({
            x,
            y,
            baseAlpha,
            phase: r * 0.42 + c * 0.31,
          });

          const isAccentCol = c % 4 === 0 && r % 3 === 0 && normX > 0.35;
          octx.beginPath();
          octx.arc(x, y, isAccentCol ? 1.45 : 1.05, 0, Math.PI * 2);
          octx.fillStyle = isAccentCol
            ? `rgba(167, 199, 231, ${Math.min(0.85, baseAlpha + 0.15)})`
            : `rgba(214, 231, 245, ${Math.min(0.9, baseAlpha + 0.22)})`;
          octx.fill();
        }
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      const rect = parent
        ? parent.getBoundingClientRect()
        : canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      buildOffscreenMatrix();
    };

    const drawFrame = (timestampMs: number) => {
      if (width <= 0 || height <= 0) return;

      const tSec = prefersReducedMotion ? 2.4 : timestampMs * 0.001;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // 1. Blit cached structured dot-matrix grid
      if (offscreenCanvas) {
        ctx.drawImage(offscreenCanvas, 0, 0, width, height);
      }

      // 2. Compute smooth state interpolation (calm 12s cycle per state)
      const stateDuration = 12.0;
      const transitionDuration = 3.2;
      const totalCycle = NETWORK_STATES.length * stateDuration;
      const cyclePos = tSec % totalCycle;
      const stateIdx = Math.floor(cyclePos / stateDuration);
      const nextStateIdx = (stateIdx + 1) % NETWORK_STATES.length;
      const timeInState = cyclePos - stateIdx * stateDuration;
      const transitionStart = stateDuration - transitionDuration;
      const rawMix =
        timeInState > transitionStart
          ? (timeInState - transitionStart) / transitionDuration
          : 0;
      const mix = prefersReducedMotion ? 0 : easeInOutCubic(rawMix);

      const isMobile = width < 640;
      const isTablet = width >= 640 && width < 1024;
      const xShift = isMobile ? 0.08 : isTablet ? 0.03 : 0;

      const currentState = NETWORK_STATES[stateIdx];
      const nextState = NETWORK_STATES[nextStateIdx];

      // Smooth cursor tracking & damped strength
      pointer.x = lerp(pointer.x, pointer.targetX, 0.14);
      pointer.y = lerp(pointer.y, pointer.targetY, 0.14);
      pointer.strength = lerp(pointer.strength, pointer.targetStrength, 0.12);

      const hubs = currentState.hubs.map((h, i) => {
        const nh = nextState.hubs[i];
        const driftX = prefersReducedMotion
          ? 0
          : Math.sin(tSec * 0.45 + h.labelPhase) * 4;
        const driftY = prefersReducedMotion
          ? 0
          : Math.cos(tSec * 0.38 + h.labelPhase * 1.3) * 3.5;

        const baseX = lerp(h.x, nh.x, mix) + xShift;
        const baseY = lerp(h.y, nh.y, mix);

        let hx = baseX * width + driftX;
        let hy = baseY * height + driftY;

        if (!prefersReducedMotion && pointer.strength > 0.01) {
          const dx = pointer.x - hx;
          const dy = pointer.y - hy;
          const dist = Math.hypot(dx, dy);
          const attractRadius = 260;
          if (dist > 1 && dist < attractRadius) {
            const pull = (1 - dist / attractRadius) * 0.16 * pointer.strength;
            hx += dx * pull;
            hy += dy * pull;
          }
        }

        return {
          x: Math.min(width - 18, hx),
          y: Math.max(18, Math.min(height - 18, hy)),
          radius: lerp(h.radius, nh.radius, mix) * (isMobile ? 0.84 : 1),
          kind: h.kind,
          phase: h.labelPhase,
        };
      });

      // 3. Calm dot-by-dot local illumination around hubs AND active cursor
      const influenceRadius = isMobile ? 42 : 62;
      const cursorRadius = 115;
      for (let i = 0; i < matrixPoints.length; i++) {
        const pt = matrixPoints[i];

        let cursorGlow = 0;
        if (!prefersReducedMotion && pointer.strength > 0.02) {
          const cdx = pt.x - pointer.x;
          const cdy = pt.y - pointer.y;
          const cDistSq = cdx * cdx + cdy * cdy;
          if (cDistSq < cursorRadius * cursorRadius) {
            const cDist = Math.sqrt(cDistSq);
            cursorGlow = (1 - cDist / cursorRadius) * pointer.strength;
          }
        }

        if (pt.x < width * 0.38 && cursorGlow <= 0.05) continue;

        let maxGlow = 0;
        if (pt.x >= width * 0.38) {
          for (let h = 0; h < hubs.length; h++) {
            const hub = hubs[h];
            const dx = pt.x - hub.x;
            const dy = pt.y - hub.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < influenceRadius * influenceRadius) {
              const dist = Math.sqrt(distSq);
              const proximity = 1 - dist / influenceRadius;
              const wave =
                0.6 +
                0.4 * Math.sin(tSec * 1.15 - dist * 0.06 + pt.phase * 0.5);
              maxGlow = Math.max(maxGlow, proximity * wave);
            }
          }
        }

        const totalGlow = Math.max(maxGlow, cursorGlow * 0.95);
        if (totalGlow > 0.12) {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.3 + totalGlow * 1.45, 0, Math.PI * 2);
          ctx.fillStyle =
            cursorGlow > 0.35
              ? `rgba(54, 92, 125, ${Math.min(0.65, cursorGlow * 0.52)})`
              : totalGlow > 0.58
                ? `rgba(54, 92, 125, ${totalGlow * 0.36})`
                : `rgba(167, 199, 231, ${totalGlow * 0.72})`;
          ctx.fill();
        }
      }

      // 4. Curved Bezier communication paths & subtle signal pulses
      const globalAlpha = isMobile ? 0.55 : 0.92;
      ctx.save();
      ctx.globalAlpha = globalAlpha;

      CONNECTIONS.forEach((conn) => {
        const a = hubs[conn.from];
        const b = hubs[conn.to];
        if (!a || !b) return;

        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const cx = mx + nx * conn.bend;
        const cy = my + ny * conn.bend;

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(cx, cy, b.x, b.y);

        if (conn.dashed) {
          ctx.setLineDash([3, 4]);
          ctx.strokeStyle = 'rgba(54, 92, 125, 0.24)';
          ctx.lineWidth = 0.85;
        } else {
          ctx.setLineDash([]);
          ctx.strokeStyle = 'rgba(167, 199, 231, 0.78)';
          ctx.lineWidth = 1.15;
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Flowing signal pulse along communication path
        if (!prefersReducedMotion) {
          const progress = (tSec * conn.signalSpeed + conn.signalOffset) % 1;
          const trailPos = Math.max(0, progress - 0.045);
          const p = getQuadPoint(a.x, a.y, cx, cy, b.x, b.y, progress);
          const tp = getQuadPoint(a.x, a.y, cx, cy, b.x, b.y, trailPos);

          ctx.beginPath();
          ctx.arc(tp.x, tp.y, 1.5, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(167, 199, 231, 0.55)';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.3, 0, Math.PI * 2);
          ctx.fillStyle = conn.dashed
            ? 'rgba(54, 92, 125, 0.45)'
            : 'rgba(20, 45, 78, 0.65)';
          ctx.fill();
        }
      });

      // 5. Focal & secondary network hub nodes
      hubs.forEach((hub) => {
        const pulse = prefersReducedMotion
          ? 0.5
          : 0.5 + 0.5 * Math.sin(tSec * 1.4 + hub.phase);

        if (hub.kind === 'primary') {
          // Outer soft evaluation signal ring
          ctx.beginPath();
          ctx.arc(hub.x, hub.y, hub.radius + 7 + pulse * 4, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(167, 199, 231, ${0.42 - pulse * 0.14})`;
          ctx.lineWidth = 1;
          ctx.stroke();

          // Node body
          ctx.beginPath();
          ctx.arc(hub.x, hub.y, hub.radius, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.strokeStyle = '#142D4E';
          ctx.lineWidth = 1.6;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(hub.x, hub.y, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = '#142D4E';
          ctx.fill();
        } else if (hub.kind === 'channel') {
          ctx.beginPath();
          ctx.arc(hub.x, hub.y, hub.radius + 4 + pulse * 2.5, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(214, 231, 245, 0.85)';
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(hub.x, hub.y, hub.radius, 0, Math.PI * 2);
          ctx.fillStyle = '#EEF5FB';
          ctx.fill();
          ctx.strokeStyle = '#365C7D';
          ctx.lineWidth = 1.25;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(hub.x, hub.y, 1.5, 0, Math.PI * 2);
          ctx.fillStyle = '#A7C7E7';
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(hub.x, hub.y, hub.radius, 0, Math.PI * 2);
          ctx.fillStyle = '#A7C7E7';
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
      });

      ctx.restore();

      // 6. Soft left-side readability scrim so headline and CTA stay crisp
      const fadeGrad = ctx.createLinearGradient(0, 0, width * 0.68, 0);
      fadeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.94)');
      fadeGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.78)');
      fadeGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = fadeGrad;
      ctx.fillRect(0, 0, width * 0.7, height);
    };

    const tick = (now: number) => {
      drawFrame(now);
      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(tick);
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
      if (prefersReducedMotion) {
        drawFrame(0);
      } else {
        animationFrameId = window.requestAnimationFrame(tick);
      }
    };

    resize();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
      resizeObserver = new ResizeObserver(() => {
        resize();
        if (prefersReducedMotion) {
          drawFrame(0);
        }
      });
      resizeObserver.observe(canvas.parentElement);
    }

    const handleWindowResize = () => {
      resize();
      if (prefersReducedMotion) {
        drawFrame(0);
      }
    };

    const parentEl = canvas.parentElement;
    const handlePointerMove = (e: MouseEvent) => {
      const rect = (parentEl ?? canvas).getBoundingClientRect();
      pointer.targetX = e.clientX - rect.left;
      pointer.targetY = e.clientY - rect.top;
      pointer.targetStrength = 1;
    };
    const handlePointerLeave = () => {
      pointer.targetStrength = 0;
    };

    parentEl?.addEventListener('mousemove', handlePointerMove, { passive: true });
    parentEl?.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('resize', handleWindowResize);
    motionQuery.addEventListener('change', handleMotionChange);

    if (prefersReducedMotion) {
      drawFrame(0);
    } else {
      animationFrameId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
      }
      parentEl?.removeEventListener('mousemove', handlePointerMove);
      parentEl?.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('resize', handleWindowResize);
      motionQuery.removeEventListener('change', handleMotionChange);
      resizeObserver?.disconnect();
    };
  }, []);

  return (
    <canvas
      id="seek-network"
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
};
