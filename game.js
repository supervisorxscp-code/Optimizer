// Cute 2D Dino Runner for 20/10
(function(){
  /** @type {HTMLCanvasElement} */
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const restartBtn = document.getElementById('restart');

  // Game world units are pixels
  const WORLD = {
    gravity: 0.5,
    groundY: canvas.height - 40,
    speed: 5,
    speedMax: 10
  };

  const state = {
    running: true,
    score: 0,
    highScore: 0,
    frame: 0,
    obstacles: [],
    particles: [],
  };

  function rand(min, max) { return Math.random() * (max - min) + min; }

  // Cute Dino character, drawn with rounded shapes
  class Dino {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = 60;
      this.y = WORLD.groundY - 50;
      this.width = 46;
      this.height = 50;
      this.vy = 0;
      this.isOnGround = true;
      this.blink = 0;
    }
    jump() {
      if (this.isOnGround) {
        this.vy = -10.6;
        this.isOnGround = false;
      }
    }
    update() {
      this.vy += WORLD.gravity;
      this.y += this.vy;
      if (this.y >= WORLD.groundY - this.height) {
        this.y = WORLD.groundY - this.height;
        this.vy = 0;
        this.isOnGround = true;
      }
      // tiny blink animation
      if ((state.frame % 60) === 0) this.blink = (this.blink + 1) % 2;
    }
    draw(ctx) {
      const x = this.x, y = this.y, w = this.width, h = this.height;
      ctx.save();
      ctx.translate(0.5,0.5);
      // body
      roundRect(ctx, x, y + 8, w, h - 8, 12, '#7dd3fc');
      // belly
      roundRect(ctx, x + 8, y + 22, w - 16, h - 32, 12, '#bfe8ff');
      // head
      roundRect(ctx, x + 26, y - 10, 32, 28, 10, '#7dd3fc');
      // eye
      ctx.fillStyle = '#1f2937';
      ctx.beginPath();
      ctx.arc(x + 44, y + 3, this.blink ? 2 : 3.5, 0, Math.PI * 2);
      ctx.fill();
      // blush
      ctx.fillStyle = 'rgba(255, 105, 180, 0.5)';
      ctx.beginPath(); ctx.arc(x + 36, y + 8, 4, 0, Math.PI * 2); ctx.fill();
      // leg
      roundRect(ctx, x + 8, y + h - 12, 14, 12, 6, '#60a5fa');
      roundRect(ctx, x + 24, y + h - 12, 14, 12, 6, '#60a5fa');
      // tail
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.moveTo(x + 6, y + 18);
      ctx.quadraticCurveTo(x - 12, y + 6, x + 2, y + 2);
      ctx.quadraticCurveTo(x + 12, y + 12, x + 10, y + 20);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    get hitbox() { return { x: this.x + 10, y: this.y + 10, w: this.width - 18, h: this.height - 16 }; }
  }

  class Cactus {
    constructor() {
      this.w = rand(18, 26);
      this.h = rand(28, 46);
      this.x = canvas.width + rand(0, 80);
      this.y = WORLD.groundY - this.h;
      this.speed = WORLD.speed;
      this.hue = rand(140, 180);
    }
    update() {
      this.x -= this.speed;
    }
    draw(ctx) {
      const radius = 8;
      roundRect(ctx, this.x, this.y, this.w, this.h, radius, `hsl(${this.hue} 60% 50%)`);
      // cute flower on top
      ctx.fillStyle = '#ff72b6';
      ctx.beginPath();
      ctx.arc(this.x + this.w/2, this.y - 4, 4, 0, Math.PI*2);
      ctx.fill();
    }
    get hitbox() { return { x: this.x + 2, y: this.y + 2, w: this.w - 4, h: this.h - 4 }; }
  }

  class Cloud {
    constructor() {
      this.x = canvas.width + rand(0, 200);
      this.y = rand(30, 120);
      this.speed = rand(0.5, 1.2);
      this.scale = rand(0.8, 1.4);
    }
    update() { this.x -= this.speed; }
    draw(ctx) {
      ctx.save();
      ctx.globalAlpha = 0.7;
      drawCloud(ctx, this.x, this.y, this.scale);
      ctx.restore();
    }
  }

  class Particle {
    constructor(x,y,color) {
      this.x = x; this.y = y; this.vx = rand(-2,2); this.vy = rand(-2, -6);
      this.life = rand(30, 50);
      this.color = color || '#ff72b6';
    }
    update(){ this.x+=this.vx; this.y+=this.vy; this.vy += 0.2; this.life--; }
    draw(ctx){ ctx.fillStyle = this.color; ctx.fillRect(this.x, this.y, 3, 3); }
  }

  function roundRect(ctx, x, y, w, h, r, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fill();
  }

  function drawCloud(ctx, x, y, s) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, 14*s, 0, Math.PI*2);
    ctx.arc(x+16*s, y-6*s, 18*s, 0, Math.PI*2);
    ctx.arc(x+32*s, y, 14*s, 0, Math.PI*2);
    ctx.fill();
  }

  function rectsIntersect(a,b){ return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

  const dino = new Dino();
  const clouds = Array.from({length: 4}, () => new Cloud());

  function resetGame(){
    state.running = true;
    state.score = 0;
    state.frame = 0;
    state.obstacles = [];
    state.particles = [];
    WORLD.speed = 5;
    dino.reset();
    restartBtn.hidden = true;
    scoreEl.textContent = '0';
  }

  function spawnObstacle(){
    if (state.obstacles.length < 3) {
      state.obstacles.push(new Cactus());
    }
  }

  function update(){
    state.frame++;

    // difficulty ramp
    if (WORLD.speed < WORLD.speedMax && state.frame % 600 === 0) {
      WORLD.speed += 0.8;
    }

    dino.update();

    // spawn obstacles
    if (state.frame % Math.max(40, 110 - WORLD.speed*10) === 0) spawnObstacle();

    // move obstacles and remove off-screen
    state.obstacles.forEach(o => { o.update(); });
    state.obstacles = state.obstacles.filter(o => o.x + o.w > -10);

    // clouds
    clouds.forEach(c=>{ c.update(); if (c.x < -60) { c.x = canvas.width + rand(0, 200); c.y = rand(30,120); } });

    // particles
    state.particles.forEach(p => p.update());
    state.particles = state.particles.filter(p => p.life > 0);

    // scoring
    if (state.frame % 5 === 0) {
      state.score++;
      scoreEl.textContent = String(state.score);
    }

    // collision detection
    const hb = dino.hitbox;
    for (const o of state.obstacles) {
      if (rectsIntersect(hb, o.hitbox)) {
        gameOver();
        break;
      }
    }
  }

  function gameOver(){
    state.running = false;
    restartBtn.hidden = false;
    state.highScore = Math.max(state.highScore, state.score);
    // burst particles
    for (let i=0; i<24; i++) state.particles.push(new Particle(dino.x + dino.width/2, dino.y + dino.height/2, i%2? '#ff72b6':'#8cd1ff'));
  }

  function draw(){
    // clear
    ctx.clearRect(0,0,canvas.width,canvas.height);

    // sky gradient
    const g = ctx.createLinearGradient(0,0,0,canvas.height);
    g.addColorStop(0,'#fff8fc');
    g.addColorStop(1,'#e9f6ff');
    ctx.fillStyle = g;
    ctx.fillRect(0,0,canvas.width,canvas.height);

    // clouds
    clouds.forEach(c=>c.draw(ctx));

    // ground
    ctx.strokeStyle = '#ffd0e6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, WORLD.groundY);
    for (let x=0; x<=canvas.width; x+=16) {
      const y = WORLD.groundY + Math.sin((x + state.frame*3) * 0.03) * 1.2;
      ctx.lineTo(x, y);
    }
    ctx.stroke();

    // obstacles
    state.obstacles.forEach(o => o.draw(ctx));

    // dino
    dino.draw(ctx);

    // particles
    state.particles.forEach(p => p.draw(ctx));

    // overlays
    if (!state.running) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.fillStyle = '#ff4c9f';
      ctx.font = 'bold 24px Grandstander, system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('Ôi không! Dino vấp rồi 😅', canvas.width/2, canvas.height/2 - 10);
      ctx.fillStyle = '#2b2b2b';
      ctx.font = '16px Inter, system-ui';
      ctx.fillText(`Điểm: ${state.score} • Kỷ lục: ${state.highScore} — nhấn R để chơi lại`, canvas.width/2, canvas.height/2 + 18);
    }
  }

  function loop(){
    if (state.running) update();
    draw();
    requestAnimationFrame(loop);
  }

  function onKey(e){
    if (e.code === 'Space' || e.code === 'ArrowUp') {
      e.preventDefault();
      if (!state.running) return; // ignore when game over, use R to restart
      dino.jump();
    } else if (e.code === 'KeyR') {
      resetGame();
    }
  }

  function onPointer(){
    if (state.running) dino.jump(); else resetGame();
  }

  restartBtn.addEventListener('click', resetGame);
  window.addEventListener('keydown', onKey);
  canvas.addEventListener('pointerdown', onPointer);

  // Focus for keyboard on load
  window.addEventListener('load', () => { canvas.focus(); });

  loop();
})();
