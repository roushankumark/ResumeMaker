// ============================================================
// Cosmic Interactive Background — AntiGravity v3 FINAL
// Features: twinkling starfield, sparkle flashes, shooting stars,
// neon cursor bloom, ripple waves, particle burst on hover,
// neon trail, depth parallax, breathing nebula orbs
// ============================================================
(function () {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, animId, frameCount = 0;
    const isMobile = window.matchMedia('(hover: none)').matches;
    const mouse = { x: -9999, y: -9999, prevX: -9999, prevY: -9999, speed: 0, active: false };

    // ---- Configuration ----
    const STAR_COUNT = isMobile ? 50 : 100;
    const SPARKLE_COUNT = isMobile ? 8 : 20;
    const NEBULA_COUNT = isMobile ? 3 : 5;
    const SHOOTING_CHANCE = isMobile ? 0.0015 : 0.005;
    const MAX_TRAILS = isMobile ? 0 : 40;
    const MAX_RIPPLES = isMobile ? 0 : 5;

    const stars = [];
    const sparkles = [];
    const nebulae = [];
    const shootings = [];
    const trails = [];
    const ripples = [];
    const bursts = [];

    // ---- Star colors palette ----
    const STAR_COLORS = [
        { r: 176, g: 164, b: 255 }, // lavender
        { r: 0, g: 229, b: 208 }, // cyan
        { r: 130, g: 170, b: 255 }, // blue
        { r: 200, g: 180, b: 255 }, // light purple
        { r: 255, g: 200, b: 230 }, // soft pink
        { r: 220, g: 220, b: 255 }, // white-blue
    ];

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    // ---- Mouse tracking ----
    const glow = document.getElementById('mouseGlow');
    let lastBurstTime = 0;

    if (!isMobile) {
        document.addEventListener('mousemove', e => {
            mouse.prevX = mouse.x;
            mouse.prevY = mouse.y;
            mouse.x = e.clientX;
            mouse.y = e.clientY;
            mouse.active = true;
            const dx = mouse.x - mouse.prevX;
            const dy = mouse.y - mouse.prevY;
            mouse.speed = Math.sqrt(dx * dx + dy * dy);

            // Mouse glow follows cursor
            if (glow) {
                glow.style.transform = `translate(${e.clientX - 300}px, ${e.clientY - 300}px)`;
                // Scale glow based on speed
                const scale = 1 + Math.min(mouse.speed * 0.003, 0.3);
                glow.style.width = (600 * scale) + 'px';
                glow.style.height = (600 * scale) + 'px';
            }

            // Neon trail particles
            if (mouse.speed > 2 && trails.length < MAX_TRAILS) {
                const angle = Math.atan2(dy, dx);
                trails.push({
                    x: e.clientX + (Math.random() - 0.5) * 6,
                    y: e.clientY + (Math.random() - 0.5) * 6,
                    life: 1,
                    size: 1.5 + Math.min(mouse.speed * 0.08, 3),
                    vx: -Math.cos(angle) * 0.5 + (Math.random() - 0.5) * 0.3,
                    vy: -Math.sin(angle) * 0.5 + (Math.random() - 0.5) * 0.3,
                    color: STAR_COLORS[Math.floor(Math.random() * 3)]
                });
            }

            // Ripple wave on fast movement
            if (mouse.speed > 15 && ripples.length < MAX_RIPPLES) {
                ripples.push({
                    x: e.clientX,
                    y: e.clientY,
                    radius: 5,
                    maxRadius: 80 + mouse.speed * 1.5,
                    life: 1,
                    color: STAR_COLORS[Math.floor(Math.random() * 3)]
                });
            }

            // Particle burst on sudden fast moves
            const now = Date.now();
            if (mouse.speed > 30 && now - lastBurstTime > 300) {
                lastBurstTime = now;
                for (let i = 0; i < 8; i++) {
                    const bAngle = (Math.PI * 2 / 8) * i + Math.random() * 0.4;
                    const bSpeed = 1.5 + Math.random() * 2;
                    bursts.push({
                        x: e.clientX,
                        y: e.clientY,
                        vx: Math.cos(bAngle) * bSpeed,
                        vy: Math.sin(bAngle) * bSpeed,
                        life: 1,
                        size: 1.5 + Math.random(),
                        color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)]
                    });
                }
            }
        });
    }

    // ================================================================
    // TWINKLING STARS — depth-layered with pulse/twinkle
    // ================================================================
    class Star {
        constructor() { this.init(); }
        init() {
            this.x = Math.random() * W;
            this.y = Math.random() * H;
            this.depth = Math.random();
            this.size = this.depth * 2.2 + 0.4;
            this.vx = (Math.random() - 0.5) * (this.depth * 0.2 + 0.02);
            this.vy = (Math.random() - 0.5) * (this.depth * 0.2 + 0.02);
            this.baseAlpha = this.depth * 0.35 + 0.08;
            this.twinkleSpeed = 0.001 + Math.random() * 0.003;
            this.twinklePhase = Math.random() * Math.PI * 2;
            this.color = STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)];
            // Occasional bright twinkle burst
            this.flashTimer = Math.random() * 600 + 200;
            this.flashCounter = Math.floor(Math.random() * this.flashTimer);
            this.isFlashing = false;
            this.flashBrightness = 0;
        }
        update(t) {
            this.x += this.vx;
            this.y += this.vy;
            if (this.x < -10) this.x = W + 10;
            if (this.x > W + 10) this.x = -10;
            if (this.y < -10) this.y = H + 10;
            if (this.y > H + 10) this.y = -10;

            // Mouse warp — particles push outward
            if (!isMobile && mouse.active && mouse.speed > 0.5) {
                const dx = this.x - mouse.x;
                const dy = this.y - mouse.y;
                const distSq = dx * dx + dy * dy;
                const warpR = 180 + mouse.speed * 3;
                if (distSq < warpR * warpR) {
                    const dist = Math.sqrt(distSq);
                    const force = ((warpR - dist) / warpR) * mouse.speed * 0.015 * this.depth;
                    this.x += (dx / dist) * force;
                    this.y += (dy / dist) * force;
                }
            }

            // Twinkle pulse
            const pulse = Math.sin(t * this.twinkleSpeed + this.twinklePhase);
            this.alpha = this.baseAlpha + pulse * 0.15;

            // Random flash
            this.flashCounter++;
            if (this.flashCounter >= this.flashTimer) {
                this.isFlashing = true;
                this.flashBrightness = 1;
                this.flashCounter = 0;
                this.flashTimer = 300 + Math.random() * 500;
            }
            if (this.isFlashing) {
                this.flashBrightness -= 0.025;
                if (this.flashBrightness <= 0) {
                    this.isFlashing = false;
                    this.flashBrightness = 0;
                }
            }
        }
        draw() {
            const a = Math.max(0.03, this.alpha);
            const c = this.color;

            // Glow halo for bright/flashing stars
            if (this.depth > 0.6 || this.isFlashing) {
                const glowSize = this.size * (3 + this.flashBrightness * 6);
                const glowAlpha = (a * 0.15) + this.flashBrightness * 0.3;
                const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, glowSize);
                grad.addColorStop(0, `rgba(${c.r},${c.g},${c.b}, ${glowAlpha})`);
                grad.addColorStop(1, `rgba(${c.r},${c.g},${c.b}, 0)`);
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(this.x, this.y, glowSize, 0, Math.PI * 2);
                ctx.fill();
            }

            // Core dot
            const coreAlpha = Math.min(1, a + this.flashBrightness * 0.6);
            ctx.fillStyle = `rgba(${c.r},${c.g},${c.b}, ${coreAlpha})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size + this.flashBrightness * 1.5, 0, Math.PI * 2);
            ctx.fill();

            // Cross spikes for flashing stars
            if (this.isFlashing && this.flashBrightness > 0.3) {
                const spikeLen = this.size * 4 * this.flashBrightness;
                ctx.strokeStyle = `rgba(${c.r},${c.g},${c.b}, ${this.flashBrightness * 0.5})`;
                ctx.lineWidth = 0.6;
                ctx.beginPath();
                ctx.moveTo(this.x - spikeLen, this.y);
                ctx.lineTo(this.x + spikeLen, this.y);
                ctx.moveTo(this.x, this.y - spikeLen);
                ctx.lineTo(this.x, this.y + spikeLen);
                ctx.stroke();
            }
        }
    }

    // ================================================================
    // SPARKLE FLASHES — random position sparkle bursts
    // ================================================================
    class Sparkle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * W;
            this.y = Math.random() * H;
            this.size = 1 + Math.random() * 2;
            this.life = 0;
            this.maxLife = 30 + Math.random() * 40;
            this.delay = Math.floor(Math.random() * 300);
            this.counter = 0;
            this.color = STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)];
        }
        update() {
            this.counter++;
            if (this.counter < this.delay) return;
            this.life++;
            if (this.life > this.maxLife) this.reset();
        }
        draw() {
            if (this.counter < this.delay) return;
            const progress = this.life / this.maxLife;
            const alpha = progress < 0.5 ? progress * 2 : (1 - progress) * 2;
            if (alpha <= 0.01) return;
            const c = this.color;
            const sz = this.size * (0.5 + alpha * 0.5);

            // 4-point star shape
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(Math.PI / 4);
            ctx.fillStyle = `rgba(${c.r},${c.g},${c.b}, ${alpha * 0.8})`;
            ctx.fillRect(-sz * 3, -0.4, sz * 6, 0.8);
            ctx.fillRect(-0.4, -sz * 3, 0.8, sz * 6);
            ctx.restore();

            // Center dot
            ctx.beginPath();
            ctx.arc(this.x, this.y, sz * 0.6, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${c.r},${c.g},${c.b}, ${alpha})`;
            ctx.fill();
        }
    }

    // ================================================================
    // NEBULA ORBS — breathing, drifting color clouds
    // ================================================================
    class Nebula {
        constructor(i) {
            const palettes = [
                { r: 124, g: 108, b: 240 },
                { r: 0, g: 200, b: 200 },
                { r: 200, g: 100, b: 180 },
                { r: 80, g: 140, b: 255 },
                { r: 160, g: 80, b: 255 }
            ];
            this.color = palettes[i % palettes.length];
            this.x = Math.random() * W;
            this.y = Math.random() * H;
            this.baseRadius = isMobile ? 100 + Math.random() * 80 : 150 + Math.random() * 120;
            this.vx = (Math.random() - 0.5) * 0.25;
            this.vy = (Math.random() - 0.5) * 0.2;
            this.phase = Math.random() * Math.PI * 2;
            this.breathRate = 0.0004 + Math.random() * 0.0004;
        }
        update(t) {
            this.x += this.vx + Math.sin(t * this.breathRate + this.phase) * 0.5;
            this.y += this.vy + Math.cos(t * this.breathRate * 0.7 + this.phase) * 0.4;
            if (this.x < -this.baseRadius * 2) this.x = W + this.baseRadius;
            if (this.x > W + this.baseRadius * 2) this.x = -this.baseRadius;
            if (this.y < -this.baseRadius * 2) this.y = H + this.baseRadius;
            if (this.y > H + this.baseRadius * 2) this.y = -this.baseRadius;
            this.radius = this.baseRadius + Math.sin(t * this.breathRate) * 25;
        }
        draw() {
            const c = this.color;
            const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius);
            grad.addColorStop(0, `rgba(${c.r},${c.g},${c.b}, 0.07)`);
            grad.addColorStop(0.4, `rgba(${c.r},${c.g},${c.b}, 0.03)`);
            grad.addColorStop(1, `rgba(${c.r},${c.g},${c.b}, 0)`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // ================================================================
    // SHOOTING STARS — fast luminous streaks
    // ================================================================
    class ShootingStar {
        constructor() {
            this.x = Math.random() * W * 1.3 - W * 0.15;
            this.y = -20 - Math.random() * 100;
            this.length = 100 + Math.random() * 150;
            this.speed = 5 + Math.random() * 8;
            this.angle = Math.PI / 4 + (Math.random() - 0.5) * 0.4;
            this.life = 1;
            this.decay = 0.006 + Math.random() * 0.008;
            this.width = 1 + Math.random() * 1.5;
            this.color = STAR_COLORS[Math.floor(Math.random() * 3)];
        }
        update() {
            this.x += Math.cos(this.angle) * this.speed;
            this.y += Math.sin(this.angle) * this.speed;
            this.life -= this.decay;
        }
        draw() {
            if (this.life <= 0) return;
            const c = this.color;
            const endX = this.x - Math.cos(this.angle) * this.length * this.life;
            const endY = this.y - Math.sin(this.angle) * this.length * this.life;

            // Glow around head
            const headGlow = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, 8);
            headGlow.addColorStop(0, `rgba(${c.r},${c.g},${c.b}, ${this.life * 0.5})`);
            headGlow.addColorStop(1, `rgba(${c.r},${c.g},${c.b}, 0)`);
            ctx.fillStyle = headGlow;
            ctx.beginPath();
            ctx.arc(this.x, this.y, 8, 0, Math.PI * 2);
            ctx.fill();

            // Trail
            const grad = ctx.createLinearGradient(this.x, this.y, endX, endY);
            grad.addColorStop(0, `rgba(${c.r},${c.g},${c.b}, ${this.life * 0.7})`);
            grad.addColorStop(1, `rgba(${c.r},${c.g},${c.b}, 0)`);
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(endX, endY);
            ctx.strokeStyle = grad;
            ctx.lineWidth = this.width;
            ctx.stroke();
        }
    }

    // ================================================================
    // Initialize
    // ================================================================
    for (let i = 0; i < STAR_COUNT; i++) stars.push(new Star());
    for (let i = 0; i < SPARKLE_COUNT; i++) sparkles.push(new Sparkle());
    for (let i = 0; i < NEBULA_COUNT; i++) nebulae.push(new Nebula(i));

    // ================================================================
    // Draw connections between nearby stars (depth-filtered)
    // ================================================================
    function drawConnections() {
        const maxD = isMobile ? 65 : 95;
        const maxDSq = maxD * maxD;
        for (let i = 0; i < stars.length; i++) {
            for (let j = i + 1; j < stars.length; j++) {
                if (Math.abs(stars[i].depth - stars[j].depth) > 0.25) continue;
                const dx = stars[i].x - stars[j].x;
                const dy = stars[i].y - stars[j].y;
                const dSq = dx * dx + dy * dy;
                if (dSq < maxDSq) {
                    const dist = Math.sqrt(dSq);
                    const a = (1 - dist / maxD) * 0.05 * stars[i].depth;
                    if (a < 0.005) continue;
                    ctx.beginPath();
                    ctx.moveTo(stars[i].x, stars[i].y);
                    ctx.lineTo(stars[j].x, stars[j].y);
                    ctx.strokeStyle = `rgba(176, 164, 255, ${a})`;
                    ctx.lineWidth = 0.4;
                    ctx.stroke();
                }
            }
        }
    }

    // ================================================================
    // Draw neon trails (cursor)
    // ================================================================
    function drawTrails() {
        for (let i = trails.length - 1; i >= 0; i--) {
            const t = trails[i];
            t.x += t.vx;
            t.y += t.vy;
            t.life -= 0.025;
            if (t.life <= 0) { trails.splice(i, 1); continue; }
            const c = t.color;
            const sz = t.size * t.life;

            // Glow
            const grad = ctx.createRadialGradient(t.x, t.y, 0, t.x, t.y, sz * 3);
            grad.addColorStop(0, `rgba(${c.r},${c.g},${c.b}, ${t.life * 0.4})`);
            grad.addColorStop(1, `rgba(${c.r},${c.g},${c.b}, 0)`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(t.x, t.y, sz * 3, 0, Math.PI * 2);
            ctx.fill();

            // Core
            ctx.fillStyle = `rgba(${c.r},${c.g},${c.b}, ${t.life * 0.8})`;
            ctx.beginPath();
            ctx.arc(t.x, t.y, sz, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // ================================================================
    // Draw ripple waves
    // ================================================================
    function drawRipples() {
        for (let i = ripples.length - 1; i >= 0; i--) {
            const r = ripples[i];
            r.radius += 2.5;
            r.life -= 0.02;
            if (r.life <= 0 || r.radius > r.maxRadius) { ripples.splice(i, 1); continue; }
            const c = r.color;
            ctx.beginPath();
            ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${c.r},${c.g},${c.b}, ${r.life * 0.15})`;
            ctx.lineWidth = 1.5 * r.life;
            ctx.stroke();
        }
    }

    // ================================================================
    // Draw particle bursts
    // ================================================================
    function drawBursts() {
        for (let i = bursts.length - 1; i >= 0; i--) {
            const b = bursts[i];
            b.x += b.vx;
            b.y += b.vy;
            b.vx *= 0.97;
            b.vy *= 0.97;
            b.life -= 0.02;
            if (b.life <= 0) { bursts.splice(i, 1); continue; }
            const c = b.color;
            ctx.fillStyle = `rgba(${c.r},${c.g},${c.b}, ${b.life * 0.7})`;
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.size * b.life, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // ================================================================
    // MAIN LOOP
    // ================================================================
    function animate(t) {
        ctx.clearRect(0, 0, W, H);
        frameCount++;

        // Layer 1: Nebula clouds (furthest back)
        nebulae.forEach(n => { n.update(t); n.draw(); });

        // Layer 2: Stars
        stars.forEach(s => { s.update(t); s.draw(); });

        // Layer 3: Sparkle flashes
        sparkles.forEach(sp => { sp.update(); sp.draw(); });

        // Layer 4: Connections
        if (frameCount % 2 === 0) drawConnections(); // Skip every other frame for perf

        // Layer 5: Shooting stars
        if (Math.random() < SHOOTING_CHANCE) {
            shootings.push(new ShootingStar());
        }
        for (let i = shootings.length - 1; i >= 0; i--) {
            shootings[i].update();
            shootings[i].draw();
            if (shootings[i].life <= 0) shootings.splice(i, 1);
        }

        // Layer 6: Mouse effects (desktop only)
        if (!isMobile) {
            drawTrails();
            drawRipples();
            drawBursts();
        }

        // Decay mouse speed
        mouse.speed *= 0.92;

        animId = requestAnimationFrame(animate);
    }

    // Start
    setTimeout(() => requestAnimationFrame(animate), 80);

    // Pause on hidden tab
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) cancelAnimationFrame(animId);
        else requestAnimationFrame(animate);
    });
})();
