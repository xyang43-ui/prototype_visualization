# MPR121 Interactive Melodizer

An interactive music visualizer and sequencer that uses an Arduino Nano ESP32 and an MPR121 capacitive touch sensor to trigger sounds and real-time visual effects. Optimized for a deep, sub-bass EDM performance.

![Device View 1](demo_01.jpg)
![Device View 2](demo_02.jpg)

## Features

- **Real-time Visualization**: Dynamic p5.js visuals (circles, lines, stardust) that react to touch and synchronized performance FX.
- **Interactive Sound Synthesis**: 4 tracks (Kick, Bass, Acid1, Acid2) with unique synthesis, now enhanced with deep sub-bass frequencies and low-pass filtering.
- **Advanced Sequencer & Looping**:
  - **Keys 0-3**: Play/Record sounds with real-time rhythm bar feedback.
  - **Keys 4-7**: Loop the recorded sequence.
  - **Keys 8-11**: Clear the sequence.
  - **Visual Feedback**: Rhythm bars show committed steps (white), recording steps (semi-transparent), and active beat highlights (**Yellow-Green**).
- **Synchronized Performance FX**: Long-press (1s) combinations trigger BPM-synced, high-intensity sub-bass effects:
  - **0 + 1**: SUB GLITCH (Fast digital stutter)
  - **0 + 2**: SUB REVERSE (Snappy sub sweep)
  - **0 + 3**: GRUNT CHOP (Deep rhythmic vocal cuts)
  - **1 + 2**: DEEP NOISE (Extreme sub-bass rumble pulses)
  - **1 + 3**: SUB RISE (Rapid low-frequency riser)
  - **2 + 3**: DOWNLIFTER (Deep bass impact pulses)
- **Modern Minimalist UI**: A clean, dark interface featuring a real-time FX guide panel on the left and a translucent "CHAOS_INIT" connection button.
- **Web Serial API**: Low-latency bidirectional communication between the browser and Arduino hardware.

## Project Structure

- `index.html`: Web interface with minimalist layout and dynamic FX guide.
- `sketch.js`: Core logic for p5.js visuals, sub-bass sound engines, and BPM-synced performance FX.
- `style.css`: Refined UI styling with yellow-green accents and high-contrast performance feedback.
- `arduino_mpr121/`: Arduino Nano ESP32 code supporting real-time press and release event tracking.

## Getting Started

1. **Hardware**: Connect an MPR121 sensor to an Arduino Nano ESP32.
2. **Arduino**: Upload the code in `arduino_mpr121/arduino_mpr121.ino` to your board.
3. **Web**: Open `index.html` in a Web Serial-compatible browser (Chrome or Edge).
4. **Connect**: Click the **CHAOS_INIT** button and select your board's serial port.
5. **Perform**: Tap for standard percussion; long-press combinations to unleash synchronized machine-gun style sub-bass FX.

## Technical Details

- **Audio Engine**: [p5.js Sound](https://p5js.org/reference/#/libraries/p5.sound) with multi-layering and low-pass filtering for professional EDM texture.
- **Communication**: Web Serial API at 115200 baud.
- **Hardware**: Arduino Nano ESP32 + MPR121 Capacitive Touch Sensor.
