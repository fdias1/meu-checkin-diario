"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#c4f07a", "#ffd166", "#ff7a59", "#7cc6fe", "#ff9ecb", "#ffffff"];

// Igual ao fundo de .celebration em globals.css
const BACKGROUND = "#0c2418";

const random = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Cada efeito expõe update(dt, largura, altura) e draw(ctx), com dt em segundos.

function createStreamers(width, height) {
  const spawn = (y) => ({
    x: random(0, width),
    y,
    length: random(110, 220),
    radius: random(7, 13),
    pitch: random(24, 36),
    thickness: random(4, 6),
    speed: random(35, 65),
    spin: random(1.5, 3) * pick([-1, 1]),
    phase: random(0, Math.PI * 2),
    sway: random(10, 28),
    color: pick(COLORS),
  });
  const count = Math.round(Math.min(Math.max(width / 75, 6), 18));
  const items = Array.from({ length: count }, () => spawn(random(-200, height)));

  return {
    update(dt, w, h) {
      items.forEach((s, i) => {
        s.y += s.speed * dt;
        s.phase += s.spin * dt;
        if (s.y > h) {
          items[i] = { ...spawn(-s.length), x: random(0, w) };
        }
      });
    },
    draw(ctx) {
      const step = 2;
      ctx.lineCap = "round";
      for (const s of items) {
        const point = (d) => {
          const angle = (d / s.pitch) * Math.PI * 2 + s.phase;
          const drift = Math.sin((s.y + d) / 90) * s.sway;
          return [s.x + drift + Math.sin(angle) * s.radius, s.y + d, angle];
        };
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.thickness;
        // O verso da fita vem primeiro e mais escuro, o que dá o efeito de espiral.
        for (const front of [false, true]) {
          ctx.globalAlpha = front ? 1 : 0.4;
          ctx.beginPath();
          for (let d = 0; d < s.length; d += step) {
            const [x1, y1, angle] = point(d);
            if (Math.cos(angle) >= 0 !== front) continue;
            const [x2, y2] = point(d + step);
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
          }
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    },
  };
}

function createConfetti(width, height) {
  const spawn = (y) => ({
    x: random(0, width),
    y,
    size: random(6, 11),
    speed: random(45, 110),
    sway: random(15, 45),
    phase: random(0, Math.PI * 2),
    rotation: random(0, Math.PI * 2),
    spin: random(-2, 2),
    flip: random(2, 5),
    round: Math.random() < 0.25,
    color: pick(COLORS),
  });
  const count = Math.round(Math.min(Math.max((width * height) / 8000, 45), 160));
  const items = Array.from({ length: count }, () => spawn(random(-20, height)));

  return {
    update(dt, w, h) {
      items.forEach((p, i) => {
        p.phase += dt;
        p.y += p.speed * dt;
        p.x += Math.sin(p.phase * 1.5) * p.sway * dt;
        p.rotation += p.spin * dt;
        if (p.y > h + 20) items[i] = { ...spawn(-20), x: random(0, w) };
      });
    },
    draw(ctx) {
      for (const p of items) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(1, Math.cos(p.phase * p.flip));
        ctx.fillStyle = p.color;
        if (p.round) {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size / 1.5);
        }
        ctx.restore();
      }
    },
  };
}

// Fundo da página quando a meta é batida: confetes e serpentinas sem parar.
export default function Celebration({ paused }) {
  const canvasRef = useRef(null);
  const pausedRef = useRef(paused);
  const resumeRef = useRef(() => {});

  // Pinta as barras do navegador com o fundo da comemoração enquanto ela existir.
  // Alguns navegadores usam o theme-color; outros, o fundo do body (globals.css).
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return;
    const previous = meta.content;
    meta.content = BACKGROUND;
    return () => {
      meta.content = previous;
    };
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) resumeRef.current();
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let frame = null;
    let last = null;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      layers.forEach((layer) => layer.draw(ctx));
    };

    const update = (dt) =>
      layers.forEach((layer) => layer.update(dt, width, height));

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const tick = (now) => {
      frame = null;
      if (pausedRef.current || reducedMotion.matches) return;
      // Limita o salto ao voltar de uma aba em segundo plano.
      update(last === null ? 0 : Math.min((now - last) / 1000, 0.05));
      last = now;
      draw();
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (frame !== null) return;
      last = null;
      frame = requestAnimationFrame(tick);
    };

    const handleResize = () => {
      resize();
      draw();
    };

    resize();
    const layers = [
      createStreamers(width, height),
      createConfetti(width, height),
    ];
    // Com movimento reduzido, este é o único quadro exibido.
    draw();

    resumeRef.current = start;
    start();
    window.addEventListener("resize", handleResize);
    reducedMotion.addEventListener("change", start);

    return () => {
      cancelAnimationFrame(frame);
      resumeRef.current = () => {};
      window.removeEventListener("resize", handleResize);
      reducedMotion.removeEventListener("change", start);
    };
  }, []);

  return (
    <div className="celebration" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
