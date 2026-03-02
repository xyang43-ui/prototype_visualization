let port;
let reader;
let connectBtn;
let statusP;

// 音乐状态
let bpm = 128;
let step = 0;
let tracks = [
    { name: 'Kick', note: 50, sequence: new Array(16).fill(false), recording: [] },
    { name: 'Bass', note: 'C2', sequence: new Array(16).fill(false), recording: [] },
    { name: 'Acid1', note: 'C3', sequence: new Array(16).fill(false), recording: [] },
    { name: 'Acid2', note: 'G3', sequence: new Array(16).fill(false), recording: [] }
];

// 音频组件
let kickOsc, kickEnv;
let bassSynth, acidSynth1, acidSynth2;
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
                        processInput(parseInt(cleanLine.substring(2)));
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
}

function triggerSound(index) {
    if (index === 0) { 
        kickOsc.freq(150);
        kickOsc.freq(40, 0.1);
        kickEnv.play();
        shakeAmount = 20; 
    } else if (index === 1) { 
        bassSynth.play(tracks[index].note, 0.8, 0, 0.1);
    } else if (index === 2) { 
        acidSynth1.play(tracks[index].note, 0.4, 0, 0.1);
    } else if (index === 3) { 
        acidSynth2.play(tracks[index].note, 0.3, 0, 0.4);
    }
}

function draw() {
    background(0, 60); // 增加残影感
    
    if (shakeAmount > 0) {
        translate(random(-shakeAmount, shakeAmount), random(-shakeAmount, shakeAmount));
        shakeAmount *= 0.85;
    }

    // 绘制所有视觉元素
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
    for (let i = 0; i < 16; i++) {
        for (let t = 0; t < 4; t++) {
            let y = height - 70 + t * (h + 4);
            noStroke();
            fill(tracks[t].sequence[i] ? 255 : 40);
            rect(margin + i * w, y, w - 2, h);
            if (i === step) {
                stroke(255);
                noFill();
                rect(margin + i * w, y, w - 2, h);
            }
        }
    }
}

function spawnVisual(type) {
    // 关键改变：根据类型决定生成数量（密度）
    let count = 1;
    if (type === 0) count = int(random(2, 5)); // Kick 产生多个圆
    if (type === 1) count = int(random(3, 8)); // Bass 产生多条线
    if (type === 2) count = 1; // Acid 1 自身就是全屏效果
    if (type === 3) count = 1; // Acid 2 自身就是全屏效果
    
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
        
        // 针对不同类型的参数初始化
        if (this.type === 0) { // KICK
            this.maxRadius = random(width * 0.4, width * 1.2);
            this.weight = random(1, 20);
        } else if (this.type === 1) { // BASS
            this.x2 = this.x + random(-500, 500);
            this.y2 = this.y + random(-500, 500);
            this.weight = random(0.5, 15);
        } else if (this.type === 2) { // ACID 1 (Full Screen Lines)
            this.density = random(5, 15);
        } else if (this.type === 3) { // ACID 2 (Full Screen Stardust)
            this.density = random(100, 400);
        }
    }

    update() {
        this.life -= (this.type === 0) ? 10 : 15;
    }

    display() {
        push();
        stroke(255, this.life);
        noFill();

        if (this.type === 0) { // KICK: 随机宽度的大圆环
            strokeWeight(this.weight);
            let r = map(this.life, 255, 0, 10, this.maxRadius);
            ellipse(width/2, height/2, r, r);
        } 
        else if (this.type === 1) { // BASS: 任意直线
            strokeWeight(this.weight);
            line(this.x, this.y, this.x2, this.y2);
        } 
        else if (this.type === 2) { // ACID 1: 全屏划痕
            strokeWeight(1);
            for(let i=0; i<this.density; i++) {
                let lx = (width / this.density) * i;
                line(lx, 0, width - lx, height);
                line(0, lx, width, height - lx);
            }
        } 
        else if (this.type === 3) { // ACID 2: 全屏像素云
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