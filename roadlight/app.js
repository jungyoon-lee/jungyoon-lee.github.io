/* ============================================================================
   RoadLight — Interactive Showcase Logic
   ============================================================================ */

(function () {
  "use strict";

  const DATA = window.ROADLIGHT_DATA;
  let MANIFEST = null;

  // ── Toast & Lightbox ────────────────────────────────────────────────────────
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  document.querySelectorAll("[data-coming]").forEach((b) => {
    b.addEventListener("click", () => showToast(b.getAttribute("data-coming")));
  });

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  function openLightbox(src) {
    lightboxImg.src = src;
    lightbox.classList.add("open");
  }
  document.querySelectorAll("[data-lightbox]").forEach((el) => {
    el.addEventListener("click", () => openLightbox(el.getAttribute("data-lightbox")));
  });
  lightbox.addEventListener("click", () => lightbox.classList.remove("open"));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") lightbox.classList.remove("open"); });

  // ============================================================================
  // 1. HERO ALPAMAYO2 COUNTERFACTUAL SHOWCASE (1080p + LIVE BEV TRAJECTORY SVG)
  // ============================================================================
  const alpSceneTabs = document.getElementById("alpSceneTabs");
  const alpMainImg = document.getElementById("alpMainImg");
  const alpZoomOrigImg = document.getElementById("alpZoomOrigImg");
  const alpZoomCfImg = document.getElementById("alpZoomCfImg");
  const alpZoomOrigBox = document.getElementById("alpZoomOrigBox");
  const alpZoomCfBox = document.getElementById("alpZoomCfBox");
  const alpZoomOrigLbl = document.getElementById("alpZoomOrigLbl");
  const alpZoomCfLbl = document.getElementById("alpZoomCfLbl");
  const alpImgBadge = document.getElementById("alpImgBadge");
  const alpBtnOrig = document.getElementById("alpBtnOrig");
  const alpBtnCf = document.getElementById("alpBtnCf");
  const alpBtnClip = document.getElementById("alpBtnClip");
  const alpBtnAway = document.getElementById("alpBtnAway");
  const alpDeltaBanner = document.getElementById("alpDeltaBanner");
  const alpBevSvg = document.getElementById("alpBevSvg");
  const legOrigX = document.getElementById("legOrigX");
  const legCfX = document.getElementById("legCfX");
  const alpVqaVal = document.getElementById("alpVqaVal");
  const alpCaption = document.getElementById("alpCaption");

  let alpState = { idx: 0, mode: "cf" }; // "orig" | "cf" | "clip" | "away"

  function renderBevSvg(sc) {
    const oPts = sc.traj_orig.xy;
    const cPts = sc.traj_cf.xy;
    const allX = [...oPts.map((p) => p[0]), ...cPts.map((p) => p[0]), sc.traj_orig.x_rig, 10];
    const allY = [...oPts.map((p) => p[1]), ...cPts.map((p) => p[1]), sc.traj_orig.y_rig, -3.5, 3.5];

    const maxX = Math.max(...allX) * 1.12;
    const maxAbsY = Math.max(4.2, ...allY.map(Math.abs)) * 1.25;

    // SVG coordinates: forward X goes UP (y_svg = 205 -> 18), lateral Y goes LEFT/RIGHT (left=+y in ego frame, right=-y)
    const toSvg = (x, y) => {
      const sx = 140 - (y / maxAbsY) * 105;
      const sy = 206 - (x / maxX) * 184;
      return [sx.toFixed(1), sy.toFixed(1)];
    };

    const pathD = (pts) => pts.map((p, i) => `${i === 0 ? "M" : "L"}${toSvg(p[0], p[1]).join(",")}`).join(" ");
    const oEnd = toSvg(oPts[oPts.length - 1][0], oPts[oPts.length - 1][1]);
    const cEnd = toSvg(cPts[cPts.length - 1][0], cPts[cPts.length - 1][1]);
    const carPos = toSvg(sc.traj_orig.x_rig, sc.traj_orig.y_rig);
    const egoPos = toSvg(0, 0);

    // Grid lines
    let grid = "";
    for (let f = 0.25; f <= 1.0; f += 0.25) {
      const xm = Math.round(maxX * f);
      const gy = (206 - f * 184).toFixed(1);
      grid += `<line x1="26" y1="${gy}" x2="268" y2="${gy}" stroke="#f1f5f9" stroke-width="1"/>`;
      grid += `<text x="6" y="${Number(gy) + 3}" font-size="9" fill="#94a3b8" font-family="JetBrains Mono,monospace">${xm}m</text>`;
    }
    grid += `<line x1="140" y1="16" x2="140" y2="210" stroke="#e2e8f0" stroke-dasharray="3,3" stroke-width="1"/>`;

    const isCf = alpState.mode === "cf" || alpState.mode === "clip";
    const origOp = isCf ? "0.45" : "1.0";
    const cfOp = isCf ? "1.0" : "0.28";

    const carX = Number(carPos[0]);
    const carY = Number(carPos[1]);
    const tgtLabelX = carX > 150 ? carX - 48 : carX + 12;

    alpBevSvg.innerHTML = `
      ${grid}
      <path d="${pathD(oPts)}" fill="none" stroke="#2563eb" stroke-width="3.5" stroke-linecap="round" opacity="${origOp}"/>
      <path d="${pathD(cPts)}" fill="none" stroke="#EA3323" stroke-width="3.5" stroke-linecap="round" opacity="${cfOp}"/>
      <circle cx="${oEnd[0]}" cy="${oEnd[1]}" r="4.5" fill="#2563eb" opacity="${origOp}"/>
      <circle cx="${cEnd[0]}" cy="${cEnd[1]}" r="5" fill="#EA3323" opacity="${cfOp}"/>
      <rect x="${carX - 7}" y="${carY - 11}" width="14" height="22" rx="3" fill="${isCf && sc.delta_kind !== 'surge' ? '#EA3323' : '#f59e0b'}" stroke="#1f2937" stroke-width="1.2"/>
      <text x="${tgtLabelX}" y="${carY + 3}" font-size="9.5" font-weight="600" fill="#374151">Target</text>
      <circle cx="${egoPos[0]}" cy="${egoPos[1]}" r="5.5" fill="#111827"/>
      <text x="${Number(egoPos[0]) + 10}" y="${Number(egoPos[1]) + 4}" font-size="9.5" font-weight="700" fill="#111827">Ego</text>
    `;
  }

  function renderAlpamayo() {
    const list = MANIFEST.alpamayo;
    const sc = list[alpState.idx];
    const hasAway = Boolean(sc.cf_away_hd);

    alpSceneTabs.innerHTML = "";
    list.forEach((item, idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "pill-tab" + (idx === alpState.idx ? " active" : "");
      b.textContent = item.tab_label;
      b.addEventListener("click", () => {
        alpState.idx = idx;
        alpState.mode = item.is_blinking_clip ? "clip" : "cf";
        renderAlpamayo();
      });
      alpSceneTabs.appendChild(b);
    });

    if (alpState.mode === "away" && !hasAway) alpState.mode = "cf";

    const intoBtn = sc.into_btn || "Right Blinker";
    const awayBtn = sc.away_btn || "Left Blinker";
    alpBtnAway.style.display = hasAway ? "inline-block" : "none";
    alpBtnAway.textContent = awayBtn;
    alpBtnCf.textContent = hasAway ? intoBtn : "RoadLight";
    alpBtnClip.textContent = sc.is_blinking_clip ? "▶ Live Blink" : "▶ Animate";

    if (alpState.mode === "orig") {
      alpMainImg.src = sc.orig_hd;
      alpImgBadge.textContent = sc.badge_orig;
    } else if (alpState.mode === "clip") {
      alpMainImg.src = sc.cf_clip + "?v=30fps";
      alpImgBadge.textContent = sc.clip_label || "30fps Smooth Toggle";
    } else if (alpState.mode === "away" && hasAway) {
      alpMainImg.src = sc.cf_away_hd;
      alpImgBadge.textContent = sc.badge_away || `RoadLight (${awayBtn} · Control)`;
    } else {
      alpMainImg.src = sc.cf_hd;
      alpImgBadge.textContent = sc.badge_cf;
    }

    if (hasAway) {
      alpZoomOrigImg.src = sc.cf_away_zoom;
      alpZoomCfImg.src = alpState.mode === "clip" ? (sc.cf_zoom_clip + "?v=30fps") : sc.cf_zoom;
      alpZoomOrigLbl.textContent = `${awayBtn} (Control)`;
      alpZoomCfLbl.textContent = alpState.mode === "clip" ? `${intoBtn} (30fps Blink)` : `${intoBtn} (Cut-In)`;
      alpZoomOrigBox.className = "alp-zoom-tile" + (alpState.mode === "away" ? " active-orig" : "");
      alpZoomCfBox.className = "alp-zoom-tile" + (alpState.mode === "cf" || alpState.mode === "clip" ? " active-cf" : "");
    } else {
      alpZoomOrigImg.src = sc.orig_zoom;
      alpZoomCfImg.src = alpState.mode === "clip" ? (sc.cf_zoom_clip + "?v=30fps") : sc.cf_zoom;
      alpZoomOrigLbl.textContent = "Original (Close-Up)";
      alpZoomCfLbl.textContent = alpState.mode === "clip" ? "RoadLight (30fps Toggle)" : "RoadLight Edit (Close-Up)";
      alpZoomOrigBox.className = "alp-zoom-tile" + (alpState.mode === "orig" ? " active-orig" : "");
      alpZoomCfBox.className = "alp-zoom-tile" + (alpState.mode === "cf" || alpState.mode === "clip" ? " active-cf" : "");
    }

    alpBtnOrig.className = "float-btn" + (alpState.mode === "orig" ? " active" : "");
    alpBtnCf.className = "float-btn" + (alpState.mode === "cf" ? " active-red" : "");
    alpBtnClip.className = "float-btn" + (alpState.mode === "clip" ? " active-red" : "");
    alpBtnAway.className = "float-btn" + (alpState.mode === "away" ? " active" : "");

    alpDeltaBanner.textContent = sc.delta_badge;
    alpDeltaBanner.className = "delta-banner " + sc.delta_kind;
    legOrigX.textContent = `${sc.traj_orig.x6.toFixed(1)} m`;
    legCfX.textContent = `${sc.traj_cf.x6.toFixed(1)} m`;

    alpVqaVal.textContent = sc.vqa_short || "0% CoC mentions lights";
    alpCaption.innerHTML = `<strong>${sc.title}.</strong> ${sc.summary}`;

    renderBevSvg(sc);
  }

  alpBtnOrig.addEventListener("click", () => { alpState.mode = "orig"; renderAlpamayo(); });
  alpBtnCf.addEventListener("click", () => { alpState.mode = "cf"; renderAlpamayo(); });
  alpBtnClip.addEventListener("click", () => { alpState.mode = "clip"; renderAlpamayo(); });
  alpBtnAway.addEventListener("click", () => { alpState.mode = "away"; renderAlpamayo(); });
  alpZoomOrigBox.addEventListener("click", () => {
    const sc = MANIFEST.alpamayo[alpState.idx];
    alpState.mode = sc.cf_away_hd ? "away" : "orig";
    renderAlpamayo();
  });
  alpZoomCfBox.addEventListener("click", () => {
    alpState.mode = alpState.mode === "cf" ? "clip" : "cf";
    renderAlpamayo();
  });

  // ============================================================================
  // 1B. AUTO-PLAYING LIVE BLINKING & MOVING VIDEO CLIPS STRIP
  // ============================================================================
  const liveClipsGrid = document.getElementById("liveClipsGrid");
  function renderLiveClips() {
    if (!MANIFEST || !MANIFEST.live_clips) return;
    liveClipsGrid.innerHTML = "";
    MANIFEST.live_clips.forEach((c) => {
      const card = document.createElement("div");
      card.className = "live-clip-card";
      card.innerHTML = `
        <div class="live-clip-media">
          <img src="${c.src}?v=30fps" alt="${c.title}" />
          <div class="live-clip-pill"><span class="pulse-dot"></span>${c.tag}</div>
        </div>
        <div class="live-clip-title">${c.title}</div>
      `;
      card.addEventListener("click", () => openLightbox(c.src + "?v=30fps"));
      liveClipsGrid.appendChild(card);
    });
  }

  // ============================================================================
  // 2. REAL-ROAD 4-WAY BASELINE COMPARISON (4 ROWS x 5 COLS)
  // ============================================================================
  const baselineRows = document.getElementById("baselineRows");
  const baseModeInput = document.getElementById("baseModeInput");
  const baseModeBp = document.getElementById("baseModeBp");
  const baseCol0Head = document.getElementById("baseCol0Head");

  let baseState = { col0: "src" }; // "src" | "bp"

  function renderBaseline() {
    if (!MANIFEST || !MANIFEST.baseline) return;
    baseModeInput.classList.toggle("active", baseState.col0 === "src");
    baseModeBp.classList.toggle("active", baseState.col0 === "bp");
    baseCol0Head.textContent = baseState.col0 === "src" ? "Input" : "24-Ch Blueprint";

    baselineRows.innerHTML = "";
    MANIFEST.baseline.forEach((row, idx) => {
      const block = document.createElement("div");
      block.className = "baseline-row-block";

      const meta = document.createElement("div");
      meta.className = "baseline-row-meta";
      meta.innerHTML = `<span class="row-task">${idx + 1}. ${row.task_tag}</span><span class="row-veh">${row.vehicle}</span>`;
      block.appendChild(meta);

      const grid = document.createElement("div");
      grid.className = "baseline-5grid";

      const cols = [
        { src: baseState.col0 === "src" ? row.src : row.bp, alt: baseState.col0 === "src" ? "Input" : "24-Ch Blueprint", note: baseState.col0 === "src" ? "Source" : "24-Ch Blueprint", cls: "" },
        { src: row.zeroshot, alt: "Zero-Shot FLUX.3", note: row.zs_badge, cls: "fail" },
        { src: row.textonly, alt: "Text-Only LoRA", note: row.to_badge, cls: "fail" },
        { src: row.ours, alt: "RoadLight (Ours)", note: row.ours_badge, cls: "ours", isOurs: true },
        { src: row.gt, alt: "Ground Truth", note: "Real Camera GT", cls: "" },
      ];

      cols.forEach((col) => {
        const tile = document.createElement("div");
        tile.className = "baseline-tile" + (col.isOurs ? " is-ours" : "");

        const frame = document.createElement("div");
        frame.className = "baseline-tile-frame";
        frame.innerHTML = `<img src="${col.src}" alt="${row.vehicle} — ${col.alt}" loading="lazy" />`;
        frame.addEventListener("click", () => openLightbox(col.src));
        tile.appendChild(frame);

        const note = document.createElement("div");
        note.className = "baseline-tile-note" + (col.cls ? " " + col.cls : "");
        note.textContent = col.note;
        tile.appendChild(note);

        grid.appendChild(tile);
      });

      block.appendChild(grid);
      baselineRows.appendChild(block);
    });
  }

  baseModeInput.addEventListener("click", () => { baseState.col0 = "src"; renderBaseline(); });
  baseModeBp.addEventListener("click", () => { baseState.col0 = "bp"; renderBaseline(); });

  // ============================================================================
  // 3. HIGH-RES 768x768 REAL-ROAD CURTAIN SLIDER
  // ============================================================================
  const realCurtainWrap = document.getElementById("realCurtainWrap");
  const realCurtainClip = document.getElementById("realCurtainClip");
  const realLeftImg = document.getElementById("realLeftImg");
  const realRightImg = document.getElementById("realRightImg");
  const realBlinkImg = document.getElementById("realBlinkImg");
  const realDivider = document.getElementById("realDivider");
  const realHandle = document.getElementById("realHandle");
  const realModePair = document.getElementById("realModePair");
  const realModeBlink = document.getElementById("realModeBlink");
  const realModeDiff = document.getElementById("realModeDiff");
  const realLeftLbl = document.getElementById("realLeftLbl");
  const realRightLbl = document.getElementById("realRightLbl");
  const realCaption = document.getElementById("realCaption");
  const realCatTabs = document.getElementById("realCatTabs");
  const realGalleryGrid = document.getElementById("realGalleryGrid");

  let realState = { idx: 0, mode: "pair", split: 50, cat: "all" };

  function updateRealCurtain(pct) {
    realState.split = Math.max(2, Math.min(98, pct));
    realCurtainClip.style.width = `${realState.split}%`;
    realDivider.style.left = `${realState.split}%`;
    realHandle.style.left = `${realState.split}%`;
    realLeftImg.style.width = `${realCurtainWrap.clientWidth}px`;
  }

  let dragReal = false;
  function moveRealCurtain(e) {
    const rect = realCurtainWrap.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    updateRealCurtain((x / rect.width) * 100);
  }
  realCurtainWrap.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".float-switch") || realState.mode === "blink") return;
    dragReal = true;
    realCurtainWrap.setPointerCapture(e.pointerId);
    moveRealCurtain(e);
  });
  realCurtainWrap.addEventListener("pointermove", (e) => { if (dragReal) moveRealCurtain(e); });
  realCurtainWrap.addEventListener("pointerup", () => (dragReal = false));
  window.addEventListener("resize", () => updateRealCurtain(realState.split));

  function renderReal768() {
    const list = MANIFEST.real768;
    const item = list[realState.idx];
    const isBlinkMode = realState.mode === "blink";

    realBlinkImg.style.display = isBlinkMode ? "block" : "none";
    realCurtainClip.style.display = isBlinkMode ? "none" : "block";
    realDivider.style.display = isBlinkMode ? "none" : "block";
    realHandle.style.display = isBlinkMode ? "none" : "flex";
    realLeftLbl.style.display = isBlinkMode ? "none" : "block";
    realCurtainWrap.style.cursor = isBlinkMode ? "default" : "ew-resize";

    if (isBlinkMode) {
      realBlinkImg.src = item.blink + "?v=30fps";
      realRightLbl.textContent = item.is_blink ? `● 30fps Blink (${item.task})` : `● 30fps Smooth Toggle (${item.task})`;
    } else {
      // Left = Real Camera Input (Lights ON), Right = RoadLight De-Lit (Lights OFF) or ΔI Pure Light!
      realLeftImg.src = item.on;
      realRightImg.src = realState.mode === "pair" ? item.off : item.diff;
      realLeftLbl.textContent = `Real Input (${item.task} ON)`;
      realRightLbl.textContent = realState.mode === "pair" ? "RoadLight De-Lit (Lights OFF)" : "ΔI Pure Light Removed";
      requestAnimationFrame(() => updateRealCurtain(realState.split));
    }

    realModePair.classList.toggle("active", realState.mode === "pair");
    realModeBlink.className = "float-btn" + (isBlinkMode ? " active-red" : "");
    realModeDiff.classList.toggle("active", realState.mode === "diff");
    realCaption.innerHTML = `<strong>${item.title} (${item.task}).</strong> ${item.caption}`;

    realGalleryGrid.innerHTML = "";
    list.forEach((it, idx) => {
      if (realState.cat !== "all" && it.cat !== realState.cat) return;
      const card = document.createElement("div");
      card.className = "gallery-thumb" + (idx === realState.idx ? " active" : "");
      const badge = it.is_blink ? `<div class="thumb-blink-tag">BLINK</div>` : "";
      card.innerHTML = `${badge}<img src="${it.on}" alt="${it.title}" loading="lazy"/><span>${it.title.split(" · ")[0]}</span>`;
      card.addEventListener("click", () => {
        realState.idx = idx;
        realState.mode = "pair";
        renderReal768();
      });
      realGalleryGrid.appendChild(card);
    });
  }

  realCatTabs.querySelectorAll("[data-rcat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      realState.cat = btn.getAttribute("data-rcat");
      realCatTabs.querySelectorAll("[data-rcat]").forEach((b) => b.classList.toggle("active", b === btn));
      // If active scene is filtered out, auto-select first visible scene in category
      if (realState.cat !== "all" && MANIFEST && MANIFEST.real768[realState.idx].cat !== realState.cat) {
        const firstIdx = MANIFEST.real768.findIndex((it) => it.cat === realState.cat);
        if (firstIdx >= 0) {
          realState.idx = firstIdx;
          realState.mode = MANIFEST.real768[firstIdx].is_blink ? "blink" : "pair";
        }
      }
      renderReal768();
    });
  });

  realModePair.addEventListener("click", () => { realState.mode = "pair"; renderReal768(); });
  realModeBlink.addEventListener("click", () => { realState.mode = "blink"; renderReal768(); });
  realModeDiff.addEventListener("click", () => { realState.mode = "diff"; renderReal768(); });

  // ============================================================================
  // 3. CONTINUOUS HDR SWEEP
  // ============================================================================
  const hdrImg = document.getElementById("hdrImg");
  const hdrGainBadge = document.getElementById("hdrGainBadge");
  const hdrSceneLabel = document.getElementById("hdrSceneLabel");
  const hdrSlider = document.getElementById("hdrSlider");
  const hdrTicks = document.getElementById("hdrTicks");
  const hdrPlayBtn = document.getElementById("hdrPlayBtn");
  const hdrGalleryGrid = document.getElementById("hdrGalleryGrid");

  let hdrState = { idx: 0, gainIdx: 3, timer: null };

  function renderHdr() {
    const items = MANIFEST.hdr;
    const item = items[hdrState.idx];
    const g = DATA.hdrGains[hdrState.gainIdx];

    hdrImg.src = item.frames[hdrState.gainIdx];
    hdrGainBadge.textContent = `Gain: ${g.toFixed(1)}×`;
    hdrSceneLabel.textContent = item.title;
    [...hdrTicks.children].forEach((sp, i) => sp.classList.toggle("active", i === hdrState.gainIdx));

    const sup = DATA.hdrTelemetry.super34b[hdrState.gainIdx];
    const edg = DATA.hdrTelemetry.edge2b[hdrState.gainIdx];
    const r1 = DATA.hdrTelemetry.r1_10b[hdrState.gainIdx];
    const maxDx = 8.0;

    document.getElementById("tSuperDx").textContent = `${sup.dx.toFixed(2)} m`;
    document.getElementById("tSuperBar").style.width = `${Math.min(100, (Math.abs(sup.dx) / maxDx) * 100)}%`;
    document.getElementById("tSuperMeta").textContent = `Braked: ${sup.braked}% · Δv_3s: ${sup.dv.toFixed(2)} m/s`;

    document.getElementById("tEdgeDx").textContent = `${edg.dx.toFixed(2)} m`;
    document.getElementById("tEdgeBar").style.width = `${Math.min(100, (Math.abs(edg.dx) / maxDx) * 100)}%`;
    document.getElementById("tEdgeMeta").textContent = `Braked: ${edg.braked}% · Δv_3s: ${edg.dv.toFixed(2)} m/s`;

    document.getElementById("tR1Dx").textContent = `${r1.dx.toFixed(2)} m`;
    document.getElementById("tR1Bar").style.width = `${Math.min(100, (Math.abs(r1.dx) / maxDx) * 100)}%`;
    document.getElementById("tR1Meta").textContent = `Braked: ${r1.braked}% · Δv_3s: ${r1.dv.toFixed(2)} m/s`;

    hdrGalleryGrid.innerHTML = "";
    items.forEach((it, idx) => {
      const card = document.createElement("div");
      card.className = "gallery-thumb" + (idx === hdrState.idx ? " active" : "");
      card.innerHTML = `<img src="${it.frames[4]}" alt="${it.title}" loading="lazy"/><span>${it.title.split(" (")[0]}</span>`;
      card.addEventListener("click", () => { hdrState.idx = idx; renderHdr(); });
      hdrGalleryGrid.appendChild(card);
    });
  }

  hdrSlider.addEventListener("input", () => { hdrState.gainIdx = parseInt(hdrSlider.value, 10); renderHdr(); });
  hdrPlayBtn.addEventListener("click", () => {
    if (hdrState.timer) {
      clearInterval(hdrState.timer);
      hdrState.timer = null;
      hdrPlayBtn.textContent = "Auto-Sweep";
      hdrPlayBtn.classList.remove("active");
    } else {
      hdrPlayBtn.textContent = "Pause";
      hdrPlayBtn.classList.add("active");
      hdrState.timer = setInterval(() => {
        hdrState.gainIdx = (hdrState.gainIdx + 1) % 6;
        hdrSlider.value = hdrState.gainIdx;
        renderHdr();
      }, 650);
    }
  });

  // ============================================================================
  // 4. QUANTITATIVE TABLES (BOTH VISIBLE DIRECTLY)
  // ============================================================================
  function fillTable(tableEl, capEl, tbl) {
    let html = "<thead><tr>" + tbl.headers.map((h) => `<th>${h}</th>`).join("") + "</tr></thead><tbody>";
    tbl.rows.forEach((row) => {
      const last = row[row.length - 1];
      const isHi = last && typeof last === "object" && last.highlight;
      const cells = isHi ? row.slice(0, -1) : row;
      html += `<tr class="${isHi ? "highlight-row" : ""}">`;
      cells.forEach((c) => {
        html += c && typeof c === "object" ? `<td class="${c.cls || ""}">${c.v}</td>` : `<td>${c}</td>`;
      });
      html += "</tr>";
    });
    html += "</tbody>";
    tableEl.innerHTML = html;
    capEl.innerHTML = tbl.caption;
  }

  // ── Init ────────────────────────────────────────────────────────────────────
  async function init() {
    fillTable(document.getElementById("datasetBenchTable"), document.getElementById("datasetCaption"), DATA.tables.dataset);
    fillTable(document.getElementById("vlaBenchTable"), document.getElementById("vlaCaption"), DATA.tables.vla5);
    fillTable(document.getElementById("controlBenchTable"), document.getElementById("controlCaption"), DATA.tables.control);
    try {
      const resp = await fetch("assets/hd/manifest_hd.json");
      MANIFEST = await resp.json();
      renderAlpamayo();
      renderLiveClips();
      renderBaseline();
      renderReal768();
      renderHdr();
    } catch (err) {
      console.error("RoadLight init error:", err);
      showToast("Error loading visual assets.");
    }
  }

  init();
})();
