import {
  FilesetResolver,
  GestureRecognizer
} from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs';
console.log('2D 主程序已经开始运行！');
const canvas = document.getElementById('scene-canvas');
const ctx = canvas.getContext('2d');
// ==============================
// MediaPipe 手势识别初始化
// ==============================

let handLandmarker = null;

async function initHandTracking() {
  try {
    console.log('开始初始化 MediaPipe...');
    const vision = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
    );
console.log('WASM 加载成功，开始加载手部识别模型...');
console.log('开始创建 GestureRecognizer...');

handLandmarker = await GestureRecognizer.createFromOptions(vision, {
  baseOptions: {
    modelAssetPath:
      'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task'
  },
  runningMode: 'VIDEO',
  numHands: 1,
  minHandDetectionConfidence: 0.5,
  minHandPresenceConfidence: 0.5,
  minTrackingConfidence: 0.5,
  cannedGesturesClassifierOptions: {
    scoreThreshold: 0.5
  }
});

console.log('MediaPipe 官方手势识别引擎初始化成功！');
    console.log('MediaPipe 手势识别引擎初始化成功！');

  } catch (error) {
    console.error('MediaPipe 初始化失败：', error);
  }
}
initHandTracking();

let handVideo = null;
let lastVideoTime = -1;

// 挥手识别状态
let lastHandX = null;
let handDirection = 0;
let waveCount = 0;
let lastWaveTime = 0;
let isEnding = false;

let endingProgress = 0;
// 指向泡泡与握拳识别状态
// 指向泡泡与握拳识别状态
let pointingBubbleIndex = -1;
let wasFist = false;
let lastGestureActionTime = 0;

// 手指瞄准位置
let handPointerX = 0;
let handPointerY = 0;
let hasHandPointer = false;


async function startCamera() {
  try {
    handVideo = document.createElement('video');
    handVideo.autoplay = true;
    handVideo.muted = true;
    handVideo.playsInline = true;

    const stream = await navigator.mediaDevices.getUserMedia({
      video: true
    });

    handVideo.srcObject = stream;
    await handVideo.play();

    console.log('摄像头启动成功！');
  } catch (error) {
    console.error('摄像头启动失败：', error);
  }
}
startCamera();


// ==============================
// 手势识别函数
// ==============================

// 根据手掌大小动态调整识别阈值
function getPalmScale(landmarks) {
  return Math.hypot(
    landmarks[0].x - landmarks[9].x,
    landmarks[0].y - landmarks[9].y
  );
}

// 判断食指是否伸直
function isIndexFingerExtended(landmarks) {
  const tip = landmarks[8];
  const pip = landmarks[6];
  const mcp = landmarks[5];

  const tipDistance = Math.hypot(
    tip.x - mcp.x,
    tip.y - mcp.y
  );

  const pipDistance = Math.hypot(
    pip.x - mcp.x,
    pip.y - mcp.y
  );

  return tipDistance > pipDistance * 1.0;
}

// 判断指定手指是否弯曲
function isFingerCurled(landmarks, tipIndex, baseIndex) {
  const tip = landmarks[tipIndex];
  const base = landmarks[baseIndex];

  const distance = Math.hypot(
    tip.x - base.x,
    tip.y - base.y
  );

  return distance < getPalmScale(landmarks) * 0.75;
}

// 判断是否为完整握拳
function isFistGesture(landmarks) {
  if (isIndexFingerExtended(landmarks)) {
    return false;
  }

  const fingerPairs = [
    [8, 5],
    [12, 9],
    [16, 13],
    [20, 17]
  ];

  return fingerPairs.every(([tipIndex, baseIndex]) =>
    isFingerCurled(landmarks, tipIndex, baseIndex)
  );
}

// 判断是否为食指指向手势
function isPointingGesture(landmarks) {
  if (!isIndexFingerExtended(landmarks)) {
    return false;
  }

  const otherFingers = [
    [12, 9],
    [16, 13],
    [20, 17]
  ];

  return otherFingers.every(([tipIndex, baseIndex]) =>
    isFingerCurled(landmarks, tipIndex, baseIndex)
  );
}


// 根据食指位置寻找目标泡泡
function findPointedBubble(landmarks) {

  if (!hasHandPointer) return -1;

  let nearestIndex = -1;
  let nearestDistance = Infinity;

  for (let index = 0; index < testBubbles.length; index++) {

    if (brokenBubbleIndices.has(index)) continue;

    const bubble = testBubbles[index];

    const bubbleX = width * bubble.x;

    const bubbleY =
      height * bubble.y +
      Math.sin(
        performance.now() / 1000 * bubble.speed +
        bubble.phase
      ) * 18;

    const distance = Math.hypot(
      handPointerX - bubbleX,
      handPointerY - bubbleY
    );

    // 扩大瞄准范围
    const hitRadius = bubble.radius + 45;

    if (
      distance <= hitRadius &&
      distance < nearestDistance
    ) {
      nearestDistance = distance;
      nearestIndex = index;
    }
  }

  return nearestIndex;
}

// ==============================
// 手势识别主循环
// ==============================

function detectHands() {

  if (!handLandmarker || !handVideo || handVideo.readyState < 2) {
    requestAnimationFrame(detectHands);
    return;
  }

  if (handVideo.currentTime !== lastVideoTime) {

    lastVideoTime = handVideo.currentTime;

    const results = handLandmarker.recognizeForVideo(
  handVideo,
  performance.now()
);

    if (results.landmarks && results.landmarks.length > 0) {

     console.log('当前检测到的手数量：', results.landmarks.length);

results.landmarks.forEach((landmarks, index) => {
  const gesture = results.gestures?.[index]?.[0];

  console.log(
    '第', index + 1, '只手：',
    '手势：', gesture?.categoryName || 'None',
    '置信度：', gesture?.score?.toFixed(2) || '0'
  );
});

const landmarks = results.landmarks[0];
      // 获取食指指尖在 Canvas 中的位置
handPointerX = (1 - landmarks[8].x) * width;
handPointerY = landmarks[8].y * height;
hasHandPointer = true;

 // 使用自定义几何规则识别手势
const pointingNow = isPointingGesture(landmarks);
const fistNow = isFistGesture(landmarks);

console.log(
  '自定义识别手势：',
  '指向：', pointingNow,
  '握拳：', fistNow
);

      // 食指指向：记录目标泡泡
      if (pointingNow) {

        const targetIndex = findPointedBubble(landmarks);

   if (
  targetIndex !== -1 &&
  targetIndex !== pointingBubbleIndex
) {
  pointingBubbleIndex = targetIndex;

  console.log('当前指向第', targetIndex + 1, '颗泡泡');
}

    } else if (!fistNow && !wasFist) {

  // 暂时不清除目标，允许手势切换时保留泡泡
}

      // 握拳触发：从指向变成握拳
      const gestureNow = performance.now();
      console.log(
  '当前目标：', pointingBubbleIndex,
  '当前握拳：', fistNow,
  '上一帧握拳：', wasFist
);

      if (
        fistNow &&
        !wasFist &&
        pointingBubbleIndex !== -1 &&
        gestureNow - lastGestureActionTime > 800
      ) {

        const targetBubble = testBubbles[pointingBubbleIndex];

        const bubbleX = width * targetBubble.x;

        const bubbleY =
          height * targetBubble.y +
          Math.sin(
            performance.now() / 1000 * targetBubble.speed +
            targetBubble.phase
          ) * 18;

        const success = breakBubbleAt(bubbleX, bubbleY);

        if (success) {
          console.log('握拳成功，泡泡破裂！');
          lastGestureActionTime = gestureNow;
        }

        pointingBubbleIndex = -1;
      }

      wasFist = fistNow;

      // ==============================
      // 原有挥手识别逻辑
      // ==============================

      const palmX = (
        landmarks[0].x +
        landmarks[5].x +
        landmarks[9].x +
        landmarks[13].x +
        landmarks[17].x
      ) / 5;

      // 指向和握拳期间暂停挥手识别
      if (pointingNow || fistNow) {

        lastHandX = null;

      } else if (lastHandX === null) {

        lastHandX = palmX;

      } else {
        hasHandPointer = false;

        const movement = palmX - lastHandX;

        if (Math.abs(movement) > 0.10) {

          const direction = movement > 0 ? 1 : -1;
          const now = performance.now();

          if (handDirection === 0) {

            handDirection = direction;

          } else if (
            direction !== handDirection &&
            now - lastWaveTime > 250
          ) {

            waveCount++;
            handDirection = direction;
            lastWaveTime = now;

            console.log('挥手次数：', waveCount);

            if (waveCount >= 3 && !isEnding) {
              isEnding = true;
              console.log('挥手完成，准备触发结束动画！');
            }
          }

          lastHandX = palmX;
        }
      }

    } else {

      // 摄像头暂时没有识别到手
      pointingBubbleIndex = -1;
      wasFist = false;
      lastHandX = null;
    }
  }

  requestAnimationFrame(detectHands);
}

// 启动手势识别
detectHands();

// ==============================
// 1. 房车图片
// ==============================

const camperImage = new Image();
camperImage.src = 'https://res.cloudinary.com/mhjwso5e/image/upload/v1796918636/camper-van.webp';

camperImage.onload = () => {
  console.log('房车 PNG 加载成功！', camperImage.width, camperImage.height);
};

camperImage.onerror = () => {
  console.error('房车 PNG 加载失败，请检查图片路径。');
};

// ==============================
// 2. 音频资源
// ==============================

const freshAirAudio = new Audio('/public/audio/fresh-air.mp3.wav');
const takeBreakAudio = new Audio('/public/audio/take-a-break.mp3.mp3');
const littleTimeAudio = new Audio('/public/audio/little-time.mp3.mp3');
const somethingSweetAudio = new Audio('/public/audio/something-sweet.mp3.mp3');

const bubbleAudios = [
  freshAirAudio,
  takeBreakAudio,
  littleTimeAudio,
  somethingSweetAudio
];

let currentAudioIndex = 0;

// ==============================
// 3. 泡泡文案
// ==============================

const bubbleMessage = document.getElementById('bubble-message');
const messageTitle = document.getElementById('message-title');
const messageDescription = document.getElementById('message-description');

const bubbleMessages = [
  {
    title: 'Go breathe some fresh air.',
    description: 'Take a moment to slow down and feel the breeze.'
  },
  {
    title: 'Take a break.',
    description: 'Let your mind wander.'
  },
  {
    title: 'Give yourself a little time.',
    description: 'You deserve a moment just for yourself.'
  },
  {
    title: 'Treat yourself to something sweet.',
    description: 'A little sweetness can brighten your day.'
  }
];

let messageTimer = null;

// 显示泡泡文案
function showBubbleMessage(index) {

  if (index < 0 || index >= bubbleMessages.length) return;

  const message = bubbleMessages[index];

  messageTitle.textContent = message.title;
  messageDescription.textContent = message.description;

  // 重新触发淡入动画
  bubbleMessage.style.opacity = '0';

  requestAnimationFrame(() => {
    bubbleMessage.style.opacity = '1';
  });

  // 清除之前的隐藏计时
  clearTimeout(messageTimer);

  // 4 秒后淡出
  messageTimer = setTimeout(() => {
    bubbleMessage.style.opacity = '0';
  }, 4000);
}

// ==============================
// 4. 音乐播放函数
// ==============================

function playNextBubbleAudio() {

  if (currentAudioIndex >= bubbleAudios.length) {
    console.log('四段互动音乐已经播放完毕');
    return;
  }

  // 停止所有上一段互动音乐
  bubbleAudios.forEach((item) => {
    item.pause();
    item.currentTime = 0;
  });

  const audio = bubbleAudios[currentAudioIndex];

  audio.currentTime = 0;

  audio.play().catch((error) => {
    console.warn('互动音乐播放失败：', error);
  });

  currentAudioIndex++;

  console.log('正在播放第', currentAudioIndex, '段互动音乐');
}

// ==============================
// 5. 画布尺寸
// ==============================

let width = window.innerWidth;
let height = window.innerHeight;

function resizeCanvas() {

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  width = window.innerWidth;
  height = window.innerHeight;

  canvas.width = width * pixelRatio;
  canvas.height = height * pixelRatio;

  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

// ==============================
// 6. 房车驶入动画
// ==============================

let camperProgress = 0;
const camperDriveDuration = 3;
let lastFrameTime = 0;

// ==============================
// 7. 泡泡初始配置
// ==============================

const testBubbles = [
  { x: 0.12, y: 0.28, radius: 28, speed: 0.6, phase: 0 },
  { x: 0.25, y: 0.35, radius: 55, speed: 0.7, phase: 1 },
  { x: 0.38, y: 0.18, radius: 20, speed: 0.9, phase: 2 },
  { x: 0.52, y: 0.3, radius: 35, speed: 0.5, phase: 3 },
  { x: 0.68, y: 0.17, radius: 24, speed: 0.8, phase: 1.5 },
  { x: 0.82, y: 0.3, radius: 38, speed: 0.9, phase: 2.5 },
  { x: 0.9, y: 0.52, radius: 22, speed: 0.7, phase: 4 },
  { x: 0.8, y: 0.7, radius: 65, speed: 0.6, phase: 2.5 },
  { x: 0.62, y: 0.82, radius: 30, speed: 0.8, phase: 3.5 },
  { x: 0.38, y: 0.76, radius: 42, speed: 0.65, phase: 5 },
  { x: 0.18, y: 0.68, radius: 25, speed: 0.75, phase: 4.5 },
  { x: 0.06, y: 0.5, radius: 18, speed: 1, phase: 2 }
];

// 独立记录互动次数
let interactionIndex = 0;

// 当前选中的泡泡
let selectedBubbleIndex = -1;

// 已经破裂的泡泡
const brokenBubbleIndices = new Set();

// ==============================
// 8. 破裂粒子状态
// ==============================

let burstParticles = [];
let isBursting = false;
let burstStartTime = 0;

const burstDuration = 0.8;

// ==============================
// 9. 生成破裂粒子
// ==============================

function createBurstParticles(bubble) {

  const centerX = width * bubble.x;

  const centerY =
    height * bubble.y +
    Math.sin(
      performance.now() / 1000 * bubble.speed + bubble.phase
    ) * 18;

  const particleCount = 36;

  burstParticles = [];

  for (let i = 0; i < particleCount; i++) {

    const angle = Math.random() * Math.PI * 2;
    const speed = 80 + Math.random() * 180;

    burstParticles.push({
      x: centerX,
      y: centerY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 3 + Math.random() * 6,
      opacity: 1
    });
  }

  isBursting = true;
  burstStartTime = performance.now() / 1000;
}

// ==============================
// 10. 更新破裂粒子
// ==============================

function updateBurstParticles(deltaTime) {

  if (!isBursting) return;

  const elapsed = performance.now() / 1000 - burstStartTime;

  const progress = Math.min(elapsed / burstDuration, 1);

  burstParticles.forEach((particle) => {

    particle.x += particle.vx * deltaTime;
    particle.y += particle.vy * deltaTime;

    particle.vy += 120 * deltaTime;

    particle.opacity = 1 - progress;
    particle.radius *= 0.995;
  });

  if (progress >= 1) {

    burstParticles = [];
    isBursting = false;
    selectedBubbleIndex = -1;

    console.log('泡泡破裂动画结束');
  }
}

// ==============================
// 11. 绘制破裂粒子
// ==============================

function drawBurstParticles() {

  burstParticles.forEach((particle) => {

    ctx.save();

    ctx.globalAlpha = particle.opacity;

    const gradient = ctx.createRadialGradient(
      particle.x - particle.radius * 0.3,
      particle.y - particle.radius * 0.3,
      0,
      particle.x,
      particle.y,
      particle.radius
    );

    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.6, 'rgba(210,235,245,0.7)');
    gradient.addColorStop(1, 'rgba(255,255,255,0.1)');

    ctx.beginPath();

    ctx.arc(
      particle.x,
      particle.y,
      particle.radius,
      0,
      Math.PI * 2
    );

    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.restore();
  });
}

// ==============================
// 12. 鼠标点击检测
// ==============================

// 根据 Canvas 坐标打破对应泡泡
function breakBubbleAt(x, y) {

  if (isBursting || isEnding) return;

  for (let index = 0; index < testBubbles.length; index++) {

    const bubble = testBubbles[index];

    if (brokenBubbleIndices.has(index)) continue;

    const bubbleX = width * bubble.x;

    const bubbleY =
      height * bubble.y +
      Math.sin(
        performance.now() / 1000 * bubble.speed + bubble.phase
      ) * 18;

    const distance = Math.hypot(
      x - bubbleX,
      y - bubbleY
    );

    if (distance <= bubble.radius) {

      selectedBubbleIndex = index;
      brokenBubbleIndices.add(index);

      createBurstParticles(bubble);
      playNextBubbleAudio();
      showBubbleMessage(interactionIndex);

      interactionIndex++;

      console.log('打破了第', index + 1, '颗泡泡！');

      return true;
    }
  }

  return false;
}

// 鼠标点击仍然可以打破泡泡
canvas.addEventListener('pointerdown', (event) => {

  const rect = canvas.getBoundingClientRect();

  const mouseX = event.clientX - rect.left;
  const mouseY = event.clientY - rect.top;

  breakBubbleAt(mouseX, mouseY);
});
// ==============================
// 13. 主绘制函数
// ==============================

function draw() {

  const now = performance.now() / 1000;

  if (lastFrameTime === 0) {
    lastFrameTime = now;
  }

  const deltaTime = Math.min(now - lastFrameTime, 0.05);

  lastFrameTime = now;

  updateBurstParticles(deltaTime);

  camperProgress = Math.min(
    camperProgress + deltaTime / camperDriveDuration,
    1
  );

  const easedProgress =
    camperProgress * camperProgress * (3 - 2 * camperProgress);

  // 背景
  const backgroundGradient = ctx.createLinearGradient(
    0,
    0,
    0,
    height
  );

  backgroundGradient.addColorStop(0, '#b8d8e8');
  backgroundGradient.addColorStop(1, '#f5f3ee');

  ctx.fillStyle = backgroundGradient;
  ctx.fillRect(0, 0, width, height);
  // 房车与泡泡的整体离场位移
if (isEnding) {
  endingProgress = Math.min(endingProgress + deltaTime / 2.5, 1);
}

const exitOffsetX = width * 1.5 * endingProgress;

ctx.save();
ctx.translate(exitOffsetX, 0);

  // 玻璃泡泡绘制
  function drawGlassBubble(x, y, radius) {

    const gradient = ctx.createRadialGradient(
      x - radius * 0.35,
      y - radius * 0.4,
      radius * 0.05,
      x,
      y,
      radius
    );

    gradient.addColorStop(0, 'rgba(255,255,255,0.55)');
    gradient.addColorStop(0.55, 'rgba(210,235,245,0.16)');
    gradient.addColorStop(1, 'rgba(255,255,255,0.35)');

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);

    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 高光
    ctx.beginPath();

    ctx.arc(
      x - radius * 0.3,
      y - radius * 0.35,
      radius * 0.12,
      0,
      Math.PI * 2
    );

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fill();
  }

  // 绘制泡泡
  testBubbles.forEach((bubble, index) => {

    if (brokenBubbleIndices.has(index)) return;

    const x = width * bubble.x;
    const baseY = height * bubble.y;

    const floatY =
      Math.sin(
        performance.now() / 1000 * bubble.speed + bubble.phase
      ) * 18;

    drawGlassBubble(
      x,
      baseY + floatY,
      bubble.radius
    );
  });

  // 绘制房车
  if (camperImage.complete && camperImage.naturalWidth > 0) {

    const camperWidth = width * 0.65;

    const camperHeight =
      camperWidth * camperImage.height / camperImage.width;

    const targetX = (width - camperWidth) / 2;
    const targetY = (height - camperHeight) / 2;

    const startX = -camperWidth;

    const camperX =
      startX + (targetX - startX) * easedProgress;

    ctx.drawImage(
      camperImage,
      camperX,
      targetY,
      camperWidth,
      camperHeight
    );
  }
ctx.restore();
  // 绘制破裂粒子
  drawBurstParticles();

  requestAnimationFrame(draw);
}

// ==============================
// 14. 初始化
// ==============================

window.addEventListener('resize', resizeCanvas);

resizeCanvas();

draw();

console.log('Canvas 2D 初始化成功！');
