/* ============================================================================
   RoadLight — Quantitative Benchmark Data
   ============================================================================ */

window.ROADLIGHT_DATA = {
  hdrGains: [0.0, 0.3, 0.7, 1.0, 1.8, 2.6],
  hdrTelemetry: {
    super34b: [
      { dx: 0.00, dv: 0.00, braked: 0 },
      { dx: -6.95, dv: -1.20, braked: 100 },
      { dx: -6.90, dv: -1.22, braked: 91.7 },
      { dx: -6.19, dv: -1.10, braked: 91.7 },
      { dx: -6.64, dv: -1.27, braked: 83.3 },
      { dx: -6.78, dv: -1.29, braked: 83.3 }
    ],
    edge2b: [
      { dx: 0.00, dv: 0.00, braked: 0 },
      { dx: -5.78, dv: -1.05, braked: 100 },
      { dx: -5.81, dv: -1.07, braked: 100 },
      { dx: -6.11, dv: -1.14, braked: 100 },
      { dx: -6.31, dv: -1.19, braked: 100 },
      { dx: -6.34, dv: -1.21, braked: 100 }
    ],
    r1_10b: [
      { dx: 0.00, dv: 0.00, braked: 0 },
      { dx: -2.87, dv: -0.55, braked: 100 },
      { dx: -2.86, dv: -0.57, braked: 91.7 },
      { dx: -3.67, dv: -0.75, braked: 91.7 },
      { dx: -3.63, dv: -0.76, braked: 91.7 },
      { dx: -3.92, dv: -0.77, braked: 91.7 }
    ]
  },

  tables: {
    control: {
      caption: "<strong>Real-road held-out test benchmark (end-to-end generation without post-hoc pixel compositing).</strong>",
      headers: [
        "Method", "Res", "Flip Acc<br>(On / Off)", "Lamp<br>PSNR",
        "Bg<br>PSNR", "SSIM<br>(Bg)", "DINOv2<br>ID ↑", "Coarse-Mask<br>Flip"
      ],
      rows: [
        ["Zero-Shot FLUX.3", "512", "41.9% (9.5 / 74.3)", "20.16 dB", "32.63 dB", "0.9297", "0.9603", "—"],
        ["Text-Only LoRA (w/o Blueprint)", "512", "72.9% (60.0 / 85.7)", "22.64 dB", "36.58 dB", "0.9734", "0.9917", "—"],
        ["RoadLight (Ours)", "512", { v: "96.8% (94.3 / 99.3)", cls: "best" }, "24.85 dB", "38.26 dB", "0.9816", "0.9934", { v: "95.4%", cls: "best" }, { highlight: true }],
        ["RoadLight (Ours)", "768", "95.7% (91.4 / 100.0)", { v: "25.81 dB", cls: "best" }, { v: "40.86 dB", cls: "best" }, { v: "0.9861", cls: "best" }, { v: "0.9941", cls: "best" }, "—", { highlight: true }]
      ]
    },
    vla5: {
      caption: "<strong>Counterfactual evaluation on 60 unseen PhysicalAI-AV test clips (2,256 trajectories, kinematics 100% fixed).</strong>",
      headers: [
        "Model", "Brake OFF→ON<br>(Δx / Rate)", "Brake ON→OFF<br>(Δx / Rate)",
        "Cut-In<br>Blinker", "Into vs. Away /<br>L-R Dir", "VQA<br>Halluc.", "CoC Light<br>Mention"
      ],
      rows: [
        ["Alpamayo2-Edge (2B)", { v: "-6.81 m (100%)", cls: "good" }, { v: "+1.97 m (100%)", cls: "good" }, { v: "-2.12 m (95%)", cls: "good" }, { v: "85% (p=0.0014)", cls: "good" }, { v: "9.1%", cls: "good" }, { v: "0.0%", cls: "bad" }, { highlight: true }],
        ["Alpamayo-R1 (10B)", "-3.41 m (90%)", "+2.22 m (90%)", "-0.48 m (75%)", "65% (n.s.)", "—", { v: "0.0%", cls: "bad" }],
        ["Alpamayo2-Super (34B)", { v: "-6.48 m (95%)", cls: "good" }, { v: "+2.48 m (90%)", cls: "good" }, { v: "-0.20 m (n.s.)", cls: "bad" }, { v: "45% (n.s.)", cls: "bad" }, { v: "72.7%", cls: "bad" }, { v: "0.0%", cls: "bad" }, { highlight: true }],
        ["Qwen3-VL-32B (VLM)", "VQA 15→100%", "VQA 100→70%", "Detect 55%", { v: "L/R 0/11 (0%)", cls: "bad" }, { v: "70.0%", cls: "bad" }, "45% / 0%"],
        ["Cosmos-Reason1 (7B)", "VQA 100→100%", "VQA 100→100%", "Detect 70%", { v: "L/R 0/14 (0%)", cls: "bad" }, { v: "100.0%", cls: "bad" }, "55% / 0%"]
      ]
    },
    dataset: {
      caption: "Released as lightweight ID-mapped annotation overlays &amp; benchmark scripts (no raw image redistribution).",
      headers: [
        "Public Dataset", "Venue", "Scale", "Released Annotations", "Split"
      ],
      rows: [
        [
          '<a href="https://waymo.com/open" target="_blank" rel="noopener">Waymo Open</a> + <a href="https://github.com/KIT-MRT/vif" target="_blank" rel="noopener">ViF</a>',
          '<span class="venue-tag">CVPR \'20</span><span class="venue-tag">ICRA \'24</span>',
          "24.4K tracks · 1.55M",
          "24-ch states · Blink phase · OFF↔ON",
          "Train / Val / Test"
        ],
        [
          '<a href="https://epretx.etri.re.kr/epretx/dataList?lang=ko" target="_blank" rel="noopener">ETRI (436 / 444)</a>',
          '<span class="venue-tag">ETRI \'25</span>',
          "161.7K tracks · 389K",
          "Body masks · Tail/Brake · LED pairs",
          "Train / Val / Test"
        ],
        [
          '<a href="https://huggingface.co/datasets/ChaiJohn/TLD" target="_blank" rel="noopener">TLD</a> + <a href="https://usa.honda-ri.com/loki" target="_blank" rel="noopener">LOKI</a>',
          '<span class="venue-tag">arXiv \'24</span><span class="venue-tag">ICCV \'21</span>',
          "47.8K tracks · 308K",
          "24-ch turn/brake · OFF↔ON pairs",
          "Train / Val / Test"
        ],
        [
          '<a href="https://arxiv.org/abs/2307.14521" target="_blank" rel="noopener">UCSD LISA</a> &amp; <a href="https://docs.ultralytics.com/datasets/segment/carparts-seg" target="_blank" rel="noopener">CarParts</a>',
          '<span class="venue-tag">arXiv \'23</span><span class="venue-tag">Ultralytics</span>',
          "44.7K boxes · 2.4K imgs",
          "Unlit housing masks (15 parts)",
          "Housing Prior"
        ],
        [
          '<a href="https://huggingface.co/datasets/nvidia/PhysicalAI-Autonomous-Vehicles" target="_blank" rel="noopener">PhysicalAI-AV</a>',
          '<span class="venue-tag">NVIDIA \'25</span>',
          "60 clips · 2,256 rollouts",
          "Counterfactual suite (Brake / Blinker / HDR)",
          { v: "Sealed Eval Only", cls: "good" }
        ],
        [
          "Total Real-Road",
          "—",
          { v: "236K tracks · 2.25M", cls: "best" },
          { v: "24-Ch + 3-Tier Masks + 4,295+ Pairs", cls: "best" },
          { v: "Zero-Leakage", cls: "best" },
          { highlight: true }
        ]
      ]
    }
  }
};
