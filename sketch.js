let port;
let reader;
let connectBtn;
let statusP;

// 音乐状态
let bpm = 128;
let step = 0;
let tracks = [
    { name: 'Kick', note: 50, sequence: new Array(16).fill(false), recording: [], flash: 0 },
    { name: 'Bass', note: 'C2', sequence: new Array(16).fill(false), recording: [], flash: 0 },
    { name: 'Acid1', note: 'C3', sequence: new Array(16).fill(false), recording: [], flash: 0 },
    { name: 'Acid2', note: 'G3', sequence: new Array(16).fill(false), recording: [], flash: 0 }
];

// 长按与组合键状态
let heldKeys = new Set();
let touchStartTimes = {};
let activeFX = null;

// 音频组件
let kickOsc, kickEnv;
let bassSynth, acidSynth1, acidSynth2;
let fxSynth, fxFilter, fxSub; 
let delay, reverb;

// 视觉组件
let elements = [];
let shakeAmount = 0;

function setup() {
    createCanvas(windowWidth, windowHeight);
    
    // 初始化音频
    kickEnv = new p5.Envelope();
    kickEnv.setADSR(0.001, 0.2, 0, 0);
    kickOsc = new p5.Oscillator('sine');
    kickOsc.start();
    kickOsc.amp(kickEnv);

    bassSynth = new p5.MonoSynth();
    acidSynth1 = new p5.PolySynth();
    acidSynth2 = new p5.PolySynth();
    
    // FX 链 1：噪音
    fxSynth = new p5.Noise('pink'); 
    fxFilter = new p5.LowPass();
    fxSynth.disconnect();
    fxSynth.connect(fxFilter);
    fxFilter.res(10);
    fxSynth.start();
    fxSynth.amp(0);

    // FX 链 2：重低音叠加层
    fxSub = new p5.Oscillator('sine');
    fxSub.start();
    fxSub.amp(0);

    delay = new p5.Delay();
    delay.process(acidSynth1, 0.125, 0.5, 2300);
    
    reverb = new p5.Reverb();
    reverb.process(acidSynth2, 3, 2);

    // 步进器
    setInterval(() => {
        if (getAudioContext().state === 'running') {
            step = (step + 1) % 16;
            playStep();
        }
    }, (60 / bpm / 4) * 1000);

    connectBtn = select('#connect-btn');
    statusP = select('#status');
    connectBtn.mousePressed(connectSerial);
}

async function connectSerial() {
    await userStartAudio();
    try {
        port = await navigator.serial.requestPort();
        await port.open({ baudRate: 115200 });
        statusP.html("CHAOS_ENGINE_v2");
        connectBtn.hide();
        readSerial();
    } catch (e) {
        statusP.html("ERROR: " + e.message);
    }
}

async function readSerial() {
    const decoder = new TextDecoder();
    let buffer = "";
    while (port.readable) {
        reader = port.readable.getReader();
        try {
            while (true) {
                const { value, done } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value);
                let lines = buffer.split("\n");
                buffer = lines.pop();
                for (let line of lines) {
                    let cleanLine = line.trim();
                    if (cleanLine.startsWith("P:")) {
                        let key = parseInt(cleanLine.substring(2));
                        heldKeys.add(key);
                        touchStartTimes[key] = millis();
                        processInput(key);
                    } else if (cleanLine.startsWith("R:")) {
                        let key = parseInt(cleanLine.substring(2));
                        heldKeys.delete(key);
                        delete touchStartTimes[key];
                    }
                }
            }
        } finally { reader.releaseLock(); }
    }
}

function processInput(key) {
    if (key >= 0 && key <= 3) {
        triggerSound(key);
        spawnVisual(key);
        tracks[key].recording.push(step);
    } else if (key >= 4 && key <= 7) {
        let t = key - 4;
        tracks[t].recording.forEach(s => tracks[t].sequence[s] = true);
        tracks[t].recording = [];
    } else if (key >= 8 && key <= 11) {
        let t = key - 8;
        tracks[t].sequence.fill(false);
        tracks[t].recording = [];
    }
}

function playStep() {
    tracks.forEach((track, i) => {
        if (track.sequence[step]) {
            triggerSound(i);
            spawnVisual(i);
        }
    });
    checkCombos(); 
    if (activeFX) {
        triggerSyncedFX(activeFX);
    }
}

function checkCombos() {
    let now = millis();
    const combos = [
        { keys: [0, 1], type: 'glitch' },
        { keys: [0, 2], type: 'reverse' },
        { keys: [0, 3], type: 'vocal' },
        { keys: [1, 2], type: 'noise' },
        { keys: [1, 3], type: 'rise' },
        { keys: [2, 3], type: 'down' }
    ];
    let foundFX = null;
    combos.forEach(c => {
        let allHeld = c.keys.every(k => heldKeys.has(k));
        if (allHeld) {
            let startTime = Math.max(...c.keys.map(k => touchStartTimes[k]));
            if (now - startTime > 1000) foundFX = c.type;
        }
    });
    let lastActiveFX = activeFX;
    activeFX = foundFX;
    if (activeFX !== lastActiveFX) {
        combos.forEach(c => {
            let el = select('#fx-' + c.type);
            if (el) {
                if (c.type === activeFX) el.addClass('fx-active');
                else el.removeClass('fx-active');
            }
        });
    }
    if (activeFX) statusP.html("SYNC FX: " + activeFX.toUpperCase());
    else if (connectBtn && connectBtn.elt.style.display === 'none') statusP.html("CHAOS_ENGINE_v2");
}

function triggerSyncedFX(type) {
    // 最大视觉震动
    shakeAmount = 100;
    
    if (type === 'glitch') {
        for (let i = 0; i < 2; i++) {
            setTimeout(() => {
                let osc = new p5.Oscillator('triangle');
                let env = new p5.Envelope();
                env.setADSR(0.001, 0.04, 0, 0);
                osc.amp(env);
                osc.freq(random([40, 80, 120])); 
                osc.start();
                env.play();
                setTimeout(() => osc.stop(), 50);
            }, i * 40);
        }
        spawnVisual(0);
    } 
    else if (type === 'vocal') {
        let osc = new p5.Oscillator('sawtooth');
        let vFilter = new p5.LowPass();
        osc.disconnect(); osc.connect(vFilter);
        vFilter.freq(400); vFilter.res(15);
        let env = new p5.Envelope();
        env.setADSR(0.02, 0.1, 0, 0);
        osc.amp(env);
        let baseFreq = tracks[1].note === 'C2' ? 65.41 : 98.00;
        osc.freq(baseFreq * random([1, 1.5, 2])); 
        osc.start();
        env.play();
        setTimeout(() => osc.stop(), 150);
        spawnVisual(2);
    } 
    else if (type === 'reverse' || type === 'rise') {
        if (step % 4 === 0) {
            let osc = new p5.Oscillator('sine');
            let env = new p5.Envelope();
            env.setADSR(0.3, 0.1, 0, 0);
            osc.amp(env);
            osc.freq(type === 'reverse' ? 200 : 40);
            osc.freq(type === 'reverse' ? 40 : 200, 0.3);
            osc.start();
            env.play();
            setTimeout(() => osc.stop(), 400);
        }
    }
    else if (type === 'noise' || type === 'down') {
        // 音量加强逻辑：双层叠加 + 满额增益
        fxSynth.setType('brown');
        fxFilter.freq(400); // 提高起始扫频以增加冲击感
        fxFilter.freq(20, 0.1);
        fxSynth.amp(1.0, 0.01); // 推满至 1.0
        fxSynth.amp(0, 0.1);

        fxSub.freq(type === 'noise' ? 60 : 40); // 叠加纯净亚低音
        fxSub.amp(1.0, 0.01); // 推满至 1.0
        fxSub.amp(0, 0.1);
    }
}

function triggerSound(index) {
    tracks[index].flash = 255;
    if (index === 0) { 
        kickOsc.freq(150);
        kickOsc.freq(40, 0.1);
        kickEnv.play();
        shakeAmount = 30; 
    } else if (index === 1) { 
        bassSynth.play(tracks[index].note, 0.8, 0, 0.1);
    } else if (index === 2) { 
        acidSynth1.play(tracks[index].note, 0.4, 0, 0.1);
    } else if (index === 3) { 
        acidSynth2.play(tracks[index].note, 0.3, 0, 0.4);
    }
}

function draw() {
    background(0, 60);
    tracks.forEach(t => { if (t.flash > 0) t.flash -= 15; });
    if (shakeAmount > 0) {
        translate(random(-shakeAmount, shakeAmount), random(-shakeAmount, shakeAmount));
        shakeAmount *= 0.8;
    }
    for (let i = elements.length - 1; i >= 0; i--) {
        elements[i].update();
        elements[i].display();
        if (elements[i].isDead()) elements.splice(i, 1);
    }
    resetMatrix();
    drawBottomUI();
}

function drawBottomUI() {
    let margin = 50;
    let h = 12;
    let w = (width - margin * 2) / 16;
    push();
    for (let t = 0; t < 4; t++) {
        let y = height - 70 + t * (h + 4);
        noStroke();
        fill(255, tracks[t].flash * 0.2);
        rect(margin - 10, y - 2, width - margin * 2 + 20, h + 4, 4);
        for (let i = 0; i < 16; i++) {
            let x = margin + i * w;
            let isSeq = tracks[t].sequence[i];
            let isRec = tracks[t].recording.includes(i);
            noStroke();
            if (isSeq) fill(255);
            else if (isRec) fill(255, 100);
            else fill(40);
            if (isSeq && i === step) fill(200, 255, 50); 
            rect(x, y, w - 2, h, 2);
            if (i === step) {
                stroke(255, 200);
                strokeWeight(2);
                noFill();
                rect(x, y, w - 2, h, 2);
            }
        }
    }
    pop();
}

function spawnVisual(type) {
    let count = 1;
    if (type === 0) count = int(random(2, 5));
    if (type === 1) count = int(random(3, 8));
    for (let i = 0; i < count; i++) {
        elements.push(new ChaoticElement(type));
    }
}

class ChaoticElement {
    constructor(type) {
        this.type = type;
        this.life = 255;
        this.x = random(width);
        this.y = random(height);
        if (this.type === 0) {
            this.maxRadius = random(width * 0.4, width * 1.2);
            this.weight = random(1, 20);
        } else if (this.type === 1) {
            this.x2 = this.x + random(-500, 500);
            this.y2 = this.y + random(-500, 500);
            this.weight = random(0.5, 15);
        } else if (this.type === 2) {
            this.density = random(5, 15);
        } else if (this.type === 3) {
            this.density = random(100, 400);
        }
    }
    update() { this.life -= (this.type === 0) ? 10 : 15; }
    display() {
        push();
        stroke(255, this.life);
        noFill();
        if (this.type === 0) {
            strokeWeight(this.weight);
            let r = map(this.life, 255, 0, 10, this.maxRadius);
            ellipse(width/2, height/2, r, r);
        } else if (this.type === 1) {
            strokeWeight(this.weight);
            line(this.x, this.y, this.x2, this.y2);
        } else if (this.type === 2) {
            strokeWeight(1);
            for(let i=0; i<this.density; i++) {
                let lx = (width / this.density) * i;
                line(lx, 0, width - lx, height);
                line(0, lx, width, height - lx);
            }
        } else if (this.type === 3) {
            noStroke();
            fill(255, this.life * 0.6);
            for(let i=0; i<this.density; i++) {
                rect(random(width), random(height), random(2, 6), random(2, 6));
            }
        }
        pop();
    }
    isDead() { return this.life <= 0; }
}

function windowResized() { resizeCanvas(windowWidth, windowHeight); }
