import {
  FilesetResolver,
  HandLandmarker,
  FaceLandmarker,
  PoseLandmarker
} from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs';

/* ============================================================
   WANDER — A GESTURE ATLAS
   The scene is an instrument: hand, body, gaze and expression each
   play a different part. Every detected action is a named move with
   its own sound, visual answer and place in the move deck.
   ============================================================ */

const canvas = document.getElementById('scene-canvas');
const ctx = canvas.getContext('2d');
const mirrorCanvas = document.getElementById('mirror');
mirrorCanvas.width = 320;
mirrorCanvas.height = 208;
const mctx = mirrorCanvas.getContext('2d');
mctx.scale(2, 2);

const ui = {
  source: document.getElementById('hud-source'),
  hand: document.getElementById('status-hand'),
  body: document.getElementById('status-body'),
  eye: document.getElementById('status-eye'),
  face: document.getElementById('status-face'),
  dotHand: document.getElementById('dot-hand'),
  dotBody: document.getElementById('dot-body'),
  dotEye: document.getElementById('dot-eye'),
  dotFace: document.getElementById('dot-face'),
  dotScene: document.getElementById('dot-scene'),
  meterHand: document.getElementById('meter-hand'),
  meterBody: document.getElementById('meter-body'),
  meterGaze: document.getElementById('meter-gaze'),
  meterFace: document.getElementById('meter-face'),
  meterScene: document.getElementById('meter-scene'),
  audioBtn: document.getElementById('audio-toggle'),
  deckBody: document.getElementById('deck-body'),
  statusScene: document.getElementById('status-scene'),
  progressCount: document.getElementById('progress-count'),
  progressDots: document.getElementById('progress-dots'),
  message: document.getElementById('bubble-message'),
  messageIndex: document.getElementById('message-index'),
  messageTitle: document.getElementById('message-title'),
  messageDescription: document.getElementById('message-description'),
  intro: document.getElementById('intro'),
  enterBtn: document.getElementById('enter-btn'),
  outro: document.getElementById('outro'),
  replayBtn: document.getElementById('replay-btn'),
  resetBtn: document.getElementById('reset-btn'),
  langBtn: document.getElementById('lang-toggle'),
  garden: document.getElementById('garden'),
  gardenStep: document.getElementById('garden-step'),
  gardenTotal: document.getElementById('garden-total'),
  gardenTitle: document.getElementById('garden-title'),
  gardenHint: document.getElementById('garden-hint'),
  gardenMoves: document.getElementById('garden-moves'),
  gardenBar: document.getElementById('garden-bar'),
  gardenEyebrow: document.querySelector('.garden-eyebrow')
};

// ---------- Bilingual interface ----------
let lang = localStorage.getItem('wander-lang') === 'zh' ? 'zh' : 'en';

const I18N = {
  en: {
    // Garden-theatre opening copy (regenerated index.html)
    gardenIntroEyebrow: 'Garden theatre · Interactive study 01',
    gardenIntroLead: 'A garden, a shower, then a sky — all drawn by movement.',
    gardenIntroCopy: 'A camper van rolls in and parks on a sunlit meadow. Three acts, each with its own sense. Act 1 is all HAND: pinch the bubble and a garden grows, open your palm, wave to call the cloud, keep the beat. Act 2 is all BODY — seated shoulder-and-wrist motions: spread your arms wide to raise the wind, press down to call the rain, clap your hands for thunder, raise one arm for lightning, lift both arms to clear the sky into a rainbow. Act 3 is all FACE + GAZE: blink to wake stars, smile to paint a trail with your eyes, raise your brows to call the moon, pucker to gather fireflies until the whole night sky is yours.',
    gardenChannelTitle: 'Three acts · thirteen gestures',
    act1Label: 'Sunlit garden', act1Channel: 'Hand gestures',
    act2Label: 'Passing shower', act2Channel: 'Body motion',
    act3Label: 'Starry night', act3Channel: 'Face + gaze',
    rainChannelTitle: 'Then, a storm you conduct',
    nightChannelTitle: 'And at last, under the stars',
    gardenCh1: '01 · Pinch the bubble', gardenChDesc1: 'Thumb + finger pinch — petals, light and flowers burst out',
    gardenCh2: '02 · Open your palm', gardenChDesc2: 'Open hand — flowers bloom across the grass',
    gardenCh3: '03 · Wave to call the cloud', gardenChDesc3: 'Wave your hand — the cloud follows',
    gardenCh4: '04 · Move to the beat', gardenChDesc4: 'Gesture to the music — flowers bounce, light twinkles',
    rainCh1: '01 · Spread arms wide · raise the wind', rainChDesc1: 'Stretch both arms out to the sides — a gust sweeps the clouds and grass',
    rainCh2: '02 · Press down · call the rain', rainChDesc2: 'Press both hands down in front of you — the clouds open and rain falls',
    rainCh3: '03 · Clap your hands · thunder', rainChDesc3: 'Bring both hands together in front of your chest — thunder rolls and the sky trembles',
    rainCh4: '04 · One arm up · lightning', rainChDesc4: 'Raise one arm high and keep the other low — a bolt of lightning splits the sky',
    rainCh5: '05 · Arms up · clear the sky', rainChDesc5: 'Raise both arms high — the storm breaks and a rainbow rises',
    gardenSideNote: 'Enter the garden to begin. The hero bubble is the main interaction — pop it and watch the garden spread.',
    gardenEnter: 'Enter the garden',
    introEyebrow: 'Gesture atlas · Interactive study 01',
    introLead: 'An illustrated journey drawn by movement.',
    introCopy: 'Every bubble carries a small reminder. Reach for one with your hand, steer the sky with your body, choose with your eyes, and colour the world with your face. Nothing is a button — the whole scene is the instrument.',
    channelTitle: 'Four ways to travel',
    chHandDesc: 'Reach, pinch, wave, turn the sky',
    chBodyDesc: 'Lean, jump, open, slow time',
    chGazeDesc: 'Look, hold, blink, double-blink',
    chFaceDesc: 'Smile, blow, wink, frown',
    sideNote: 'Turn on Showcase to watch each sense demonstrated scene by scene — one move at a time.',
    channelHand: 'Hand', channelBody: 'Body', channelGaze: 'Gaze', channelExpression: 'Expression',
    enter: 'Enter the atlas',
    introFoot: 'Camera optional · Mouse always works · Sound recommended',
    brandEyebrow: 'Gesture atlas / 01',
    brandSub: 'Move gently. The world follows.',
    guideBtn: 'Showcase',
    storyBtn: 'Story',
    storyChapter: 'Chapter',
    storyMain: 'MAIN',
    storyTap: 'Pinch the bubble / click it',
    storyVisualFlowers: 'Flowers & rainbow',
    storyVisualDesserts: 'Sweet treats',
    storyVisualRainbow: 'Golden rainbow',
    storyVisualStars: 'Star celebration',
    storyDone: 'Four skies, one journey — see you on the road.',
    gardenBtn: 'Garden',
    gardenEyebrow: 'A garden grows with you',
    gardenStepLabel: 'Step',
    stepDone: 'Step complete', stepNext: 'Next move coming up…',
    gardenDoneLabel: 'In full bloom',
    rainEyebrow: 'Act 2 · conduct the storm with your body',
    rainDoneLabel: 'The sky clears',
    nightEyebrow: 'Act 3 · light the sky with your face',
    nightDoneLabel: 'Your starlit world',
    nightIntroEyebrow: 'Nightfall · Interactive study 02',
    nightIntroLead: 'A sky lit by your face and eyes.',
    nightIntroCopy: 'When the garden is in full bloom, dusk settles in and the camper rests under the first stars. Look at a dim star and blink to wake it, smile and move your eyes to paint a trail, raise your brows to call the moon, and pucker to gather fireflies where you look. Step by step you light the whole sky — the finished world is yours.',
    nightCh1: '01 · Blink · light up the stars', nightChDesc1: 'Look at a dim star and blink — it wakes and glows',
    nightCh2: '02 · Smile · draw a star trail', nightChDesc2: 'Smile and move your eyes — starlight follows your gaze',
    nightCh3: '03 · Raise brows · call the moon', nightChDesc3: 'Raise both eyebrows — the moon rises slowly',
    nightCh4: '04 · Pucker · gather fireflies', nightChDesc4: 'Pucker your lips — fireflies gather where you look',
    restartBtn: 'Restart',
    soundOff: 'Sound off', soundOn: 'Sound on',
    skyAuto: 'Sky: Auto', skyManual: 'Sky: {name}',
    signalMonitor: 'Signal monitor',
    mirrorLabel: 'Landmark mirror',
    lblHand: 'Hand', lblBody: 'Body', lblGaze: 'Gaze', lblFace: 'Face', lblSky: 'Sky',
    hudHint: 'No camera? The mouse works too.',
    deckTitle: 'Move atlas', deckSub: 'A move for every part of you',
    journey: 'Journey',
    guideSkip: 'Next', guideDone: 'Showcase complete — four senses, four skies.',
    outroEyebrow: 'Atlas complete',
    outroTitle: 'See you on the road.',
    outroCopy: 'You moved, and the landscape answered. Come back whenever you want the sky.',
    replay: 'Travel again',
    initSource: 'Initializing…', loadingModels: 'Loading vision models…',
    modelsUnavailable: 'Models unavailable', mouseMode: 'Mouse mode · Camera off',
    visionUnavailable: 'Vision unavailable', canvasEnding: 'See you on the road.',
    channels: { hand: 'Hand', body: 'Body', gaze: 'Gaze', face: 'Face', scene: 'Scene', mouse: 'Mouse' }
  },
  zh: {
    // 花园剧场开场文案（与重新生成的 index.html 对应）
    gardenIntroEyebrow: '花园剧场 · 交互作品 01',
    gardenIntroLead: '一座花园、一阵细雨、然后一片星空——都由动作绘成。',
    gardenIntroCopy: '房车驶入，停在阳光明媚的草地上。三幕场景，每幕用一种全新的感知方式。第一幕全靠手势：捏破泡泡让花园生长、张掌开花、挥手召云、随节奏互动。第二幕全靠身体——坐姿肩腕动作：双臂张开起风、双手下压唤雨、双手合掌打雷、单臂高举引来闪电、双臂上举让天空放晴、彩虹升起。第三幕全靠表情与眼神：眨眼点亮星星、微笑配合目光绘制星轨、扬眉召唤月亮、嘟嘴聚拢萤火虫，直到整片夜空都由你点亮。',
    gardenChannelTitle: '三幕 · 十三个交互',
    act1Label: '阳光花园', act1Channel: '手势交互',
    act2Label: '阵雨天气', act2Channel: '身体动作',
    act3Label: '夜色星空', act3Channel: '表情 + 眼神',
    rainChannelTitle: '然后，由你指挥一场风雨',
    nightChannelTitle: '最后，在星空之下',
    gardenCh1: '01 · 捏泡泡（主交互）', gardenChDesc1: '拇指食指捏合——花瓣、光点与小花从中绽放',
    gardenCh2: '02 · 张掌开花', gardenChDesc2: '张开手掌——草地上的花朵陆续绽放',
    gardenCh3: '03 · 挥手召云', gardenChDesc3: '挥动手掌——云朵跟随手势移动',
    gardenCh4: '04 · 节奏互动', gardenChDesc4: '随音乐节拍做手势——花朵跳动、光点闪烁',
    rainCh1: '01 · 双臂张开 · 起风', rainChDesc1: '双臂向两侧张开——一阵风吹过，云朵与草地随之摇动',
    rainCh2: '02 · 双手下压 · 唤雨', rainChDesc2: '双手在身前一起向下压——云层散开，雨点落下',
    rainCh3: '03 · 双手合掌 · 打雷', rainChDesc3: '双手在胸前合拢——雷声滚滚，天空为之震动',
    rainCh4: '04 · 单臂高举 · 闪电', rainChDesc4: '一只手高高举起、另一只放低——一道闪电划破天空',
    rainCh5: '05 · 双臂上举 · 放晴', rainChDesc5: '双臂高高举起——风雨散去，阳光重现，彩虹升起',
    gardenSideNote: '点击「走进花园」开始。主交互是捏破那个泡泡——泡泡破裂后花园会向外生长。',
    gardenEnter: '走进花园',
    introEyebrow: '手势图鉴 · 交互作品 01',
    introLead: '一段由动作绘制的旅程。',
    introCopy: '每个泡泡里都藏着一句小小的提醒。用手去够、用身体去引导天空、用眼神去选择、用表情去为世界上色。这里没有按钮——整个画面就是乐器。',
    channelTitle: '四种旅行方式',
    chHandDesc: '指向、捏合、挥手、转动天空',
    chBodyDesc: '倾身、跳跃、张开、放慢时间',
    chGazeDesc: '注视、凝视、眨眼、连续眨眼',
    chFaceDesc: '微笑、吹风、眨眼、皱眉',
    sideNote: '打开「演示」，按场景逐一展示手势、身体、表情、眼神——每次只演示一个动作。',
    channelHand: '手势', channelBody: '身体', channelGaze: '眼神', channelExpression: '表情',
    enter: '进入图鉴',
    introFoot: '摄像头可选 · 鼠标始终可用 · 建议开启声音',
    brandEyebrow: '手势图鉴 / 01',
    brandSub: '轻轻行动。世界会跟上。',
    guideBtn: '演示',
    storyBtn: '故事',
    storyChapter: '第',
    storyMain: '主交互',
    storyTap: '捏合泡泡，或点击它',
    storyVisualFlowers: '花朵与彩虹',
    storyVisualDesserts: '甜点登场',
    storyVisualRainbow: '金色彩虹',
    storyVisualStars: '星光庆典',
    storyDone: '四片天空，一段旅程——路上见。',
    gardenBtn: '花园',
    gardenEyebrow: '花园随你生长',
    gardenStepLabel: '步骤',
    stepDone: '这一步完成', stepNext: '准备下一步……',
    gardenDoneLabel: '繁花盛开',
    rainEyebrow: '第二幕 · 用身体指挥风雨',
    rainDoneLabel: '天空放晴了',
    nightEyebrow: '第三幕 · 用表情点亮星空',
    nightDoneLabel: '你的星空世界',
    nightIntroEyebrow: '夜色降临 · 交互作品 02',
    nightIntroLead: '一片由表情与眼神点亮的星空。',
    nightIntroCopy: '花园盛开之后，暮色缓缓降临，房车停在第一颗星星之下。注视暗淡的星星并眨眼让它苏醒；保持微笑并转动眼睛，用目光绘出星轨；扬起双眉让月亮缓缓升起；嘟起嘴唇，让萤火虫汇聚到你注视的地方。一步步点亮整片夜空——最后的世界由你创造。',
    nightCh1: '01 · 眨眼 · 点亮星星', nightChDesc1: '注视一颗暗星并眨眼——它逐渐发光',
    nightCh2: '02 · 微笑 · 绘制星轨', nightChDesc2: '保持微笑并转动眼睛——星光跟随目光留下轨迹',
    nightCh3: '03 · 扬眉 · 召唤月亮', nightChDesc3: '扬起双眉——月亮缓缓升起',
    nightCh4: '04 · 嘟嘴 · 聚拢萤火虫', nightChDesc4: '嘟起嘴唇——萤火虫汇聚到你注视的地方',
    restartBtn: '重新开始',
    soundOff: '声音：关', soundOn: '声音：开',
    skyAuto: '天空：自动', skyManual: '天空：{name}',
    signalMonitor: '信号监测',
    mirrorLabel: '关键点镜像',
    lblHand: '手势', lblBody: '身体', lblGaze: '眼神', lblFace: '表情', lblSky: '天空',
    hudHint: '没有摄像头？鼠标也可以。',
    deckTitle: '动作图鉴', deckSub: '每一种动作，都有回应',
    journey: '旅程',
    guideSkip: '下一个', guideDone: '演示完成——四种感知，四片天空。',
    outroEyebrow: '图鉴完成',
    outroTitle: '路上见。',
    outroCopy: '你动了，风景便回应了你。想再看天空时，随时回来。',
    replay: '再走一趟',
    initSource: '正在初始化…', loadingModels: '正在加载识别模型…',
    modelsUnavailable: '模型不可用', mouseMode: '鼠标模式 · 摄像头关闭',
    visionUnavailable: '视觉识别不可用', canvasEnding: '路上见。',
    channels: { hand: '手势', body: '身体', gaze: '眼神', face: '表情', scene: '场景', mouse: '鼠标' }
  }
};

const STATUS_ZH = {
  Idle: '待机', 'Hand visible': '已识别手势', Pointing: '指向', Fist: '握拳',
  Pinch: '捏合', 'Peace': '剪刀手', 'Thumbs up': '竖拇指', 'OK sign': 'OK 手势',
  'Open palm': '张掌', Swipe: '横挥', 'Reach high': '抬高手', 'Lower hand': '放手',
  Standing: '站立', 'Arms up': '双臂举起', 'Arms wide': '张开双臂', Squat: '下蹲',
  'Side steps': '踏步', 'Shoulder twist': '转肩', 'Hands on hips': '双手叉腰',
  Jump: '跳跃', 'Right lean': '右倾', 'Left lean': '左倾', Parallax: '画面视差',
  Tracking: '追踪中', 'Gaze hold': '凝视', Blink: '眨眼', 'Double blink': '连眨',
  Popped: '已戳破', Brow: '挑眉', Enlarge: '放大', 'Look up': '向上看',
  'Look down': '向下看', 'Look sideways': '左右看', Smile: '微笑',
  'Big smile': '灿烂笑容', Rainbow: '彩虹', Wink: '眨眼', Confetti: '彩带',
  'Mouth open': '张嘴', Wind: '起风', Kiss: '飞吻', 'Tongue out': '吐舌',
  Surprise: '惊讶', Frown: '皱眉', 'Cheek puff': '鼓腮', 'Mouse aim': '鼠标瞄准',
  Hand: '手势', Face: '表情', Body: '身体', ready: '已就绪',
  'Camera off': '摄像头关闭', 'Mouse mode': '鼠标模式'
};

function t(key, params) {
  let text = (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
  if (params) Object.keys(params).forEach((k) => { text = text.replace('{' + k + '}', params[k]); });
  return text;
}
function trStatus(en) {
  if (lang === 'en' || !en) return en;
  const part = (s) => {
    if (STATUS_ZH[s]) return STATUS_ZH[s];
    let out = s.replace(/Bubble\s+(\d+)/g, '泡泡 $1')
      .replace(/Wave\s+(\d+)\s*\/\s*(\d+)/g, '挥手 $1/$2')
      .replace(/([A-Za-z][A-Za-z ]*?)\s*·\s*([A-Za-z][A-Za-z ]*)/g,
        (m, a, b) => (STATUS_ZH[a.trim()] || a.trim()) + ' · ' + (STATUS_ZH[b.trim()] || b.trim()));
    out = out.replace(/^([A-Za-z][A-Za-z ]*?)\s+ready$/, (m, w) => (STATUS_ZH[w] || w) + ' 已就绪');
    return STATUS_ZH[out] || out;
  };
  return String(en).split(' + ').map(part).join(' + ');
}
function sceneLabel(scene) { return lang === 'en' ? scene.label.en : scene.label.zh; }
const pad = (n) => String(n).padStart(2, '0');

const SOURCE_KEYS = {
  'Initializing…': 'initSource', 'Loading vision models…': 'loadingModels',
  'Models unavailable': 'modelsUnavailable', 'Mouse mode · Camera off': 'mouseMode',
  'Vision unavailable': 'visionUnavailable'
};
function renderSource(text) {
  const key = SOURCE_KEYS[text];
  return (lang === 'en' ? text : (key ? t(key) : trStatus(text))).replace(/\s*\+\s*/g, ' + ');
}
let lastSourceText = 'Initializing…';
function setSource(text) {
  lastSourceText = text;
  ui.source.textContent = renderSource(text);
}

// ---------- The move registry: one source of truth ----------
// [channel, EN, ZH, effectEN, effectZH, sound, cooldownMs]
const MOVES = {
  point:      ['hand',  'Point',           '指向',     'Lock a bubble',      '锁定泡泡',       'lock', 450],
  popFist:    ['hand',  'Fist',            '握拳',     'Pop the target',     '戳破目标',       'pop', 550],
  popPinch:   ['hand',  'Pinch',           '捏合',     'Pop the target',     '戳破目标',       'pop', 550],
  peace:      ['hand',  'Peace sign',      '剪刀手',   'Rainbow burst',      '彩虹绽放',       'rainbow', 1600],
  thumbsUp:   ['hand',  'Thumbs up',       '竖拇指',   'Applause & confetti','掌声与彩带',     'fanfare', 1600],
  okSign:     ['hand',  'OK sign',         'OK 手势',  'Spotlight a bubble', '聚光泡泡',       'gaze', 1200],
  palm:       ['hand',  'Open palm',       '张掌',     'Wind gust',          '起风',           'wind', 1400],
  swipe:      ['hand',  'Side swipe',      '横向挥动', 'Pan the landscape',  '平移风景',       'swipe', 900],
  handUp:     ['hand',  'Reach high',      '抬高手掌', 'Brighten the sky',   '天空变亮',       'scene', 2600],
  handDown:   ['hand',  'Lower hand',      '放低手掌', 'Dim the sky',        '天空变暗',       'scene', 2600],
  wave:       ['hand',  'Wave 3×',         '挥手三次', 'Departure',          '离场',           'wink', 2600],

  armsUp:     ['body',  'Arms up',         '双臂举起', 'Confetti shower',    '彩带雨',         'fanfare', 1600],
  armsWide:   ['body',  'Arms wide',       '张开双臂', 'Wide view',          '全景视野',       'swell', 2000],
  squat:      ['body',  'Squat',           '下蹲',     'Low-angle tilt',     '低角度倾斜',     'bounce', 1800],
  lean:       ['body',  'Lean',            '倾身',     'Scene parallax',     '画面视差',       null, 700],
  jump:       ['body',  'Jump',            '跳跃',     'Bubbles bounce',     '泡泡弹跳',       'bounce', 900],
  march:      ['body',  'Side steps',      '左右踏步', 'Road rushes by',     '道路飞驰',       'wind', 1800],
  twist:      ['body',  'Shoulder twist',  '转肩',     'Turn the sky',       '转动天空',       'scene', 2200],
  hips:       ['body',  'Hands on hips',   '双手叉腰', 'Time slows',         '时间放慢',       'slow', 2600],

  gazeLock:   ['gaze',  'Look at a bubble','注视泡泡', 'Crosshair target',   '准星目标',       'gaze', 450],
  gazeHold:   ['gaze',  'Gaze hold',       '凝视',     'Charge & pop',       '蓄力戳破',       'charge', 1200],
  popGaze:    ['gaze',  'Blink',           '眨眼',     'Pop the target',     '戳破目标',       'pop', 550],
  doubleBlink:['gaze',  'Double blink',    '连续眨眼', 'Camera flash',       '闪光',           'flash', 1600],
  lookUp:     ['gaze',  'Look up',         '向上看',   'Next sky',           '下一个天空',     'scene', 2600],
  lookDown:   ['gaze',  'Look down',       '向下看',   'Previous sky',       '上一个天空',     'scene', 2600],
  lookSide:   ['gaze',  'Look sideways',   '左右看',   'Pan the view',       '平移视角',       'swipe', 1000],
  brow:       ['gaze',  'Brow raise',      '挑眉',     'Enlarge target',     '放大目标',       'gaze', 1400],

  smile:      ['face',  'Smile',           '微笑',     'Rainbow & flowers',  '彩虹与花朵',     'rainbow', 1500],
  bigSmile:   ['face',  'Big smile',       '灿烂笑容', 'Golden sunburst',    '金色光芒',       'fanfare', 2200],
  mouthOpen:  ['face',  'Mouth open',      '张嘴',     'Wind gust',          '起风',           'wind', 1400],
  wink:       ['face',  'Wink',            '单眼眨眼', 'Confetti shower',    '彩带雨',         'wink', 1500],
  pucker:     ['face',  'Kiss',            '嘟嘴',     'Float a heart',      '放飞爱心',       'heart', 1800],
  tongue:     ['face',  'Tongue out',      '吐舌',     'Bubbles giggle',     '泡泡大笑',       'bounce', 1800],
  surprise:   ['face',  'Surprise',        '惊讶',     'Slow-motion zoom',   '慢镜头',         'slow', 2200],
  frown:      ['face',  'Frown',           '皱眉',     'Soft rain',          '细雨',           'rain', 2600],
  puff:       ['face',  'Cheek puff',      '鼓腮',     'Inflate a bubble',   '吹大泡泡',       'bounce', 1800],

  mouseAim:   ['mouse', 'Move mouse',      '移动鼠标', 'Aim (backup)',       '瞄准（备用）',   null, 250],
  mousePop:   ['mouse', 'Click',           '点击',     'Pop a bubble',       '戳破泡泡',       'pop', 550],

  scene:      ['scene', 'Sky',             '天空',     'Sky changed',        '天空变化',       'scene', 100],
  restart:    ['scene', 'Restart',         '重启',     'Journey restarted',  '旅程重启',       'scene', 100],
  complete:   ['scene', 'Complete',        '完成',     'All bubbles found',  '全部泡泡找到',   'complete', 100],
  depart:     ['scene', 'Depart',          '离场',     'Departing',          '离场',           'wink', 100]
};

const DECK_GROUPS = [
  { key: 'hand',  moves: ['point','popFist','popPinch','peace','thumbsUp','okSign','palm','swipe','handUp','handDown','wave'] },
  { key: 'body',  moves: ['armsUp','armsWide','squat','lean','jump','march','twist','hips'] },
  { key: 'gaze',  moves: ['gazeLock','gazeHold','popGaze','doubleBlink','lookUp','lookDown','lookSide','brow'] },
  { key: 'face',  moves: ['smile','bigSmile','mouthOpen','wink','pucker','tongue','surprise','frown','puff'] },
  { key: 'mouse', moves: ['mouseAim','mousePop'] }
];

// Illustrated cues — one clear pose drawing per guided step (drawn with currentColor).
const CUE = {
  point: '<path d="M26 40V22c0-3 2-5 5-5s5 2 5 5v13"/><path d="M36 34c0-2 2-4 4-4s4 2 4 4v2"/><path d="M44 36c0-2 2-3 4-3s3 1 3 3v6c0 8-5 13-13 13h-4c-6 0-10-3-13-8l-4-7c-1-2 1-4 3-3l6 4"/><circle class="cue-anim" cx="76" cy="24" r="9" fill="none" stroke-width="3" stroke-dasharray="4 4"/>',
  fist: '<path d="M26 42c-3-4-3-9 0-12 2-2 5-2 7 0V22c0-3 2-5 5-5s5 2 5 5v10"/><path d="M43 30c0-2 2-4 4-4s4 2 4 4v10"/><path d="M51 34c0-2 2-3 4-3s4 1 4 4v10c0 9-6 15-15 15h-5c-7 0-12-4-15-10l-3-6c-1-3 2-5 4-3l4 3"/><path class="cue-anim" d="M20 70h44" stroke-width="3" stroke-dasharray="3 5"/>',
  palm: '<path d="M30 44V20c0-3 2-5 4-5s4 2 4 5v16"/><path d="M38 36V14c0-3 2-5 4-5s4 2 4 5v22"/><path d="M46 36V16c0-3 2-5 4-5s4 2 4 5v24"/><path d="M54 40V24c0-3 2-4 4-4s4 1 4 4v20c0 9-6 15-15 15h-4c-7 0-12-4-15-10l-4-7c-1-3 2-5 4-3l5 4"/><path class="cue-anim" d="M12 30l-6-6m6 6-6 6M10 44H2m8 0-8 6" stroke-width="2.5"/>',
  peace: '<path d="M30 44V20c0-3 2-5 4-5s5 2 5 5v18"/><path d="M39 36V14c0-3 2-5 4-5s5 2 5 5v22"/><path d="M48 38c2-3 6-3 8 0 1 2 1 4 0 6"/><path d="M30 44c-6-1-11 3-12 9-1 7 4 12 12 12h8c8 0 13-5 13-12v-4c-3 3-7 3-10 0-3 3-7 3-11-5z"/>',
  thumbsUp: '<path d="M30 44v-9c0-2 2-4 4-4h3l2-9c1-4 7-4 8 0l-1 9h9c4 0 7 3 6 7l-4 17c-1 4-4 6-8 6H38c-5 0-8-3-8-8z"/><path class="cue-anim" d="M20 30l-5-5m5 5-5 5" stroke-width="3"/>',
  okSign: '<circle cx="34" cy="52" r="13" fill="none" stroke-width="4"/><path d="M43 42c4-6 8-11 13-9 4 2 2 7-2 10"/><path d="M26 44c-3 3-4 7-2 10"/><circle class="cue-anim" cx="68" cy="26" r="6" fill="none" stroke-width="2.5" stroke-dasharray="3 3"/>',
  armsUp: '<circle cx="50" cy="20" r="9"/><path d="M50 29v30"/><path class="cue-anim" d="M50 33 30 15M50 33l20-18"/><path d="M50 59 38 76M50 59l12 17"/>',
  armsWide: '<circle cx="50" cy="20" r="9"/><path d="M50 29v30"/><path class="cue-anim" d="M50 35 20 30M50 35l30-5"/><path d="M50 59 38 76M50 59l12 17"/>',
  twist: '<circle cx="50" cy="20" r="9"/><path class="cue-anim" d="M34 30 66 30"/><path d="M50 30v29"/><path d="M50 38 26 50M50 38l24 12"/><path d="M50 59 38 76M50 59l12 17"/>',
  pray: '<circle cx="50" cy="20" r="9"/><path d="M50 29v16"/><path class="cue-anim" d="M50 45 32 36M50 45l18-9"/><path d="M50 45v14"/><path d="M50 59 38 76M50 59l12 17"/><circle class="cue-anim" cx="50" cy="16" r="4" fill="none" stroke-width="2"/>',
  wind: '<path class="cue-anim" d="M8 30h40M14 40h48M8 50h34" stroke-width="3"/><path class="cue-anim" d="M56 30c8-6 14-6 20 0M62 50c8-5 13-5 18 0" fill="none"/><path d="M22 64c6-3 14-3 20 0" fill="none" stroke-width="2"/>',
  rain: '<path d="M30 32V18c0-3 2-5 4-5s4 2 4 5v12"/><path d="M46 32V18c0-3 2-5 4-5s4 2 4 5v12"/><path class="cue-anim" d="M30 34l-3 10M38 34l-3 10M46 34l-3 10M54 34l-3 10" stroke-width="3"/><path d="M20 22c8-6 20-6 28-2 6-5 16-4 22 2" fill="none"/>',
  thunder: '<path d="M30 42c-3-4-3-9 0-12 2-2 5-2 7 0V22c0-3 2-5 5-5s5 2 5 5v10"/><path d="M43 30c0-2 2-4 4-4s4 2 4 4v10"/><path d="M51 34c0-2 2-3 4-3s4 1 4 4v10c0 8-6 14-15 14h-5c-7 0-12-4-15-10l-3-6c-1-3 2-5 4-3l4 3"/><path class="cue-anim" d="M74 14l-9 14h8l-8 14" fill="none" stroke-width="3"/>',
  lightning: '<path d="M28 44V20c0-3 2-5 4-5s5 2 5 5v18"/><path d="M37 36V14c0-3 2-5 4-5s5 2 5 5v22"/><path d="M46 38c2-3 6-3 8 0 1 2 1 4 0 6"/><path d="M28 44c-6-1-11 3-12 9-1 7 4 12 12 12h8c8 0 13-5 13-12v-4c-3 3-7 3-10 0-3 3-7 3-11-5z"/><path class="cue-anim" d="M76 12l-12 18h9l-10 18" fill="none" stroke-width="3"/>',
  clear: '<circle class="cue-anim" cx="50" cy="26" r="11" fill="none" stroke-width="3"/><path class="cue-anim" d="M50 9V3M50 49v6M33 26h-6M73 26h-6M38 14l-5-5M68 14l5-5M38 38l-5 5M68 38l5 5" stroke-width="3"/><path d="M50 56v14M50 62 32 52M50 62l18-10"/>',
  jump: '<circle cx="50" cy="22" r="9"/><path d="M50 31v22"/><path d="M50 37 28 30M50 37l22-7"/><path d="M50 53 36 68M50 53l14 15"/><path class="cue-anim" d="M18 76c4-6 10-6 14 0M68 76c4-6 10-6 14 0" fill="none" stroke-width="2.5"/>',
  gaze: '<path d="M12 50c10-16 34-16 44 0-10 16-34 16-44 0z" fill="none"/><circle cx="34" cy="50" r="9" fill="none"/><circle class="cue-anim" cx="34" cy="50" r="4"/><path class="cue-anim" d="M74 50h-8m4-4 4 4-4 4" stroke-width="3"/><path d="M20 34l-4-6M48 34l4-6" stroke-width="2"/>',
  smile: '<circle cx="50" cy="46" r="27" fill="none"/><path d="M38 40h.1M62 40h.1" stroke-width="5" stroke-linecap="round"/><path class="cue-anim" d="M36 54c5 9 23 9 28 0" stroke-width="4" fill="none"/>',
  wink: '<circle cx="50" cy="46" r="27" fill="none"/><path d="M36 41h9" stroke-width="4"/><path d="M57 40h.1" stroke-width="5" stroke-linecap="round"/><path class="cue-anim" d="M37 55c5 8 21 8 26 0" stroke-width="4" fill="none"/>',
  // Seated body-motion cues (act 2) — shoulder + wrist only.
  handsDown: '<circle cx="50" cy="18" r="9"/><path d="M50 27v20"/><path class="cue-anim" d="M50 38 28 52M50 38l22 14"/><path class="cue-anim" d="M28 52v12M72 52v12"/><path d="M50 47 40 74M50 47l10 27"/>',
  oneArmUp: '<circle cx="50" cy="34" r="9"/><path d="M50 43v14"/><path class="cue-anim" d="M50 48 74 14"/><path d="M50 48 34 58"/><path d="M50 57 40 76M50 57l10 19"/>',
  // Face + gaze cues (act 3).
  blink: '<circle cx="50" cy="46" r="27" fill="none"/><path class="cue-anim" d="M32 40h12M56 40h12" stroke-width="4"/><path d="M38 56c5 8 19 8 24 0" stroke-width="4" fill="none"/>',
  brow: '<circle cx="50" cy="48" r="26" fill="none"/><path d="M36 40h.1M62 40h.1" stroke-width="5" stroke-linecap="round"/><path class="cue-anim" d="M30 30l12-4M58 26l12 4" stroke-width="3"/><path d="M40 56c5 7 15 7 20 0" stroke-width="3.5" fill="none"/>',
  pucker: '<circle cx="50" cy="46" r="27" fill="none"/><path d="M38 40h.1M62 40h.1" stroke-width="5" stroke-linecap="round"/><circle class="cue-anim" cx="50" cy="56" r="5" stroke-width="3"/>'
};

// ---------- Garden theatre ----------
// One sunlit scene. The camper drives in and parks; a single hero bubble floats
// by the van. Four interactions progressively fill the meadow into a garden:
// 0 pinch (hero bubble bursts → a flower grows out of it into a spreading garden)
// 1 open palm → more flowers bloom on the grass
// 2 wave → a cloud follows the hand
// 3 rhythm → flowers bounce and light sprites twinkle to the music beat
const GARDEN_STEPS = [
  { key: 'popPinch', icon: 'fist',  en: 'Pinch the bubble',      zh: '捏破泡泡',       enHint: 'Move the pinch point onto the bubble, then close thumb + finger', zhHint: '先把捏合点移动到泡泡上，再将拇指与食指捏合' },
  { key: 'palm',     icon: 'palm',  en: 'Open your palm',        zh: '张开手掌',       enHint: 'Open hand — flowers bloom across the grass',           zhHint: '张开手掌——草地上的花朵陆续绽放' },
  { key: 'swipe',    icon: 'palm',  en: 'Wave to call the cloud', zh: '挥手召云',       enHint: 'Wave or swipe — the cloud follows your hand',          zhHint: '挥手或横挥——云朵跟随你的手移动' },
  { key: 'peace',    icon: 'peace', en: 'Move to the beat',      zh: '随节奏互动',     enHint: 'Keep gesturing — flowers bounce and light twinkles',   zhHint: '持续做手势——花朵跳动、光点闪烁' }
];
// The hero bubble sits near the parked camper, above the meadow.
const GARDEN_BUBBLE = { x: .70, y: .56, radius: 62, speed: .85, phase: .6 };
// Decorative bubbles drifting around the parked camper. Purely visual: pinch
// hit-testing still targets only the hero GARDEN_BUBBLE above. Positions keep
// clear of the hero bubble so the main interaction stays unmistakable.
const GARDEN_AMBIENT_BUBBLES = [
  { x: .12, y: .30, radius: 22, speed: .62, phase: .3 },
  { x: .26, y: .19, radius: 30, speed: .78, phase: 1.6 },
  { x: .43, y: .15, radius: 16, speed: .90, phase: 2.8 },
  { x: .55, y: .30, radius: 24, speed: .55, phase: 4.0 },
  { x: .86, y: .27, radius: 28, speed: .70, phase: 5.2 },
  { x: .93, y: .52, radius: 18, speed: .85, phase: .9 },
  { x: .09, y: .61, radius: 20, speed: .65, phase: 3.2 },
  { x: .38, y: .66, radius: 17, speed: .80, phase: 4.6 }
];
// ---------- Night-sky theatre ----------
// The third act: once the garden is in full bloom, dusk falls and the visitor
// lights a whole sky with FACE + GAZE. Four steps, each driven by an expression
// and aimed by the eyes — completely different from act 1 (hand) and act 2 (body).
// Keys are kept (star/trail/moon/fireflies) so the existing sky effects are reused.
const NIGHT_STEPS = [
  { key: 'star',      icon: 'blink',  en: 'Blink · light up the stars', zh: '眨眼 · 点亮星星',
    enHint: 'Look at a dim star and blink — it wakes and glows', zhHint: '注视一颗暗星并眨眼——它逐渐发光' },
  { key: 'trail',     icon: 'smile',  en: 'Smile · draw a star trail',  zh: '微笑 · 绘制星轨',
    enHint: 'Smile and move your eyes — starlight follows your gaze', zhHint: '保持微笑并转动眼睛——星光跟随你的目光留下轨迹' },
  { key: 'moon',      icon: 'brow',   en: 'Raise your brows · call the moon', zh: '扬眉 · 召唤月亮',
    enHint: 'Raise both eyebrows — the moon rises slowly',        zhHint: '扬起双眉——月亮缓缓升起' },
  { key: 'fireflies', icon: 'pucker', en: 'Pucker · gather fireflies', zh: '嘟嘴 · 聚拢萤火虫',
    enHint: 'Pucker your lips — fireflies gather where you look',  zhHint: '嘟起嘴唇——萤火虫汇聚到你注视的地方' }
];
const NIGHT_STAR_COUNT = 24;   // stars in the field; woken by blinks
const NIGHT_BLINK_TARGET = 4;  // blinks to wake enough stars and finish step 1
const NIGHT_TRAIL_TARGET = 240; // pixels of gaze travel to finish the trail (lower = completes sooner and visibly)

// ---------- Rainy-sky theatre ----------
// The middle act: between the sunlit garden and the starlit night, a shower
// rolls in. Four steps, each driven by a different sense.
// Full weather chain — all five steps are SEATED BODY MOTIONS using only
// shoulder + wrist landmarks, so just the upper body needs to be in frame.
// Each step drives one part of a passing storm. The keys are kept (wind/rain/
// thunder/lightning/clear) so the existing weather effects are reused unchanged.
const RAIN_STEPS = [
  { key: 'wind',      icon: 'armsWide',    en: 'Spread your arms wide · raise the wind', zh: '双臂张开 · 起风',
    enHint: 'Stretch both arms out to the sides at shoulder height — a gust sweeps the clouds and grass',
    zhHint: '双臂向两侧张开到肩高——一阵风吹过，云朵与草地随之摇动' },
  { key: 'rain',      icon: 'handsDown',   en: 'Press both hands down · call the rain', zh: '双手下压 · 唤雨',
    enHint: 'Press both hands down in front of you — the clouds open and rain begins to fall',
    zhHint: '双手在身前一起向下压——云层散开，雨点开始落下' },
  { key: 'thunder',   icon: 'pray',        en: 'Clap your hands · thunder',  zh: '双手合掌 · 打雷',
    enHint: 'Bring both hands together in front of your chest — thunder rolls and the sky trembles',
    zhHint: '双手在胸前合拢（像拍手）——雷声滚滚，天空为之震动' },
  { key: 'lightning', icon: 'oneArmUp',    en: 'Raise one arm · lightning',  zh: '单臂高举 · 闪电',
    enHint: 'Raise one arm high and keep the other low — a bolt of lightning splits the sky',
    zhHint: '一只手高高举起、另一只放低——一道闪电划破天空' },
  { key: 'clear',     icon: 'armsUp',      en: 'Raise both arms · clear the sky', zh: '双臂上举 · 放晴',
    enHint: 'Raise both arms high — the storm breaks, sunlight returns and a rainbow appears',
    zhHint: '双臂高高举起——风雨散去，阳光重现，彩虹升起' }
];
const RAIN_DROP_COUNT = 16;   // raindrops in the shower burst (step 2)

function cueSvg(key) {
  const body = CUE[key] || CUE.point;
  return '<svg viewBox="0 0 100 84" fill="currentColor" stroke="currentColor" stroke-width="3" '
    + 'stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>';
}

function renderDeck() {
  ui.deckBody.innerHTML = DECK_GROUPS.map((group) => {
    const name = I18N[lang].channels[group.key];
    const cards = group.moves.map((key) => {
      const m = MOVES[key];
      return '<div class="move-card" data-key="' + key + '" style="--mc:var(--' + group.key + ')" title="'
        + (lang === 'en' ? m[1] : m[2]) + '"><i></i><b>' + (lang === 'en' ? m[1] : m[2])
        + '</b><span>' + (lang === 'en' ? m[3] : m[4]) + '</span></div>';
    }).join('');
    return '<div class="deck-group" data-group="' + group.key + '"><div class="deck-group-name">'
      + name + '</div><div class="deck-cards">' + cards + '</div></div>';
  }).join('');
}

// Garden scene state. This is the only experience: the camper drives in and
// parks on a sunlit meadow, four interactions grow the garden, and it stays in
// full bloom. phase: 'idle' | 'drivein' | 'show' | 'finale'
let gardenOn = false, gardenStep = 0, gardenPhase = 'idle', gardenTimer = 0;
let gardenBubblePopped = false, gardenBeatUntil = 0, gardenTwinkle = 0;
// One advancing gesture per moment: a single frame can contain both a swipe and
// a wave, which must not skip two steps at once.
let lastGardenAdvanceAt = 0;
// Hero-bubble aiming: the pinch anchor (midpoint of thumb + index tips) must
// physically arrive on the bubble before a pinch is accepted.
let gardenPointerInside = false, gardenPinchProgress = 0, lastGardenPinchAt = 0;
// Dedicated pinch detection for the hero bubble. The generic stable()/OK-sign
// path is too strict here: a real pinch has the other three fingers curled,
// which reads as a fist and never becomes `pinch`. Track the thumb-index gap
// directly with a short 2-frame hold so a quick pinch is not lost.
let gardenPinchHold = 0;
let gardenFlowers = [];   // grown flowers: {x, y, r, maxR, color, growth, phase}
let gardenPetals = [];    // {x, y, vx, vy, rot, spin, r, color, life}
let gardenSparks = [];    // {x, y, r, phase, life}
let gardenCloudX = null;  // target x (0..1) for the summoned cloud following the hand

// Night-sky state. `nightPhase`: 'off' | 'enter' | 'show' | 'finale'.
let nightOn = false, nightStep = 0, nightPhase = 'off', nightTimer = 0;
let nightSkyT = 0;         // 0 → 1 dusk cross-fade, independent of the scene palette
let nightMoonY = 1.14;     // moon centre, in screen fractions; rises to .17
let nightStars = [];       // {x,y,r,phase,lit,glow,twinkle}
let nightTrails = [];      // {pts:[{x,y,life}],color}
let nightTrailDist = 0;    // accumulated gaze travel for step 2
let lastTrailPoint = null;
let nightTrailSpark = 0;   // smile-start burst: makes "smile paints a trail" read instantly
let nightMoonGlow = 0;     // brow-call halo around the summoned moon
let wasBrowForMoon = false; // dedicated rising-edge latch for act 3 step 3
let nightFireflies = [];   // {x,y,phase,speed,r,gather}
let nightGatherX = null, nightGatherY = null; // gaze point in screen px (step 4)
let nightGatherHold = 0, nightPuckerOpen = false;
let nightBlinkCount = 0;   // blinks used to wake stars in step 1
let lastNightAdvanceAt = 0;

// Rain-sky state. `rainPhase`: 'off' | 'enter' | 'show' | 'finale'.
let rainOn = false, rainStep = 0, rainPhase = 'off', rainTimer = 0;
let rainSkyT = 0;          // 0 → 1 overcast cross-fade
let rainPour = 0;          // 0 → 1 rain intensity, raised by "call the rain"
let rainClearT = 0;        // 0 → 1 clearing on "raise arms" (sunbeams + rainbow)
let rainDrops = [];        // {x,y,vy,r,phase}
let rainClouds = [];       // {x,y,s,phase,drift}
let rainRipples = [];      // {x,y,r,life,wide} expanding rings where drops land
let rainSparks = [];       // {x,y,vx,vy,life,r} light points
let rainMist = [];         // {x,y,r,life} soft mist puffs
let rainWindT = 0;         // wind-gust envelope 0 → 1 → 0 (step 1)
let rainWindBend = 0;      // px offset applied to falling drops during a gust
let rainWindLines = [];    // {y,len,phase,life} horizontal wind streaks
let rainShake = 0;         // thunder tremor envelope (step 3)
let rainThunderGlow = 0;   // brief cloud-to-cloud lightning that sells the thunder (step 3)
let rainFlash = 0;         // lightning flash envelope (step 4)
let rainBolts = [];        // {pts:[{x,y}], life} lightning strokes
let lastRainAdvanceAt = 0;
// Body-pose rising-edge latches — five seated motions, shoulder + wrist only.
let rainWasHandsDown = false, rainWasArmsUp = false;
let rainWasSpread = false, rainWasClap = false, rainWasOneUp = false;

// ---------- Step-to-step breathing room ----------
// A perception move must never visually or semantically jump into the next one.
// When a step completes we hold a short beat: the panel shows a completion card,
// every act gate is locked, and the effect that was just triggered plays out.
// Only after the hold do we swap in the next instruction with a soft fade-in.
const STEP_GAP = 0.9;        // seconds between two perception moves
let stepGap = 0;             // >0 while the settled beat is running
let stepGapNext = null;      // callback that renders the following step
let stepGapAct = '', stepGapIdx = 0, stepGapTotal = 0;
function showStepSettled(act, idx, total) {
  stepGapAct = act; stepGapIdx = idx; stepGapTotal = total;
  if (!ui.garden) return;
  ui.gardenStep.textContent = pad(idx + 1);
  ui.gardenTotal.textContent = pad(total);
  ui.gardenTitle.textContent = t('stepDone');
  ui.gardenHint.textContent = t('stepNext');
  ui.gardenBar.style.width = ((idx + 1) / total * 100) + '%';
  ui.gardenMoves.querySelectorAll('.garden-move').forEach((n) => {
    const k = Number(n.getAttribute('data-step'));
    n.hidden = k !== idx;
    n.classList.toggle('done', k === idx);
    n.classList.remove('active');
  });
}
function scheduleStepGap(nextRender) {
  stepGap = STEP_GAP;
  stepGapNext = nextRender || null;
  ui.garden.classList.add('settling');
}
function updateStepGap(dt) {
  if (stepGap <= 0) return;
  stepGap = Math.max(0, stepGap - dt);
  if (stepGap > 0) return;
  ui.garden.classList.remove('settling');
  ui.garden.classList.add('step-fresh');
  const next = stepGapNext; stepGapNext = null;
  if (next) next();
  window.setTimeout(() => ui.garden.classList.remove('step-fresh'), 560);
}
function resetStepGap() {
  stepGap = 0; stepGapNext = null;
  ui.garden.classList.remove('settling', 'step-fresh');
}
function stepGated() { return stepGap > 0; }

function highlightGardenMove(key) {
  if (!ui.gardenMoves) return;
  ui.gardenMoves.querySelectorAll('.garden-move').forEach((n) => n.classList.remove('active'));
  const node = ui.gardenMoves.querySelector('[data-key="' + key + '"]');
  if (node) node.classList.add('active');
}
// Restore the looping background music and silence any leftover story clip.
// Called whenever a story clip is cut short (chapter change / exit / reset),
// because pause()+currentTime=0 never fires the media 'ended' event.
function restoreStoryMusic() {
  if (bgOn && Sound.ready) {
    try { bgAudio.play().catch(() => {}); } catch (e) { /* ignore */ }
    Sound.setMood(sceneTarget);
  }
}
// ---------- Garden theatre logic ----------
// All three acts share ONE looping soundtrack (main-background). Steps only add
// their short sound effects; no step ever swaps in another music track.
// Grow a flower at a meadow position; growth animates 0→1 in updateGarden.
// temp=true marks the short-lived blooms released by the pop: they grow, hold
// briefly, then fade out. Permanent flowers (the garden) keep temp=false.
function gardenGrowFlower(x, y, maxR, color, temp = false) {
  gardenFlowers.push({ x, y, r: 0, maxR, color, growth: 0, phase: Math.random() * 6.28,
    temp, life: 1, hold: temp ? 1.2 : Infinity });
}
// Petals + light sprites released when the hero bubble bursts.
function gardenBurst(cx, cy) {
  const petalColors = ['#ff9a9e', '#ffd36e', '#fff3a0', '#ffffff', '#c3a6f2', '#8fd3f4'];
  const petalCount = Math.max(28, Math.round(34 * bubbleScale()));
  for (let i = 0; i < petalCount; i++) {
    const a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 190;
    gardenPetals.push({
      x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
      rot: Math.random() * 6.28, spin: (Math.random() - .5) * 9,
      r: 4 + Math.random() * 5, color: petalColors[i % petalColors.length], life: 1
    });
  }
  for (let i = 0; i < 26; i++) {
    gardenSparks.push({ x: cx + (Math.random() - .5) * 90, y: cy + (Math.random() - .5) * 90,
      r: 1 + Math.random() * 2.6, phase: Math.random() * 6.28, life: 1 });
  }
}
// A flower sprouts from inside the burst bubble, then a ring of flowers spreads outward.
function gardenGrowFromBubble() {
  const cx = GARDEN_BUBBLE.x, cy = GARDEN_BUBBLE.y;
  const colors = ['#ff9a9e', '#ffd36e', '#fff3a0', '#a8e6a1', '#8fd3f4', '#c3a6f2'];
  // One lasting flower stays at the bubble centre — the seed the garden grows from.
  gardenGrowFlower(cx, cy + .02, 15, colors[0]);
  // The ring of blooms released by the pop is temporary: show, then fade away.
  for (let ring = 1; ring <= 3; ring++) {
    const count = 4 + ring * 3;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + ring * .5;
      const rx = cx + Math.cos(a) * (.07 * ring), ry = cy + .05 * ring + Math.sin(a) * .02 * ring;
      gardenGrowFlower(rx, Math.min(.95, ry), 9 + Math.random() * 7, colors[(i + ring) % colors.length], true);
    }
  }
}
// Open palm → scatter flowers across the whole meadow.
function gardenBloomMeadow() {
  const colors = ['#ff9a9e', '#ffd36e', '#fff3a0', '#a8e6a1', '#8fd3f4', '#c3a6f2', '#ffffff'];
  for (let i = 0; i < 20; i++) {
    gardenGrowFlower(.04 + Math.random() * .92, .72 + Math.random() * .24, 8 + Math.random() * 9,
      colors[i % colors.length]);
  }
}
// Rhythm step → bounce all flowers and refresh twinkling sprites.
function gardenBeatPulse() {
  gardenBeatUntil = performance.now() + 900;
  gardenTwinkle = 1;
  const cx = width * GARDEN_BUBBLE.x, cy = height * GARDEN_BUBBLE.y;
  for (let i = 0; i < 12; i++) {
    gardenSparks.push({ x: cx + (Math.random() - .5) * width * .7,
      y: height * .4 + Math.random() * height * .5,
      r: 1.4 + Math.random() * 2.8, phase: Math.random() * 6.28, life: 1 });
  }
}
function gardenMove(key, detail) {
  if (!gardenOn || gardenPhase !== 'show' || stepGated()) return;
  const step = GARDEN_STEPS[gardenStep];
  Sound.play(step.key === 'popPinch' ? 'pop' : (step.key === 'palm' ? 'swell' : 'wink'));
  setMoveStatus(MOVES[key][0], key, '');
  highlightGardenMove(key);
  if (step.key === 'popPinch') {
    gardenBubblePopped = true;
    const g = gardenBubbleGeometry();
    gardenPointerInside = false; gardenPinchProgress = 0;
    createBurstParticles(GARDEN_BUBBLE, 0, g.y);
    gardenBurst(g.x, g.y);
    gardenGrowFromBubble();
  } else if (step.key === 'palm') {
    gardenBloomMeadow();
    effects.sunburst = 1.6;
  } else if (step.key === 'swipe') {
    gardenCloudX = detail === 'left' ? .28 : .74;
    gardenBloomMeadow();
  } else if (step.key === 'peace') {
    gardenBeatPulse();
  }
  gardenStep++;
  lastGardenAdvanceAt = performance.now();
  if (gardenStep >= GARDEN_STEPS.length) {
    // Final step: show the completed beat, then reveal the "in full bloom" state.
    gardenPhase = 'finale'; gardenTimer = 0;
    showStepSettled('garden', gardenStep - 1, GARDEN_STEPS.length);
    scheduleStepGap(() => renderGarden());
  } else {
    // Hold on "step complete" while the effect plays, then fade in the next move.
    showStepSettled('garden', gardenStep - 1, GARDEN_STEPS.length);
    scheduleStepGap(() => renderGarden());
  }
}
function startGarden() {
  resetActVeil(); nightReset(); rainReset(); resetStepGap();
  if (ui.gardenEyebrow) ui.gardenEyebrow.textContent = t('gardenEyebrow');
  gardenOn = true; gardenStep = 0; gardenPhase = 'drivein'; gardenTimer = 0;
  gardenBubblePopped = false; gardenBeatUntil = 0; gardenTwinkle = 0;
  gardenPointerInside = false; gardenPinchProgress = 0; lastGardenPinchAt = 0; gardenPinchHold = 0;
  lastGardenAdvanceAt = 0;
  aimX = 0; aimY = 0; aimFrom = ''; lastAimAt = 0; // fresh aim, no stale source
  resetStability(); // do not inherit a pinch/point held in the previous mode
  gardenFlowers = []; gardenPetals = []; gardenSparks = []; gardenCloudX = null;
  // Fixed sunny meadow; camper drives in and parks (no auto sky changes).
  sceneMode = 'manual'; setScene(0);
  ui.garden.classList.remove('hidden');
  camperProgress = 0; endingProgress = 0;
  renderGarden();
}
function stopGarden() {
  gardenOn = false; gardenPhase = 'idle';
  gardenPointerInside = false; gardenPinchProgress = 0;
  restoreStoryMusic(); // any step clip is cut short — restore the background loop
  ui.garden.classList.add('hidden');
  sceneMode = 'manual'; // stay on the sunny meadow until the user changes it
  gardenFlowers = []; gardenPetals = []; gardenSparks = [];
}
function renderGarden() {
  if (!ui.garden) return;
  if (nightOn) return renderNight();
  if (rainOn) return renderRain();
  ui.gardenStep.textContent = pad(Math.min(gardenStep + 1, GARDEN_STEPS.length));
  ui.gardenTotal.textContent = pad(GARDEN_STEPS.length);
  const done = gardenStep >= GARDEN_STEPS.length;
  const step = done ? GARDEN_STEPS[GARDEN_STEPS.length - 1] : GARDEN_STEPS[gardenStep];
  ui.gardenTitle.textContent = done
    ? (lang === 'en' ? 'The garden is in full bloom' : '花园盛开了')
    : (lang === 'en' ? step.en : step.zh);
  ui.gardenHint.textContent = done ? '' : (lang === 'en' ? step.enHint : step.zhHint);
  ui.gardenBar.style.width = (Math.min(gardenStep + 1, GARDEN_STEPS.length) / GARDEN_STEPS.length * 100) + '%';
  const shortEn = ['Pinch', 'Palm', 'Wave', 'Beat'];
  const shortZh = ['捏泡泡', '张掌', '召云', '节奏'];
  ui.gardenMoves.querySelectorAll('.garden-move').forEach((n) => {
    const k = Number(n.getAttribute('data-step'));
    // One step at a time: only the current card is shown; the rest are hidden.
    // When finished, keep the last card as a "garden in bloom" marker.
    const isCurrent = k === gardenStep && !done;
    const isMarker = done && k === GARDEN_STEPS.length - 1;
    n.hidden = !(isCurrent || isMarker);
    n.classList.toggle('active', isCurrent);
    n.classList.toggle('done', done ? isMarker : k < gardenStep);
    const label = n.querySelector('span');
    if (label) label.textContent = lang === 'en' ? shortEn[k] : shortZh[k];
  });
}
function updateGarden(dt) {
  if (!gardenOn) return;
  gardenTimer += dt;
  // Once the camper has parked, the four interactions run. After step four the
  // garden stays in full bloom — it is the destination, so it never tears down.
  if (gardenPhase === 'drivein' && camperProgress >= 1) { gardenPhase = 'show'; gardenTimer = 0; }
  // Act two: after the garden has held in full bloom, a shower rolls in.
  // Route through the veil so act-1 art is gone before storm clouds appear.
  if (gardenPhase === 'finale' && gardenTimer > 2.8 && !rainOn && !nightOn && veilPhase === 'idle') beginActVeil(2);
  // grow flowers; temporary pop blooms hold briefly then fade out and are removed
  gardenFlowers.forEach((f) => {
    f.growth = Math.min(1, f.growth + dt * .9); f.r = f.maxR * f.growth;
    if (f.temp && f.growth >= 1) {
      if (f.hold > 0) f.hold -= dt;
      else f.life -= dt * .7;
    }
  });
  gardenFlowers = gardenFlowers.filter((f) => !f.temp || f.life > 0);
  // petals fall and fade
  gardenPetals.forEach((p) => {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 210 * dt; p.vx *= .98;
    p.rot += p.spin * dt; p.life -= dt * .45;
  });
  gardenPetals = gardenPetals.filter((p) => p.life > 0 && p.y < height * 1.1);
  // sparks twinkle and fade
  const beating = performance.now() < gardenBeatUntil;
  gardenSparks.forEach((s) => { s.phase += dt * (beating ? 9 : 3); s.life -= dt * (beating ? .35 : .55); });
  gardenSparks = gardenSparks.filter((s) => s.life > 0);
  if (gardenTwinkle > 0) gardenTwinkle = Math.max(0, gardenTwinkle - dt * .5);
}

// ---------- Night-sky theatre logic ----------
function nightReset() {
  resetStepGap();
  nightOn = false; nightStep = 0; nightPhase = 'off'; nightTimer = 0;
  nightSkyT = 0; nightMoonY = 1.14;
  nightStars = []; nightTrails = []; nightFireflies = [];
  nightTrailDist = 0; lastTrailPoint = null;
  nightTrailSpark = 0; nightMoonGlow = 0; wasBrowForMoon = false;
  nightGatherX = nightGatherY = null; nightGatherHold = 0; nightPuckerOpen = false;
  nightBlinkCount = 0;
  lastNightAdvanceAt = 0;
}
function nightStart() {
  nightReset();
  nightOn = true; nightPhase = 'enter';
  // A deterministic star field: dim stars wait to be woken, one touch each.
  nightStars = Array.from({ length: NIGHT_STAR_COUNT }, (_, i) => {
    const row = Math.floor(i / 6), col = i % 6;
    return {
      x: .08 + col * .168 + (Math.random() - .5) * .07,
      y: .10 + row * .115 + (Math.random() - .5) * .05,
      r: 2.6 + Math.random() * 2.2, phase: Math.random() * 6.28,
      lit: false, glow: 0, twinkle: .35 + Math.random() * .65
    };
  });
  nightFireflies = Array.from({ length: 26 }, () => ({
    x: .04 + Math.random() * .92, y: .58 + Math.random() * .32,
    phase: Math.random() * 6.28, speed: .3 + Math.random() * .55,
    r: 1.4 + Math.random() * 1.6, gather: 0
  }));
  // Fade to the night palette through the existing scene cross-fade engine.
  setScene(4);
  if (ui.gardenEyebrow) ui.gardenEyebrow.textContent = t('nightEyebrow');
  renderNight();
}
function renderNight() {
  if (!ui.garden || isEnding) return;
  ui.garden.classList.remove('hidden');
  const done = nightStep >= NIGHT_STEPS.length;
  const step = done ? NIGHT_STEPS[NIGHT_STEPS.length - 1] : NIGHT_STEPS[nightStep];
  ui.gardenStep.textContent = pad(Math.min(nightStep + 1, NIGHT_STEPS.length));
  ui.gardenTotal.textContent = pad(NIGHT_STEPS.length);
  ui.gardenTitle.textContent = done ? t('nightDoneLabel') : (lang === 'en' ? step.en : step.zh);
  ui.gardenHint.textContent = done ? (lang === 'en' ? 'You made this sky.' : '这片夜空由你创造。') : (lang === 'en' ? step.enHint : step.zhHint);
  ui.gardenBar.style.width = (Math.min(nightStep + 1, NIGHT_STEPS.length) / NIGHT_STEPS.length * 100) + '%';
  const shortEn = ['Blink', 'Smile', 'Brows', 'Pucker'];
  const shortZh = ['眨眼', '微笑', '扬眉', '嘟嘴'];
  ui.gardenMoves.querySelectorAll('.garden-move').forEach((n) => {
    const k = Number(n.getAttribute('data-step'));
    const isCurrent = k === nightStep && !done;
    const isMarker = done && k === NIGHT_STEPS.length - 1;
    n.hidden = !(isCurrent || isMarker);
    n.classList.toggle('active', isCurrent);
    n.classList.toggle('done', done ? isMarker : k < nightStep);
    const label = n.querySelector('span');
    if (label) label.textContent = lang === 'en' ? shortEn[k] : shortZh[k];
  });
}
function nightAdvance(key) {
  if (!nightOn || nightPhase !== 'show' || stepGated()) return false;
  const step = NIGHT_STEPS[nightStep];
  if (!step || key !== step.key) return false;
  if (performance.now() - lastNightAdvanceAt < 120) return false;
  Sound.play(key === 'fireflies' ? 'fanfare' : 'wink');
  if (key === 'moon') nightMoonGlow = 1; // brow call: a halo blooms as the moon rises
  lastNightAdvanceAt = performance.now();
  nightStep++;
  if (nightStep >= NIGHT_STEPS.length) {
    nightPhase = 'finale'; nightTimer = 0;
    nightStars.forEach((s) => { s.lit = true; });
  }
  showStepSettled('night', nightStep - 1, NIGHT_STEPS.length);
  scheduleStepGap(() => renderNight());
  return true;
}
// Step 1 — a blink wakes the dim star the visitor is looking at. The eyes aim,
// the eyelids click: a genuine face + gaze combo. Mouse fallback passes a point.
function nightBlinkStar(x, y) {
  if (!nightOn || nightPhase !== 'show' || nightStep !== 0 || stepGated()) return false;
  let best = -1, bestD = 1e9;
  nightStars.forEach((s, i) => {
    if (s.lit) return;
    const d = Math.hypot(s.x * width - x, s.y * height - y);
    if (d < bestD) { bestD = d; best = i; }
  });
  if (best < 0) return false;
  nightStars[best].lit = true;
  nightBlinkCount++;
  Sound.play('gaze');
  setStatus('face', lang === 'zh' ? '眨眼点亮 ' + nightBlinkCount + '/' + NIGHT_BLINK_TARGET : 'Blink · stars ' + nightBlinkCount + '/' + NIGHT_BLINK_TARGET, true);
  if (nightBlinkCount >= NIGHT_BLINK_TARGET) nightAdvance('star');
  return true;
}
// Step 2 — smiling paints a fading trail that follows the gaze. Eyes steer the
// light, the smile switches it on. `x,y` is the current gaze point in screen px.
function nightPaintTrail(x, y) {
  if (!nightOn || nightPhase !== 'show' || nightStep !== 1 || stepGated()) return false;
  if (lastTrailPoint) {
    const d = Math.hypot(x - lastTrailPoint.x, y - lastTrailPoint.y);
    if (d < 6) return false;
    nightTrailDist += d;
  } else {
    nightTrailSpark = 1; // first brush point: a visible burst (mouse fallback included)
  }
  lastTrailPoint = { x, y };
  if (!nightTrails.length || nightTrails[nightTrails.length - 1].pts.length > 90)
    nightTrails.push({ pts: [], color: '#cfe6ff' });
  nightTrails[nightTrails.length - 1].pts.push({ x, y, life: 1 });
  setStatus('face', lang === 'zh' ? '微笑绘制星轨' : 'Smile · painting a star trail', true);
  if (nightTrailDist >= NIGHT_TRAIL_TARGET) nightAdvance('trail');
  return true;
}
function nightUpdate(dt) {
  if (!nightOn) return;
  nightTimer += dt;
  nightSkyT = Math.min(1, nightSkyT + dt / 3);
  if (nightPhase === 'enter' && nightSkyT >= 1) { nightPhase = 'show'; nightTimer = 0; }
  nightStars.forEach((s) => { if (s.lit) s.glow = Math.min(1, s.glow + dt * .85); });
  // The moon keeps rising after it is called, all the way to its final height.
  // Moon only rises AFTER the brow call succeeds (nightStep 2 -> 3).
  if (nightStep >= 3) nightMoonY += (.17 - nightMoonY) * Math.min(1, dt * 1.35);
  nightTrailSpark = Math.max(0, nightTrailSpark - dt * 1.4);
  nightMoonGlow = Math.max(0, nightMoonGlow - dt * .7);
  nightTrails.forEach((tr) => tr.pts.forEach((p) => { p.life -= dt * .13; }));
  nightTrails = nightTrails.filter((tr) => tr.pts.some((p) => p.life > 0));
  nightFireflies.forEach((f) => {
    if (nightGatherX !== null) {
      f.gather = Math.min(1, f.gather + dt * .6);
      const k = Math.min(1, dt * (1.1 + f.gather * 2.2));
      f.x += (nightGatherX / width - f.x) * k;
      f.y += (nightGatherY / height - f.y) * k;
    } else {
      f.gather = Math.max(0, f.gather - dt * .4);
      f.x += Math.sin(animTime * f.speed + f.phase) * dt * .012;
      f.y += Math.cos(animTime * f.speed * .8 + f.phase) * dt * .008;
    }
  });
  if (nightPuckerOpen && nightStep === 3 && nightPhase === 'show' && !stepGated()) {
    nightGatherHold += dt;
    if (nightGatherHold > .8) nightAdvance('fireflies');
  } else if (!nightPuckerOpen || stepGated()) nightGatherHold = Math.max(0, nightGatherHold - dt * 2);
  // The whole three-act journey ends here: after the last night step settles,
  // hold the completed sky for a beat, then let the camper drive away. Before
  // this point no gesture can force a departure (see finishJourney's gate).
  if (nightPhase === 'finale' && nightTimer > 2.4 && !isEnding) {
    if (ui.garden) ui.garden.classList.add('hidden');
    finishJourney(true);
  }
}

// ---------- Rain-sky theatre logic ----------
function rainReset() {
  resetStepGap();
  rainOn = false; rainStep = 0; rainPhase = 'off'; rainTimer = 0;
  rainSkyT = 0; rainPour = 0; rainClearT = 0;
  rainDrops = []; rainClouds = []; rainRipples = [];
  rainSparks = []; rainMist = []; rainWindLines = []; rainBolts = [];
  rainWindT = 0; rainShake = 0; rainThunderGlow = 0; rainFlash = 0;
  lastRainAdvanceAt = 0;
  rainWasHandsDown = false; rainWasArmsUp = false;
  rainWasSpread = false; rainWasClap = false; rainWasOneUp = false;
}
function rainStart() {
  rainReset();
  rainOn = true; rainPhase = 'enter';
  // Drops pre-seeded above the meadow; they only become visible once the rain step pours.
  rainDrops = Array.from({ length: 46 }, (_, i) => ({
    x: .04 + Math.random() * .92, y: -.05 + Math.random() * .95,
    vy: .3 + Math.random() * .34, r: 1.8 + Math.random() * 2.6,
    phase: Math.random() * 6.28
  }));
  // Heavy storm clouds spread across the upper sky.
  rainClouds = Array.from({ length: 8 }, (_, i) => ({
    x: .07 + i * .12 + (Math.random() - .5) * .04,
    y: .14 + Math.random() * .16, s: .9 + Math.random() * .55,
    phase: Math.random() * 6.28, drift: (Math.random() - .5) * .01
  }));
  setScene(2); // overcast palette — the storm darkens the sky
  if (ui.gardenEyebrow) ui.gardenEyebrow.textContent = t('rainEyebrow');
  renderRain();
}
function renderRain() {
  if (!ui.garden) return;
  ui.garden.classList.remove('hidden');
  const done = rainStep >= RAIN_STEPS.length;
  const step = done ? RAIN_STEPS[RAIN_STEPS.length - 1] : RAIN_STEPS[rainStep];
  ui.gardenStep.textContent = pad(Math.min(rainStep + 1, RAIN_STEPS.length));
  ui.gardenTotal.textContent = pad(RAIN_STEPS.length);
  ui.gardenTitle.textContent = done ? t('rainDoneLabel') : (lang === 'en' ? step.en : step.zh);
  ui.gardenHint.textContent = done
    ? (lang === 'en' ? 'The shower passes — a clearer sky awaits.' : '阵雨过去了——更晴朗的天空在等着你。')
    : (lang === 'en' ? step.enHint : step.zhHint);
  ui.gardenBar.style.width = (Math.min(rainStep + 1, RAIN_STEPS.length) / RAIN_STEPS.length * 100) + '%';
  const shortEn = ['Spread', 'Press', 'Clap', 'One arm', 'Lift'];
  const shortZh = ['张开', '下压', '合掌', '单臂', '上举'];
  ui.gardenMoves.querySelectorAll('.garden-move').forEach((n) => {
    const k = Number(n.getAttribute('data-step'));
    const isCurrent = k === rainStep && !done;
    const isMarker = done && k === RAIN_STEPS.length - 1;
    n.hidden = !(isCurrent || isMarker);
    n.classList.toggle('active', isCurrent);
    n.classList.toggle('done', done ? isMarker : k < rainStep);
    const label = n.querySelector('span');
    if (label) label.textContent = lang === 'en' ? shortEn[k] : shortZh[k];
  });
}
function rainAdvance(key) {
  if (!rainOn || rainPhase !== 'show' || stepGated()) return false;
  const step = RAIN_STEPS[rainStep];
  if (!step || key !== step.key) return false;
  if (performance.now() - lastRainAdvanceAt < 120) return false;
  lastRainAdvanceAt = performance.now();
  // Each step flips on one weather element and plays its signature sound.
  switch (key) {
    case 'wind':
      rainWindT = 1;
      // Also drive the shared wind effect so the SKY CLOUDS speed up and the
      // GRASS bends — the step's hint promises "clouds and grass sway". Without
      // this, wind only pushed rain streaks and the scenery stayed frozen.
      effects.wind = 2.2;
      Sound.play('gust');
      for (let i = 0; i < 16; i++) rainWindLines.push({ y: .08 + Math.random() * .62, len: 60 + Math.random() * 150, phase: Math.random() * 6.28, life: 1 });
      break;
    case 'rain':
      rainPour = Math.max(rainPour, .001);
      Sound.play('rain');
      break;
    case 'thunder':
      // A crossed-arm call must READ as thunder: an unmistakable jolt plus a
      // cloud-to-cloud lightning glow, then a second, closer rumble.
      rainShake = 1.7;
      rainThunderGlow = 1;
      Sound.play('thunder');
      setTimeout(() => {
        if (rainOn) {
          rainShake = Math.max(rainShake, 1.1);
          rainThunderGlow = Math.max(rainThunderGlow, .85);
          Sound.play('thunder');
        }
      }, 280);
      break;
    case 'lightning':
      rainFlash = 1;
      spawnLightning();
      Sound.play('flash');
      break;
    case 'clear':
      rainClearT = Math.max(rainClearT, .01);
      effects.rainbow = 3.6;
      effects.sunburst = 2.4;
      setScene(1); // soft, bright clouds — the storm gives way to light
      Sound.play('fanfare');
      break;
  }
  rainStep++;
  if (rainStep >= RAIN_STEPS.length) { rainPhase = 'finale'; rainTimer = 0; }
  // Hold on the completed beat while the weather effect plays, then reveal the
  // next step. Prevents one gesture/sweep from cascading into the next step.
  showStepSettled('rain', rainStep - 1, RAIN_STEPS.length);
  scheduleStepGap(() => renderRain());
  return true;
}
// Build a jagged lightning bolt from the cloud base down toward the ground,
// with a short branch — drawn by drawRain while `rainBolts` is alive.
function spawnLightning() {
  const startX = .28 + Math.random() * .44;
  const pts = [{ x: startX, y: .2 }];
  let x = startX, y = .2;
  while (y < .66) {
    y += .07 + Math.random() * .05;
    x += (Math.random() - .5) * .13;
    pts.push({ x: Math.max(.04, Math.min(.96, x)), y });
  }
  const branch = [pts[2] || pts[0]];
  let bx = branch[0].x, by = branch[0].y;
  for (let i = 0; i < 3; i++) {
    by += .06; bx += (Math.random() - .5) * .16;
    branch.push({ x: Math.max(.04, Math.min(.96, bx)), y: by });
  }
  rainBolts.push({ pts, life: 1 });
  rainBolts.push({ pts: branch, life: .8 });
  // Sparks burst from the strike point on the ground.
  const hit = pts[pts.length - 1];
  const hx = hit.x * width, hy = hit.y * height;
  for (let k = 0; k < 18; k++) {
    const a = Math.PI * 2 * k / 18 + Math.random() * .4;
    const sp = 60 + Math.random() * 150;
    rainSparks.push({ x: hx, y: hy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 1, r: 1.4 + Math.random() * 2 });
  }
}
// Step 2 (mouse fallback only): clicking anywhere pours the rain.
function rainPourNow() { return rainAdvance('rain'); }
function rainUpdate(dt) {
  if (!rainOn) return;
  rainTimer += dt;
  rainSkyT = Math.min(1, rainSkyT + dt / 2.6);
  if (rainPhase === 'enter' && rainSkyT >= 1) { rainPhase = 'show'; rainTimer = 0; }
  // Wind gust decays over ~1.6s; its streaks sweep sideways and fade.
  rainWindT = Math.max(0, rainWindT - dt * .62);
  rainWindLines.forEach((w) => { w.phase += dt * 5.2; w.life -= dt * .8; });
  rainWindLines = rainWindLines.filter((w) => w.life > 0);
  // Once the rain step fires, the pour ramps in; clearing fades it back out.
  if (rainPour > 0 && rainClearT <= 0) rainPour = Math.min(1, rainPour + dt * .7);
  if (rainClearT > 0) { rainPour = Math.max(0, rainPour - dt * .9); rainClearT = Math.min(1, rainClearT + dt * .6); }
  // Storm clouds drift slowly sideways; the clearing pushes them apart.
  rainClouds.forEach((c) => {
    if (rainClearT <= 0) c.x += c.drift * dt;
    if (c.x > 1.08) c.x = -.08; if (c.x < -.08) c.x = 1.08;
  });
  // Drops fall only while it pours; each landing leaves a small water ring.
  if (rainPour > .01) {
    rainDrops.forEach((d) => {
      d.y += d.vy * dt * (.5 + rainPour);
      if (d.y > .84) {
        if (rainRipples.length < 26) rainRipples.push({ x: d.x * width, y: height * .84, r: 4, life: 1, wide: false });
        d.y = -.06 - Math.random() * .1; d.x = .04 + Math.random() * .92;
      }
    });
  }
  // Wind bends the falling drops.
  const bend = rainWindT * 90;
  // Thunder tremor and lightning flash envelopes decay.
  rainShake = Math.max(0, rainShake - dt * 1.1);
  rainThunderGlow = Math.max(0, rainThunderGlow - dt * 1.25);
  rainFlash = Math.max(0, rainFlash - dt * 2.8);
  rainBolts.forEach((b) => { b.life -= dt * 3.2; });
  rainBolts = rainBolts.filter((b) => b.life > 0);
  // Sparks and mist drift and fade.
  rainSparks.forEach((s) => { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 58 * dt; s.life -= dt * 1.25; });
  rainSparks = rainSparks.filter((s) => s.life > 0);
  rainMist.forEach((m) => { m.r += dt * 88; m.life -= dt * .85; });
  rainMist = rainMist.filter((m) => m.life > 0);
  rainRipples.forEach((rp) => { rp.r += dt * 130; rp.life -= dt * 1.05; });
  rainRipples = rainRipples.filter((rp) => rp.life > 0);
  // Expose the current wind bend to the renderer without another global.
  rainWindBend = bend;
  // After the storm holds, hand over to the night act through the veil, so
  // storm clouds are cleared before the first star appears.
  if (rainPhase === 'finale' && rainTimer > 2.6 && !nightOn && veilPhase === 'idle') beginActVeil(3);
}

// ---------- Configuration ----------
const CONFIG = {
  wasm: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm',
  models: {
    hand: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
    face: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
    pose: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'
  },
  camperImage: './images/camper-van.webp',
  threshold: { pinch: 0.42, fist: 0.75, blink: 0.34, smile: 0.32, jaw: 0.38, brow: 0.42 }
};

// ---------- Sky states ----------
const SCENES = [
  { key: 'clear',    label: { en: 'Clear day', zh: '晴朗白天' },   sky: ['#7fc2e4', '#cfe8f2', '#fbf3e6'], ground: ['#dceccb', '#bcd79f'], hill1: 'rgba(152,192,182,0.5)', hill2: 'rgba(118,170,150,0.55)', sun: '#fff6c8', cloud: 0.72, cloudTint: '#ffffff', dark: 0,    star: 0 },
  { key: 'cloudy',   label: { en: 'Soft clouds', zh: '多云明亮' }, sky: ['#96b6c8', '#c6d6df', '#e8e6dc'], ground: ['#cfd9c0', '#aebf9d'], hill1: 'rgba(140,165,160,0.5)', hill2: 'rgba(105,145,135,0.55)', sun: '#f4f0d8', cloud: 0.92, cloudTint: '#f2f4f5', dark: 0.06, star: 0 },
  { key: 'overcast', label: { en: 'Overcast', zh: '阴天灰蓝' },    sky: ['#8fa3b0', '#adbcc4', '#d2d6d2'], ground: ['#b9c8b2', '#94a88d'], hill1: 'rgba(120,145,145,0.55)', hill2: 'rgba(90,120,115,0.6)',   sun: '#d8dee0', cloud: 1,    cloudTint: '#dfe5e8', dark: 0.16, star: 0 },
  { key: 'dusk',     label: { en: 'Golden hour', zh: '黄昏暖色' }, sky: ['#6d7fb8', '#e6a07a', '#ffd8a8'], ground: ['#c9b79b', '#a58c76'], hill1: 'rgba(150,120,130,0.55)', hill2: 'rgba(110,90,105,0.6)',   sun: '#ffb46b', cloud: 0.8,  cloudTint: '#ffd9c0', dark: 0.12, star: 0.18 },
  { key: 'night',    label: { en: 'Starlit night', zh: '夜晚星空' }, sky: ['#101b3a', '#24345c', '#3b4a6b'], ground: ['#415a55', '#2c403f'], hill1: 'rgba(60,85,100,0.7)',  hill2: 'rgba(40,60,75,0.75)',   sun: '#eaf2ff', cloud: 0.45, cloudTint: '#b8c4d8', dark: 0.5,  star: 1 }
];
function parseColor(c) {
  if (c[0] === '#') { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1]; }
  const p = c.match(/[\d.]+/g).map(Number);
  return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
}
function mixColor(a, b, t) {
  const A = parseColor(a), B = parseColor(b);
  return 'rgba(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' + Math.round(A[1] + (B[1] - A[1]) * t)
    + ',' + Math.round(A[2] + (B[2] - A[2]) * t) + ',' + (A[3] + (B[3] - A[3]) * t).toFixed(3) + ')';
}
// The sky is stable by default: no timer-driven day/night cycling.
// Scenes only change when the user explicitly asks (weather button / gesture)
// or when a guided experience (Showcase / Story / Garden) owns the sequence.
let sceneMode = 'manual', sceneTarget = 0;
let sceneFrom = SCENES[0], sceneTo = SCENES[0], sceneT = 1;
let lastSkyShiftAt = 0, lastWeatherClickAt = 0;
const SKY_SHIFT_COOLDOWN = 7000;
function scenePalette() {
  const t = sceneT;
  return {
    sky: [mixColor(sceneFrom.sky[0], sceneTo.sky[0], t), mixColor(sceneFrom.sky[1], sceneTo.sky[1], t), mixColor(sceneFrom.sky[2], sceneTo.sky[2], t)],
    ground: [mixColor(sceneFrom.ground[0], sceneTo.ground[0], t), mixColor(sceneFrom.ground[1], sceneTo.ground[1], t)],
    hill1: mixColor(sceneFrom.hill1, sceneTo.hill1, t), hill2: mixColor(sceneFrom.hill2, sceneTo.hill2, t),
    sun: mixColor(sceneFrom.sun, sceneTo.sun, t),
    cloud: sceneFrom.cloud + (sceneTo.cloud - sceneFrom.cloud) * t,
    cloudTint: mixColor(sceneFrom.cloudTint, sceneTo.cloudTint, t),
    dark: sceneFrom.dark + (sceneTo.dark - sceneFrom.dark) * t,
    star: sceneFrom.star + (sceneTo.star - sceneFrom.star) * t
  };
}
function updateSceneLabel() {
  const prefix = lang === 'en' ? (sceneMode === 'auto' ? 'Auto · ' : 'Manual · ') : (sceneMode === 'auto' ? '自动 · ' : '手动 · ');
  ui.statusScene.textContent = prefix + sceneLabel(SCENES[sceneTarget]);
}
function updateControlsLabels() {
  ui.audioBtn.textContent = bgOn ? t('soundOn') : t('soundOff');
  ui.langBtn.textContent = lang === 'en' ? '中文' : 'EN';
}
function setScene(index) {
  sceneFrom = scenePalette();
  sceneTo = SCENES[index];
  sceneTarget = index;
  sceneT = 0;
  updateSceneLabel(); updateControlsLabels();
  Sound.setMood(index);
  perform('scene', sceneLabel(sceneTo));
}
function shiftSky(dir) {
  // Single fixed scene: bright sunny meadow. Gestures never change the sky.
  return;
}
function updateSceneDt(dt) {
  // No sky rotation — the scene is always the sunlit meadow. Only the colour
  // cross-fade advances here.
  sceneT = Math.min(1, sceneT + dt / 3);
}

// ---------- Act transition: a soft dip between the three scenes ----------
// The canvas draws every act's art when its `xxxOn` flag is set. To guarantee
// that two acts never share a sky (white cloud + storm cloud, storm + stars),
// we close a dark veil FIRST, tear down the outgoing act at the closed point,
// then open the veil on the incoming act. The sky colour cross-fade runs under
// the veil so the whole switch reads as one continuous moment in time.
let actVeil = 0;             // 0 = clear, 1 = fully veiled
let veilPhase = 'idle';      // 'idle' | 'in' | 'out'
let veilNext = 0;            // 2 = rain act, 3 = night act
function beginActVeil(next) {
  if (veilPhase !== 'idle') return;
  veilNext = next; veilPhase = 'in';
}
function updateActVeil(dt) {
  if (veilPhase === 'in') {
    actVeil = Math.min(1, actVeil + dt / .55);
    if (actVeil >= 1) {
      if (veilNext === 2) enterRainAct();
      else if (veilNext === 3) enterNightAct();
      veilPhase = 'out';
    }
  } else if (veilPhase === 'out') {
    actVeil = Math.max(0, actVeil - dt / .7);
    if (actVeil <= 0) { veilPhase = 'idle'; veilNext = 0; }
  }
}
function enterRainAct() {
  // Tear down every act-1 visual BEFORE the storm clouds arrive.
  gardenOn = false; gardenPhase = 'idle';
  gardenCloudX = null; gardenBubblePopped = true;
  gardenFlowers = []; gardenPetals = []; gardenSparks = [];
  rainStart();
}
function enterNightAct() {
  // Tear down every act-1 AND act-2 visual BEFORE the stars arrive, so this
  // works from the live chain (garden already cleared) and from ?night=1 too.
  gardenOn = false; gardenPhase = 'idle';
  gardenCloudX = null; gardenBubblePopped = true;
  gardenFlowers = []; gardenPetals = []; gardenSparks = [];
  rainOn = false; rainPhase = 'off';
  rainClouds = []; rainDrops = []; rainRipples = []; rainSparks = []; rainBolts = [];
  rainPour = 0; rainClearT = 0; rainSkyT = 0;
  nightStart();
}
function resetActVeil() { actVeil = 0; veilPhase = 'idle'; veilNext = 0; }

// ---------- Sound design ----------
// Single shared background score for all three acts, driven by the UI switch.
const bgAudio = new Audio('./audio/main-background.mp3.mp3');
bgAudio.loop = true; bgAudio.volume = 1; bgAudio.playbackRate = 1;
const MOOD_FILTER = [12000, 9000, 4200, 3200, 1800];
const MOOD_LEVEL  = [0.22, 0.20, 0.16, 0.16, 0.13];
const MOOD_RATE   = [1, 1, 0.985, 0.97, 0.95];
let bgOn = false;

const Sound = {
  ctx: null, master: null, musicBus: null, sfxBus: null, filter: null, ready: false,
  init() {
    if (this.ready) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = 0.9; this.master.connect(this.ctx.destination);
    this.musicBus = this.ctx.createGain(); this.musicBus.gain.value = 0;
    this.filter = this.ctx.createBiquadFilter(); this.filter.type = 'lowpass';
    this.filter.frequency.value = MOOD_FILTER[sceneTarget];
    this.filter.connect(this.musicBus); this.musicBus.connect(this.master);
    this.sfxBus = this.ctx.createGain(); this.sfxBus.gain.value = 0.5; this.sfxBus.connect(this.master);
    try { const source = this.ctx.createMediaElementSource(bgAudio); source.connect(this.filter); } catch (e) { console.warn('Music routing unavailable:', e); }
    this.ready = true;
  },
  tone(freq, duration, type = 'sine', gain = 0.14, slideTo = null, delay = 0) {
    if (!this.ready) return;
    const at = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator(); const g = this.ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, at);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), at + duration);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(gain, at + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    osc.connect(g); g.connect(this.sfxBus); osc.start(at); osc.stop(at + duration + 0.03);
  },
  noise(duration, gain, from, to) {
    if (!this.ready) return;
    const length = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource(); src.buffer = buffer;
    const band = this.ctx.createBiquadFilter(); band.type = 'bandpass'; band.Q.value = 0.7;
    const at = this.ctx.currentTime;
    band.frequency.setValueAtTime(from, at); band.frequency.exponentialRampToValueAtTime(to, at + duration);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(gain, at + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    src.connect(band); band.connect(g); g.connect(this.sfxBus); src.start(at);
  },
  play(name) {
    switch (name) {
      case 'lock':     this.tone(760, .09, 'sine', .11, 1180); break;
      case 'gaze':     this.tone(980, .07, 'sine', .08); break;
      case 'charge':   this.tone(420, .34, 'sine', .12, 1180); break;
      case 'pop':      this.tone(560, .17, 'triangle', .24, 130); this.noise(.12, .13, 2400, 500); break;
      case 'wind':     this.noise(.95, .15, 320, 2600); break;
      case 'swipe':    this.noise(.32, .10, 900, 260); break;
      case 'bounce':   this.tone(280, .24, 'sine', .16, 640); break;
      case 'wink':     [880, 1320].forEach((f, i) => this.tone(f, .2, 'sine', .1, null, i * .06)); break;
      case 'rainbow':  [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .55, 'sine', .09, null, i * .09)); break;
      case 'fanfare':  [392, 523, 659, 784, 1047].forEach((f, i) => this.tone(f, .45, 'triangle', .11, null, i * .075)); break;
      case 'swell':    [330, 440, 587].forEach((f, i) => this.tone(f, .8, 'sine', .09, null, i * .12)); break;
      case 'flash':    this.noise(.18, .16, 5200, 800); this.tone(1568, .16, 'sine', .1); break;
      case 'heart':    [660, 990].forEach((f, i) => this.tone(f, .3, 'sine', .1, f * 1.2, i * .1)); break;
      case 'rain':     this.noise(1.3, .09, 1200, 380); break;
      case 'thunder':  this.noise(1.6, .22, 220, 60); this.tone(72, 1.4, 'sine', .18, 42); break;
      case 'gust':     this.noise(1.3, .2, 260, 2200); break;
      case 'slow':     this.tone(392, .9, 'sine', .12, 196); break;
      case 'scene':    this.tone(440, .55, 'sine', .09, 660); break;
      case 'complete': [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, .8, 'sine', .1, null, i * .12)); break;
    }
  },
  setMood(index) {
    if (!this.ready) return;
    const at = this.ctx.currentTime;
    this.filter.frequency.setTargetAtTime(MOOD_FILTER[index], at, .8);
    this.musicBus.gain.setTargetAtTime(bgOn ? MOOD_LEVEL[index] : 0, at, .5);
    bgAudio.playbackRate = MOOD_RATE[index];
  },
  setEnabled(on) {
    // Master gate for the UI switch: silences the shared score and every action cue.
    if (!this.ready) return;
    this.master.gain.setTargetAtTime(on ? 0.9 : 0, this.ctx.currentTime, .12);
  }
};
function setMusic(on) {
  bgOn = on;
  if (on) {
    Sound.init();
    if (Sound.ctx && Sound.ctx.state === 'suspended') Sound.ctx.resume();
    bgAudio.play().catch((e) => console.warn('Music could not start:', e));
    Sound.setMood(sceneTarget);
    Sound.setEnabled(true);
  } else {
    bgAudio.pause();
    Sound.setEnabled(false);
  }
  ui.audioBtn.classList.toggle('on', on);
  updateControlsLabels();
}
ui.audioBtn.addEventListener('click', () => setMusic(!bgOn));
// ---------- Vision models ----------
let handLandmarker = null, faceLandmarker = null, poseLandmarker = null;
async function createWithFallback(vision, Ctor, model, options) {
  try {
    return await Ctor.createFromOptions(vision, {
      baseOptions: { modelAssetPath: model, delegate: 'GPU' }, runningMode: 'VIDEO', ...options
    });
  } catch (error) {
    console.warn(Ctor.name + ' GPU init failed, falling back to CPU:', error);
    return await Ctor.createFromOptions(vision, {
      baseOptions: { modelAssetPath: model, delegate: 'CPU' }, runningMode: 'VIDEO', ...options
    });
  }
}
async function initVision() {
  try {
    setSource('Loading vision models…');
    const vision = await FilesetResolver.forVisionTasks(CONFIG.wasm);
    const results = await Promise.allSettled([
      createWithFallback(vision, HandLandmarker, CONFIG.models.hand, { numHands: 1, minHandDetectionConfidence: .4, minHandPresenceConfidence: .4, minTrackingConfidence: .4 }),
      createWithFallback(vision, FaceLandmarker, CONFIG.models.face, { numFaces: 1, outputFaceBlendshapes: true, minFaceDetectionConfidence: .4, minFacePresenceConfidence: .4 }),
      createWithFallback(vision, PoseLandmarker, CONFIG.models.pose, { numPoses: 1, minPoseDetectionConfidence: .4, minPosePresenceConfidence: .4 })
    ]);
    [handLandmarker, faceLandmarker, poseLandmarker] = results.map((r) => r.status === 'fulfilled' ? r.value : null);
    const names = [handLandmarker && 'Hand', faceLandmarker && 'Face', poseLandmarker && 'Body'].filter(Boolean);
    setSource(names.length ? names.join(' + ') + ' ready' : 'Models unavailable');
  } catch (error) {
    console.error('Vision initialization failed:', error);
    setSource('Vision unavailable');
  }
}
initVision();

let handVideo = null;
async function startCamera() {
  try {
    handVideo = document.createElement('video');
    handVideo.autoplay = true; handVideo.muted = true; handVideo.playsInline = true;
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } } });
    handVideo.srcObject = stream;
    await handVideo.play();
  } catch (error) {
    console.error('Camera unavailable:', error);
    setSource('Mouse mode · Camera off');
  }
}
startCamera();

// ---------- Interaction state ----------
let lastHandVideoTime = -1, lastFaceVideoTime = -1, lastPoseVideoTime = -1;
let isEnding = false, endingProgress = 0, hasFinished = false;
let pointingBubbleIndex = -1, gazeBubbleIndex = -1, announcedGazeIndex = -1;
let handPointerX = 0, handPointerY = 0, hasHandPointer = false;
// The on-screen reticle follows the index fingertip while pointing, so the
// "mouse" cursor visibly travels with the hand instead of staying on the gaze point.
let handAimActive = false, lastHandAimAt = 0;
// Hero-bubble aim: one authoritative point drives BOTH the visible reticle and
// the bubble hit-test. Whichever input actually moved most recently (hand pinch
// anchor or mouse) owns it, so the cursor never gets yanked back by a stale
// hand frame while you are aiming with the mouse (and vice versa).
let aimX = 0, aimY = 0, aimFrom = '', lastAimAt = 0;
let gazeX = .5, gazeY = .42, gazePointX = 0, gazePointY = 0, hasGaze = false;
let poseLean = 0, hipBaseline = null, jumpArmed = true, lastJumpTime = 0;
let wasArmsUp = false, wasArmsWide = false, wasSquat = false, wasHips = false, wasLeaning = false, wasTwist = false;
let wasBlink = false, wasWink = false, wasSmile = false, wasBigSmile = false, wasJaw = false, wasBrow = false;
let wasOpenHand = false;
let wasPucker = false, wasTongue = false, wasSurprise = false, wasFrown = false, wasPuff = false;
let lastBlinkAt = 0, browBoost = 1;
let lastMouseMoveTime = 0, currentAudioIndex = 0;
let lastFire = {}, statusCache = {}, meterLevel = { hand: 0, body: 0, eye: 0, face: 0, scene: 0 };
let mirrorHand = null, mirrorPose = null, mirrorFace = null;
let highSince = 0, lowSince = 0, highFired = false, lowFired = false;
let lastPalmX = null, lastPalmAt = 0, lastHandX = null, handDirection = 0, waveCount = 0, lastWaveTime = 0;
let gazeDwellIndex = -1, gazeDwellSince = 0, gazeDwellFired = false;

// Gesture debouncing: a pose must hold for N consecutive frames before it counts.
// This removes single-frame flutter and raises the effective recognition rate.
const STABLE_FRAMES = 3;
const stability = {};
function stable(key, value) {
  const s = stability[key] || (stability[key] = { value: null, run: 0 });
  if (value === s.value) { s.run++; } else { s.value = value; s.run = 1; }
  return s.run >= STABLE_FRAMES ? s.value : null;
}
function resetStability() { Object.keys(stability).forEach((k) => delete stability[k]); }
let marchDir = 0, marchCount = 0, lastMarchAt = 0;
let sideLookDir = 0, sideLookCount = 0, sideLookAt = 0;
let activeMove = null, activeMoveAt = 0;

const effects = {
  wind: 0, rainbow: 0, bounce: 0, confetti: [], ripples: [], blooms: [], hearts: [], desserts: [],
  rain: 0, sunburst: 0, flash: 0, slowmo: 0, tilt: 0, zoom: 0, pan: 0,
  spotlight: null, leaves: []
};
const nowSec = () => performance.now() / 1000;
let animTime = 0;

// ---------- Status / meters ----------
const CHANNEL_UI = { hand: 'hand', body: 'body', gaze: 'eye', face: 'face', mouse: 'hand', scene: 'scene' };
function setDot(channel, on) {
  const dot = ui['dot' + channel.charAt(0).toUpperCase() + channel.slice(1)];
  if (dot) dot.classList.toggle('active', !!on);
  meterLevel[channel] = on ? 1 : Math.max(meterLevel[channel] || 0, .18);
}
function setStatus(channel, text, active) {
  statusCache[channel] = { text };
  if (ui[channel]) ui[channel].textContent = trStatus(text);
  setDot(channel, active);
}
function setMoveStatus(channel, key, detail) {
  const target = CHANNEL_UI[channel] || channel;
  statusCache[target] = { key, detail };
  const m = MOVES[key];
  let label = lang === 'en' ? m[1] : m[2];
  if (detail !== undefined && detail !== '') label += ' · ' + detail;
  if (ui[target]) ui[target].textContent = label;
  setDot(target, true);
}
function refreshStatuses() {
  Object.keys(statusCache).forEach((channel) => {
    if (!ui[channel]) return;
    const s = statusCache[channel];
    const m = s.key && MOVES[s.key];
    ui[channel].textContent = m ? ((lang === 'en' ? m[1] : m[2]) + (s.detail ? ' · ' + s.detail : '')) : trStatus(s.text);
  });
}

// ---------- Move dispatch ----------
function fire(key, detail) {
  const move = MOVES[key];
  if (!move) return false;
  // The night act owns the senses; the garden/atlas moves stay silent until reset.
  if (nightOn && move[0] !== 'scene') return false;
  // The rain act likewise owns the senses — its five weather steps are driven
  // directly by rainAdvance, so old atlas moves stay silent.
  if (rainOn && move[0] !== 'scene') return false;
  // Garden gate: one scene, four steps. Only the current step's move advances;
  // any hand gesture during the rhythm step keeps the beat going. After the
  // garden is in full bloom, user gestures no longer disturb it.
  if (gardenOn && move[0] !== 'scene') {
    if (gardenPhase !== 'show') return false;
    // A relaxed hand wave is the natural way to call the cloud, so accept it as
    // the equivalent of the open-hand side swipe for step 3.
    if (performance.now() - lastGardenAdvanceAt < 120) return false;
    const step = GARDEN_STEPS[gardenStep];
    const isBeat = gardenStep === 3 && move[0] === 'hand';
    const isWaveForSwipe = key === 'wave' && step.key === 'swipe';
    if (key !== step.key && !isBeat && !isWaveForSwipe) return false;
    gardenMove(key, detail);
    return true;
  }
  const at = performance.now();
  if (at - (lastFire[key] || 0) < (move[6] || 600)) return false;
  lastFire[key] = at;
  perform(key, detail);
  return true;
}
function perform(key, detail) {
  const move = MOVES[key];
  if (!move) return;
  if (detail !== undefined && detail !== '') {
    let value = String(detail);
    if (lang === 'zh' && key === 'lean') value = value === 'right' ? '右' : (value === 'left' ? '左' : value);
    detail = value;
  }
  activeMove = key; activeMoveAt = performance.now();
  if (move[5]) Sound.play(move[5]);
  setMoveStatus(move[0], key, detail);
  highlightMove(key);
  applyMoveEffect(key, detail);
}
function highlightMove(key) {
  document.querySelectorAll('.move-card.active').forEach((n) => n.classList.remove('active'));
  document.querySelectorAll('.deck-group.lit').forEach((n) => n.classList.remove('lit'));
  const card = ui.deckBody.querySelector('[data-key="' + key + '"]');
  if (card) {
    card.classList.add('active');
    const group = card.closest('.deck-group');
    if (group) group.classList.add('lit');
    card.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }
}

function celebrate() {
  const colors = ['#ff9a9e', '#ffd36e', '#9ee6a8', '#8fd3f4', '#c3a6f2', '#ffffff'];
  for (let i = 0; i < 90; i++) {
    effects.confetti.push({
      x: Math.random() * width, y: -20 - Math.random() * height * .4,
      vx: (Math.random() - .5) * 90, vy: 60 + Math.random() * 140,
      s: 3 + Math.random() * 5, color: colors[i % colors.length],
      rot: Math.random() * 6.28, spin: (Math.random() - .5) * 8, life: 1
    });
  }
  effects.rainbow = Math.max(effects.rainbow, 2.4);
}
function bloomFlowers() {
  const colors = ['#ff9a9e', '#ffd36e', '#fff3a0', '#a8e6a1', '#8fd3f4', '#c3a6f2'];
  for (let i = 0; i < 12; i++) {
    effects.blooms.push({
      x: .06 + Math.random() * .88, y: .74 + Math.random() * .22,
      r: 3 + Math.random() * 5, color: colors[i % colors.length], growth: 0
    });
  }
  if (effects.blooms.length > 20) effects.blooms.splice(0, effects.blooms.length - 20);
}
function spawnDesserts() {
  const kinds = ['cake', 'donut', 'icecream', 'cupcake', 'cookie'];
  const colors = ['#ffd36e', '#ff9a9e', '#ffffff', '#c9a6f2', '#9ee6a8', '#ffb46b'];
  if (effects.desserts.length) effects.desserts.length = 0;
  for (let i = 0; i < 11; i++) {
    effects.desserts.push({
      x: .06 + (i + Math.random() * .6) / 11 * .88,
      to: .72 + Math.random() * .14, y: 1.08,
      size: 15 + Math.random() * 16, kind: kinds[i % kinds.length],
      color: colors[i % colors.length], rot: (Math.random() - .5) * .5, life: 1
    });
  }
}
function floatHearts() {
  for (let i = 0; i < 7; i++) {
    const side = i % 2 === 0 ? .12 + Math.random() * .24 : .64 + Math.random() * .24;
    effects.hearts.push({
      x: width * side, y: height * (.74 + Math.random() * .16),
      vy: 55 + Math.random() * 45, s: 6 + Math.random() * 8, phase: Math.random() * 6.28, life: .82
    });
  }
  if (effects.hearts.length > 16) effects.hearts.splice(0, effects.hearts.length - 16);
}
function rippleAt(x, y) { effects.ripples.push({ x, y, r: 0, life: 1 }); }
function applyMoveEffect(key, detail) {
  switch (key) {
    case 'palm': case 'mouthOpen': effects.wind = 2.2; break;
    case 'peace': case 'smile': effects.rainbow = 3; bloomFlowers(); break;
    case 'thumbsUp': case 'armsUp': case 'wink': celebrate(); break;
    case 'okSign': {
      const idx = detail === undefined ? pointingBubbleIndex : Number(detail) - 1;
      effects.spotlight = { index: idx, life: 3 };
      break;
    }
    case 'swipe': case 'lookSide': effects.pan = 1.4; break;
    case 'handUp': case 'lookUp': shiftSky(1); break;
    case 'handDown': case 'lookDown': shiftSky(-1); break;
    case 'twist': shiftSky(1); break;
    case 'armsWide': effects.zoom = 1.8; break;
    case 'squat': effects.tilt = -.055; break;
    case 'lean': effects.tilt = detail === 'right' ? .03 : -.03; break;
    case 'jump': case 'tongue': case 'puff': effects.bounce = 1.6; break;
    case 'march': effects.wind = 1.4; break;
    case 'hips': case 'surprise': effects.slowmo = 2.2; if (key === 'surprise') effects.zoom = 1.35; break;
    case 'gazeHold': case 'popGaze': case 'popFist': case 'popPinch': case 'mousePop': rippleAt(gazePointX, gazePointY); break;
    case 'doubleBlink': effects.flash = 1; break;
    case 'bigSmile': effects.sunburst = 2.4; effects.rainbow = 2.6; bloomFlowers(); break;
    case 'pucker': floatHearts(); break;
    case 'frown': effects.rain = 2.8; break;
    case 'depart': break;
  }
}

// ---------- Scene assets ----------
const camperImage = new Image();
camperImage.src = CONFIG.camperImage;
camperImage.onload = () => console.log('Camper image ready');
camperImage.onerror = () => console.error('Camper image failed to load');

const bubbleMessages = [
  { title: { en: 'Go breathe some fresh air.', zh: '出去呼吸点新鲜空气。' }, description: { en: 'Take a moment to slow down and feel the breeze.', zh: '停下来一会儿，感受吹过来的风。' } },
  { title: { en: 'Take a break.', zh: '休息一下。' }, description: { en: 'Let your mind wander for a while.', zh: '让思绪随意游走片刻。' } },
  { title: { en: 'Give yourself a little time.', zh: '给自己一点时间。' }, description: { en: 'You deserve a moment that belongs only to you.', zh: '你值得拥有只属于自己的片刻。' } },
  { title: { en: 'Treat yourself to something sweet.', zh: '奖励自己一点甜。' }, description: { en: 'A little sweetness can brighten the whole day.', zh: '一点点甜蜜，就能照亮一整天。' } }
];
let messageTimer = null, lastMessageIndex = -1;
function showBubbleMessage(index) {
  const m = bubbleMessages[index];
  if (!m) return;
  lastMessageIndex = index;
  ui.messageIndex.textContent = pad(index + 1) + ' / 04';
  ui.messageTitle.textContent = lang === 'en' ? m.title.en : m.title.zh;
  ui.messageDescription.textContent = lang === 'en' ? m.description.en : m.description.zh;
  ui.message.classList.remove('show');
  requestAnimationFrame(() => ui.message.classList.add('show'));
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => ui.message.classList.remove('show'), 4200);
}

// ---------- Canvas / bubbles ----------
let width = window.innerWidth, height = window.innerHeight;
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth; height = window.innerHeight;
  canvas.width = width * dpr; canvas.height = height * dpr;
  canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
let camperProgress = 0;
const camperDriveDuration = 3;
let lastFrameTime = 0;

const testBubbles = [
  { x: .12, y: .26, radius: 30, speed: .6, phase: 0 },
  { x: .25, y: .34, radius: 52, speed: .7, phase: 1 },
  { x: .38, y: .18, radius: 22, speed: .9, phase: 2 },
  { x: .52, y: .29, radius: 38, speed: .5, phase: 3 },
  { x: .68, y: .16, radius: 26, speed: .8, phase: 1.5 },
  { x: .82, y: .29, radius: 42, speed: .9, phase: 2.5 },
  { x: .90, y: .50, radius: 24, speed: .7, phase: 4 },
  { x: .80, y: .66, radius: 58, speed: .6, phase: 2.5 },
  { x: .62, y: .78, radius: 32, speed: .8, phase: 3.5 },
  { x: .38, y: .72, radius: 44, speed: .65, phase: 5 },
  { x: .18, y: .64, radius: 28, speed: .75, phase: 4.5 },
  { x: .06, y: .48, radius: 20, speed: 1, phase: 2 }
];
let interactionIndex = 0, selectedBubbleIndex = -1;
const brokenBubbleIndices = new Set();
const bubbleScale = () => Math.max(.72, Math.min(1.3, Math.min(width, height) / 900));
const bubbleRadius = (b) => b.radius * bubbleScale();
function bubbleY(b, index = 0) {
  const bounce = effects.bounce > 0 ? Math.sin(animTime * 12 + index) * effects.bounce * 42 : 0;
  return height * b.y + Math.sin(animTime * b.speed + b.phase) * 18 + bounce;
}
function findBubbleAtPoint(x, y, bonus) {
  let best = -1, bestD = Infinity;
  for (let i = 0; i < testBubbles.length; i++) {
    if (brokenBubbleIndices.has(i)) continue;
    const b = testBubbles[i];
    const d = Math.hypot(x - width * b.x, y - bubbleY(b, i));
    if (d <= bubbleRadius(b) + bonus && d < bestD) { bestD = d; best = i; }
  }
  return best;
}
for (let i = 0; i < testBubbles.length; i++) ui.progressDots.appendChild(document.createElement('i'));
function updateProgress() {
  const count = brokenBubbleIndices.size;
  ui.progressCount.textContent = pad(count) + ' / 12';
  ui.progressDots.querySelectorAll('i').forEach((node, i) => node.classList.toggle('on', i < count));
}

let burstParticles = [], isBursting = false, burstStartTime = 0;
const burstDuration = .8;
function createBurstParticles(bubble, index, explicitY) {
  const cx = width * bubble.x, cy = explicitY !== undefined ? explicitY : bubbleY(bubble, index);
  burstParticles = [];
  for (let i = 0; i < 46; i++) {
    const a = Math.random() * Math.PI * 2, speed = 80 + Math.random() * 220;
    burstParticles.push({
      x: cx, y: cy, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
      radius: 3 + Math.random() * 6, opacity: 1,
      color: ['#ffffff', '#d9f0ff', '#ffe5ef', '#e7ffe1', '#ffe9c9'][i % 5]
    });
  }
  isBursting = true; burstStartTime = nowSec();
}
function updateBurstParticles(dt) {
  if (!isBursting) return;
  const p = Math.min((nowSec() - burstStartTime) / burstDuration, 1);
  burstParticles.forEach((q) => {
    q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 120 * dt;
    q.opacity = 1 - p; q.radius *= .995;
  });
  if (p >= 1) { burstParticles = []; isBursting = false; selectedBubbleIndex = -1; }
}
function finishJourney(force) {
  // The camper must stay parked until all three acts are finished. This is the
  // single departure gate: every caller (wave-3x, bubble completion) passes
  // through it, so a stray hand gesture in act 2/3 can never drive it away.
  // Only the finale of act 3 calls with `force = true`, once every perception
  // step is done — that is the one legitimate moment for the camper to leave.
  if (isEnding || (!force && (gardenOn || rainOn || nightOn))) return;
  isEnding = true;
  perform('depart');
  setTimeout(() => {
    if (!isEnding || hasFinished) return;
    hasFinished = true;
    ui.outro.classList.remove('hidden');
    Sound.play('complete');
  }, 2400);
}
function popBubble(index, moveKey) {
  if (index < 0 || isBursting || isEnding || brokenBubbleIndices.has(index)) return false;
  // Gaze/mouse popping bypasses the fire() gate. In the garden scene the hero
  // bubble is handled separately, so suppress the ordinary bubble path here.
  if (gardenOn || rainOn || nightOn) return false;
  selectedBubbleIndex = index;
  brokenBubbleIndices.add(index);
  createBurstParticles(testBubbles[index], index);
  rippleAt(width * testBubbles[index].x, bubbleY(testBubbles[index], index));
  perform(moveKey || 'mousePop', pad(index + 1));
  showBubbleMessage(interactionIndex % bubbleMessages.length);
  interactionIndex++;
  updateProgress();
  if (brokenBubbleIndices.size === testBubbles.length) { perform('complete'); setTimeout(finishJourney, 900); }
  return true;
}
function breakBubbleAt(x, y) {
  if (isBursting || isEnding) return false;
  return popBubble(findBubbleAtPoint(x, y, 16), 'mousePop');
}

function updateEffects(dt) {
  ['wind', 'rainbow', 'bounce', 'rain', 'sunburst', 'flash', 'slowmo', 'tilt', 'zoom', 'pan'].forEach((k) => {
    effects[k] = Math.max(0, effects[k] - dt);
  });
  effects.confetti.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 150 * dt; p.rot += p.spin * dt; if (p.y > height + 30) p.life = 0; });
  effects.confetti = effects.confetti.filter((p) => p.life > 0);
  effects.ripples.forEach((r) => { r.life -= dt * 1.2; r.r += dt * 180; });
  effects.ripples = effects.ripples.filter((r) => r.life > 0);
  effects.blooms.forEach((f) => { f.growth = Math.min(1, f.growth + dt * 1.4); });
  effects.desserts.forEach((d) => {
    if (d.y > d.to) d.y = Math.max(d.to, d.y - dt * .9);
    d.life -= dt * .08;
  });
  effects.desserts = effects.desserts.filter((d) => d.life > 0);
  effects.hearts.forEach((h) => { h.y -= h.vy * dt; h.x += Math.sin(animTime * 2 + h.phase) * 12 * dt; h.life -= dt * .22; });
  effects.hearts = effects.hearts.filter((h) => h.life > 0);
  if (effects.spotlight) { effects.spotlight.life -= dt; if (effects.spotlight.life <= 0) effects.spotlight = null; }
  Object.keys(meterLevel).forEach((k) => { meterLevel[k] = Math.max(0, meterLevel[k] - dt * .55); });
  ui.meterHand.style.width = (meterLevel.hand * 100) + '%';
  ui.meterBody.style.width = (meterLevel.body * 100) + '%';
  ui.meterGaze.style.width = (meterLevel.eye * 100) + '%';
  ui.meterFace.style.width = (meterLevel.face * 100) + '%';
  ui.meterScene.style.width = (meterLevel.scene * 100) + '%';
}

// ---------- Hand gesture detection ----------
const d2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function palmScale(lm) { return Math.hypot(lm[0].x - lm[9].x, lm[0].y - lm[9].y) || .01; }
function fingerUp(lm, tip, pip, mcp) { return d2(lm[tip], lm[mcp]) > d2(lm[pip], lm[mcp]) * 1.03; }
function fingerState(lm) {
  const s = palmScale(lm);
  return {
    thumb: d2(lm[4], lm[17]) > s * .82,
    index: fingerUp(lm, 8, 6, 5),
    middle: fingerUp(lm, 12, 10, 9),
    ring: fingerUp(lm, 16, 14, 13),
    pinky: fingerUp(lm, 20, 18, 17)
  };
}
function palmCenter(lm) {
  return { x: (lm[0].x + lm[5].x + lm[9].x + lm[13].x + lm[17].x) / 5, y: (lm[0].y + lm[5].y + lm[9].y + lm[13].y + lm[17].y) / 5 };
}
function findPointedBubble() { return hasHandPointer ? findBubbleAtPoint(handPointerX, handPointerY, 78) : -1; }

// ---------- Hero garden bubble: live geometry + pinch anchoring ----------
// The bubble bobs while drawn, so hit-testing must use the exact same formula
// as drawGardenBubble() — otherwise the cursor and the visible bubble diverge.
function gardenBubbleGeometry(t = animTime) {
  return {
    x: width * GARDEN_BUBBLE.x,
    y: height * GARDEN_BUBBLE.y + Math.sin(t * GARDEN_BUBBLE.speed + GARDEN_BUBBLE.phase) * 14,
    r: GARDEN_BUBBLE.radius * bubbleScale() * (1 + Math.sin(t * 2) * .03)
  };
}
function gardenBubbleHit(x, y, bonus = 0) {
  if (!gardenOn || gardenBubblePopped) return false;
  const g = gardenBubbleGeometry();
  return Math.hypot(x - g.x, y - g.y) <= g.r + bonus;
}
// A pinch happens where the thumb and index tips meet, NOT at the index tip.
function pinchAnchor(lm) {
  return { x: (1 - (lm[4].x + lm[8].x) / 2) * width, y: ((lm[4].y + lm[8].y) / 2) * height };
}

function processHand(results) {
  const lm = results.landmarks && results.landmarks[0];
  if (!lm) {
    mirrorHand = null;
    if (!isMouseActive()) setStatus('hand', 'Idle', false);
    hasHandPointer = false;
    handAimActive = false;
    gardenPointerInside = false; gardenPinchProgress = 0; gardenPinchHold = 0;
    highSince = lowSince = 0; highFired = lowFired = false; lastPalmX = null; wasOpenHand = false;
    resetStability();
    return;
  }
  mirrorHand = lm;
  const indexX = (1 - lm[8].x) * width, indexY = lm[8].y * height;
  handPointerX = indexX; handPointerY = indexY;
  hasHandPointer = true;

  const f = fingerState(lm);
  const s = palmScale(lm);
  const pinchDist = d2(lm[4], lm[8]);
  const pinchRatio = pinchDist / s;
  // A true OK sign keeps the other three fingers extended. A pinch to pop the
  // hero bubble usually curls them, so it must not be swallowed by OK.
  const okRaw = pinchRatio < .30 && !f.index && f.middle && f.ring && f.pinky;
  const gardenPinchNow = gardenOn && gardenPhase === 'show' && gardenStep === 0 && !gardenBubblePopped;
  // Hero-bubble pinch is decided purely by how close thumb + index tips are.
  // Do NOT require `f.index` (a closed pinch curls the index, reading as false)
  // and do NOT exclude the OK sign (curled fingers can look like OK). A short
  // 2-frame hold suppresses single-frame jitter without losing quick pinches.
  const gardenPinchGap = pinchRatio < .55;
  gardenPinchHold = gardenPinchGap ? gardenPinchHold + 1 : 0;
  const gardenPinch = gardenPinchHold >= 2;
  const pinchRaw = gardenPinchNow
    ? gardenPinchGap
    : (pinchRatio < CONFIG.threshold.pinch && f.index && !okRaw);
  const fistRaw = !f.index && !f.middle && !f.ring && !f.pinky;
  const pointRaw = f.index && !f.middle && !f.ring && !f.pinky;
  const peaceRaw = f.index && f.middle && !f.ring && !f.pinky;
  const thumbsUpRaw = f.thumb && !f.index && !f.middle && !f.ring && !f.pinky;
  const openRaw = f.index && f.middle && f.ring && f.pinky;
  // Debounce each gesture; hold 3 frames (auto-detection runs every video frame).
  const ok = stable('ok', okRaw) === true;
  const pinch = stable('pinch', pinchRaw) === true;
  const fist = stable('fist', fistRaw) === true;
  const point = stable('point', pointRaw) === true;
  const peace = stable('peace', peaceRaw) === true;
  const thumbsUp = stable('thumbsUp', thumbsUpRaw) === true;
  const open = stable('open', openRaw) === true;

  // Pointing drives the visible crosshair: it follows the index fingertip so the
  // on-screen "mouse" cursor visibly moves with the hand.
  handAimActive = point;
  if (point) lastHandAimAt = performance.now();

  const labels = [];
  if (point) labels.push('Pointing');
  if (fist) labels.push('Fist');
  if (pinch) labels.push('Pinch');
  if (peace) labels.push('Peace');
  if (thumbsUp) labels.push('Thumbs up');
  if (ok) labels.push('OK sign');
  if (open) labels.push('Open palm');
  setStatus('hand', labels.length ? labels.join(' + ') : 'Hand visible', labels.length > 0);

  // Act 2 (rain) and act 3 (night) are driven entirely by body pose and
  // face/gaze respectively. Hand gestures stay silent in both acts so the three
  // scenes never share an input channel. Mouse fallback lives in pointerdown.

  // Hero bubble: the pinch point (thumb + index midpoint) must physically
  // travel ONTO the bubble. The reticle follows that point, glows on contact,
  // and only then does a pinch advance the garden.
  if (gardenPinchNow) {
    const anchor = pinchAnchor(lm);
    handPointerX = anchor.x; handPointerY = anchor.y;
    // Only claim the aim when the hand actually moved, or when no other input
    // owns it. A resting hand must not yank the cursor away from a mouse aim.
    const handMoved = Math.hypot(anchor.x - aimX, anchor.y - aimY) > 3;
    if (aimFrom !== 'mouse' || handMoved || lastAimAt === 0) {
      aimX = anchor.x; aimY = anchor.y; aimFrom = 'hand'; lastAimAt = performance.now();
    }
    // One authoritative aim point for both the reticle and the hit-test.
    // Accept the pinch midpoint, the index fingertip, or the current aim point
    // (mouse) — all natural ways to "move onto" the bubble.
    gardenPointerInside = gardenBubbleHit(aimX, aimY, 54)
      || gardenBubbleHit(anchor.x, anchor.y, 54)
      || gardenBubbleHit(indexX, indexY, 42);
    handAimActive = true;
    lastHandAimAt = performance.now();
    gardenPinchProgress = Math.max(0, Math.min(1, 1 - (pinchRatio - .05) / .5));
    if (gardenPointerInside) {
      setStatus('hand', lang === 'zh' ? '已移到泡泡上 · 捏合' : 'On the bubble · pinch', true);
    }
    if (gardenPointerInside && gardenPinch) {
      const tPinch = performance.now();
      if (tPinch - lastGardenPinchAt > 500) {
        lastGardenPinchAt = tPinch;
        gardenPinchHold = 0; // require a fresh pinch for the next attempt
        fire('popPinch', 'bubble');
      }
    }
  } else {
    gardenPointerInside = false; gardenPinchProgress = 0; gardenPinchHold = 0;
  }

  if (point) {
    const target = findPointedBubble();
    if (target !== -1 && target !== pointingBubbleIndex) {
      pointingBubbleIndex = target;
      fire('point', pad(target + 1));
    }
  }

  const now = performance.now();
  const targetIndex = pointingBubbleIndex !== -1 ? pointingBubbleIndex : findPointedBubble();
  if ((fist || pinch || ok) && targetIndex !== -1) {
    if (ok) fire('okSign', pad(targetIndex + 1));
    else if (fire(fist ? 'popFist' : 'popPinch', pad(targetIndex + 1))) pointingBubbleIndex = -1;
  }
  if (peace) fire('peace');
  if (thumbsUp) fire('thumbsUp');

  const center = palmCenter(lm);
  if (open && !wasOpenHand) fire('palm');
  wasOpenHand = open;
  if (open) {
    if (center.y < .3) {
      if (!highSince) highSince = now;
      if (!highFired && now - highSince > 650) { fire('handUp'); highFired = true; }
    } else { highSince = 0; highFired = false; }
    if (center.y > .72) {
      if (!lowSince) lowSince = now;
      if (!lowFired && now - lowSince > 650) { fire('handDown'); lowFired = true; }
    } else { lowSince = 0; lowFired = false; }

    if (lastPalmX !== null) {
      const dx = center.x - lastPalmX;
      if (Math.abs(dx) > .055 && now - lastPalmAt < 260) { fire('swipe', dx > 0 ? 'right' : 'left'); lastPalmX = null; }
    } else { lastPalmX = center.x; lastPalmAt = now; }
  } else {
    highSince = lowSince = 0; highFired = lowFired = false; lastPalmX = null;
  }

  // Wave: alternate horizontal motion with any relaxed hand.
  // Hand gestures are silent in acts 2 and 3 (body / face channels own those
  // acts). Counting waves there would only show a misleading "Wave x/3" and
  // risk a departure — so track nothing at all unless we are in the garden.
  // Waving in the garden calls the cloud (step 3) and drives the rhythm (step
  // 4); it never ends the journey. The camper stays parked until all acts end.
  if (!gardenOn || rainOn || nightOn) {
    lastHandX = null;
  } else if (!point && !fist && !pinch && !ok && !peace && !thumbsUp) {
    if (lastHandX === null) lastHandX = center.x;
    else {
      const move = center.x - lastHandX;
      if (Math.abs(move) > .06) {
        const dir = move > 0 ? 1 : -1;
        if (handDirection === 0) handDirection = dir;
        else if (dir !== handDirection && now - lastWaveTime > 250) {
          waveCount++; handDirection = dir; lastWaveTime = now;
          setStatus('hand', lang === 'zh' ? '挥手召云' : 'Wave · call the cloud', true);
          fire('wave', dir > 0 ? 'right' : 'left');
        }
        lastHandX = center.x;
      }
    }
  } else { lastHandX = null; }
}

// ---------- Gaze & expression detection ----------
function processFace(results) {
  const lmFace = results.faceLandmarks && results.faceLandmarks[0];
  const cats = results.faceBlendshapes && results.faceBlendshapes[0] && results.faceBlendshapes[0].categories;
  const sh = {};
  if (cats) cats.forEach((c) => { sh[c.categoryName] = c.score; });

  if (lmFace) {
    mirrorFace = lmFace;
    if (lmFace.length >= 478) {
      const iris = [468, 469, 470, 471, 472, 473, 474, 475];
      const cx = iris.reduce((a, i) => a + lmFace[i].x, 0) / iris.length;
      const cy = iris.reduce((a, i) => a + lmFace[i].y, 0) / iris.length;
      const left = lmFace[234].x, right = lmFace[454].x;
      const top = lmFace[10].y, bottom = lmFace[152].y;
      gazeX = Math.max(0, Math.min(1, (cx - left) / (right - left || 1)));
      gazeY = Math.max(0, Math.min(1, (cy - top) / (bottom - top || 1)));
    }
    gazePointX = (1 - gazeX) * width;
    gazePointY = gazeY * height;
    gazeBubbleIndex = findBubbleAtPoint(gazePointX, gazePointY, 92);
    hasGaze = true;
    setStatus('eye', gazeBubbleIndex !== -1 ? 'Bubble ' + pad(gazeBubbleIndex + 1) : 'Tracking', true);
    if (gazeBubbleIndex !== -1 && gazeBubbleIndex !== announcedGazeIndex) {
      announcedGazeIndex = gazeBubbleIndex;
      fire('gazeLock', pad(gazeBubbleIndex + 1));
    }
    const now = performance.now();
    if (gazeBubbleIndex !== -1 && gazeBubbleIndex === gazeDwellIndex) {
      if (!gazeDwellFired && now - gazeDwellSince > 850) {
        gazeDwellFired = true;
        if (popBubble(gazeBubbleIndex, 'gazeHold')) setStatus('eye', 'Gaze hold · Popped', true);
      }
    } else { gazeDwellIndex = gazeBubbleIndex; gazeDwellSince = now; gazeDwellFired = false; }

    if (gazeBubbleIndex === -1) {
      if (gazeY < .3) { fire('lookUp'); }
      else if (gazeY > .7) { fire('lookDown'); }
      else if (gazeX < .22 || gazeX > .78) {
        const dir = gazeX > .78 ? 'right' : 'left';
        fire('lookSide', dir);
      }
    }
  } else if (!isMouseActive()) {
    mirrorFace = null;
    hasGaze = false; gazeBubbleIndex = -1; gazeDwellIndex = -1;
    setStatus('eye', 'Idle', false);
  }

  const blinkL = sh.eyeBlinkLeft || 0, blinkR = sh.eyeBlinkRight || 0;
  const blink = Math.max(blinkL, blinkR) > CONFIG.threshold.blink
    || (blinkL + blinkR) / 2 > CONFIG.threshold.blink * .75;
  const wink = Math.abs(blinkL - blinkR) > .36 && Math.max(blinkL, blinkR) > .42;
  const smileV = (sh.mouthSmileLeft || 0) + (sh.mouthSmileRight || 0);
  const smile = smileV / 2 > CONFIG.threshold.smile;
  const bigSmile = smileV / 2 > .62 && ((sh.cheekSquintLeft || 0) + (sh.cheekSquintRight || 0)) / 2 > .28;
  const jaw = (sh.jawOpen || 0) > CONFIG.threshold.jaw;
  const brow = (sh.browInnerUp || 0) > CONFIG.threshold.brow;
  // Act 3 "raise brows" needs a forgiving signal: browInnerUp alone often sits
  // below 0.42 on webcams, so also accept either outer brow lifting clearly.
  const browOuter = Math.max(sh.browOuterUpLeft || 0, sh.browOuterUpRight || 0);
  const browForMoon = brow || browOuter > .24 || (sh.browInnerUp || 0) > .24;
  const pucker = (sh.mouthPucker || 0) > .42;
  const tongue = (sh.tongueOut || 0) > .38;
  const surprise = jaw && brow && ((sh.eyeWideLeft || 0) + (sh.eyeWideRight || 0)) / 2 > .42;
  const frown = ((sh.mouthFrownLeft || 0) + (sh.mouthFrownRight || 0)) / 2 > .35;
  const puff = (sh.cheekPuff || 0) > .42;
  const now = performance.now();

  if (blink && !wasBlink) {
    if (now - lastBlinkAt < 520) fire('doubleBlink');
    const target = gazeBubbleIndex !== -1 ? gazeBubbleIndex : findBubbleAtPoint(gazePointX, gazePointY, 92);
    if (target !== -1 && popBubble(target, 'popGaze')) setStatus('eye', 'Blink · Popped', true);
    lastBlinkAt = now;
  }
  if (wink && !wasWink) fire('wink');
  if (bigSmile && !wasBigSmile) fire('bigSmile');
  else if (smile && !wasSmile && !bigSmile) fire('smile');
  if (jaw && !wasJaw && !surprise) fire('mouthOpen');
  if (pucker && !wasPucker) fire('pucker');

  // ---- Act 3 — face + gaze. Eyes aim, expressions act. ----
  if (nightOn && nightPhase === 'show') {
    // Step 1: a blink wakes the dim star under the gaze.
    if (nightStep === 0 && blink && !wasBlink) nightBlinkStar(gazePointX, gazePointY);
    // Step 2: while smiling, the gaze is a brush painting a fading star trail.
    // The first smile frame also fires a bright spark at the brush point, so the
    // cause → effect is obvious even before the trail has accumulated length.
    if (nightStep === 1 && smile) {
      if (!wasSmile) { nightTrailSpark = 1; Sound.play('gaze'); }
      nightPaintTrail(gazePointX, gazePointY);
    } else if (nightStep === 1) lastTrailPoint = null;
    // Step 3: raising both eyebrows calls the moon (rising edge, forgiving latch).
    if (nightStep === 2 && browForMoon && !wasBrowForMoon) nightAdvance('moon');
    // Step 4: puckering holds fireflies at the gaze point.
    if (nightStep === 3) {
      nightPuckerOpen = pucker;
      if (pucker) { nightGatherX = gazePointX; nightGatherY = gazePointY; }
    }
  }

  if (tongue && !wasTongue) fire('tongue');
  if (surprise && !wasSurprise) fire('surprise');
  if (frown && !wasFrown) fire('frown');
  if (puff && !wasPuff) fire('puff');
  browBoost = brow ? 1.3 : 1;
  if (brow && !wasBrow) fire('brow');
  if (!lmFace && !smile && !jaw && !wink && !frown) setStatus('face', 'Idle', false);

  wasBlink = blink; wasWink = wink; wasSmile = smile; wasBigSmile = bigSmile;
  wasJaw = jaw; wasBrow = brow; wasBrowForMoon = browForMoon; wasPucker = pucker; wasTongue = tongue;
  wasSurprise = surprise; wasFrown = frown; wasPuff = puff;
}

// ---------- Body detection ----------
function processPose(results) {
  const lmPose = results.landmarks && results.landmarks[0];
  if (!lmPose) {
    mirrorPose = null; poseLean = 0;
    // No body in frame: release every pose gate so none sticks on, allowing the
    // mouse fallback to take over cleanly in act 2.
    rainWasHandsDown = false; rainWasArmsUp = false;
    rainWasSpread = false; rainWasClap = false; rainWasOneUp = false;
    if (!isMouseActive()) setStatus('body', 'Idle', false);
    return;
  }
  mirrorPose = lmPose;
  const shoulderY = (lmPose[11].y + lmPose[12].y) / 2;
  const shoulderX = (lmPose[11].x + lmPose[12].x) / 2;
  const hipY = (lmPose[23].y + lmPose[24].y) / 2;
  const hipX = (lmPose[23].x + lmPose[24].x) / 2;
  const shoulderW = d2(lmPose[11], lmPose[12]);
  const wrists = [lmPose[15], lmPose[16]];
  const armsUp = wrists.every((w) => w.y < shoulderY - .035);
  const armsWide = wrists.every((w, i) => d2(w, i ? lmPose[12] : lmPose[11]) > shoulderW * .72 && Math.abs(w.y - shoulderY) < .18);
  const hips = wrists.every((w, i) => d2(w, i ? lmPose[24] : lmPose[23]) < shoulderW * .68);
  const lean = shoulderX - hipX;
  poseLean = Math.max(-1, Math.min(1, lean * 5));

  if (hipBaseline === null) hipBaseline = hipY;
  hipBaseline = hipBaseline * .98 + hipY * .02;
  const jumped = jumpArmed && hipY < hipBaseline - .03;
  if (jumped) { fire('jump'); jumpArmed = false; lastJumpTime = performance.now(); }
  if (hipY > hipBaseline + .004 && performance.now() - lastJumpTime > 500) jumpArmed = true;
  const squat = hipY > hipBaseline + .055;

  const twistAngle = Math.atan2(lmPose[12].y - lmPose[11].y, lmPose[12].x - lmPose[11].x);
  const twist = Math.abs(twistAngle) > .14;
  // Palms together in front of the chest: wrists near each other, between the
  // shoulders and around chest height. Uses only shoulder + wrist landmarks.
  const wristGap = d2(lmPose[15], lmPose[16]);
  const chestLo = Math.min(lmPose[11].x, lmPose[12].x), chestHi = Math.max(lmPose[11].x, lmPose[12].x);
  const pray = wristGap < shoulderW * .62
    && wrists.every((w) => w.y > shoulderY - .02 && w.y < shoulderY + .42
      && w.x > chestLo - .03 && w.x < chestHi + .03);

  // ---- Act 2 seated body poses — shoulder + wrist landmarks only ----
  // Step 2 "press down": both wrists clearly below the shoulders.
  const handsDown = wrists.every((w) => w.y > shoulderY + .12) && !armsUp;
  // Step 4 "one arm up": exactly one wrist high, the other stays low.
  const oneArmUp = (wrists[0].y < shoulderY - .09 && wrists[1].y > shoulderY + .02)
                || (wrists[1].y < shoulderY - .09 && wrists[0].y > shoulderY + .02);
  // Step 1 "spread arms wide": both wrists stretched away from their own
  // shoulder at roughly shoulder height. A sideways spread reads reliably in
  // 2D, unlike a forward push (which mostly moves along camera depth).
  const armsSpread = wrists.every((w, i) =>
      d2(w, i ? lmPose[12] : lmPose[11]) > shoulderW * .62
      && Math.abs(w.y - shoulderY) < .22);
  // Step 3 "clap": both hands brought together in front of the chest — wrists
  // meet near the midline, clearly above the down-press band and below the
  // shoulders. A single clap (rising edge) is easy to spot and expect.
  const handsClap = wristGap < shoulderW * .52
    && wrists.every((w) => w.y > shoulderY - .10 && w.y < shoulderY + .10
      && w.x > chestLo - .16 && w.x < chestHi + .16)
    && !armsUp && !handsDown;

  const now = performance.now();
  if (armsUp && !wasArmsUp) fire('armsUp');
  if (armsWide && !wasArmsWide) fire('armsWide');
  if (squat && !wasSquat) fire('squat');
  if (hips && !wasHips) fire('hips');
  if (twist && !wasTwist) fire('twist');
  const leaning = Math.abs(lean) > .045;
  if (leaning && !wasLeaning) fire('lean', lean > 0 ? 'right' : 'left');

  // Act 2 — all five weather steps are seated body motions, wired straight to
  // the rain state machine (fire() is silenced during this act). Rising edges
  // only, so a held pose never fires twice. Act 3 ignores the body entirely.
  if (rainOn && rainPhase === 'show') {
    if (rainStep === 0 && armsSpread && !rainWasSpread) rainAdvance('wind');
    if (rainStep === 1 && handsDown && !rainWasHandsDown) rainAdvance('rain');
    if (rainStep === 2 && handsClap && !rainWasClap) rainAdvance('thunder');
    if (rainStep === 3 && oneArmUp && !rainWasOneUp) rainAdvance('lightning');
    if (rainStep === 4 && armsUp && !rainWasArmsUp) rainAdvance('clear');
    rainWasSpread = armsSpread;
    rainWasHandsDown = handsDown;
    rainWasClap = handsClap;
    rainWasOneUp = oneArmUp;
    rainWasArmsUp = armsUp;
  }

  const marching = Math.abs(hipX - (shoulderX)) > .012;
  if (marching) {
    if (marchDir === 0) marchDir = hipX > shoulderX ? 1 : -1;
    else if ((hipX > shoulderX ? 1 : -1) !== marchDir && now - lastMarchAt > 260) {
      marchCount++; marchDir = hipX > shoulderX ? 1 : -1; lastMarchAt = now;
      if (marchCount % 2 === 0) fire('march');
    }
  }

  let label = 'Standing';
  if (armsUp) label = 'Arms up';
  else if (armsWide) label = 'Arms wide';
  else if (squat) label = 'Squat';
  else if (jumped) label = 'Jump';
  else if (hips) label = 'Hands on hips';
  else if (pray) label = 'Hands together';
  else if (twist) label = 'Shoulder twist';
  else if (leaning) label = (lean > 0 ? 'Right' : 'Left') + ' lean';
  else if (marching) label = 'Side steps';
  setStatus('body', label, label !== 'Standing');
  wasArmsUp = armsUp; wasArmsWide = armsWide; wasSquat = squat; wasHips = hips; wasLeaning = leaning; wasTwist = twist;
}

function detectAll() {
  if (handVideo && handVideo.readyState >= 2) {
    const t = performance.now();
    if (handLandmarker && handVideo.currentTime !== lastHandVideoTime) {
      lastHandVideoTime = handVideo.currentTime;
      try { processHand(handLandmarker.detectForVideo(handVideo, t)); } catch (e) { console.warn('Hand detection error:', e); }
    }
    if (faceLandmarker && handVideo.currentTime !== lastFaceVideoTime) {
      lastFaceVideoTime = handVideo.currentTime;
      try { processFace(faceLandmarker.detectForVideo(handVideo, t)); } catch (e) { console.warn('Face detection error:', e); }
    }
    if (poseLandmarker && handVideo.currentTime !== lastPoseVideoTime) {
      lastPoseVideoTime = handVideo.currentTime;
      try { processPose(poseLandmarker.detectForVideo(handVideo, t)); } catch (e) { console.warn('Pose detection error:', e); }
    }
  }
  requestAnimationFrame(detectAll);
}
detectAll();

function isMouseActive() { return performance.now() - lastMouseMoveTime < 2500; }
canvas.addEventListener('pointermove', (event) => {
  const rect = canvas.getBoundingClientRect();
  lastMouseMoveTime = performance.now();
  handPointerX = event.clientX - rect.left; handPointerY = event.clientY - rect.top;
  hasHandPointer = true;
  gazePointX = handPointerX; gazePointY = handPointerY; hasGaze = true;
  // Night act is face/gaze driven. In mouse fallback the cursor stands in for
  // the gaze: moving it paints the trail (step 2) and sets the firefly gather
  // point (step 4). Blinks (step 1) and brow raises (step 3) are click-driven.
  if (nightOn && nightPhase === 'show') {
    aimX = handPointerX; aimY = handPointerY; aimFrom = 'mouse'; lastAimAt = performance.now();
    if (nightStep === 1) nightPaintTrail(aimX, aimY);
    else if (nightStep === 3) { nightGatherX = aimX; nightGatherY = aimY; }
  }
  // Rain act: the weather chain is click-driven in mouse mode (see pointerdown);
  // pointer movement only keeps the fallback cursor alive.
  if (gardenOn && gardenPhase === 'show' && gardenStep === 0 && !gardenBubblePopped) {
    // Mouse owns the aim while it is moving; a resting hand cannot steal it.
    aimX = handPointerX; aimY = handPointerY; aimFrom = 'mouse'; lastAimAt = performance.now();
    gardenPointerInside = gardenBubbleHit(aimX, aimY, 46);
    if (gardenPointerInside) setStatus('hand', lang === 'zh' ? '已移到泡泡上 · 点击或捏合' : 'On the bubble · click or pinch', true);
  } else gardenPointerInside = false;
  setStatus('eye', 'Mouse aim', true);
  fire('mouseAim');
});
canvas.addEventListener('pointerdown', (event) => {
  const rect = canvas.getBoundingClientRect();
  lastMouseMoveTime = performance.now();
  if (nightOn) {
    if (nightPhase !== 'show') return;
    const nx = event.clientX - rect.left, ny = event.clientY - rect.top;
    // Mouse fallback stands in for the face: click = blink (step 1), a sweep
    // click finishes the trail (step 2), click = brow raise (step 3), click =
    // pucker hold (step 4). Gaze aim follows the cursor in pointermove.
    if (nightStep === 0) nightBlinkStar(nx, ny);
    else if (nightStep === 1) nightAdvance('trail');     // click = one sweep
    else if (nightStep === 2) nightAdvance('moon');      // click = brow raise
    else if (nightStep === 3) { nightPuckerOpen = true; nightGatherX = nx; nightGatherY = ny; nightAdvance('fireflies'); }
    return;
  }
  if (rainOn) {
    if (rainPhase !== 'show') return;
    // Mouse fallback for the five-step weather chain: one click advances the
    // current step (blow / rain / thunder / lightning / clear).
    const step = RAIN_STEPS[rainStep];
    if (step) rainAdvance(step.key);
    return;
  }
  if (gardenOn) {
    // Mouse fallback. The hero step really requires clicking ON the bubble,
    // while later steps keep the convenient click-anywhere behaviour.
    if (gardenPhase !== 'show' || gardenStep >= GARDEN_STEPS.length) return;
    const step = GARDEN_STEPS[gardenStep];
    const x = event.clientX - rect.left, y = event.clientY - rect.top;
    if (step.key === 'popPinch' && !gardenBubbleHit(x, y, 46)) {
      setStatus('hand', lang === 'zh' ? '请先移到泡泡上' : 'Move onto the bubble first', true);
      return;
    }
    gardenMove(step.key, step.key === 'swipe' ? 'right' : '');
    return;
  }
  breakBubbleAt(event.clientX - rect.left, event.clientY - rect.top);
});

// ---------- Illustration ----------
const clouds = Array.from({ length: 7 }, () => ({ x: Math.random(), y: .08 + Math.random() * .28, s: .55 + Math.random() * .9, speed: .004 + Math.random() * .008 }));
const grassBlades = Array.from({ length: 54 }, () => ({ x: Math.random(), y: .76 + Math.random() * .24, h: 7 + Math.random() * 15 }));
const flowerColors = ['#ffd36e', '#ff9a9e', '#ffffff', '#c9a6f2', '#9ee6a8'];
const groundFlowers = Array.from({ length: 18 }, () => ({ x: Math.random(), y: .82 + Math.random() * .17, r: 2 + Math.random() * 2.4, color: flowerColors[Math.floor(Math.random() * flowerColors.length)] }));
const stars = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random() * .58, r: .6 + Math.random() * 1.4, phase: Math.random() * 6.28 }));
const birds = Array.from({ length: 5 }, () => ({ x: Math.random(), y: .16 + Math.random() * .16, s: .6 + Math.random() * .7, speed: .006 + Math.random() * .008 }));
const motes = Array.from({ length: 38 }, () => ({ x: Math.random(), y: Math.random() * .72, r: .6 + Math.random() * 1.8, phase: Math.random() * 6.28, speed: .3 + Math.random() * .7 }));
effects.leaves = Array.from({ length: 12 }, () => ({ x: Math.random(), y: .2 + Math.random() * .55, s: 3 + Math.random() * 5, phase: Math.random() * 6.28 }));

function drawSky(t, p) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, p.sky[0]); gradient.addColorStop(.45, p.sky[1]); gradient.addColorStop(1, p.sky[2]);
  ctx.fillStyle = gradient; ctx.fillRect(-width * .12, -height * .12, width * 1.24, height * 1.24);
  if (p.star > 0) {
    ctx.save(); ctx.fillStyle = '#ffffff';
    stars.forEach((s) => {
      ctx.globalAlpha = p.star * (.35 + .65 * Math.abs(Math.sin(t * .9 + s.phase)));
      ctx.beginPath(); ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }
  const sx = width * .82, sy = height * .16;
  const sr = Math.max(24, Math.min(width, height) * .045);
  const glow = ctx.createRadialGradient(sx, sy, sr * .3, sx, sy, sr * 3.4);
  glow.addColorStop(0, mixColor(p.sun, 'rgba(255,255,255,0)', .12));
  glow.addColorStop(.35, mixColor(p.sun, 'rgba(255,255,255,0)', .65));
  glow.addColorStop(1, mixColor(p.sun, 'rgba(255,255,255,0)', 1));
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy, sr * 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * .04);
  ctx.strokeStyle = mixColor(p.sun, 'rgba(255,255,255,0)', p.star > .5 ? .8 : .45);
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * sr * 1.5, Math.sin(a) * sr * 1.5);
    ctx.lineTo(Math.cos(a) * sr * 1.9, Math.sin(a) * sr * 1.9); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = p.sun; ctx.beginPath(); ctx.arc(sx, sy, sr * (p.star > .6 ? .72 : 1), 0, Math.PI * 2); ctx.fill();
  // In the night act the real moon is drawn by drawNight() as it rises. Hide
  // the sun's crescent cut-out here so two moons never overlap in one sky.
  if (p.star > .55 && !nightOn) {
    ctx.fillStyle = p.sky[0]; ctx.beginPath();
    ctx.arc(sx + sr * .34, sy - sr * .12, sr * .66, 0, Math.PI * 2); ctx.fill();
  }
}
function drawBirds(t, p) {
  if (p.dark > .35) return;
  ctx.save(); ctx.strokeStyle = 'rgba(52,74,86,' + (.32 * (1 - p.dark)).toFixed(3) + ')'; ctx.lineWidth = 1.6;
  birds.forEach((b, i) => {
    const x = (((b.x + t * b.speed) % 1.2) - .1) * width;
    const y = b.y * height + Math.sin(t * .7 + i) * 5;
    const flap = Math.sin(t * 3 + i) * 3;
    ctx.beginPath(); ctx.moveTo(x - 8 * b.s, y + flap);
    ctx.quadraticCurveTo(x - 4 * b.s, y - 3 * b.s, x, y);
    ctx.quadraticCurveTo(x + 4 * b.s, y - 3 * b.s, x + 8 * b.s, y + flap); ctx.stroke();
  });
  ctx.restore();
}
function drawClouds(t, p) {
  const boost = effects.wind > 0 ? 3 : 1;
  clouds.forEach((cloud) => {
    const x = (((cloud.x + t * cloud.speed * boost) % 1.25) - .12) * width;
    const y = cloud.y * height + Math.sin(t * .3 + cloud.x * 10) * 6;
    ctx.save(); ctx.filter = p.dark > .2 ? 'blur(9px)' : 'blur(2px)';
    const leanShift = (gardenOn || rainOn || nightOn) ? 0 : poseLean * 26;
    ctx.translate(x + leanShift + effects.pan * 34, y); ctx.scale(cloud.s, cloud.s);
    ctx.fillStyle = mixColor(p.cloudTint, 'rgba(255,255,255,0)', 1 - p.cloud);
    [[0, 0, 42], [38, 8, 30], [-36, 10, 28], [8, -16, 32]].forEach(([dx, dy, r]) => {
      ctx.beginPath(); ctx.ellipse(dx, dy, r, r * .62, 0, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  });
}
function drawFlower(x, y, r, color) {
  if (r <= 0) return;
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * .6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffdf7e'; ctx.beginPath(); ctx.arc(x, y, r * .5, 0, Math.PI * 2); ctx.fill();
}

// ---------- Garden theatre drawing ----------
function drawGardenCloud(t) {
  if (!gardenOn || gardenCloudX === null) return;
  const x = gardenCloudX * width + Math.sin(t * .5) * 10;
  const y = height * .2;
  ctx.save(); ctx.filter = 'blur(2px)'; ctx.globalAlpha = .92;
  ctx.translate(x, y); ctx.scale(1.15, 1.15);
  ctx.fillStyle = 'rgba(255,255,255,0.96)';
  [[0, 0, 46], [40, 8, 32], [-38, 10, 30], [8, -18, 36]].forEach(([dx, dy, r]) => {
    ctx.beginPath(); ctx.ellipse(dx, dy, r, r * .62, 0, 0, Math.PI * 2); ctx.fill();
  });
  // little trailing sparkles to signal it followed the hand
  ctx.filter = 'none'; ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 4; i++) {
    const sx = -60 - i * 22, sy = 18 + i * 9 + Math.sin(t * 3 + i) * 4;
    ctx.beginPath(); ctx.arc(sx, sy, 2.4 - i * .3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
function drawGardenBubble(t) {
  if (!gardenOn || gardenBubblePopped) return;
  const g = gardenBubbleGeometry(t);
  const x = g.x, y = g.y;
  const hot = gardenPointerInside;
  const r = g.r * (hot ? 1.06 : 1);
  // soft glow halo — brighter once the pinch point is on the bubble
  ctx.save();
  const halo = ctx.createRadialGradient(x, y, r * .5, x, y, r * 1.9);
  halo.addColorStop(0, hot ? 'rgba(255,226,150,0.50)' : 'rgba(255,255,255,0.28)');
  halo.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, r * 1.9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  drawGlassBubble(x, y, r, 0);
  // a gentle pulsing ring to invite the pinch, solid + gold when aimed at
  ctx.save();
  ctx.strokeStyle = hot ? 'rgba(255,214,110,0.95)' : 'rgba(255,255,255,' + (.35 + .25 * Math.abs(Math.sin(t * 2.4))).toFixed(3) + ')';
  ctx.lineWidth = hot ? 3 : 2;
  if (!hot) { ctx.setLineDash([5, 9]); ctx.lineDashOffset = -t * 22; }
  ctx.beginPath(); ctx.arc(x, y, r + 12 + Math.sin(t * 2.4) * 3, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // progress arc shows how close thumb + index are to a full pinch
  if (hot && gardenPinchProgress > .02) {
    ctx.save();
    ctx.strokeStyle = '#ffd66e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.shadowColor = '#ffd66e'; ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(x, y, r + 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * gardenPinchProgress);
    ctx.stroke(); ctx.restore();
  }
}
function drawGarden(t) {
  if (!gardenOn) return;
  const beating = performance.now() < gardenBeatUntil;
  const beat = beating ? Math.sin(t * 16) * .5 + .5 : 0;
  // grown flowers (the expanding garden); bounce & brighten on the rhythm step
  gardenFlowers.forEach((f) => {
    const bounce = beating ? Math.abs(Math.sin(t * 11 + f.phase)) * f.r * .28 : 0;
    const x = f.x * width, y = f.y * height - bounce;
    ctx.save();
    if (f.temp) ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    if (beating) { ctx.shadowColor = f.color; ctx.shadowBlur = 10 + beat * 16; }
    // stem
    ctx.strokeStyle = 'rgba(74,132,82,0.75)'; ctx.lineWidth = Math.max(1.2, f.r * .12);
    ctx.beginPath(); ctx.moveTo(x, f.y * height); ctx.lineTo(x, y); ctx.stroke();
    drawFlower(x, y, f.r, f.color);
    ctx.restore();
  });
  // petals
  gardenPetals.forEach((p) => {
    ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * .5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
  // light sprites / twinkles
  gardenSparks.forEach((s) => {
    const a = Math.max(0, Math.min(1, s.life)) * (.45 + .55 * Math.abs(Math.sin(s.phase)));
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = '#fff6b0'; ctx.shadowColor = '#fff3a0'; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
}
// ---------- Night-sky theatre drawing ----------
// One continuous crescent outline: the lit rim of a disc, closed by the arc of
// the shadow disc that overlaps it. No second filled circle is drawn on top.
function traceCrescent(ctx, cx, cy, R, ox, oy, r) {
  const d = Math.hypot(ox, oy) || 1;
  const a = (d * d + R * R - r * r) / (2 * d);
  const theta = Math.atan2(oy, ox);
  const alpha = Math.acos(Math.max(-1, Math.min(1, a / R)));
  const s1 = theta + alpha, s2 = theta - alpha;
  const bx = cx + ox, by = cy + oy;
  const p1x = cx + R * Math.cos(s1), p1y = cy + R * Math.sin(s1);
  const p2x = cx + R * Math.cos(s2), p2y = cy + R * Math.sin(s2);
  const phi1 = Math.atan2(p1y - by, p1x - bx);
  const phi2 = Math.atan2(p2y - by, p2x - bx);
  ctx.moveTo(p1x, p1y);
  ctx.arc(cx, cy, R, s1, s2 + Math.PI * 2, false); // lit outer rim
  ctx.arc(bx, by, r, phi2, phi1, true);            // shadow-side cut
  ctx.closePath();
}
function drawNight(t) {
  if (!nightOn) return;
  // Dim stars wait to be woken by a blink; woken stars glow and twinkle.
  const nightPointerLive = nightOn && nightPhase === 'show' && nightStep === 0 && hasGaze;
  nightStars.forEach((s) => {
    const x = s.x * width, y = s.y * height;
    if (!s.lit) {
      // A dim star senses the approaching gaze: it brightens and swells before
      // a blink wakes it, so the eye-aim reads clearly.
      const near = nightPointerLive && Math.hypot(x - gazePointX, y - gazePointY) < 72;
      ctx.save();
      ctx.globalAlpha = near ? .62 + .18 * Math.abs(Math.sin(t * 6 + s.phase))
                             : .16 + .1 * Math.abs(Math.sin(t * 1.1 + s.phase));
      ctx.fillStyle = near ? '#fff3c0' : '#c8d6f0';
      ctx.beginPath(); ctx.arc(x, y, s.r * (near ? 1.15 : .7), 0, Math.PI * 2); ctx.fill();
      if (near) {
        ctx.strokeStyle = 'rgba(255,243,192,0.7)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(x, y, s.r * 2.2, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
      return;
    }
    const g = s.glow, tw = .78 + .22 * Math.sin(t * 2.3 + s.phase) * s.twinkle;
    ctx.save(); ctx.globalAlpha = g * tw;
    const halo = ctx.createRadialGradient(x, y, 0, x, y, s.r * 6);
    halo.addColorStop(0, 'rgba(255,255,240,0.95)');
    halo.addColorStop(.25, 'rgba(200,225,255,0.5)');
    halo.addColorStop(1, 'rgba(180,210,255,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, s.r * 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fffdf0'; ctx.beginPath(); ctx.arc(x, y, s.r * g, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,235,0.7)'; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - s.r * 3.5 * g, y); ctx.lineTo(x + s.r * 3.5 * g, y);
    ctx.moveTo(x, y - s.r * 3.5 * g); ctx.lineTo(x, y + s.r * 3.5 * g); ctx.stroke();
    ctx.restore();
  });
  // The moon rises from below the horizon once it is called.
  const mx = width * .80, my = height * nightMoonY;
  const mr = Math.max(26, Math.min(width, height) * .062);
  if (my < height * 1.05) {
    ctx.save();
    // Soft outer halo behind the moon.
    const halo = ctx.createRadialGradient(mx, my, mr * .4, mx, my, mr * 3.2);
    halo.addColorStop(0, 'rgba(255,248,214,0.5)');
    halo.addColorStop(.45, 'rgba(255,244,200,0.18)');
    halo.addColorStop(1, 'rgba(255,248,214,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(mx, my, mr * 3.2, 0, Math.PI * 2); ctx.fill();
    // True crescent: one closed path with a warm-lit gradient body, subtle
    // craters clipped to the lit face, and a bright inner rim.
    const ox = mr * .46, oy = -mr * .22, cutR = mr * .92;
    ctx.beginPath();
    traceCrescent(ctx, mx, my, mr, ox, oy, cutR);
    const body = ctx.createLinearGradient(mx - mr, my + mr * .7, mx + mr * .5, my - mr * .8);
    body.addColorStop(0, '#fffbe6');
    body.addColorStop(.55, '#fff3c8');
    body.addColorStop(1, '#ffe6a2');
    ctx.fillStyle = body;
    ctx.shadowColor = '#fff0b8'; ctx.shadowBlur = 26;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.save();
    ctx.clip();
    // A few soft craters on the lit face.
    const craters = [[-.62, .28, .10], [-.42, .46, .065], [-.34, .10, .055], [-.72, -.06, .045]];
    craters.forEach(([cxp, cyp, cr]) => {
      ctx.fillStyle = 'rgba(226,186,108,0.22)';
      ctx.beginPath(); ctx.arc(mx + mr * cxp, my + mr * cyp, mr * cr, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,252,235,0.7)'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    traceCrescent(ctx, mx, my, mr, ox, oy, cutR);
    ctx.stroke();
    ctx.restore();
    // Brow-call halo: an expanding luminous ring makes the moon's arrival clear.
    if (nightMoonGlow > .01) {
      ctx.save();
      const g = nightMoonGlow;
      const rr = mr * (1.3 + (1 - g) * 3.4);
      ctx.globalAlpha = Math.min(1, g * .8);
      ctx.strokeStyle = 'rgba(255,236,168,0.9)'; ctx.lineWidth = 2 + g * 3;
      ctx.shadowColor = '#ffe6a0'; ctx.shadowBlur = 22;
      ctx.beginPath(); ctx.arc(mx, my, rr, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = Math.min(1, g * .5);
      const bloom = ctx.createRadialGradient(mx, my, mr * .5, mx, my, mr * (2 + (1 - g) * 2));
      bloom.addColorStop(0, 'rgba(255,246,210,0.55)');
      bloom.addColorStop(1, 'rgba(255,246,210,0)');
      ctx.fillStyle = bloom; ctx.beginPath(); ctx.arc(mx, my, mr * (2 + (1 - g) * 2), 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  // Star trails: brighter, thicker ribbons so a smile visibly paints the sky.
  nightTrails.forEach((tr) => {
    if (tr.pts.length < 2) return;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // An under-stroke gives the ribbon body even at low alpha.
    ctx.globalAlpha = .32; ctx.strokeStyle = '#bfe4ff'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(tr.pts[0].x, tr.pts[0].y);
    for (let i = 1; i < tr.pts.length; i++) ctx.lineTo(tr.pts[i].x, tr.pts[i].y);
    ctx.stroke();
    for (let i = 1; i < tr.pts.length; i++) {
      const a = tr.pts[i - 1], b = tr.pts[i];
      const alpha = Math.min(a.life, b.life);
      if (alpha <= 0) continue;
      ctx.globalAlpha = Math.min(1, alpha * 1.25); ctx.strokeStyle = '#eaf6ff';
      ctx.lineWidth = 2.2 + alpha * 3.4;
      ctx.shadowColor = '#bfe4ff'; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    ctx.restore();
  });
  // Smile-start spark: an immediate burst under the brush point so the moment
  // the visitor smiles, something clearly happens before the trail builds up.
  if (nightTrailSpark > .01 && lastTrailPoint) {
    ctx.save();
    const g = nightTrailSpark;
    const sx = lastTrailPoint.x, sy = lastTrailPoint.y;
    const rr = 8 + (1 - g) * 46;
    const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, rr);
    halo.addColorStop(0, 'rgba(255,255,255,' + (g * .95).toFixed(3) + ')');
    halo.addColorStop(.4, 'rgba(190,230,255,' + (g * .5).toFixed(3) + ')');
    halo.addColorStop(1, 'rgba(190,230,255,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(sx, sy, rr, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(235,248,255,' + (g * .9).toFixed(3) + ')'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx - 12, sy); ctx.lineTo(sx + 12, sy);
    ctx.moveTo(sx, sy - 12); ctx.lineTo(sx, sy + 12);
    ctx.stroke();
    ctx.restore();
  }
  // Fireflies drift over the meadow, then gather at the open palm.
  nightFireflies.forEach((f) => {
    const x = f.x * width, y = f.y * height + Math.sin(t * f.speed + f.phase) * 5;
    const pulse = .4 + .6 * Math.abs(Math.sin(t * 2.1 + f.phase));
    ctx.save(); ctx.globalAlpha = pulse * (f.gather > .5 ? 1 : .85);
    const halo = ctx.createRadialGradient(x, y, 0, x, y, f.r * 7);
    halo.addColorStop(0, 'rgba(220,255,150,0.85)');
    halo.addColorStop(1, 'rgba(180,255,120,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, f.r * 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#eaffb0'; ctx.beginPath(); ctx.arc(x, y, f.r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
}
// Rain act: falling drops, the clumping storm clouds, the growing water pearl,
// expanding water rings, clearing sunbeams + rainbow, and wishing stars.
function drawRain(t) {
  if (!rainOn) return;
  const fade = rainSkyT;
  // Thunder trembles the whole scene with a fast decaying jitter.
  ctx.save();
  if (rainShake > .01) {
    const q = rainShake * rainShake * 9;
    ctx.translate((Math.random() - .5) * q, (Math.random() - .5) * q);
  }
  // Storm clouds spread across the sky; the clearing fades and thins them.
  const cloudFade = fade * (1 - rainClearT * .85);
  rainClouds.forEach((c) => {
    const dark = 1 - rainClearT * .6;
    const x = c.x * width, y = c.y * height + Math.sin(t * .4 + c.phase) * 5;
    const s = c.s;
    const r0 = Math.round(96 - 46 * (1 - dark)), g0 = Math.round(112 - 50 * (1 - dark)), b0 = Math.round(140 - 46 * (1 - dark));
    const r1 = Math.round(74 - 34 * (1 - dark)), g1 = Math.round(88 - 38 * (1 - dark)), b1 = Math.round(116 - 40 * (1 - dark));
    ctx.save(); ctx.globalAlpha = cloudFade * (.72 + .2 * dark);
    const grad = ctx.createRadialGradient(x, y, 2, x, y, 70 * s);
    grad.addColorStop(0, 'rgba(' + r0 + ',' + g0 + ',' + b0 + ',0.97)');
    grad.addColorStop(1, 'rgba(' + r0 + ',' + g0 + ',' + b0 + ',0)');
    ctx.fillStyle = grad; ctx.beginPath(); ctx.ellipse(x, y, 70 * s, 30 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(' + r1 + ',' + g1 + ',' + b1 + ',0.94)';
    [[-26,4,20],[0,-6,27],[26,4,21],[-10,10,18],[12,10,18]].forEach(([dx,dy,r]) => {
      ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  });
  // A churning dark core under the storm, gone once it clears.
  if (rainClearT < .5 && rainSkyT > .3) {
    const cx = width * .5, cy = height * .25 + Math.sin(t * .4) * 5;
    ctx.save(); ctx.globalAlpha = (1 - rainClearT) * rainSkyT * .55;
    const core = ctx.createRadialGradient(cx, cy, 8, cx, cy, 150);
    core.addColorStop(0, 'rgba(24,30,54,0.9)');
    core.addColorStop(.7, 'rgba(40,48,78,0.5)');
    core.addColorStop(1, 'rgba(40,48,78,0)');
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(cx, cy, 150, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Wind streaks sweeping horizontally during the gust.
  rainWindLines.forEach((w) => {
    const x = ((t * .55 + w.phase) % 1) * width * 1.3 - width * .15;
    ctx.save(); ctx.globalAlpha = Math.max(0, w.life) * rainWindT * .55;
    ctx.strokeStyle = 'rgba(232,244,255,0.9)'; ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, w.y * height); ctx.lineTo(x + w.len, w.y * height - 6); ctx.stroke();
    ctx.restore();
  });
  // Falling rain — fades in on the pour step, out on the clear step, and bends in the wind.
  const rainAlpha = fade * rainPour * (1 - rainClearT) * .85;
  if (rainAlpha > .01) {
    ctx.save(); ctx.strokeStyle = 'rgba(190,215,240,' + rainAlpha.toFixed(3) + ')'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
    rainDrops.forEach((d) => {
      const x = d.x * width + rainWindBend * (d.y + .1), y = d.y * height;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - rainWindBend * .12 - 2, y + 12 + d.r * 2); ctx.stroke();
    });
    ctx.restore();
  }
  // Water rings where drops land on the meadow.
  rainRipples.forEach((rp) => {
    ctx.save(); ctx.globalAlpha = Math.max(0, rp.life) * .7;
    ctx.strokeStyle = '#dff2ff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.r, rp.r * .5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  });
  // Lightning: bright white bolts with a blue glow, drawn while alive.
  rainBolts.forEach((b) => {
    if (b.pts.length < 2) return;
    ctx.save(); ctx.globalAlpha = Math.max(0, b.life); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // Outer glow.
    ctx.strokeStyle = 'rgba(150,190,255,0.55)'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(b.pts[0].x * width, b.pts[0].y * height);
    for (let i = 1; i < b.pts.length; i++) ctx.lineTo(b.pts[i].x * width, b.pts[i].y * height);
    ctx.stroke();
    // Hot core.
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.4;
    ctx.shadowColor = '#eaf4ff'; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.moveTo(b.pts[0].x * width, b.pts[0].y * height);
    for (let i = 1; i < b.pts.length; i++) ctx.lineTo(b.pts[i].x * width, b.pts[i].y * height);
    ctx.stroke();
    ctx.restore();
  });
  // Full-screen flash from the lightning strike.
  if (rainFlash > .01) {
    ctx.save(); ctx.globalAlpha = Math.min(.85, rainFlash * .7);
    ctx.fillStyle = '#dbe9ff'; ctx.fillRect(-40, -40, width + 80, height + 80);
    ctx.restore();
  }
  // Soft mist puffs drifting around the storm.
  rainMist.forEach((m) => {
    ctx.save(); ctx.globalAlpha = Math.max(0, m.life) * .4;
    const g = ctx.createRadialGradient(m.x, m.y, 2, m.x, m.y, m.r);
    g.addColorStop(0, 'rgba(205,218,238,0.8)');
    g.addColorStop(1, 'rgba(170,190,220,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
  // Light/spark points around the strike and the clearing.
  rainSparks.forEach((s) => {
    ctx.save(); ctx.globalAlpha = Math.max(0, s.life);
    const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 5);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(1, 'rgba(170,220,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
  // Clearing → warm sunbeams burst through the departing clouds.
  if (rainClearT > 0) {
    const sx = width * .82, sy = height * .16;
    ctx.save(); ctx.globalAlpha = Math.min(1, rainClearT) * .85;
    ctx.translate(sx, sy); ctx.rotate(t * .05);
    ctx.strokeStyle = 'rgba(255,246,200,0.8)'; ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 40, Math.sin(a) * 40);
      ctx.lineTo(Math.cos(a) * (120 + Math.sin(t * 2 + i) * 12), Math.sin(a) * (120 + Math.sin(t * 2 + i) * 12));
      ctx.stroke();
    }
    ctx.restore();
  }
  // Thunder glow: a bright cloud-to-cloud flash that lights up the whole
  // storm for a moment — the crossed-arm action now has an unmistakable answer.
  if (rainThunderGlow > .01) {
    const g = rainThunderGlow;
    ctx.save();
    const gx = width * .5, gy = height * .26;
    const halo = ctx.createRadialGradient(gx, gy, 0, gx, gy, width * .62);
    halo.addColorStop(0, 'rgba(226,236,255,' + (g * .55).toFixed(3) + ')');
    halo.addColorStop(.5, 'rgba(150,178,236,' + (g * .22).toFixed(3) + ')');
    halo.addColorStop(1, 'rgba(120,150,220,0)');
    ctx.fillStyle = halo; ctx.fillRect(-width * .1, -height * .1, width * 1.2, height * 1.2);
    // A short branching arc inside the clouds (not a ground strike — that is
    // step 4). Keeps the two actions visually distinct.
    ctx.strokeStyle = 'rgba(235,243,255,' + (g * .85).toFixed(3) + ')';
    ctx.lineWidth = 2 + g * 2.5; ctx.shadowColor = '#cfe0ff'; ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.moveTo(gx - width * .16, gy - 6);
    ctx.lineTo(gx - width * .06, gy + 12);
    ctx.lineTo(gx + width * .02, gy - 8);
    ctx.lineTo(gx + width * .13, gy + 14);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx + width * .02, gy - 8);
    ctx.lineTo(gx + width * .05, gy - 26);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore(); // end thunder-shake transform
}
function drawLandscape(t, p) {
  const horizon = height * .62;
  function hill(color, baseY, amplitude, frequency, offset) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-width * .1, height * 1.1);
    ctx.lineTo(-width * .1, baseY);
    for (let x = -width * .1; x <= width * 1.1 + 12; x += 12) {
      const y = baseY - Math.sin((x / width) * frequency * Math.PI + offset) * amplitude
        - Math.sin((x / width) * frequency * 2.3 * Math.PI + offset) * amplitude * .35;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width * 1.1, height * 1.1); ctx.closePath(); ctx.fill();
  }
  const ground = ctx.createLinearGradient(0, horizon, 0, height);
  ground.addColorStop(0, p.ground[0]); ground.addColorStop(1, p.ground[1]);
  ctx.fillStyle = ground; ctx.fillRect(-width * .1, horizon, width * 1.2, height * 1.2);
  hill(p.hill1, horizon + height * .015, height * .05, 3, .5);
  hill(p.hill2, horizon + height * .055, height * .035, 5, 2.1);

  const roadTop = height * .78, roadBottom = height * .92;
  ctx.fillStyle = '#b9b4a8'; ctx.fillRect(-width * .1, roadTop, width * 1.2, roadBottom - roadTop);
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fillRect(-width * .1, roadTop, width * 1.2, 2);
  ctx.fillRect(-width * .1, roadBottom - 2, width * 1.2, 2);
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
  ctx.setLineDash([26, 22]); ctx.lineDashOffset = -t * (40 + (effects.wind > 0 ? 150 : 0));
  ctx.beginPath(); ctx.moveTo(-width * .1, (roadTop + roadBottom) / 2);
  ctx.lineTo(width * 1.1, (roadTop + roadBottom) / 2); ctx.stroke(); ctx.restore();

  ctx.strokeStyle = 'rgba(74,132,82,0.55)'; ctx.lineWidth = 2;
  const windAmp = effects.wind > 0 ? 3 + Math.min(effects.wind, 2.2) * 6 : 3;
  grassBlades.forEach((g, i) => {
    const sway = Math.sin(t * (1.6 + effects.wind * 1.6) + i) * windAmp;
    const x = g.x * width, y = g.y * height;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sway, y - g.h * .6, x + sway * 2, y - g.h); ctx.stroke();
  });
  groundFlowers.forEach((f, i) => drawFlower(f.x * width, f.y * height + Math.sin(t * 1.2 + i) * 2, f.r, f.color));
}
function drawAmbient(t, p) {
  ctx.save();
  motes.forEach((m) => {
    const x = m.x * width + Math.sin(t * m.speed + m.phase) * 16;
    const y = m.y * height + Math.cos(t * m.speed * .7 + m.phase) * 12;
    if (p.dark > .18) {
      ctx.globalAlpha = p.dark * (.3 + .7 * Math.abs(Math.sin(t * 2 + m.phase)));
      ctx.fillStyle = '#fff6b0'; ctx.shadowColor = '#fff3a0'; ctx.shadowBlur = 8;
    } else {
      ctx.globalAlpha = .22 * (.4 + .6 * Math.abs(Math.sin(t + m.phase)));
      ctx.fillStyle = '#ffffff'; ctx.shadowBlur = 0;
    }
    ctx.beginPath(); ctx.arc(x, y, m.r, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}
function drawCar(eased) {
  if (!(camperImage.complete && camperImage.naturalWidth > 0)) return;
  const cw = Math.min(width * .46, 820);
  const ch = cw * camperImage.height / camperImage.width;
  const tx = (width - cw) / 2;
  const ty = height * .88 - ch;
  const x = -cw + (tx + cw) * eased;
  ctx.save();
  ctx.fillStyle = 'rgba(40,70,50,0.18)';
  ctx.beginPath(); ctx.ellipse(x + cw / 2, height * .885, cw * .44, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.drawImage(camperImage, x, ty, cw, ch);
  ctx.restore();
}
function drawGlassBubble(x, y, radius, index, plain = false) {
  const g = ctx.createRadialGradient(x - radius * .35, y - radius * .4, radius * .05, x, y, radius);
  g.addColorStop(0, 'rgba(255,255,255,0.6)'); g.addColorStop(.55, 'rgba(205,235,248,0.18)'); g.addColorStop(1, 'rgba(255,255,255,0.4)');
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.82)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.save(); ctx.strokeStyle = 'hsla(' + (index * 28 + 190) + ',90%,80%,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, radius * .82, Math.PI * 1.05, Math.PI * 1.65); ctx.stroke(); ctx.restore();
  ctx.beginPath(); ctx.arc(x - radius * .3, y - radius * .35, radius * .13, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill();
  ctx.beginPath(); ctx.arc(x + radius * .34, y + radius * .28, radius * .06, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill();
  if (!plain) {
    ctx.save(); ctx.font = '700 ' + Math.max(9, Math.min(13, radius * .34)) + 'px Inter, Arial, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(22,36,44,0.42)';
    ctx.fillText(pad(index + 1), x, y + radius * .12); ctx.restore();
  }
}
function drawGardenAmbientBubbles(t) {
  if (!gardenOn) return;
  GARDEN_AMBIENT_BUBBLES.forEach((b, i) => {
    const x = width * b.x + Math.sin(t * b.speed * .6 + b.phase) * 14;
    const y = height * b.y + Math.sin(t * b.speed + b.phase) * 20;
    const r = b.radius * bubbleScale() * (1 + Math.sin(t * 1.5 + i) * .05);
    ctx.save(); ctx.globalAlpha = .82;
    drawGlassBubble(x, y, r, i + 2, true);
    ctx.restore();
  });
}
function drawBubbles(t) {
  testBubbles.forEach((b, i) => {
    if (brokenBubbleIndices.has(i)) return;
    const x = width * b.x, y = bubbleY(b, i);
    const targeted = i === pointingBubbleIndex || i === gazeBubbleIndex;
    const radius = bubbleRadius(b) * (targeted ? browBoost : 1);
    if (targeted) {
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, radius + 8 + Math.sin(t * 5) * 2, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.5;
      ctx.setLineDash([7, 7]); ctx.lineDashOffset = -t * 24;
      ctx.beginPath(); ctx.arc(x, y, radius + 17 + Math.sin(t * 4) * 3, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    drawGlassBubble(x, y, radius, i);
  });
}
function drawBurstParticles() {
  burstParticles.forEach((q) => {
    ctx.save(); ctx.globalAlpha = Math.max(0, q.opacity);
    const g = ctx.createRadialGradient(q.x - q.radius * .3, q.y - q.radius * .3, 0, q.x, q.y, q.radius);
    g.addColorStop(0, '#ffffff'); g.addColorStop(.6, q.color); g.addColorStop(1, 'rgba(255,255,255,0.1)');
    ctx.beginPath(); ctx.arc(q.x, q.y, q.radius, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill(); ctx.restore();
  });
}
function drawHeart(x, y, s, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(s / 12, s / 12);
  ctx.fillStyle = '#ff8fa3'; ctx.beginPath();
  ctx.moveTo(0, 4); ctx.bezierCurveTo(-12, -5, -7, -14, 0, -8);
  ctx.bezierCurveTo(7, -14, 12, -5, 0, 4); ctx.fill(); ctx.restore();
}
function drawDessert(x, y, s, kind, color, rot, alpha) {
  ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(x, y); ctx.rotate(rot);
  // soft shadow
  ctx.fillStyle = 'rgba(60,50,40,0.14)';
  ctx.beginPath(); ctx.ellipse(0, s * .5, s * .7, s * .16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = Math.max(1.5, s * .07); ctx.lineJoin = 'round';
  if (kind === 'donut') {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(0, 0, s * .72, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(0, 0, s * .26, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.85)';
    ctx.beginPath(); ctx.arc(0, 0, s * .55, Math.PI * .15, Math.PI * 1.35); ctx.stroke();
    const spr = ['#ff6b81', '#6ec7c0', '#f4d35e', '#8b72c6'];
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = spr[i % spr.length]; ctx.lineWidth = Math.max(1, s * .06);
      const a = i / 5 * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * s * .4, Math.sin(a) * s * .4);
      ctx.lineTo(Math.cos(a) * s * .56, Math.sin(a) * s * .56); ctx.stroke();
    }
  } else if (kind === 'icecream') {
    ctx.fillStyle = '#d9a86c';
    ctx.beginPath(); ctx.moveTo(-s * .5, -s * .1); ctx.lineTo(s * .5, -s * .1); ctx.lineTo(0, s * .78); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,80,40,.35)'; ctx.lineWidth = 1;
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * s * .22 - s * .05, 0); ctx.lineTo(i * s * .22 + s * .18, s * .42); ctx.stroke(); }
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(-s * .24, -s * .3, s * .42, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * .24, -s * .3, s * .42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff6b81'; ctx.beginPath(); ctx.arc(0, -s * .7, s * .14, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'cookie') {
    ctx.fillStyle = '#e3b169';
    ctx.beginPath(); ctx.arc(0, 0, s * .62, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6b4630';
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; ctx.beginPath(); ctx.arc(Math.cos(a) * s * .34, Math.sin(a) * s * .34, s * .09, 0, Math.PI * 2); ctx.fill(); }
  } else { // cake / cupcake
    ctx.fillStyle = color;
    ctx.beginPath();
    if (kind === 'cake') ctx.rect(-s * .6, -s * .25, s * 1.2, s * .85);
    else { ctx.moveTo(-s * .5, -s * .2); ctx.lineTo(s * .5, -s * .2); ctx.lineTo(s * .34, s * .62); ctx.lineTo(-s * .34, s * .62); ctx.closePath(); }
    ctx.fill();
    ctx.fillStyle = '#fff4f6';
    ctx.beginPath(); ctx.ellipse(0, -s * .25, s * .64, s * .24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff6b81'; ctx.beginPath(); ctx.arc(0, -s * .5, s * .16, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-s * .18, s * .2); ctx.lineTo(s * .18, s * .2); ctx.stroke();
  }
  ctx.restore();
}
function drawEffects(t) {
  if (effects.wind > 0) {
    ctx.save(); ctx.globalAlpha = Math.min(1, effects.wind) * .82;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    for (let i = 0; i < 30; i++) {
      const y = ((i * 67) % 100) / 100 * height;
      const x = ((t * 320 + i * 190) % (width + 320)) - 170;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 70 + (i % 3) * 20, y); ctx.stroke();
    }
    ctx.restore();
  }
  if (effects.rain > 0) {
    ctx.save(); ctx.globalAlpha = Math.min(1, effects.rain) * .5;
    ctx.strokeStyle = '#dceaf2'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 90; i++) {
      const x = ((i * 97 + t * 140) % (width + 60)) - 30;
      const y = ((i * 53 + t * 480) % (height + 80)) - 40;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 18); ctx.stroke();
    }
    ctx.restore();
  }
  if (effects.sunburst > 0) {
    const sx = width * .82, sy = height * .16;
    ctx.save(); ctx.globalAlpha = Math.min(1, effects.sunburst) * .3;
    const g = ctx.createRadialGradient(sx, sy, 20, sx, sy, Math.max(width, height) * .8);
    g.addColorStop(0, 'rgba(255,226,150,.95)'); g.addColorStop(1, 'rgba(255,226,150,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = 'rgba(255,246,200,.5)'; ctx.lineWidth = 3;
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2 + t * .05;
      ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * 60, sy + Math.sin(a) * 60);
      ctx.lineTo(sx + Math.cos(a) * Math.max(width, height), sy + Math.sin(a) * Math.max(width, height)); ctx.stroke();
    }
    ctx.restore();
  }
  if (effects.spotlight) {
    const idx = effects.spotlight.index;
    if (idx >= 0 && idx < testBubbles.length) {
      const x = width * testBubbles[idx].x, y = bubbleY(testBubbles[idx], idx);
      ctx.save(); ctx.globalAlpha = Math.min(1, effects.spotlight.life) * .4;
      const g = ctx.createLinearGradient(x, 0, x, y);
      g.addColorStop(0, 'rgba(255,246,190,.85)'); g.addColorStop(1, 'rgba(255,246,190,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, -20); ctx.lineTo(x - 60, y); ctx.lineTo(x + 60, y); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }
  if (effects.rainbow > 0) {
    const cx = width * .5, cy = height * .76;
    const outer = Math.min(width, height) * .36;
    const colors = ['#ff8a8a', '#ffc46b', '#ffe97a', '#9ee6a8', '#8fd3f4', '#a9a6f2', '#e0a6ee'];
    ctx.save(); ctx.globalAlpha = Math.min(1, effects.rainbow) * .78;
    ctx.lineWidth = Math.max(8, outer * .045);
    colors.forEach((color, i) => {
      ctx.strokeStyle = color; ctx.beginPath();
      ctx.arc(cx, cy, outer - i * ctx.lineWidth * .95, Math.PI, Math.PI * 2); ctx.stroke();
    });
    ctx.restore();
  }
  effects.blooms.forEach((f) => drawFlower(f.x * width, f.y * height, f.r * f.growth, f.color));
  effects.desserts.forEach((d) => drawDessert(d.x * width, d.y * height, d.size, d.kind, d.color, d.rot, Math.min(1, d.life * 1.6)));
  effects.hearts.forEach((h) => drawHeart(h.x, h.y, h.s, Math.max(0, h.life)));
  effects.confetti.forEach((p) => {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.globalAlpha = Math.min(1, p.life); ctx.fillStyle = p.color;
    ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .6); ctx.restore();
  });
  effects.ripples.forEach((r) => {
    ctx.save(); ctx.strokeStyle = '#ffffff'; ctx.globalAlpha = Math.max(0, r.life) * .85; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = Math.max(0, r.life) * .45; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r * .6, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  });
  if (effects.flash > 0) {
    ctx.save(); ctx.globalAlpha = Math.min(1, effects.flash) * .55;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, width, height); ctx.restore();
  }
}
function drawReticle(t) {
  if (isEnding) return;
  const gardenAim = gardenOn && gardenPhase === 'show' && gardenStep === 0 && !gardenBubblePopped;
  // Acts 2 and 3 have no fingertip aiming: act 2 is whole-body, act 3 is face +
  // gaze. In act 3 the reticle follows the gaze point (showGaze below), which
  // is exactly the "where you look" cursor the expression steps need.
  const nightAim = false;
  const rainAim = false;
  // Only the hero-bubble step pins the reticle to the authoritative aim point.
  const fingertipAim = false;
  const handAim = fingertipAim
    ? (hasHandPointer && performance.now() - lastHandAimAt < 500)
    : (handAimActive && hasHandPointer && performance.now() - lastHandAimAt < 500);
  const showGaze = hasGaze || isMouseActive();
  if (!handAim && !showGaze) return;
  const rx = (gardenAim || nightAim || rainAim) ? aimX : (handAim ? handPointerX : gazePointX);
  const ry = (gardenAim || nightAim || rainAim) ? aimY : (handAim ? handPointerY : gazePointY);
  const hot = gardenAim && gardenPointerInside;
  ctx.save();
  ctx.strokeStyle = hot ? 'rgba(255,214,110,1)' : (handAim ? 'rgba(255,214,110,0.95)' : 'rgba(255,255,255,0.9)');
  ctx.lineWidth = handAim || hot ? 2 : 1.5;
  ctx.beginPath(); ctx.arc(rx, ry, 14 + Math.sin(t * 5) * 2, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(rx - 24, ry); ctx.lineTo(rx - 17, ry);
  ctx.moveTo(rx + 17, ry); ctx.lineTo(rx + 24, ry);
  ctx.moveTo(rx, ry - 24); ctx.lineTo(rx, ry - 17);
  ctx.moveTo(rx, ry + 17); ctx.lineTo(rx, ry + 24);
  ctx.stroke();
  if (handAim) { ctx.fillStyle = 'rgba(255,214,110,0.95)'; ctx.beginPath(); ctx.arc(rx, ry, 2.5, 0, Math.PI * 2); ctx.fill(); }
  if (gardenAim && gardenPinchProgress > .02) {
    ctx.strokeStyle = hot ? '#ffd66e' : 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(rx, ry, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * gardenPinchProgress);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- Landmark mirror ----------
const HAND_LINKS = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
const POSE_LINKS = [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[24,26],[25,27],[26,28]];
function drawMirror(t) {
  mctx.clearRect(0, 0, 160, 104);
  mctx.fillStyle = 'rgba(255,255,255,.04)'; mctx.fillRect(0, 0, 160, 104);
  mctx.strokeStyle = 'rgba(140,170,180,.14)'; mctx.lineWidth = .5;
  for (let x = 20; x < 160; x += 20) { mctx.beginPath(); mctx.moveTo(x, 0); mctx.lineTo(x, 104); mctx.stroke(); }
  for (let y = 20; y < 104; y += 20) { mctx.beginPath(); mctx.moveTo(0, y); mctx.lineTo(160, y); mctx.stroke(); }

  let shown = false;
  if (mirrorFace) {
    mctx.fillStyle = 'rgba(139,114,198,.55)';
    for (let i = 0; i < mirrorFace.length; i += 10) {
      mctx.beginPath(); mctx.arc((1 - mirrorFace[i].x) * 160, mirrorFace[i].y * 104, .7, 0, Math.PI * 2); mctx.fill();
    }
    shown = true;
  }
  if (mirrorPose) {
    mctx.strokeStyle = '#d8a13f'; mctx.lineWidth = 1.3;
    POSE_LINKS.forEach(([a, b]) => {
      mctx.beginPath(); mctx.moveTo((1 - mirrorPose[a].x) * 160, mirrorPose[a].y * 104);
      mctx.lineTo((1 - mirrorPose[b].x) * 160, mirrorPose[b].y * 104); mctx.stroke();
    });
    shown = true;
  }
  if (mirrorHand) {
    mctx.strokeStyle = '#2f9d96'; mctx.lineWidth = 1.4;
    HAND_LINKS.forEach(([a, b]) => {
      mctx.beginPath(); mctx.moveTo((1 - mirrorHand[a].x) * 160, mirrorHand[a].y * 104);
      mctx.lineTo((1 - mirrorHand[b].x) * 160, mirrorHand[b].y * 104); mctx.stroke();
    });
    mctx.fillStyle = '#e8745c';
    mctx.beginPath(); mctx.arc((1 - mirrorHand[8].x) * 160, mirrorHand[8].y * 104, 2.4, 0, Math.PI * 2); mctx.fill();
    shown = true;
  }
  if (!shown) {
    mctx.strokeStyle = 'rgba(140,170,180,.5)'; mctx.lineWidth = 1;
    const r = 12 + Math.sin(t * 2) * 3;
    mctx.beginPath(); mctx.arc(80, 52, r, t, t + Math.PI * 1.2); mctx.stroke();
    mctx.beginPath(); mctx.arc(80, 52, r * .6, -t, -t + Math.PI * 1.2); mctx.stroke();
  }
}

// Interface theme follows scene brightness with hysteresis
let nightTheme = false;
function updateTheme(dark) {
  if (!nightTheme && dark > .3) nightTheme = true;
  else if (nightTheme && dark < .2) nightTheme = false;
  document.body.classList.toggle('night', nightTheme);
}

function draw() {
  const now = nowSec();
  if (lastFrameTime === 0) lastFrameTime = now;
  let dt = Math.min(now - lastFrameTime, .05);
  lastFrameTime = now;
  const timeScale = effects.slowmo > 0 ? .4 : 1;
  animTime += dt * timeScale;
  updateEffects(dt); updateBurstParticles(dt); updateSceneDt(dt); updateActVeil(dt); updateStepGap(dt); updateGarden(dt); rainUpdate(dt); nightUpdate(dt);
  const pal = scenePalette();
  updateTheme(pal.dark);
  camperProgress = Math.min(camperProgress + dt / camperDriveDuration, 1);
  if (isEnding) endingProgress = Math.min(endingProgress + dt / 2.5, 1);
  const eased = camperProgress * camperProgress * (3 - 2 * camperProgress);

  ctx.clearRect(0, 0, width, height);
  ctx.save();
  // All three acts are fixed, calm compositions: body lean / pan must never
  // rock the whole frame. Act 2 is driven by seated BODY motion, so poseLean
  // swings continuously — without this lock the entire sky would wobble.
  // Camera moves stay only in the free-atlas mode (no act running).
  const cam = (gardenOn || rainOn || nightOn) ? 0 : 1;
  const tilt = (poseLean * .02 + effects.tilt) * cam;
  const zoom = 1 + effects.zoom * .06 * cam;
  ctx.translate(width / 2 + effects.pan * 26 * Math.sin(animTime * 2) * cam, height / 2);
  ctx.rotate(tilt); ctx.scale(zoom, zoom); ctx.translate(-width / 2, -height / 2);
  drawSky(animTime, pal); drawBirds(animTime, pal); drawClouds(animTime, pal);
  drawGardenCloud(animTime);
  drawLandscape(animTime, pal); drawAmbient(animTime, pal);
  if (pal.dark > 0) { ctx.fillStyle = 'rgba(8,14,38,' + (pal.dark * .36).toFixed(3) + ')'; ctx.fillRect(-width * .1, -height * .1, width * 1.2, height * 1.2); }
  // On departure only the camper moves. Act art (e.g. the finished night sky)
  // stays anchored, so the world the visitor built remains on screen.
  ctx.save();
  ctx.translate(width * 1.5 * endingProgress, 0);
  drawCar(eased);
  ctx.restore();
  // Strict act isolation: each act's art is drawn only while that act is live.
  // This is the second half of the veil hand-off — even though the flags are
  // torn down at the closed point, we gate the draw calls as well so no frame
  // can ever show two acts' elements (white cloud + storm cloud, etc.) at once.
  if (gardenOn) { drawGardenAmbientBubbles(animTime); drawGardenBubble(animTime); drawGarden(animTime); }
  else if (!rainOn && !nightOn) drawBubbles(animTime);
  if (rainOn) drawRain(animTime);
  if (nightOn) drawNight(animTime);
  drawBurstParticles(); drawEffects(animTime);
  ctx.restore();

  // Act-transition veil: painted last, over the whole scene, so the tear-down
  // and re-seed of act elements happens while the frame is fully covered.
  if (actVeil > .001) {
    ctx.save();
    ctx.fillStyle = 'rgba(9,14,30,' + actVeil.toFixed(3) + ')';
    ctx.fillRect(-40, -40, width + 80, height + 80);
    ctx.restore();
  }
  drawReticle(animTime);
  drawMirror(now);
  if (activeMove && now - activeMoveAt > 1400) {
    document.querySelectorAll('.move-card.active').forEach((n) => n.classList.remove('active'));
    document.querySelectorAll('.deck-group.lit').forEach((n) => n.classList.remove('lit'));
    activeMove = null;
  }
  if (endingProgress > .55 && !hasFinished) {
    ctx.save(); ctx.globalAlpha = Math.min(1, (endingProgress - .55) * 2.4);
    ctx.fillStyle = '#ffffff'; ctx.font = '400 ' + Math.max(22, Math.min(width, height) * .042) + 'px Georgia, serif';
    ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 18;
    ctx.fillText(t('canvasEnding'), width / 2, height * .3); ctx.restore();
  }
  requestAnimationFrame(draw);
}

// ---------- Language ----------
function applyLanguage() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach((node) => { node.textContent = t(node.getAttribute('data-i18n')); });
  refreshStatuses();
  ui.source.textContent = renderSource(lastSourceText);
  updateSceneLabel(); updateControlsLabels();
  if (lastMessageIndex >= 0) {
    const m = bubbleMessages[lastMessageIndex];
    ui.messageTitle.textContent = lang === 'en' ? m.title.en : m.title.zh;
    ui.messageDescription.textContent = lang === 'en' ? m.description.en : m.description.zh;
  }
  renderDeck();
  if (activeMove) highlightMove(activeMove);
  if (stepGated()) showStepSettled(stepGapAct, stepGapIdx, stepGapTotal);
  else if (gardenOn) renderGarden();
}
ui.langBtn.addEventListener('click', () => {
  lang = lang === 'en' ? 'zh' : 'en';
  localStorage.setItem('wander-lang', lang);
  applyLanguage();
});

// ---------- Opening / closing / restart ----------
function resetJourney() {
  resetActVeil(); // clear any in-flight act transition before starting over
  brokenBubbleIndices.clear(); burstParticles = []; isBursting = false;
  effects.confetti = []; effects.ripples = []; effects.blooms = []; effects.hearts = []; effects.desserts = [];
  effects.wind = effects.rainbow = effects.bounce = effects.rain = effects.sunburst = effects.flash = effects.slowmo = effects.tilt = effects.zoom = effects.pan = 0;
  effects.spotlight = null;
  interactionIndex = 0; currentAudioIndex = 0; camperProgress = 0; endingProgress = 0;
  isEnding = false; hasFinished = false;
  waveCount = 0; handDirection = 0; lastHandX = null; marchDir = 0; marchCount = 0;
  hipBaseline = null; jumpArmed = true;
  pointingBubbleIndex = -1; gazeBubbleIndex = -1; announcedGazeIndex = -1; selectedBubbleIndex = -1;
  gazeDwellIndex = -1; gazeDwellFired = false; lastBlinkAt = 0; wasOpenHand = false;
  resetStability();
  if (bgOn && Sound.ready) { try { bgAudio.play().catch(() => {}); } catch (e) { /* ignore */ } Sound.setMood(sceneTarget); }
  ui.message.classList.remove('show'); lastMessageIndex = -1;
  ui.outro.classList.add('hidden');
  endingProgress = 0;
  gardenOn = false; gardenPhase = 'idle'; gardenStep = 0; gardenBubblePopped = false;
  gardenFlowers = []; gardenPetals = []; gardenSparks = []; gardenCloudX = null; gardenBeatUntil = 0;
  ui.garden.classList.add('hidden');
  updateProgress();
  perform('restart');
  // Single scene: restart always drives the camper back in and begins anew.
  startGarden();
}
ui.enterBtn.addEventListener('click', () => {
  Sound.init();
  if (Sound.ctx && Sound.ctx.state === 'suspended') Sound.ctx.resume();
  ui.intro.classList.add('hidden');
  setMusic(true);
  startGarden();
});
ui.replayBtn.addEventListener('click', resetJourney);
ui.resetBtn.addEventListener('click', resetJourney);
window.addEventListener('resize', resizeCanvas);

resizeCanvas();
applyLanguage();
updateProgress();
setStatus('hand', 'Idle', false);
setStatus('body', 'Idle', false);
setStatus('eye', 'Idle', false);
setStatus('face', 'Idle', false);
draw();
// The garden is the only scene; it begins when the visitor enters or presses
// restart. ?garden=1 is kept as an alias that skips straight to it.
const _deep = new URLSearchParams(location.search);
if (_deep.get('garden') === '1') {
  ui.intro.classList.add('hidden');
  setMusic(true);
  startGarden();
}
// ?rain=1 opens the shower act directly — handy for preview and QA.
// Use the same tear-down as the live hand-off so act 1 never leaks into it.
if (_deep.get('rain') === '1') {
  ui.intro.classList.add('hidden');
  setMusic(true);
  startGarden();
  enterRainAct();
}
// ?night=1 opens the third act directly — handy for preview and QA.
if (_deep.get('night') === '1') {
  ui.intro.classList.add('hidden');
  setMusic(true);
  startGarden();
  enterNightAct();
}
console.log('Wander gesture atlas initialized');
