let t = 0;
let terrainLayers = [];
let noiseOffsets = [];
let particles = [];
let fireflies = [];
let meteors = [];
let clouds = [];
let stars = [];
let trees = [];
let raindrops = [];
let snowflakes = [];
let bgColorCurrent;

// Camera & parallax
let camX = 0;
let camY = 0;
let camTargetX = 0;
let camTargetY = 0;
let camLerp = 0.05;

// Buttons
let dayNightBtn, autoCycleBtn, resetBtn, toggleStarsBtn, toggleCloudsBtn, screenshotBtn, toggleWeatherBtn;
let isDay = true;
let autoCycle = false;
let showStars = true;
let showClouds = true;
let weather = 'none'; // 'none', 'rain', 'snow'

// Sun & Moon smooth positions
let sunYCurrent = 0;
let moonYCurrent = 0;

// Settings
let particleCount = 100;
let fireflyCount = 50;
let meteorCount = 5;
let autoCycleSpeed = 1;

function setup() {
    createCanvas(windowWidth, windowHeight);
    bgColorCurrent = color(20, 24, 40);

    setupTerrain();
    setupParticles(particleCount);
    setupFireflies(fireflyCount);
    setupMeteors(meteorCount);
    setupClouds(12);
    setupStars(150);
    setupTrees(5);
    setupButtons();

    sunYCurrent = height * 0.5;
    moonYCurrent = height * 0.5;
}

function setupButtons() {
    function styleButton(btn, bg, hover) {
        btn.style('padding', '8px 15px');
        btn.style('border-radius', '8px');
        btn.style('border', 'none');
        btn.style('background-color', bg);
        btn.style('color', 'white');
        btn.style('font-weight', 'bold');
        btn.style('cursor', 'pointer');
        btn.mouseOver(() => btn.style('background-color', hover));
        btn.mouseOut(() => btn.style('background-color', bg));
    }

    dayNightBtn = createButton('Toggle Day/Night'); dayNightBtn.position(20, 20); dayNightBtn.mousePressed(() => { isDay = !isDay; });
    autoCycleBtn = createButton('Auto Cycle'); autoCycleBtn.position(20, 60); autoCycleBtn.mousePressed(() => { autoCycle = !autoCycle; });
    toggleStarsBtn = createButton('Toggle Stars'); toggleStarsBtn.position(20, 100); toggleStarsBtn.mousePressed(() => { showStars = !showStars; });
    toggleCloudsBtn = createButton('Toggle Clouds'); toggleCloudsBtn.position(20, 140); toggleCloudsBtn.mousePressed(() => { showClouds = !showClouds; });
    toggleWeatherBtn = createButton('Toggle Weather'); toggleWeatherBtn.position(20, 180); toggleWeatherBtn.mousePressed(() => {
        if(weather==='none') weather='rain';
        else if(weather==='rain') weather='snow';
        else weather='none';
    });
    resetBtn = createButton('Reset'); resetBtn.position(20, 220); resetBtn.mousePressed(() => {
        t=0; particles=[]; fireflies=[]; meteors=[]; raindrops=[]; snowflakes=[];
        setupParticles(particleCount); setupFireflies(fireflyCount); setupMeteors(meteorCount);
    });
    screenshotBtn = createButton('Screenshot'); screenshotBtn.position(20, 260); screenshotBtn.mousePressed(() => { saveCanvas('scene','png'); });

    styleButton(dayNightBtn,'#FF8C00','#FFA500');
    styleButton(autoCycleBtn,'#1E90FF','#00BFFF');
    styleButton(toggleStarsBtn,'#8A2BE2','#9370DB');
    styleButton(toggleCloudsBtn,'#20B2AA','#3CB371');
    styleButton(toggleWeatherBtn,'#708090','#A9A9A9');
    styleButton(resetBtn,'#DC143C','#FF4500');
    styleButton(screenshotBtn,'#2E8B57','#3CB371');
}

// ================= Setup Helpers =================
function setupTerrain(){ terrainLayers=[]; noiseOffsets=[]; for(let i=0;i<5;i++){terrainLayers.push([]); noiseOffsets.push(random(1000));} }
function setupClouds(count=10){ clouds=[]; for(let i=0;i<count;i++) clouds.push({x:random(width),y:random(height/3),w:random(80,200),h:random(40,80),speed:random(0.2,0.6)}); }
function setupStars(count=100){ stars=[]; for(let i=0;i<count;i++) stars.push({x:random(width),y:random(height/2),size:random(1,3),brightness:random(150,255)}); }
function setupTrees(count=5){ trees=[]; for(let i=0;i<count;i++) trees.push({x:i*width/count+random(-50,50),y:height-50,sway:random(0.1,0.5),offset:random(TWO_PI)}); }
function setupParticles(count){ for(let i=0;i<count;i++){particles.push({x:random(width),y:random(height/2),vx:random(-0.5,0.5),vy:random(-0.2,0.2),lifespan:random(100,300)}); } }
function setupFireflies(count){ for(let i=0;i<count;i++){ fireflies.push({x:random(width),y:random(height/2),vx:random(-1,1),vy:random(-0.5,0.5),size:random(2,5)}); } }
function setupMeteors(count){ for(let i=0;i<count;i++){ meteors.push({x:random(width),y:random(-height,0),vx:random(3,6),vy:random(2,5),size:random(3,6)}); } }

// ================= Draw =================
function draw() {
    if(autoCycle) t+=autoCycleSpeed;
    updateCamera();
    drawDynamicSky();
    drawTerrain();
    drawTrees();
    updateParticles(); drawParticles();
    updateFireflies(); drawFireflies();
    updateMeteors(); drawMeteors();
    drawWeather();
}

// ================= Dynamic Sky =================
function drawDynamicSky(){
    let bgTarget = isDay ? color(135,206,250) : color(20,24,40);
    if(autoCycle){ bgTarget = (sin(t*0.01)>0)? color(135,206,250): color(20,24,40); }
    bgColorCurrent = lerpColor(bgColorCurrent,bgTarget,0.05);
    background(bgColorCurrent);

    // Stars
    if(showStars && (!isDay || (autoCycle && sin(t*0.01)<=0))){
        noStroke();
        for(let s of stars) fill(255,255,255,s.brightness), ellipse(s.x-camX*0.1,s.y-camY*0.1,s.size);
    }

    // Clouds
    if(showClouds){
        noStroke();
        for(let c of clouds){
            let col = isDay?color(255,255,255,180):color(200,200,220,150);
            fill(col);
            ellipse(c.x-camX*0.2,c.y-camY*0.1,c.w,c.h);
            ellipse(c.x+c.w*0.3-camX*0.2,c.y+10-camY*0.1,c.w*0.7,c.h*0.6);
            ellipse(c.x-c.w*0.3-camX*0.2,c.y+5-camY*0.1,c.w*0.8,c.h*0.7);
            c.x+=c.speed; if(c.x-c.w>width)c.x=-c.w;
        }
    }

    let showSun = autoCycle? sin(t*0.01)>0 : isDay;
    let showMoon = !showSun;

    if(showSun){
        let sunX=width*0.5+cos(t*0.01)*width*0.4-camX*0.3;
        let targetSunY=height*0.5+sin(t*0.01)*height*0.4-camY*0.2;
        sunYCurrent=lerp(sunYCurrent,targetSunY,0.05);
        fill(255,204,0); noStroke(); ellipse(sunX,sunYCurrent,80);
    }

    if(showMoon){
        let moonX=width*0.5+cos(t*0.008+PI)*width*0.35-camX*0.3;
        let targetMoonY=height*0.5+sin(t*0.008+PI)*height*0.35-camY*0.2;
        moonYCurrent=lerp(moonYCurrent,targetMoonY,0.05);
        fill(220); ellipse(moonX,moonYCurrent,60);
    }
}

// ================= Camera =================
function updateCamera(){
    camTargetX = (mouseX-width/2);
    camTargetY = (mouseY-height/2);
    camX = lerp(camX,camTargetX,camLerp);
    camY = lerp(camY,camTargetY,camLerp);
}

// ================= Terrain =================
function drawTerrain(){ 
    noStroke();
    for(let i=0;i<terrainLayers.length;i++){
        let dayColor=color(80+i*20,180+i*15,100+i*10);
        let nightColor=color(50+i*20,100+i*20,150+i*10);
        let targetColor=lerpColor(nightColor,dayColor,isDay?1:0);
        fill(targetColor);
        beginShape();
        for(let x=0;x<=width;x+=10){
            let y=height-map(noise(noiseOffsets[i]+x*0.005,t*0.002),0,1,50,200)-i*30;
            vertex(x,y);
        }
        vertex(width,height); vertex(0,height);
        endShape(CLOSE);
        noiseOffsets[i]+=0.001;
    }
}

// ================= Trees =================
function drawTrees(){ 
    noStroke();
    for(let tr of trees){
        push();
        translate(tr.x-camX*0.3,tr.y-camY*0.1);
        let sway=sin(t*tr.sway+tr.offset)*10;
        fill(34,139,34); rect(-5+sway/5,-50,10,50);
        pop();
    }
}

// ================= Particles / Fireflies / Meteors =================
function updateParticles(){ for(let p of particles){ p.x+=p.vx; p.y+=p.vy; p.lifespan-=1; } particles=particles.filter(p=>p.lifespan>0);}
function drawParticles(){ noStroke(); for(let p of particles){ let alpha=map(p.lifespan,0,300,0,255); fill(255,200,100,alpha); ellipse(p.x,p.y,5); }}
function updateFireflies(){ for(let f of fireflies){ f.x+=f.vx; f.y+=f.vy; f.x+=(mouseX-f.x)*0.001; f.y+=(mouseY-f.y)*0.001; if(f.x<0||f.x>width)f.vx*=-1; if(f.y<0||f.y>height/2)f.vy*=-1; } }
function drawFireflies(){ noStroke(); for(let f of fireflies){ let flicker=random(0.6,1.3); fill(200,255,150,180*flicker); ellipse(f.x,f.y,f.size*flicker); } }
function updateMeteors(){ for(let m of meteors){ m.x+=m.vx; m.y+=m.vy; if(m.y>height){ m.x=random(width); m.y=random(-height,0); } } }
function drawMeteors(){ noStroke(); fill(255,255,255); for(let m of meteors){ ellipse(m.x,m.y,m.size,m.size*0.5); } }

// ================= Weather =================
function drawWeather(){
    if(weather==='rain'){
        if(frameCount%2===0) raindrops.push({x:random(width),y:0,length:random(10,20),speed:random(4,10)});
        stroke(173,216,230,150); for(let r of raindrops){ line(r.x,r.y,r.x,r.y+r.length); r.y+=r.speed;}
        raindrops=raindrops.filter(r=>r.y<height);
    } else if(weather==='snow'){
        if(frameCount%3===0) snowflakes.push({x:random(width),y:0,size:random(2,5),speed:random(1,3)});
        noStroke(); fill(255,255,255,200); for(let s of snowflakes){ ellipse(s.x,s.y,s.size); s.y+=s.speed;}
        snowflakes=snowflakes.filter(s=>s.y<height);
    }
}

function windowResized(){ resizeCanvas(windowWidth,windowHeight); }
