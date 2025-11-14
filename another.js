let t = 0;
let terrainLayers = [];
let noiseOffsets = [];
let particles = [];
let fireflies = [];
let meteors = [];
let clouds = [];
let bgColorCurrent;

// Buttons and controls
let dayNightBtn, autoCycleBtn, resetBtn;
let isDay = true;
let autoCycle = false;

// Smooth sun/moon positions for manual toggle
let sunYCurrent = 0;
let moonYCurrent = 0;

function setup() {
    createCanvas(windowWidth, windowHeight);
    bgColorCurrent = color(20, 24, 40); // start with night color

    setupTerrain();
    setupParticles(100);
    setupFireflies(50);
    setupMeteors(5);
    setupButtons();
    setupClouds(12);

    // Initialize smooth positions
    sunYCurrent = height * 0.5 + sin(t * 0.01) * height * 0.4;
    moonYCurrent = height * 0.5 + sin(t * 0.008 + PI) * height * 0.35;
}

function setupClouds(count = 10) {
    clouds = [];
    for (let i = 0; i < count; i++) {
        clouds.push({
            x: random(width),
            y: random(height / 3),
            w: random(80, 200),
            h: random(40, 80),
            speed: random(0.2, 0.6)
        });
    }
}


function draw() {
    // Semi-transparent overlay for trails
    fill(0, 0, 0, 20);
    rect(0, 0, width, height);

    if (autoCycle) t += 1; 
    drawDynamicSky();
    drawTerrain();

    updateParticles();
    drawParticles();

    updateFireflies();
    drawFireflies();

    updateMeteors();
    drawMeteors();
}


// ------------------ Buttons ------------------
function setupButtons() {
    dayNightBtn = createButton('Toggle Day/Night');
    dayNightBtn.position(20, 20);
    dayNightBtn.mousePressed(() => {
        isDay = !isDay;
    });

    autoCycleBtn = createButton('Auto Cycle');
    autoCycleBtn.position(20, 60);
    autoCycleBtn.mousePressed(() => {
        autoCycle = !autoCycle;
    });

    resetBtn = createButton('Reset');
    resetBtn.position(20, 100);
    resetBtn.mousePressed(() => {
        t = 0;
        particles = [];
        fireflies = [];
        meteors = [];
        setupParticles(100);
        setupFireflies(50);
        setupMeteors(5);
    });
}

// ------------------ Dynamic Sky ------------------
function drawDynamicSky() {
    // Determine target background color based on manual toggle or auto cycle
    let bgTarget = isDay ? color(135, 206, 250) : color(20, 24, 40); // Day: sky blue, Night: dark blue
    if (autoCycle) {
        let showSun = sin(t * 0.01) > 0;
        bgTarget = showSun ? color(135, 206, 250) : color(20, 24, 40);
    }

    // Smoothly interpolate background color    
    bgColorCurrent = lerpColor(bgColorCurrent, bgTarget, 0.05);
    background(bgColorCurrent);

    // ---------- Stars ----------
    if (!isDay || (autoCycle && sin(t * 0.01) <= 0)) {
        noStroke();
        for (let i = 0; i < 100; i++) {
            let x = random(width);
            let y = random(height / 2);
            let brightness = random(150, 255);
            fill(255, 255, 255, brightness);
            ellipse(x, y, random(1, 3));
        }
    }

    // ---------- Clouds ----------
    noStroke();
    for (let c of clouds) {
        // Day: white, Night: light gray/blue
        let col = isDay ? color(255, 255, 255, 180) : color(200, 200, 220, 150);
        fill(col);
        ellipse(c.x, c.y, c.w, c.h);
        ellipse(c.x + c.w * 0.3, c.y + 10, c.w * 0.7, c.h * 0.6);
        ellipse(c.x - c.w * 0.3, c.y + 5, c.w * 0.8, c.h * 0.7);

        // Move cloud
        c.x += c.speed;
        if (c.x - c.w > width) c.x = -c.w; // wrap around
    }

    let showSun = false;
    let showMoon = false;
    if (autoCycle) {
        showSun = sin(t * 0.01) > 0;
        showMoon = !showSun;
    } else {
        showSun = isDay;
        showMoon = !isDay;
    }

    // Sun
    if (showSun) {
        let sunX = width * 0.5 + cos(t * 0.01) * width * 0.4;
        let targetSunY = height * 0.5 + sin(t * 0.01) * height * 0.4;
        sunYCurrent = lerp(sunYCurrent, targetSunY, 0.05);

        fill(255, 204, 0);
        noStroke();
        ellipse(sunX, sunYCurrent, 80);

        // Sun glow
        for (let r = 50; r < 120; r += 15) {
            fill(255, 204, 0, map(r, 50, 120, 50, 0));
            ellipse(sunX, sunYCurrent, r);
        }
    }

    // Moon
    if (showMoon) {
        let moonX = width * 0.5 + cos(t * 0.008 + PI) * width * 0.35;
        let targetMoonY = height * 0.5 + sin(t * 0.008 + PI) * height * 0.35;
        moonYCurrent = lerp(moonYCurrent, targetMoonY, 0.05);

        fill(220);
        ellipse(moonX, moonYCurrent, 60);

        // Moon glow
        for (let r = 60; r < 180; r += 15) {
            fill(255, 255, 255, map(r, 60, 180, 100, 0));
            ellipse(moonX, moonYCurrent, r);
        }
    }
}


// ------------------ Terrain ------------------
function setupTerrain() {
    terrainLayers = [];
    noiseOffsets = [];
    let numLayers = 5;
    for (let i = 0; i < numLayers; i++) {
        terrainLayers.push([]);
        noiseOffsets.push(random(1000));
    }
}

function drawTerrain() {
    noStroke();
    for (let i = 0; i < terrainLayers.length; i++) {
        // Base day and night colors
        let dayColor = color(80 + i * 20, 180 + i * 15, 100 + i * 10);  // brighter for day
        let nightColor = color(50 + i * 20, 100 + i * 20, 150 + i * 10); // darker for night

        // Choose target based on current bg (smoothly)
        let targetColor = lerpColor(nightColor, dayColor, isDay ? 1 : 0);
        fill(targetColor);

        beginShape();
        for (let x = 0; x <= width; x += 10) {
            let y = height - map(noise(noiseOffsets[i] + x * 0.005, t * 0.002), 0, 1, 50, 200) - i * 30;
            vertex(x, y);
        }
        vertex(width, height);
        vertex(0, height);
        endShape(CLOSE);

        noiseOffsets[i] += 0.001; // Animate terrain
    }
}


// ------------------ Particles ------------------
function setupParticles(count) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x: random(width),
            y: random(height / 2),
            vx: random(-0.5, 0.5),
            vy: random(-0.2, 0.2),
            lifespan: random(100, 300)
        });
    }
}

function updateParticles() {
    for (let p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.lifespan -= 1;
    }
    particles = particles.filter(p => p.lifespan > 0);
}

function drawParticles() {
    noStroke();
    for (let p of particles) {
        // Fade based on lifespan
        let alpha = map(p.lifespan, 0, 300, 0, 255);
        fill(255, 200, 100, alpha);
        ellipse(p.x, p.y, 5);
    }
}


// ------------------ Fireflies ------------------
function setupFireflies(count) {
    for (let i = 0; i < count; i++) {
        fireflies.push({
            x: random(width),
            y: random(height / 2),
            vx: random(-1, 1),
            vy: random(-0.5, 0.5),
            size: random(2, 5)
        });
    }
}

function updateFireflies() {
    for (let f of fireflies) {
        f.x += f.vx;
        f.y += f.vy;
        if (f.x < 0 || f.x > width) f.vx *= -1;
        if (f.y < 0 || f.y > height / 2) f.vy *= -1;
    }
}

function drawFireflies() {
    noStroke();
    for (let f of fireflies) {
        // Random flicker factor
        let flicker = random(0.6, 1.3);
        fill(200, 255, 150, 180 * flicker);
        ellipse(f.x, f.y, f.size * flicker);
    }
}


// ------------------ Meteors ------------------
function setupMeteors(count) {
    for (let i = 0; i < count; i++) {
        meteors.push({
            x: random(width),
            y: random(-height, 0),
            vx: random(3, 6),
            vy: random(2, 5),
            size: random(3, 6)
        });
    }
}

function updateMeteors() {
    for (let m of meteors) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y > height) {
            m.x = random(width);
            m.y = random(-height, 0);
        }
    }
}

function drawMeteors() {
    noStroke();
    fill(255, 255, 255);
    for (let m of meteors) {
        ellipse(m.x, m.y, m.size, m.size * 0.5);
    }
}

// ------------------ Window Resize ------------------
function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
}

