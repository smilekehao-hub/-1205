/**
 * 《看希特勒在無盡的癲狂中走向毀滅》— CASEL 五大核心素養情緒分析測驗
 * 純 JavaScript + p5.js
 * - 已自動連結指定的 Google 試算表 CSV 題庫
 * - 背景音樂 Hans Zimmer - Attack - PeruvianHao 從頭 (0:00) 播放並無縫循環
 * - 選項作答後觸發電影底片與二戰戰場過場動畫
 */

const DEFAULT_SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSdLv_MRM4Z8PRQYHqsBksMjctgNq76BggMUuNXFkBV0DY-ZB3uPGIALuATEqYvzO5qxPFDj3xYu3g5/pub?output=csv";

// 內建 15 題完整題庫（CASEL 五大核心素養 × 不列顛空戰 & 電影《帝國毀滅》）
const FALLBACK_QUESTIONS = [
  {
    category: "自我覺察",
    question: "【不列顛空戰】柏林遭英軍夜襲，你感到極度受辱與憤怒。此時你會如何面對這股情緒？",
    options: [
      { text: "承認自己被激怒，但強迫自己冷靜，將情緒與軍事決策分開。", score: 0 },
      { text: "雖然心裡火大，但先找幕僚討論這股怒氣是否會影響判斷。", score: 1 },
      { text: "怒火中燒！立刻把這種屈辱感轉化為報復行動，誰勸阻就是懦夫。", score: 2 }
    ]
  },
  {
    category: "自我覺察",
    question: "【帝國毀滅】在柏林地堡中，當你發現前線部隊根本無法執行你的反攻命令時，你的第一反應是？",
    options: [
      { text: "認清現實的無力感，接受失敗正在發生，並思考如何減少傷亡。", score: 0 },
      { text: "感到極度焦慮與失落，但仍試圖在混亂中尋找合理的解釋。", score: 1 },
      { text: "拒絕承認自己判斷錯誤，認定全天下都在背叛、欺騙自己。", score: 2 }
    ]
  },
  {
    category: "自我覺察",
    question: "當你在團隊合作中被指出「計畫有重大盲點」時，你內心最真實的想法是什麼？",
    options: [
      { text: "雖然有點尷尬，但感謝對方提醒，立刻檢視自己的思考盲區。", score: 0 },
      { text: "表面上點頭，心裡卻覺得對方只是在針對我、不懂我的苦心。", score: 1 },
      { text: "暴跳如雷，認為質疑我的人都是別有用心、試圖摧毀我的敵人。", score: 2 }
    ]
  },
  {
    category: "自我管理",
    question: "【不列顛空戰】原本攻擊英國雷達站與機場已快成功，但因倫敦反擊讓你不爽，你會怎麼做？",
    options: [
      { text: "咬牙忍住報復衝動，堅持原本最理性的戰略目標直到徹底勝利。", score: 0 },
      { text: "撥出少部分兵力象徵性回擊，但主力仍維持原本的作戰計畫。", score: 1 },
      { text: "立刻推翻所有原定計畫，下令把所有炸彈傾瀉在倫敦市區報復！", score: 2 }
    ]
  },
  {
    category: "自我管理",
    question: "【帝國毀滅】地圖室會議上，將領回報施泰納（Steiner）的部隊因兵力不足沒有發動進攻，你會？",
    options: [
      { text: "深呼吸壓下絕望感，冷靜詢問目前剩餘兵力並重新調整防線。", score: 0 },
      { text: "氣得拍桌子大罵一頓，發洩完情緒後再勉強討論下一步怎麼辦。", score: 1 },
      { text: "當場情緒徹底崩潰，拔掉眼鏡瘋狂咆哮半小時，詛咒所有人去死。", score: 2 }
    ]
  },
  {
    category: "自我管理",
    question: "面對重大考試或專案死線前夕，進度嚴重落後且壓力爆表時，你的行為模式是？",
    options: [
      { text: "列出優先順序表，深呼吸穩定心神，一步一步完成最關鍵的部分。", score: 0 },
      { text: "焦躁地滑手機逃避現實，直到最後一刻才熬夜亂寫一通。", score: 1 },
      { text: "遷怒身邊關心你的人，把資料全摔在地上，宣布徹底放棄擺爛。", score: 2 }
    ]
  },
  {
    category: "社會覺察",
    question: "【不列顛空戰】你認為「無差別大轟炸倫敦平民區」會對英國社會產生什麼影響？",
    options: [
      { text: "平民受苦只會激起同仇敵愾的憤怒，反而讓敵國更加團結抵抗。", score: 0 },
      { text: "可能會造成短期恐慌，但不確定是否真的能讓對方政府屈服。", score: 1 },
      { text: "這些軟弱的平民只要看到城市燃燒就會嚇破膽，馬上跪地投降！", score: 2 }
    ]
  },
  {
    category: "社會覺察",
    question: "【帝國毀滅】柏林市民在砲火中無家可歸，幕僚請求讓平民撤離戰區，你的態度是？",
    options: [
      { text: "立刻開闢安全走廊疏散老弱婦孺，保護無辜生命是最高原則。", score: 0 },
      { text: "覺得疏散會影響軍隊調度，但勉強同意讓部分醫院與兒童先撤。", score: 1 },
      { text: "冷酷拒絕！認為如果人民連這場仗都打不贏，那就活該全部滅亡。", score: 2 }
    ]
  },
  {
    category: "社會覺察",
    question: "在團體討論中，有位背景與你完全不同的組員提出反對意見，你通常如何解讀？",
    options: [
      { text: "試著站在對方的成長背景與立場思考，理解他為什麼會有這層顧慮。", score: 0 },
      { text: "覺得他的想法很奇怪，懶得花時間理解，直接跳過他的發言。", score: 1 },
      { text: "認為他完全沒有資格發表意見，直接貼上「無知、拖後腿」的標籤。", score: 2 }
    ]
  },
  {
    category: "人際技巧",
    question: "【不列顛空戰】空軍將領建議不要放棄攻擊英國雷達站，但這與你的直覺相左，你會如何溝通？",
    options: [
      { text: "召開軍事會議，仔細聆聽前線將領的數據分析後再共同拍板。", score: 0 },
      { text: "聽完報告但心裡已有定見，敷衍幾句後還是照自己的意思下令。", score: 1 },
      { text: "怒斥將領膽小怕事，規定從今以後誰再敢唱反調就直接撤職槍斃。", score: 2 }
    ]
  },
  {
    category: "人際技巧",
    question: "【帝國毀滅】親信部下在最後關頭向你坦白「戰爭已經輸了」，並勸你為自己做打算，你會？",
    options: [
      { text: "感謝他的忠誠與誠實，平和地與他道別，並允許部下各自尋求生路。", score: 0 },
      { text: "雖然不想聽，但保持沉默，默許他離開地堡去處理自己的事務。", score: 1 },
      { text: "視他為背叛者，哪怕對方多年來忠心耿耿，也立刻下令將他處決。", score: 2 }
    ]
  },
  {
    category: "人際技巧",
    question: "當團隊意見陷入嚴重分歧、氣氛僵持不下時，你在群體中通常扮演什麼角色？",
    options: [
      { text: "擔任傾聽者與橋樑，整理雙方訴求，引導大家聚焦在共同目標上。", score: 0 },
      { text: "保持沉默不表態，等大家吵完之後再看哪邊人多就跟著走。", score: 1 },
      { text: "強勢主導全場，要求所有人必須無條件服從我的決定，不准有異議。", score: 2 }
    ]
  },
  {
    category: "負責任的決策",
    question: "【不列顛空戰】在尚未取得英吉利海峽制空權的情況下，你會批准強行登陸或轉向轟炸城市嗎？",
    options: [
      { text: "絕對不行，在前提條件未達成前盲目行動，只會導致全軍覆沒。", score: 0 },
      { text: "雖然知道風險很高，但為了面子與政治宣傳，決定賭一把試試看。", score: 1 },
      { text: "管他什麼制空權與後勤補給，只要靠意志力與恐嚇就能碾壓一切！", score: 2 }
    ]
  },
  {
    category: "負責任的決策",
    question: "【帝國毀滅】戰敗已成定局，你下達了摧毀德國所有民生基礎設施的「尼祿法令（焦土政策）」，這代表？",
    options: [
      { text: "這是極度不負責任的毀滅行為，只會讓無辜百姓在戰後陷入絕境。", score: 0 },
      { text: "雖然知道對百姓很殘忍，但為了不讓資源落入敵手，似乎不得不做。", score: 1 },
      { text: "既然我的帝國要毀滅了，那整個國家與人民也沒有存在的必要，一起陪葬！", score: 2 }
    ]
  },
  {
    category: "負責任的決策",
    question: "當你做了一個決定，事後卻發現造成了嚴重的負面後果，你會如何處理？",
    options: [
      { text: "坦然承擔全部責任，向受影響的人道歉，並全力提出補救方案。", score: 0 },
      { text: "承認自己有一點疏忽，但同時強調大環境與其他人的問題也不小。", score: 1 },
      { text: "徹底推卸責任，把所有過錯全推給執行者，宣稱「都是他們背叛了我」。", score: 2 }
    ]
  }
];

let gameState = "COVER"; // COVER, QUIZ, CUTSCENE, RESULT
let questions = [];
let currentIndex = 0;
let dataSourceStatus = "正在自動載入題庫...";

let scores = { "自我覺察": 0, "自我管理": 0, "社會覺察": 0, "人際技巧": 0, "負責任的決策": 0 };
let maxScores = { "自我覺察": 6, "自我管理": 6, "社會覺察": 6, "人際技巧": 6, "負責任的決策": 6 };

let startBtnRect = {};
let audioBtnRect = {};
let optionRects = [];
let aiBtnRect = {};
let retryBtnRect = {};

let embers = [];
let flashAlpha = 0;

// ==========================================
// 背景音樂 Hans Zimmer - Attack - PeruvianHao (從頭播放並自動循環)
// ==========================================
let isAudioEnabled = true;
let isBgmStarted = false;
let audioCtx = null;
let fallbackDrumTimer = null;

function startAttackBGM() {
  if (!isAudioEnabled) return;
  const bgm = document.getElementById("bgm-attack");
  if (bgm) {
    bgm.loop = true;
    bgm.volume = 0.65;
    bgm.play().then(() => {
      isBgmStarted = true;
    }).catch((err) => {
      console.warn("外部音訊載入失敗或格式不符，啟動內建戰場氛圍音效：", err);
      startFallbackWarAmbience();
    });
  } else {
    startFallbackWarAmbience();
  }
}

function toggleAudio() {
  isAudioEnabled = !isAudioEnabled;
  const bgm = document.getElementById("bgm-attack");
  if (!isAudioEnabled) {
    if (bgm) bgm.pause();
    if (fallbackDrumTimer) {
      clearInterval(fallbackDrumTimer);
      fallbackDrumTimer = null;
    }
  } else {
    startAttackBGM();
  }
}

// 備援二戰戰場軍鼓節奏
function startFallbackWarAmbience() {
  if (fallbackDrumTimer || !isAudioEnabled) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  if (!audioCtx) audioCtx = new AudioContextClass();
  if (audioCtx.state === "suspended") audioCtx.resume();

  let beat = 0;
  fallbackDrumTimer = setInterval(() => {
    if (!isAudioEnabled || !audioCtx) return;
    const now = audioCtx.currentTime;
    const pattern = [1, 0, 1, 0, 1, 1, 0, 1];
    if (pattern[beat % pattern.length]) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(beat % 4 === 0 ? 95 : 72, now);
      osc.frequency.exponentialRampToValueAtTime(32, now + 0.16);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    }
    beat++;
  }, 240);
}

function playExplosionSFX(isHeavy) {
  if (!isAudioEnabled) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  if (!audioCtx) audioCtx = new AudioContextClass();
  if (audioCtx.state === "suspended") audioCtx.resume();

  const now = audioCtx.currentTime;
  const duration = isHeavy ? 0.9 : 0.45;
  const bufferSize = audioCtx.sampleRate * duration;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * (isHeavy ? 0.28 : 0.14)));
  }

  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;

  const filter = audioCtx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(isHeavy ? 380 : 600, now);
  filter.frequency.exponentialRampToValueAtTime(60, now + duration);

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(isHeavy ? 0.35 : 0.15, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);
  noise.start(now);
}

// ==========================================
// 戰場與電影過場動畫狀態
// ==========================================
let cutsceneData = {
  startTime: 0,
  duration: 1850,
  scoreChosen: 0,
  sceneType: "BLITZ",
  title: "",
  subtitle: "",
  bombers: [],
  explosions: []
};

function triggerDecisionCutscene(questionObj, scoreChosen) {
  playExplosionSFX(scoreChosen >= 2);

  let sceneType = "COMMAND";
  if (questionObj.question.includes("不列顛空戰")) {
    sceneType = "BLITZ";
  } else if (questionObj.question.includes("帝國毀滅")) {
    sceneType = "BUNKER";
  }

  let title = "";
  let subtitle = "";
  if (scoreChosen === 2) {
    if (sceneType === "BLITZ") {
      title = "1940.09 // 倫敦大轟炸（THE BLITZ）";
      subtitle = "報復情緒壓倒理性！空軍放棄雷達站，無差別火海吞噬夜空……";
    } else if (sceneType === "BUNKER") {
      title = "1945.04 // 柏林元首地堡崩潰";
      subtitle = "「施泰納沒有發動進攻！」怒火與咆哮在地下掩體中迴盪……";
    } else {
      title = "1940-1945 // 戰略邏輯崩壞";
      subtitle = "拒絕異見與偏執獨裁，正將整個帝國推向無盡的深淵……";
    }
  } else if (scoreChosen === 1) {
    title = "戰線動搖 // 猶豫與妥協的代價";
    subtitle = "情緒雖未完全失控，但搖擺不定的決策已在防線上撕開裂縫……";
  } else {
    if (sceneType === "BLITZ") {
      title = "1940.08 // 保持戰略定力";
      subtitle = "克制報復衝動，穩固制空權與防線配置，避免陷入情緒陷阱。";
    } else if (sceneType === "BUNKER") {
      title = "1945.04 // 直面現實的冷靜";
      subtitle = "在絕境中仍能接納真相、保護無辜生命，展現成熟的情緒自制力。";
    } else {
      title = "理性指揮 // CASEL 穩健決策";
      subtitle = "傾聽專業分析並承擔責任，成功化解危機升級的風險。";
    }
  }

  const bombers = [];
  const count = scoreChosen === 2 ? 7 : 3;
  for (let i = 0; i < count; i++) {
    bombers.push({
      x: -60 - i * 75,
      y: height * random(0.18, 0.42),
      speed: random(4.5, 7.5),
      scale: random(0.7, 1.2)
    });
  }

  const explosions = [];
  const expCount = scoreChosen === 2 ? 14 : scoreChosen === 1 ? 5 : 2;
  for (let i = 0; i < expCount; i++) {
    explosions.push({
      x: width * random(0.15, 0.85),
      y: height * random(0.55, 0.82),
      delay: random(0, 1100),
      maxR: scoreChosen === 2 ? random(60, 130) : random(30, 60)
    });
  }

  cutsceneData = {
    startTime: millis(),
    duration: 1850,
    scoreChosen,
    sceneType,
    title,
    subtitle,
    bombers,
    explosions
  };

  gameState = "CUTSCENE";
}

// ==========================================
// 初始化與自動連結 Google 試算表題庫
// ==========================================
function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont("Noto Sans TC");

  for (let i = 0; i < 45; i++) {
    embers.push({
      x: random(width),
      y: random(height),
      size: random(1.5, 4.5),
      speedY: random(-0.4, -1.8),
      speedX: random(-0.5, 0.5),
      alpha: random(80, 220)
    });
  }

  const urlParams = new URLSearchParams(window.location.search);
  const autoCsvUrl = urlParams.get("csv") || DEFAULT_SHEET_CSV_URL;
  loadQuizData(autoCsvUrl);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function normalizeGoogleSheetUrl(rawUrl) {
  let url = rawUrl.trim();
  const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match && !url.includes("/d/e/") && !url.includes("output=csv")) {
    return `https://docs.google.com/spreadsheets/d/${match[1]}/export?format=csv`;
  }
  return url;
}

async function loadQuizData(sheetUrl) {
  try {
    if (!sheetUrl || sheetUrl.includes("REPLACE_WITH_YOUR_SHEET_ID")) {
      throw new Error("使用內建題庫");
    }
    const targetUrl = normalizeGoogleSheetUrl(sheetUrl);
    const fetchUrl = targetUrl + (targetUrl.includes("?") ? "&" : "?") + "_t=" + Date.now();
    const response = await fetch(fetchUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const csvText = await response.text();
    const parsed = parseCSVToQuestions(csvText);
    if (parsed.length > 0) {
      questions = shuffleArray(parsed).slice(0, 15);
      dataSourceStatus = `題庫已自動同步（共 ${questions.length} 題｜每次重新整理隨機打亂）`;
    } else {
      throw new Error("CSV 格式不符");
    }
  } catch (err) {
    questions = shuffleArray([...FALLBACK_QUESTIONS]).slice(0, 15).map(q => ({
      ...q,
      options: shuffleArray(q.options)
    }));
    dataSourceStatus = `題庫已就緒（共 ${questions.length} 題｜每次重新整理隨機打亂）`;
  }
  recalcMaxScores();
}

function parseCSVToQuestions(csvText) {
  const rows = [];
  let row = [];
  let cur = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(cur.trim());
        cur = "";
      } else if (ch === "\n" || (ch === "\r" && next === "\n")) {
        if (ch === "\r") i++;
        row.push(cur.trim());
        if (row.some(cell => cell !== "")) rows.push(row);
        row = [];
        cur = "";
      } else {
        cur += ch;
      }
    }
  }
  if (cur.length > 0 || row.length > 0) {
    row.push(cur.trim());
    if (row.some(cell => cell !== "")) rows.push(row);
  }

  if (rows.length < 2) return [];

  const result = [];
  for (let r = 1; r < rows.length; r++) {
    const cols = rows[r];
    if (cols.length < 8) continue;
    const category = cols[0];
    const question = cols[1];
    if (!category || !question) continue;

    const opts = [
      { text: cols[2], score: parseInt(cols[3], 10) || 0 },
      { text: cols[4], score: parseInt(cols[5], 10) || 0 },
      { text: cols[6], score: parseInt(cols[7], 10) || 0 }
    ].filter(o => o.text !== "");

    if (opts.length >= 2) {
      result.push({ category, question, options: shuffleArray(opts) });
    }
  }
  return result;
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function recalcMaxScores() {
  maxScores = { "自我覺察": 0, "自我管理": 0, "社會覺察": 0, "人際技巧": 0, "負責任的決策": 0 };
  for (let q of questions) {
    if (Object.prototype.hasOwnProperty.call(maxScores, q.category)) {
      maxScores[q.category] += 2;
    }
  }
}

function resetQuiz() {
  scores = { "自我覺察": 0, "自我管理": 0, "社會覺察": 0, "人際技巧": 0, "負責任的決策": 0 };
  currentIndex = 0;
  questions = shuffleArray(questions).map(q => ({
    ...q,
    options: shuffleArray(q.options)
  }));
  gameState = "QUIZ";
}

// ==========================================
// 主繪圖迴圈
// ==========================================
function draw() {
  drawHorrorBackground();

  if (gameState === "COVER") {
    drawCoverScreen();
  } else if (gameState === "QUIZ") {
    drawQuizScreen();
  } else if (gameState === "CUTSCENE") {
    drawCutsceneScreen();
  } else if (gameState === "RESULT") {
    drawResultScreen();
  }

  drawAudioToggleButton();

  if (flashAlpha > 0) {
    noStroke();
    fill(180, 15, 25, flashAlpha);
    rect(0, 0, width, height);
    flashAlpha -= 12;
  }
}

function drawAudioToggleButton() {
  const btnW = 92;
  const btnH = 28;
  const btnX = width - btnW - 14;
  const btnY = 18;
  audioBtnRect = { x: btnX, y: btnY, w: btnW, h: btnH };

  const hover = isPointInRect(mouseX, mouseY, audioBtnRect);
  fill(hover ? "rgba(155, 17, 30, 0.85)" : "rgba(25, 12, 14, 0.85)");
  stroke(isAudioEnabled ? "#e0a96d" : "#666");
  strokeWeight(1);
  rect(btnX, btnY, btnW, btnH, 4);

  noStroke();
  fill(isAudioEnabled ? "#e0a96d" : "#999");
  textAlign(CENTER, CENTER);
  textSize(11.5);
  textStyle(BOLD);
  text(isAudioEnabled ? "🔊 音效：開" : "🔇 音效：關", btnX + btnW / 2, btnY + btnH / 2);
}

function drawHorrorBackground() {
  background(11, 9, 10);

  noStroke();
  for (let r = max(width, height) * 0.9; r > 50; r -= 80) {
    fill(75, 8, 14, 14);
    ellipse(width * 0.5, height * 0.45, r, r * 0.85);
  }

  push();
  translate(width * 0.5, height);
  let angle1 = sin(frameCount * 0.008) * 0.35 - 0.25;
  let angle2 = cos(frameCount * 0.006) * 0.35 + 0.25;
  fill(224, 169, 109, 10);
  rotate(angle1);
  triangle(0, 0, -width * 0.25, -height * 1.4, width * 0.25, -height * 1.4);
  rotate(angle2 - angle1);
  triangle(0, 0, -width * 0.2, -height * 1.4, width * 0.2, -height * 1.4);
  pop();

  for (let e of embers) {
    e.x += e.speedX + sin(frameCount * 0.02 + e.y * 0.01) * 0.3;
    e.y += e.speedY;
    if (e.y < -10) {
      e.y = height + 10;
      e.x = random(width);
    }
    noStroke();
    fill(229, 56, 59, e.alpha);
    circle(e.x, e.y, e.size);
  }

  drawHazardStripe(0, 0, width, 12);
  drawHazardStripe(0, height - 12, width, 12);
}

function drawHazardStripe(x, y, w, h) {
  push();
  noStroke();
  fill(25, 10, 10);
  rect(x, y, w, h);
  fill(155, 17, 30, 190);
  for (let sx = -h; sx < w + h; sx += 28) {
    quad(sx, y + h, sx + 14, y + h, sx + 22, y, sx + 8, y);
  }
  pop();
}

// ==========================================
// 封面畫面
// ==========================================
function drawCoverScreen() {
  const isMobile = width < 650;
  const padX = isMobile ? 20 : max(40, width * 0.12);
  const boxW = width - padX * 2;

  const badgeW = min(320, boxW * 0.85);
  const badgeH = 32;
  const badgeX = width / 2 - badgeW / 2;
  const badgeY = height * 0.07;

  fill(155, 17, 30);
  stroke(224, 169, 109);
  strokeWeight(1.5);
  rect(badgeX, badgeY, badgeW, badgeH, 3);

  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(isMobile ? 12 : 14);
  textStyle(BOLD);
  text("⚠ HISTORICAL PSYCHOLOGY WARNING ⚠", width / 2, badgeY + badgeH / 2);

  const emblemY = height * 0.22;
  const emblemR = isMobile ? 36 : 48;
  drawWarningEmblem(width / 2, emblemY, emblemR);

  const titleTop = emblemY + emblemR + (isMobile ? 18 : 26);
  const titleSize = constrain(width * 0.048, 22, 46);
  textFont("Noto Serif TC");
  textStyle(BOLD);
  fill(245, 243, 244);
  let titleBottomY = drawWrappedTextCentered(
    "看希特勒在無盡的癲狂中走向毀滅",
    width / 2,
    titleTop,
    boxW,
    titleSize,
    titleSize * 1.3
  );

  textFont("Noto Sans TC");
  const subSize = constrain(width * 0.024, 14, 21);
  fill(224, 169, 109);
  let subBottomY = drawWrappedTextCentered(
    "—— CASEL 五大核心素養 × 戰役決策情緒分析測驗 ——",
    width / 2,
    titleBottomY + 12,
    boxW,
    subSize,
    subSize * 1.4
  );

  const introBoxW = min(680, boxW);
  const introBoxX = width / 2 - introBoxW / 2;
  const introBoxY = subBottomY + 18;
  const introText = "從1940年不列顛空戰的報復性失控，到1945年柏林地堡的徹底崩潰。\n透過15道歷史與日常情境抉擇，檢測你與極端失控情緒的距離。";
  const introSize = isMobile ? 13 : 15;
  const introH = measureWrappedHeight(introText, introBoxW - 32, introSize, introSize * 1.55) + 24;

  fill(22, 12, 14, 220);
  stroke(155, 17, 30);
  strokeWeight(1.5);
  rect(introBoxX, introBoxY, introBoxW, introH, 6);

  noStroke();
  fill(215, 210, 210);
  textStyle(NORMAL);
  drawWrappedTextCentered(introText, width / 2, introBoxY + 14, introBoxW - 32, introSize, introSize * 1.55);

  // 開始測驗按鈕
  const btnW = min(280, boxW * 0.78);
  const btnH = isMobile ? 50 : 58;
  const btnX = width / 2 - btnW / 2;
  const btnY = min(height - btnH - 42, introBoxY + introH + 26);
  startBtnRect = { x: btnX, y: btnY, w: btnW, h: btnH };

  const isHover = isPointInRect(mouseX, mouseY, startBtnRect);
  fill(isHover ? "#ba181b" : "#9b111e");
  stroke(224, 169, 109);
  strokeWeight(2);
  rect(btnX, btnY, btnW, btnH, 6);

  noStroke();
  fill(255);
  textStyle(BOLD);
  textSize(isMobile ? 18 : 21);
  textAlign(CENTER, CENTER);
  text("開始心理測驗 ▶", btnX + btnW / 2, btnY + btnH / 2);

  fill(160, 150, 150);
  textStyle(NORMAL);
  textSize(12);
  text(dataSourceStatus, width / 2, height - 24);
}

function drawWarningEmblem(cx, cy, r) {
  push();
  translate(cx, cy);
  noFill();
  stroke(229, 56, 59, 120 + sin(frameCount * 0.08) * 80);
  strokeWeight(3);
  circle(0, 0, r * 2.25);

  fill(155, 17, 30);
  stroke(224, 169, 109);
  strokeWeight(2);
  circle(0, 0, r * 1.9);

  fill(240, 236, 235);
  noStroke();
  circle(0, 0, r * 1.25);

  rotate(PI / 4);
  stroke(15, 12, 13);
  strokeWeight(max(3.5, r * 0.14));
  strokeCap(SQUARE);
  const arm = r * 0.36;
  line(-arm, 0, arm, 0);
  line(0, -arm, 0, arm);
  line(0, -arm, arm, -arm);
  line(arm, 0, arm, arm);
  line(0, arm, -arm, arm);
  line(-arm, 0, -arm, -arm);
  pop();
}

// ==========================================
// 測驗畫面
// ==========================================
function drawQuizScreen() {
  if (questions.length === 0) return;

  const q = questions[currentIndex];
  const isMobile = width < 650;
  const marginX = isMobile ? 16 : max(36, width * 0.12);
  const maxContainerW = min(860, width - marginX * 2);
  const startX = width / 2 - maxContainerW / 2;

  const topY = isMobile ? 52 : 54;
  const progress = (currentIndex + 1) / questions.length;

  fill(40, 20, 22);
  noStroke();
  rect(startX, topY, maxContainerW, 8, 4);
  fill(229, 56, 59);
  rect(startX, topY, maxContainerW * progress, 8, 4);

  textAlign(LEFT, CENTER);
  textSize(isMobile ? 13 : 15);
  textStyle(BOLD);
  fill(224, 169, 109);
  text(`第 ${currentIndex + 1} 題 / 共 ${questions.length} 題`, startX, topY + 24);

  textAlign(RIGHT, CENTER);
  fill(229, 56, 59);
  text(`CASEL 指標：【${q.category}】`, startX + maxContainerW, topY + 24);

  const qBoxY = topY + 44;
  const qPadX = isMobile ? 16 : 24;
  const qPadY = isMobile ? 16 : 22;
  const qTextW = maxContainerW - qPadX * 2;

  let qFontSize = isMobile ? 16 : 20;
  let qLeading = qFontSize * 1.48;
  let qTextH = measureWrappedHeight(q.question, qTextW, qFontSize, qLeading);

  if (qTextH > height * 0.28) {
    qFontSize = 14;
    qLeading = qFontSize * 1.4;
    qTextH = measureWrappedHeight(q.question, qTextW, qFontSize, qLeading);
  }
  const qBoxH = qTextH + qPadY * 2;

  fill(24, 13, 15, 240);
  stroke(155, 17, 30);
  strokeWeight(2);
  rect(startX, qBoxY, maxContainerW, qBoxH, 8);

  noStroke();
  fill(229, 56, 59);
  rect(startX, qBoxY, 6, qBoxH, 8, 0, 0, 8);

  fill(248, 245, 245);
  textStyle(BOLD);
  drawWrappedTextLeft(q.question, startX + qPadX + 4, qBoxY + qPadY, qTextW - 4, qFontSize, qLeading);

  let optStartY = qBoxY + qBoxH + (isMobile ? 14 : 20);
  const optGap = isMobile ? 10 : 14;
  const availableH = height - optStartY - 22;
  const labels = ["A", "B", "C", "D"];
  optionRects = [];

  let optFontSize = isMobile ? 14 : 17;
  let optLeading = optFontSize * 1.42;
  let optPadY = isMobile ? 12 : 16;

  for (let attempt = 0; attempt < 4; attempt++) {
    let totalNeeded = 0;
    for (let i = 0; i < q.options.length; i++) {
      let textAreaW = maxContainerW - (isMobile ? 54 : 68);
      let h = measureWrappedHeight(q.options[i].text, textAreaW, optFontSize, optLeading) + optPadY * 2;
      totalNeeded += max(h, isMobile ? 48 : 56) + optGap;
    }
    if (totalNeeded <= availableH || optFontSize <= 12) break;
    optFontSize -= 1.5;
    optLeading = optFontSize * 1.38;
    optPadY = max(8, optPadY - 2);
  }

  let curY = optStartY;
  for (let i = 0; i < q.options.length; i++) {
    const opt = q.options[i];
    const badgeSize = isMobile ? 28 : 34;
    const leftOffset = badgeSize + (isMobile ? 24 : 32);
    const textAreaW = maxContainerW - leftOffset - 16;

    const textH = measureWrappedHeight(opt.text, textAreaW, optFontSize, optLeading);
    const boxH = max(textH + optPadY * 2, isMobile ? 50 : 58);

    const rectObj = { x: startX, y: curY, w: maxContainerW, h: boxH, score: opt.score };
    optionRects.push(rectObj);

    const hovered = isPointInRect(mouseX, mouseY, rectObj);

    fill(hovered ? "rgba(155, 17, 30, 0.45)" : "rgba(28, 22, 23, 0.92)");
    stroke(hovered ? "#e0a96d" : "#59181d");
    strokeWeight(hovered ? 2 : 1.5);
    rect(rectObj.x, rectObj.y, rectObj.w, rectObj.h, 6);

    const badgeX = rectObj.x + 14;
    const badgeY = rectObj.y + rectObj.h / 2 - badgeSize / 2;
    fill(hovered ? "#e0a96d" : "#660708");
    noStroke();
    rect(badgeX, badgeY, badgeSize, badgeSize, 4);

    fill(hovered ? "#111" : "#fff");
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(isMobile ? 14 : 16);
    text(labels[i] || `${i + 1}`, badgeX + badgeSize / 2, badgeY + badgeSize / 2);

    fill(242, 238, 238);
    textStyle(NORMAL);
    const textStartY = rectObj.y + (rectObj.h - textH) / 2;
    drawWrappedTextLeft(opt.text, rectObj.x + leftOffset, textStartY, textAreaW, optFontSize, optLeading);

    curY += boxH + optGap;
  }
}

// ==========================================
// 戰場與電影過場動畫畫面
// ==========================================
function drawCutsceneScreen() {
  const elapsed = millis() - cutsceneData.startTime;
  const progress = constrain(elapsed / cutsceneData.duration, 0, 1);

  if (progress >= 1) {
    currentIndex++;
    if (currentIndex >= questions.length) {
      gameState = "RESULT";
    } else {
      gameState = "QUIZ";
    }
    return;
  }

  const isExtreme = cutsceneData.scoreChosen === 2;
  const isMobile = width < 650;

  const barH = height * 0.12;
  fill(0);
  noStroke();
  rect(0, 0, width, barH);
  rect(0, height - barH, width, barH);

  push();
  if (isExtreme) {
    translate(random(-4, 4), random(-4, 4));
  }

  const groundY = height * 0.78;
  fill(isExtreme ? "#2e080b" : "#15181c");
  noStroke();
  rect(0, groundY, width, height - groundY);

  fill(10, 8, 9);
  for (let bx = 0; bx < width; bx += 48) {
    let bh = 35 + ((bx * 37) % 85);
    rect(bx, groundY - bh, 42, bh);
  }

  if (cutsceneData.sceneType === "BLITZ" || isExtreme) {
    for (let b of cutsceneData.bombers) {
      b.x += b.speed;
      drawBomberSilhouette(b.x, b.y, b.scale);
    }
    for (let exp of cutsceneData.explosions) {
      if (elapsed > exp.delay) {
        let age = (elapsed - exp.delay) / 600;
        if (age < 1) {
          let r = sin(age * PI) * exp.maxR;
          fill(255, 140, 30, (1 - age) * 200);
          circle(exp.x, exp.y, r);
          fill(255, 230, 150, (1 - age) * 220);
          circle(exp.x, exp.y, r * 0.45);
        }
      }
    }
  } else if (cutsceneData.sceneType === "BUNKER") {
    stroke(224, 169, 109, 90);
    strokeWeight(1.5);
    noFill();
    rect(width * 0.2, height * 0.25, width * 0.6, height * 0.45);
    line(width * 0.2, height * 0.25, width * 0.35, height * 0.38);
    line(width * 0.8, height * 0.25, width * 0.65, height * 0.38);
  }

  stroke(255, 255, 255, 25);
  strokeWeight(1);
  let scratchX = (frameCount * 73) % width;
  line(scratchX, barH, scratchX, height - barH);

  const boxW = min(760, width - 36);
  const boxX = width / 2 - boxW / 2;
  const boxY = height * 0.42;

  fill(12, 8, 9, 215);
  stroke(isExtreme ? "#e5383b" : "#e0a96d");
  strokeWeight(2);
  rect(boxX, boxY, boxW, isMobile ? 105 : 120, 6);

  noStroke();
  textAlign(CENTER, TOP);
  textFont("Noto Serif TC");
  textStyle(BOLD);
  fill(isExtreme ? "#e5383b" : "#e0a96d");
  textSize(isMobile ? 17 : 23);
  text(cutsceneData.title, width / 2, boxY + 18);

  textFont("Noto Sans TC");
  textStyle(NORMAL);
  fill(240, 238, 238);
  const subSize = isMobile ? 13 : 16;
  drawWrappedTextCentered(
    cutsceneData.subtitle,
    width / 2,
    boxY + (isMobile ? 48 : 56),
    boxW - 32,
    subSize,
    subSize * 1.45
  );
  pop();
}

function drawBomberSilhouette(x, y, s) {
  push();
  translate(x, y);
  scale(s);
  fill(18, 15, 16);
  stroke(224, 169, 109, 120);
  strokeWeight(1);
  beginShape();
  vertex(-25, 0);
  vertex(18, -3);
  vertex(26, 0);
  vertex(18, 3);
  endShape(CLOSE);
  triangle(-5, -2, -14, -22, 4, -2);
  triangle(-5, 2, -14, 22, 4, 2);
  pop();
}

// ==========================================
// 測驗結果分析畫面
// ==========================================
function drawResultScreen() {
  const isMobile = width < 650;
  const marginX = isMobile ? 16 : max(36, width * 0.12);
  const maxW = min(860, width - marginX * 2);
  const startX = width / 2 - maxW / 2;

  const totalScore = Object.values(scores).reduce((a, b) => a + b, 0);
  const totalMax = Object.values(maxScores).reduce((a, b) => a + b, 0) || 30;
  const similarityPct = round((totalScore / totalMax) * 100);

  let weakestDim = "自我覺察";
  let highestRatio = -1;
  for (let dim in scores) {
    let ratio = maxScores[dim] > 0 ? scores[dim] / maxScores[dim] : 0;
    if (ratio > highestRatio) {
      highestRatio = ratio;
      weakestDim = dim;
    }
  }

  let curY = isMobile ? 46 : 48;

  fill(224, 169, 109);
  textAlign(CENTER, TOP);
  textFont("Noto Serif TC");
  textStyle(BOLD);
  textSize(isMobile ? 20 : 28);
  text("心理與歷史決策分析報告", width / 2, curY);
  curY += isMobile ? 30 : 40;

  const cardH = isMobile ? 102 : 114;
  fill(26, 11, 13, 240);
  stroke(similarityPct >= 50 ? "#e5383b" : "#e0a96d");
  strokeWeight(2);
  rect(startX, curY, maxW, cardH, 8);

  noStroke();
  textFont("Noto Sans TC");
  textAlign(LEFT, CENTER);
  fill(similarityPct >= 50 ? "#e5383b" : "#e0a96d");
  textSize(isMobile ? 34 : 46);
  textStyle(BOLD);
  const pctText = `${similarityPct}%`;
  text(pctText, startX + 20, curY + cardH * 0.45);

  const pctW = textWidth(pctText) + 34;
  const levelInfo = getSimilarityDiagnosis(similarityPct, weakestDim);

  fill(255);
  textSize(isMobile ? 15 : 18);
  textAlign(LEFT, TOP);
  text(levelInfo.title, startX + pctW, curY + 12);

  fill(210, 205, 205);
  textStyle(NORMAL);
  const descSize = isMobile ? 12 : 14;
  drawWrappedTextLeft(
    levelInfo.summary,
    startX + pctW,
    curY + (isMobile ? 34 : 40),
    maxW - pctW - 16,
    descSize,
    descSize * 1.4
  );

  curY += cardH + 12;

  const dims = ["自我覺察", "自我管理", "社會覺察", "人際技巧", "負責任的決策"];
  const barBoxH = isMobile ? 142 : 158;
  fill(20, 14, 15, 235);
  stroke(80, 24, 28);
  strokeWeight(1.5);
  rect(startX, curY, maxW, barBoxH, 8);

  noStroke();
  fill(224, 169, 109);
  textSize(isMobile ? 12.5 : 14.5);
  textStyle(BOLD);
  textAlign(LEFT, TOP);
  text("CASEL 五大核心素養：失控風險指標分析（數值越高代表越接近希特勒的失控模式）", startX + 16, curY + 10);

  let rowY = curY + 32;
  const rowStep = (barBoxH - 40) / 5;
  for (let d of dims) {
    let ratio = maxScores[d] > 0 ? scores[d] / maxScores[d] : 0;
    let dPct = round(ratio * 100);

    fill(235);
    textSize(isMobile ? 12 : 13.5);
    textStyle(BOLD);
    textAlign(LEFT, CENTER);
    text(d, startX + 16, rowY + rowStep * 0.45);

    const barX = startX + (isMobile ? 105 : 135);
    const barW = maxW - (isMobile ? 160 : 200);
    const barH = 10;

    fill(45, 25, 27);
    rect(barX, rowY + rowStep * 0.45 - barH / 2, barW, barH, 5);

    fill(dPct >= 66 ? "#e5383b" : dPct >= 33 ? "#e0a96d" : "#4ea8de");
    rect(barX, rowY + rowStep * 0.45 - barH / 2, barW * ratio, barH, 5);

    fill(200);
    textAlign(RIGHT, CENTER);
    textSize(12);
    text(`${dPct}%`, startX + maxW - 16, rowY + rowStep * 0.45);

    rowY += rowStep;
  }

  curY += barBoxH + 12;

  const adviceText = `【針對弱項「${weakestDim}」的改善建議】\n${getCASELAdvice(weakestDim)}`;
  const advSize = isMobile ? 12.5 : 14;
  const advLeading = advSize * 1.42;
  const advTextH = measureWrappedHeight(adviceText, maxW - 32, advSize, advLeading);
  const advBoxH = advTextH + 20;

  fill(32, 16, 18, 240);
  stroke(224, 169, 109);
  strokeWeight(1.2);
  rect(startX, curY, maxW, advBoxH, 8);

  noStroke();
  fill(245, 240, 235);
  textStyle(NORMAL);
  drawWrappedTextLeft(adviceText, startX + 16, curY + 10, maxW - 32, advSize, advLeading);

  curY += advBoxH + 14;

  const btnGap = 12;
  const btnH = isMobile ? 44 : 50;
  const btnY = min(height - btnH - 18, curY);
  const aiBtnW = maxW * 0.62 - btnGap / 2;
  const retryBtnW = maxW * 0.38 - btnGap / 2;

  aiBtnRect = { x: startX, y: btnY, w: aiBtnW, h: btnH };
  retryBtnRect = { x: startX + aiBtnW + btnGap, y: btnY, w: retryBtnW, h: btnH };

  const hoverAI = isPointInRect(mouseX, mouseY, aiBtnRect);
  fill(hoverAI ? "#ba181b" : "#9b111e");
  stroke(224, 169, 109);
  strokeWeight(2);
  rect(aiBtnRect.x, aiBtnRect.y, aiBtnRect.w, aiBtnRect.h, 6);

  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(isMobile ? 14 : 17);
  text("進入互動：與 AI 希特勒對話 ▶", aiBtnRect.x + aiBtnRect.w / 2, aiBtnRect.y + aiBtnRect.h / 2);

  const hoverRetry = isPointInRect(mouseX, mouseY, retryBtnRect);
  fill(hoverRetry ? "#382224" : "#1f1415");
  stroke(155, 17, 30);
  strokeWeight(1.5);
  rect(retryBtnRect.x, retryBtnRect.y, retryBtnRect.w, retryBtnRect.h, 6);

  noStroke();
  fill(224, 169, 109);
  textSize(isMobile ? 13 : 15);
  text("重新洗牌測驗", retryBtnRect.x + retryBtnRect.w / 2, retryBtnRect.y + retryBtnRect.h / 2);
}

function getSimilarityDiagnosis(pct, weakest) {
  if (pct <= 25) {
    return {
      title: "冷靜理性的掌舵者（低度情緒風險）",
      summary: "你在高壓下仍能保有高度的自我覺察與同理心，不易被憤怒與報復心綁架，能從歷史悲劇中汲取冷靜判斷的力量。"
    };
  } else if (pct <= 55) {
    return {
      title: "壓力下的動搖者（中度情緒警戒）",
      summary: `平時你能維持理性，但當自尊受損或計畫受挫時，容易在「${weakest}」上出現情緒化反應，需警惕衝動決策。`
    };
  } else {
    return {
      title: "瀕臨失控的偏執風暴（高度情緒警報）",
      summary: `你在受挫時極易被憤怒與報復心吞噬，傾向拒絕異見並把責任推給他人——這正是導致不列顛空戰失利與地堡毀滅的核心心理陷阱。`
    };
  }
}

function getCASELAdvice(dim) {
  const map = {
    "自我覺察": "當你感到「被冒犯或憤怒」時，先為情緒命名（例如：我現在感到羞辱與焦慮），強制暫停 10 分鐘再做決定，避免讓受辱感偽裝成「正義的報復」。",
    "自我管理": "建立「戰略定力」：在情緒激動時，回頭檢視最初設定的長遠目標，絕不因為一時的挑釁或挫折，就全盤推翻原本正確的計畫。",
    "社會覺察": "練習「換位思考」：決策前先問自己，這個行為會對他人造成什麼真實痛苦？不要用刻板印象或極端標籤去簡化他人的立場。",
    "人際技巧": "主動建立「安全說真話」的團隊文化，把提出反對意見的夥伴視為幫你避開盲點的預警系統，而非背叛者。",
    "負責任的決策": "做重大決定前先進行「最壞後果推演」，評估資源與前提條件是否具備，並勇於為自己的判斷承擔後果，絕不向他人轉嫁責任。"
  };
  return map[dim] || map["自我覺察"];
}

// ==========================================
// 精準文字測量與自動換行工具
// ==========================================
function getWrappedLines(str, maxWidth, fontSize) {
  textSize(fontSize);
  const paragraphs = str.split("\n");
  let lines = [];

  for (let p of paragraphs) {
    let currentLine = "";
    for (let i = 0; i < p.length; i++) {
      let ch = p[i];
      let testLine = currentLine + ch;
      if (textWidth(testLine) > maxWidth && currentLine.length > 0) {
        lines.push(currentLine);
        currentLine = ch;
      } else {
        currentLine = testLine;
      }
    }
    lines.push(currentLine);
  }
  return lines;
}

function measureWrappedHeight(str, maxWidth, fontSize, leading) {
  const lines = getWrappedLines(str, maxWidth, fontSize);
  return lines.length * leading;
}

function drawWrappedTextLeft(str, x, y, maxWidth, fontSize, leading) {
  const lines = getWrappedLines(str, maxWidth, fontSize);
  textAlign(LEFT, TOP);
  textSize(fontSize);
  for (let i = 0; i < lines.length; i++) {
    text(lines[i], x, y + i * leading);
  }
  return y + lines.length * leading;
}

function drawWrappedTextCentered(str, cx, y, maxWidth, fontSize, leading) {
  const lines = getWrappedLines(str, maxWidth, fontSize);
  textAlign(CENTER, TOP);
  textSize(fontSize);
  for (let i = 0; i < lines.length; i++) {
    text(lines[i], cx, y + i * leading);
  }
  return y + lines.length * leading;
}

// ==========================================
// 滑鼠與觸控互動
// ==========================================
function mousePressed() {
  const chatOverlay = document.getElementById("ai-chat-overlay");
  if (chatOverlay && chatOverlay.classList.contains("active")) {
    return;
  }

  if (isPointInRect(mouseX, mouseY, audioBtnRect)) {
    toggleAudio();
    return;
  }

  if (gameState === "COVER") {
    if (isPointInRect(mouseX, mouseY, startBtnRect)) {
      startAttackBGM();
      flashAlpha = 110;
      resetQuiz();
    }
  } else if (gameState === "QUIZ") {
    for (let rectObj of optionRects) {
      if (isPointInRect(mouseX, mouseY, rectObj)) {
        const q = questions[currentIndex];
        if (Object.prototype.hasOwnProperty.call(scores, q.category)) {
          scores[q.category] += rectObj.score;
        }
        if (rectObj.score === 2) flashAlpha = 140;
        triggerDecisionCutscene(q, rectObj.score);
        break;
      }
    }
  } else if (gameState === "CUTSCENE") {
    cutsceneData.startTime = 0;
  } else if (gameState === "RESULT") {
    if (isPointInRect(mouseX, mouseY, aiBtnRect)) {
      openAIChat();
    } else if (isPointInRect(mouseX, mouseY, retryBtnRect)) {
      resetQuiz();
    }
  }
}

function isPointInRect(px, py, r) {
  return r && px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

// ==========================================
// AI 希特勒歷史心理反思對話系統
// ==========================================
function openAIChat() {
  const overlay = document.getElementById("ai-chat-overlay");
  const msgBox = document.getElementById("chat-messages");
  overlay.classList.add("active");

  if (msgBox.children.length === 0) {
    const totalScore = Object.values(scores).reduce((a, b) => a + b, 0);
    const totalMax = Object.values(maxScores).reduce((a, b) => a + b, 0) || 30;
    const pct = round((totalScore / totalMax) * 100);

    appendMessage(
      "reflection",
      `【歷史心理觀察提示】你的測驗情緒失控相似度為 ${pct}%。以下為基於《不列顛空戰》與《帝國毀滅》史料建立的「AI 希特勒心理模擬器」，你可以直接質問他的決策盲點，系統將同步附上 CASEL 情緒解析。`
    );
    appendMessage(
      "ai",
      "「柏林正在燃燒，將軍們全都在欺騙我！他們根本不懂什麼叫作鋼鐵般的意志……你呢？你也是來勸我認輸、勸我冷靜的懦夫嗎？」"
    );
  }
}

function closeAIChat() {
  document.getElementById("ai-chat-overlay").classList.remove("active");
}

function sendQuickPrompt(text) {
  document.getElementById("chat-input").value = text;
  handleUserSend();
}

function handleUserSend() {
  const input = document.getElementById("chat-input");
  const text = input.value.trim();
  if (!text) return;

  appendMessage("user", text);
  input.value = "";

  setTimeout(() => {
    const reply = generateHitlerAIResponse(text);
    appendMessage("ai", reply.persona);
    appendMessage("reflection", reply.caselNote);
  }, 300);
}

function appendMessage(type, text) {
  const msgBox = document.getElementById("chat-messages");
  const div = document.createElement("div");
  div.className = `msg ${type}`;
  if (type === "ai") {
    div.innerHTML = `<span class="sender">模擬對象：阿道夫·希特勒（1945 柏林地堡狀態）</span>${text}`;
  } else {
    div.textContent = text;
  }
  msgBox.appendChild(div);
  msgBox.scrollTop = msgBox.scrollHeight;
}

function generateHitlerAIResponse(userText) {
  const t = userText.toLowerCase();

  if (t.includes("倫敦") || t.includes("空戰") || t.includes("轟炸") || t.includes("英國")) {
    return {
      persona: "「英國人竟然敢夜襲柏林！這是我無法容忍的羞辱！我要用十倍、百倍的炸彈把倫敦夷為平地，讓那些平民在恐懼中崩潰！」",
      caselNote: "💡 CASEL 剖析【自我覺察 & 自我管理失靈】：希特勒被羞辱感與報復衝動吞噬，放棄了原本快要癱瘓英國雷達站的理性戰略，直接導致不列顛空戰失敗。"
    };
  }
  if (t.includes("地堡") || t.includes("發脾氣") || t.includes("施泰納") || t.includes("背叛") || t.includes("戰敗")) {
    return {
      persona: "「施泰納沒有發動進攻！所有人都背叛了我！從第一天起我就在被欺騙！既然連軍隊都如此懦弱，那這個國家也沒有存在下去的必要！」",
      caselNote: "💡 CASEL 剖析【負責任的決策崩壞】：在《帝國毀滅》地堡場景中，他拒絕承認戰略錯誤，將失敗全數推卸給部下，甚至下達毀滅民生的焦土政策。"
    };
  }
  if (t.includes("建議") || t.includes("將領") || t.includes("傾聽") || t.includes("溝通") || t.includes("異見")) {
    return {
      persona: "「那些受過傳統訓練的將領滿腦子只有保守的數字與後勤！他們沒有我的直覺與使命感，誰敢質疑我的決定，誰就是動搖軍心的叛徒！」",
      caselNote: "💡 CASEL 剖析【人際技巧缺陷】：威權獨裁與拒絕專業溝通，使團隊陷入「報喜不報憂」的迴音室，徹底喪失修正錯誤的機會。"
    };
  }
  if (t.includes("避免") || t.includes("情緒") || t.includes("控制") || t.includes("怎麼做")) {
    return {
      persona: "「……冷靜？當整個世界都在與你為敵時，冷靜只會讓人變得軟弱……或許，正是因為我從不允許自己停下來承認恐懼，才一步步走進這座地下墳墓。」",
      caselNote: "💡 CASEL 反思總結：避免重蹈覆轍的關鍵在於「在情緒爆發與行動之間按下暫停鍵」——承認挫折、接納多元意見，並為自己的選擇負起責任。"
    };
  }

  return {
    persona: "「你說的話聽起來就像那些勸我妥協的幕僚！記住，在我的字典裡沒有退讓——哪怕前方是無盡的深淵，我也絕不低頭！」",
    caselNote: "💡 CASEL 觀察【偏執與同理心缺失】：當一個人將「自我尊嚴」凌駕於「客觀事實與他人生命」之上時，理性的溝通大門便會徹底關閉。"
  };
}