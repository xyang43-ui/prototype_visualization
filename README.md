# MPR121 Interactive Melodizer

An interactive music visualizer and sequencer that uses an Arduino Nano ESP32 and an MPR121 capacitive touch sensor to trigger sounds and real-time visual effects.

## Features

- **Real-time Visualization**: Dynamic p5.js visuals (circles, lines, stardust) that react to touch input.
- **Interactive Sound Synthesis**: 4 tracks (Kick, Bass, Acid1, Acid2) with unique synthesis and effects.
- **Sequencer & Looping**:
  - Keys 0-3: Play/Record sounds.
  - Keys 4-7: Loop the recorded sequence.
  - Keys 8-11: Clear the sequence.
- **Web Serial API**: Direct connection between your browser and the Arduino hardware.

## Project Structure

- `index.html`: Web interface.
- `sketch.js`: Core logic for p5.js visuals, sound, and serial communication.
- `style.css`: UI styling.
- `arduino_mpr121/`: Contains the `.ino` code for the Arduino Nano ESP32 and MPR121.

## Video Demo

Check out the project in action:
https://youtu.be/2mL53P45ikc

## Getting Started

1. **Hardware**: Connect an MPR121 sensor to an Arduino Nano ESP32.
2. **Arduino**: Upload the code in `arduino_mpr121/arduino_mpr121.ino` to your board.
3. **Web**: Open `index.html` in a Web Serial-compatible browser (like Chrome or Edge).
4. **Connect**: Click the "Connect Arduino Nano ESP32" button and select your board's serial port.
5. **Play**: Start touching the sensors to create music and visuals!

## Technical Details

- **Frontend**: [p5.js](https://p5js.org/) for graphics and sound.
- **Communication**: Web Serial API at 115200 baud.
- **Hardware**: Arduino Nano ESP32 + MPR121 Capacitive Touch Sensor.
