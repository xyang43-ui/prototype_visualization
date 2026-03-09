#include <Wire.h>
#include "Adafruit_MPR121.h"

Adafruit_MPR121 cap = Adafruit_MPR121();

// 定义我们要用的手动阈值
// 没摸时是 19，摸了是 3，所以我们把阈值设在 10
const int TOUCH_THRESHOLD = 10;

// 用于记录 12 个按键上一次的状态，实现“只触发一次”
bool lastState[12] = {false};

void setup() {
  Serial.begin(115200);
  while (!Serial);

  if (!cap.begin(0x5A)) {
    Serial.println("MPR121 not found!");
    while (1);
  }

  Serial.println("Manual Logic Mode Ready!");
}

void loop() {
  for (uint8_t i = 0; i < 12; i++) {
    // 读取原始感应值
    int filtered = cap.filteredData(i);

    // 手动判断：如果数值小于阈值，说明被摸了
    bool isTouched = (filtered < TOUCH_THRESHOLD && filtered > 0);

    // 只有在“状态发生变化”时才发送指令
    if (isTouched && !lastState[i]) {
      Serial.print("P:");
      Serial.println(i);
    } else if (!isTouched && lastState[i]) {
      Serial.print("R:");
      Serial.println(i);
    }

    // 记录当前状态供下次对比
    lastState[i] = isTouched;
  }

  delay(10); // 10ms 扫描一次，非常灵敏
}