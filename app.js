const athleteProfile = {
  halfMarathonPb: "1:20:50",
  recent5k: "18:18",
  longTermGoal: "下半年半马 Sub75，未来首马目标谨慎评估",
  currentWeek: "Week13",
  weekTarget: "110-114km",
  hardCap: "116km",
  strengths: ["有氧底盘", "阈值间歇", "长跑承接", "400m/1000m速度储备"],
  limiters: ["5km第4-5km", "半马16-20km", "热环境执行", "配速纪律", "比赛兑现"]
};

const weekPlan = [
  ["周一", "恢复 E", "10-12km", "吸收Week12，不加速。"],
  ["周二", "2×4km 或 3×3km", "16-18km", "连续阈值/10km桥梁，拒绝复制4×2km。", true],
  ["周三", "中长 E", "15-17km", "半马底盘，热湿环境下修。"],
  ["周四", "保护日", "10-12km", "双练可；禁止下肢器械。"],
  ["周五", "3km+2km+1km", "15-17km", "5km后程专项；必要时降级6×800。", true],
  ["周六", "恢复 E", "12-14km", "不加速，不力量。"],
  ["周日", "长跑 E", "22-24km", "不steady，不补周量。"]
];

const weatherCodes = {
  0: "晴",
  1: "大部晴朗",
  2: "多云",
  3: "阴",
  45: "雾",
  48: "雾凇",
  51: "小毛毛雨",
  53: "毛毛雨",
  55: "强毛毛雨",
  61: "小雨",
  63: "中雨",
  65: "大雨",
  80: "阵雨",
  81: "中等阵雨",
  82: "强阵雨",
  95: "雷暴"
};

const state = {
  rhr: 45,
  hrv: 78,
  sleep: 7.6,
  strain: 42,
  pain: 1,
  rpe: 1,
  city: "宣城",
  temp: 31,
  humidity: 65,
  condition: "多云",
  wind: 8,
  weatherSource: "manual",
  files: []
};

function getHeatCost() {
  let cost = 0;
  const notes = [];

  if (state.temp >= 32) {
    cost += 12;
    notes.push("高温>=32°C");
  } else if (state.temp >= 30) {
    cost += 7;
    notes.push("高温>=30°C");
  } else if (state.temp >= 27) {
    cost += 3;
    notes.push("温度偏高");
  }

  if (state.humidity >= 85) {
    cost += 8;
    notes.push("湿度>=85%");
  } else if (state.humidity >= 75) {
    cost += 5;
    notes.push("湿度>=75%");
  } else if (state.humidity >= 65) {
    cost += 2;
    notes.push("湿度偏高");
  }

  if (/雨|雷|雾/.test(state.condition)) {
    cost += 4;
    notes.push(state.condition);
  }

  if (state.wind >= 22) {
    cost += 3;
    notes.push("风速偏大");
  }

  return { cost, notes };
}

function scoreReadiness() {
  let score = 82;
  const heat = getHeatCost();
  if (state.rhr > 50) score -= (state.rhr - 50) * 2;
  if (state.hrv < 70) score -= (70 - state.hrv) * 0.8;
  if (state.sleep < 7) score -= (7 - state.sleep) * 8;
  if (state.strain > 60) score -= (state.strain - 60) * 0.5;
  if (state.pain >= 2.5) score -= 18;
  score -= heat.cost;
  return Math.max(35, Math.min(96, Math.round(score)));
}

function getPaceAdjustment() {
  const heat = getHeatCost();
  if (heat.cost >= 18) return "配速下修25-40s/km，必要时按心率/RPE放弃配速目标";
  if (heat.cost >= 12) return "配速下修20-35s/km，强度课优先缩组";
  if (heat.cost >= 7) return "配速下修10-25s/km，盯RPE和动作";
  return "配速按计划，仍监控心率漂移";
}

function getPrescription(score) {
  const heat = getHeatCost();
  const weatherLine = `${state.city}${state.temp}°C、湿度${state.humidity}%、${state.condition}；${getPaceAdjustment()}`;

  if (state.pain >= 3 || score < 55) {
    return {
      title: "降级恢复 · 6-8km",
      summary: `判断依据：局部反馈或恢复分数触发红线；天气为${weatherLine}。今天不做证明课。`,
      main: "6-8km E，RPE 1，必要时改椭圆机/完全休息",
      red: "任何跟腱、足底、小腿刺痛立即停止",
      goal: "保住周二/周五主课，不为周量补账"
    };
  }
  if (score < 72 || heat.cost >= 12) {
    return {
      title: "保守恢复 E · 8-10km",
      summary: `判断依据：热湿环境或恢复指标偏紧；天气为${weatherLine}。今天保守执行。`,
      main: "8-10km E，RPE 1-2，心率漂移明显就收",
      red: "不加100m；不在太阳直射下硬顶配速",
      goal: "降低热湿成本，保持动作松弛"
    };
  }
  return {
    title: "恢复 E · 10-12km",
    summary: `判断依据：恢复链条正常；天气为${weatherLine}。今天不补周量。`,
    main: "10-12km E，5:10-5:35/km，RPE 1-2",
    red: "禁止加速跑；小腿/跟腱反馈 >=2.5 改 8km",
    goal: "为周二连续阈值 / 10km 桥梁保质量"
  };
}

function renderRiskList() {
  const heat = getHeatCost();
  const risks = [
    ["局部反馈", ">=3 改恢复/E"],
    ["天气成本", heat.notes.length ? heat.notes.join("、") : "正常监控"],
    ["热湿修正", getPaceAdjustment()],
    ["周四力量", "不可酸痛"],
    ["第一组", "必须保守进入"],
    ["E日", "不取上限证明自己"]
  ];

  document.querySelector("#riskList").innerHTML = risks
    .map(([name, rule]) => `<div class="risk-item"><strong>${name}</strong><span>${rule}</span></div>`)
    .join("");
}

function updateUI() {
  const score = scoreReadiness();
  const plan = getPrescription(score);
  const heat = getHeatCost();

  document.querySelector("#readinessScore").textContent = score;
  document.querySelector("#weatherBadge").textContent = `${state.temp}°C / ${state.humidity}%`;
  document.querySelector("#meterFill").style.width = `${score}%`;
  document.querySelector("#readinessText").textContent =
    score >= 72
      ? "状态允许正常恢复跑；强度日仍需看局部反馈、热湿环境和跑中动作。"
      : "恢复或天气信号偏紧，今天下调距离与任何非必要刺激。";

  document.querySelector("#dailyTitle").textContent = plan.title;
  document.querySelector("#dailySummary").textContent = plan.summary;
  document.querySelector("#mainWorkout").textContent = plan.main;
  document.querySelector("#redLine").textContent = plan.red;
  document.querySelector("#workoutGoal").textContent = plan.goal;

  document.querySelector("#weatherTitle").textContent = `${state.city} · 今日`;
  document.querySelector("#weatherReadout").textContent =
    `当前按 ${state.temp}°C、${state.humidity}% 湿度、${state.condition}、风速${state.wind}km/h 计算。${heat.notes.length ? `风险：${heat.notes.join("、")}。` : "天气风险较低。"}`;

  document.querySelector("#weatherTemp").value = state.temp;
  document.querySelector("#weatherHumidity").value = state.humidity;
  document.querySelector("#weatherCondition").value = state.condition;
  document.querySelector("#weatherWind").value = state.wind;
  document.querySelector("#cityInput").value = state.city;

  renderRiskList();
  document.querySelector("#coachPrompt").textContent = buildCoachPrompt(score, plan);
}

function buildCoachPrompt(score, plan) {
  return `你是我的耐力跑教练。请基于结构化数据输出今天训练处方。

运动员背景：
- 18岁男大学生，半马PB ${athleteProfile.halfMarathonPb}，近期高温5km ${athleteProfile.recent5k}
- 长板：${athleteProfile.strengths.join("、")}
- 短板：${athleteProfile.limiters.join("、")}
- 本周目标：${athleteProfile.weekTarget}，绝对上限 ${athleteProfile.hardCap}

今日身体数据：
- readiness=${score}
- RHR=${state.rhr}, HRV=${state.hrv}, sleep=${state.sleep}h
- strain=${state.strain}, pain=${state.pain}, post_run_rpe=${state.rpe}

今日天气数据：
- city=${state.city}, temp=${state.temp}°C, humidity=${state.humidity}%, condition=${state.condition}, wind=${state.wind}km/h
- weather_source=${state.weatherSource}
- heat_adjustment=${getPaceAdjustment()}

输出要求：
1. 先给一句判断依据。
2. 给出主训练、配速/RPE、降级条件、禁止行为。
3. 必须承接Week1-12：不报复性堆量，不让E日偷强度，不让周四力量污染周五。
4. 天气必须作为计划依据之一，特别是温度、湿度、太阳直射、降雨和风。

当前前端建议：
${plan.title}；${plan.main}；红线：${plan.red}`;
}

async function fetchWeatherForCity(city) {
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=zh&format=json`;
  const geoResponse = await fetch(geoUrl);
  if (!geoResponse.ok) throw new Error("城市查询失败");
  const geoData = await geoResponse.json();
  const place = geoData.results?.[0];
  if (!place) throw new Error("没有找到城市");

  const weatherUrl = new URL("https://api.open-meteo.com/v1/forecast");
  weatherUrl.searchParams.set("latitude", place.latitude);
  weatherUrl.searchParams.set("longitude", place.longitude);
  weatherUrl.searchParams.set("current", "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m");
  weatherUrl.searchParams.set("timezone", "auto");

  const weatherResponse = await fetch(weatherUrl);
  if (!weatherResponse.ok) throw new Error("天气读取失败");
  const weatherData = await weatherResponse.json();
  const current = weatherData.current;

  state.city = place.name || city;
  state.temp = Math.round(current.temperature_2m);
  state.humidity = Math.round(current.relative_humidity_2m);
  state.condition = weatherCodes[current.weather_code] || `天气代码${current.weather_code}`;
  state.wind = Math.round(current.wind_speed_10m);
  state.weatherSource = "open-meteo";
}

function drawLoadCanvas() {
  const canvas = document.querySelector("#loadCanvas");
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const loads = [86, 88, 92, 98, 101, 58, 80, 106, 108, 104, 52, 108];

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#101a16";
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(255,255,255,.08)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 6; i += 1) {
    const y = 50 + i * 54;
    ctx.beginPath();
    ctx.moveTo(48, y);
    ctx.lineTo(w - 32, y);
    ctx.stroke();
  }

  const barW = 32;
  const gap = (w - 110 - loads.length * barW) / (loads.length - 1);
  loads.forEach((value, i) => {
    const x = 56 + i * (barW + gap);
    const barH = value * 2.25;
    const y = h - 72 - barH;
    ctx.fillStyle = i === 10 ? "#e9824a" : i >= 7 ? "#c9e265" : "#65a985";
    ctx.fillRect(x, y, barW, barH);
    ctx.fillStyle = "rgba(255,255,255,.72)";
    ctx.font = "13px Segoe UI";
    ctx.fillText(`W${i + 1}`, x + 2, h - 44);
    ctx.fillText(value, x + 2, y - 10);
  });

  ctx.fillStyle = "#fff";
  ctx.font = "700 24px Segoe UI";
  ctx.fillText("Training load archive", 48, 42);
  ctx.fillStyle = "rgba(255,255,255,.68)";
  ctx.font = "15px Segoe UI";
  ctx.fillText("Estimated weekly mileage trend from the 12-week archive", 48, 68);
}

function renderWeekPlan() {
  document.querySelector("#weekPlan").innerHTML = weekPlan
    .map(([day, title, volume, note, key]) => `
      <article class="day-card ${key ? "key" : ""}">
        <span>${day}</span>
        <strong>${title}</strong>
        <span>${volume}</span>
        <p>${note}</p>
      </article>
    `)
    .join("");
}

function bindEvents() {
  document.querySelector("#manualForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    for (const [key, value] of data.entries()) state[key] = Number(value);
    updateUI();
  });

  document.querySelector("#weatherForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    state.city = String(data.get("city") || "宣城").trim();
    state.temp = Number(data.get("temp"));
    state.humidity = Number(data.get("humidity"));
    state.condition = String(data.get("condition") || "未知").trim();
    state.wind = Number(data.get("wind"));
    state.weatherSource = "manual";
    updateUI();
  });

  document.querySelector("#fetchWeather").addEventListener("click", async () => {
    const button = document.querySelector("#fetchWeather");
    button.textContent = "读取中";
    button.disabled = true;
    try {
      await fetchWeatherForCity(document.querySelector("#cityInput").value.trim() || "宣城");
      updateUI();
    } catch (error) {
      document.querySelector("#weatherReadout").textContent =
        `自动天气读取失败：${error.message}。已保留手动天气数据作为训练依据。`;
    } finally {
      button.textContent = "更新";
      button.disabled = false;
    }
  });

  document.querySelectorAll("input[type=file]").forEach((input) => {
    input.addEventListener("change", (event) => {
      state.files.push(...Array.from(event.target.files).map((file) => file.name));
      document.querySelector("#fileList").textContent = state.files.length
        ? `已选择：${state.files.join("、")}`
        : "还没有上传文件。";
    });
  });

  document.querySelector("#refreshPlan").addEventListener("click", updateUI);
  document.querySelector("#copyPrompt").addEventListener("click", async () => {
    await navigator.clipboard.writeText(document.querySelector("#coachPrompt").textContent);
  });
}

drawLoadCanvas();
renderWeekPlan();
bindEvents();
updateUI();
