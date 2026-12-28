"""
High-precision dual-layer CSE concept knowledge base — Part 3 (Topics 10–14).
Raw strings only (zero SyntaxWarnings).
"""

CONCEPTS_PART3 = {
    "cse-bank-10-ai-ml-emerging": [
        {
            "tag": "AI, Machine Learning & Algorithms",
            "keywords": [r"supervised", r"unsupervised", r"reinforcement", r"neural network", r"deep learning", r"\bcnn\b", r"\brnn\b", r"\bllm\b", r"\bnlp\b", r"regression", r"classification", r"clustering", r"decision tree", r"svm", r"k-means", r"knn", r"expert system", r"fuzzy", r"heuristic", r"a\*", r"machine learning", r"\bml\b", r"\bai\b", r"artificial intelligence"],
            "answer": r"""### Simple Intuition
- **Supervised:** Learning with an **answer key** (labeled spam vs ham emails).
- **Unsupervised:** Sorting unmarked coins into piles by size (**no labels**!).
- **Reinforcement:** Training a puppy with **rewards & penalties**!

### Exam-Ready Answer
| Paradigm | Data | Task | Key Algorithms |
|---|---|---|---|
| **Supervised** | Labeled `(X, y)` | Classification & Regression | Linear/Logistic Reg, **SVM**, Decision Tree, Random Forest, KNN, Naive Bayes |
| **Unsupervised** | Unlabeled `X` | Clustering / Dim. Reduction | **K-Means**, Hierarchical, **PCA**, Apriori |
| **Reinforcement** | States + Rewards | Optimal policy | Q-Learning, DQN, PPO |

> [!TIP]
> **AI ⊃ ML ⊃ Deep Learning!** Deep Learning uses multi-layer neural networks (**CNN** for images, **RNN/Transformers** for text/sequences).""",
            "takeaway": "Supervised=labeled, Unsupervised=unlabeled, RL=rewards | AI ⊃ ML ⊃ Deep Learning.",
            "rubric": [("Distinguish all 3 ML paradigms", 0.35), ("Cite 3–5 accurate algorithms", 0.35), ("Give real-world example", 0.30)],
        },
        {
            "tag": "Overfitting, Evaluation & Bias-Variance",
            "keywords": [r"overfit", r"underfit", r"confusion matrix", r"precision", r"recall", r"f1", r"bias.*variance", r"regulariz", r"dropout", r"cross.?validation"],
            "answer": r"""### Simple Intuition
**Overfitting** is memorizing mock-test answers verbatim — **100% in practice, fail on the real exam!** **Underfitting** is barely studying at all — low score on both!

### Exam-Ready Answer
- **Overfitting (High Variance):** `train acc >> test acc`. *Fixes:* More data, **L1/L2 Regularization**, **Dropout**, Pruning, **k-Fold Cross-Validation**.
- **Underfitting (High Bias):** Low train & test accuracy. *Fixes:* Richer model, better features.

> [!FORMULA]
> `Precision = TP/(TP+FP)` | `Recall = TP/(TP+FN)` | **`F1 = 2·P·R / (P+R)`** *(Fraud/Disease → maximize **Recall**; Spam filter → maximize **Precision**!)*""",
            "takeaway": "Overfit=high variance (memorized noise) | Fraud cares about Recall, Spam cares about Precision.",
            "rubric": [("Contrast Overfit vs Underfit", 0.35), ("List 3+ concrete fixes", 0.35), ("Write exact Precision/Recall/F1 formulas", 0.30)],
        },
        {
            "tag": "Cloud (IaaS/PaaS/SaaS) & Edge Computing",
            "keywords": [r"cloud", r"iaas", r"paas", r"saas", r"edge computing", r"fog", r"data center", r"green computing", r"serverless", r"virtual machine"],
            "answer": r"""### Simple Intuition
**Pizza Analogy:** **IaaS** = rent a kitchen + oven • **PaaS** = dough ready, just add sauce (your code!) • **SaaS** = pizza delivered hot, just eat (Gmail)! **Edge Computing** puts the mini-oven right next to the IoT sensor for zero wait!

### Exam-Ready Answer
| Model | Provider Manages | You Manage | Examples |
|---|---|---|---|
| **IaaS** | Hardware, Network, Hypervisor | OS, Runtime, Code, Data | AWS EC2, Azure VMs |
| **PaaS** | Above + OS, Runtime | **Code & Data** | App Engine, Heroku |
| **SaaS** | **Everything** | Settings / Usage | Gmail, Microsoft 365 |

- **Edge vs Cloud:** Cloud = centralized massive compute, higher latency. **Edge** = local processing near sensor, ultra-low latency (smart grids, self-driving cars).

> [!TIP]
> Mention **Deployment Models** too: **Public, Private, Hybrid, Community**!""",
            "takeaway": "IaaS=VMs, PaaS=deploy code, SaaS=ready app | Edge = low-latency processing near IoT device.",
            "rubric": [("Compare IaaS/PaaS/SaaS clearly", 0.45), ("Contrast Cloud vs Edge with example", 0.30), ("Mention deployment models or security", 0.25)],
        },
        {
            "tag": "Big Data, Blockchain, IoT & IR 4.0",
            "keywords": [r"big data", r"blockchain", r"iot", r"internet of things", r"ir ?4\.0", r"4th industrial", r"industry 4", r"quantum", r"vr", r"ar", r"5g", r"digital twin", r"hadoop", r"mapreduce", r"metaverse"],
            "answer": r"""### Simple Intuition
**Blockchain** is a **public glass notebook** glued page-to-page by math hashes — nobody can rip out or rewrite page 3 without breaking every page after it!

### Exam-Ready Answer
- **Big Data 5 Vs:** **V**olume, **V**elocity, **V**ariety, **V**eracity, **V**alue *(Hadoop HDFS + MapReduce / Spark)*.
- **Blockchain:** Decentralized, **immutable**, transparent hash-chained ledger validated via consensus (**PoW / PoS**).
- **IR 4.0 Pillars:** AI/ML, IoT, Cloud/Edge, Big Data, Robotics, Blockchain, Cyber-Physical Systems.

> [!TIP]
> Pair with a **Bangladesh use case**: smart prepaid meters (IoT/Edge), land registry verification (Blockchain), digital census analytics (Big Data).""",
            "takeaway": "Big Data=5Vs | Blockchain=immutable hash-chained ledger | IR 4.0 = AI+IoT+Cloud+Robotics+Blockchain.",
            "rubric": [("Define core properties accurately (5Vs / immutability)", 0.40), ("Explain workflow/consensus briefly", 0.35), ("Cite concrete BD/global application", 0.25)],
        },
    ],

    "cse-bank-11-electronics-telecom": [
        {
            "tag": "DC/AC Circuits, KVL/KCL, Thevenin & Op-Amp",
            "keywords": [r"thevenin", r"norton", r"kvl", r"kcl", r"kirchhoff", r"op-?amp", r"transformer", r"resistor", r"capacitor", r"inductor", r"ohm", r"power factor", r"voltage", r"current", r"ac\b", r"dc\b", r"rms", r"watt", r"circuit", r"efficiency", r"bridge"],
            "answer": r"""### Simple Intuition
**Voltage (`V`)** = water pressure • **Current (`I`)** = flow • **Resistance (`R`)** = narrow pipe. **Thevenin** shrinks a tangled network into **1 simple battery (`V_th`) + 1 resistor (`R_th`)**!

### Exam-Ready Answer
> [!FORMULA]
> - `V = I·R` | `P = VI = I²R = V²/R` | `V_rms = V_m / √2`
> - **Inverting Op-Amp:** `A_v = −R_f / R_in` | **Non-Inverting:** `A_v = 1 + R_f / R_in`
> - **Transformer:** `V₁/V₂ = N₁/N₂ = I₂/I₁` | **Thevenin:** `I_L = V_th / (R_th + R_L)`

**Thevenin 3 Steps:** Remove `R_L` → find open-circuit `V_th` → deactivate sources (V→short, I→open) → find `R_th`!""",
            "takeaway": "Inv Op-Amp=−Rf/Rin | Non-Inv=1+Rf/Rin | V_th: open load, kill sources for R_th.",
            "rubric": [("State correct law/theorem formula", 0.35), ("Show step-by-step circuit reduction", 0.40), ("Give final answer with units", 0.25)],
        },
        {
            "tag": "Diodes, Zener, Rectifier, BJT & MOSFET",
            "keywords": [r"diode", r"zener", r"rectifier", r"transistor", r"bjt", r"mosfet", r"filter", r"amplifier", r"semiconductor", r"ripple"],
            "answer": r"""### Simple Intuition
A **Diode** is a **one-way street** for current. A **Zener Diode** works safely in reverse to keep voltage rock-steady! **BJT** is controlled by *current*; **MOSFET** is controlled by *voltage* (tiny power → modern CPUs!).

### Exam-Ready Answer
- **Half-Wave vs Full-Wave Rectifier:** Max eff **`40.6%` vs `81.2%`** • Ripple freq `f` vs **`2f`** • Pivot factor: Bridge `PIV = V_m`, Center-tap `2V_m`.
- **Zener Diode:** Operates in **reverse breakdown** → **Voltage Regulator**.
- **BJT vs MOSFET:** Current-controlled (lower input Z) vs **Voltage-controlled (ultra-high input Z, CMOS logic)**.

> [!TIP]
> Capacitors smooth rectifier output ripple (`f_ripple = 2f` is much easier to filter than `f`!).""",
            "takeaway": "Zener=regulator | Full-wave eff=81.2% (2f) | BJT=current-ctrl, MOSFET=voltage-ctrl.",
            "rubric": [("Accurate semiconductor behavior", 0.40), ("Include efficiency/ripple/control comparison", 0.35), ("Clean diagram/application note", 0.25)],
        },
        {
            "tag": "Modulation (AM/FM/PCM) & Mobile (LTE/5G)",
            "keywords": [r"modulat", r"\bam\b", r"\bfm\b", r"\bpm\b", r"\bpcm\b", r"ask", r"fsk", r"psk", r"qam", r"lte", r"4g", r"5g", r"gsm", r"cdma", r"nyquist", r"sampling", r"quantiz", r"telecom", r"wireless", r"antenna", r"snr", r"decibel", r"db\b"],
            "answer": r"""### Simple Intuition
**Modulation** piggybacks your slow **voice message** onto a fast **carrier wave**. **AM** varies wave *height*; **FM** varies wave *frequency* (much cleaner sound against static!).

### Exam-Ready Answer
| Feature | AM | FM |
|---|---|---|
| Varied | Amplitude | **Frequency** (const amp) |
| Noise Immunity | Poor | **Excellent** |
| Bandwidth | `2·f_m` | `2(Δf + f_m)` (Carson's) |

```flow
PCM: Analog -> Sampling (f_s ≥ 2·f_max) -> Quantization (L = 2^n) -> Encoding (n bits) -> Bit Rate = n × f_s
```
- **5G Pillars:** **eMBB** (high speed), **URLLC** (ultra-low latency), **mMTC** (massive IoT).
- **dB:** `10 log₁₀(P₂/P₁)` (power) | `20 log₁₀(V₂/V₁)` (voltage).""",
            "takeaway": "PCM=Sample(≥2fmax)→Quantize→Encode | FM beats AM on noise | 5G=eMBB+URLLC+mMTC.",
            "rubric": [("Accurate AM/FM/PCM explanation", 0.40), ("Include formula or block diagram", 0.35), ("Mention noise/BW/5G trait", 0.25)],
        },
        {
            "tag": "Optical Fiber & Satellite Communication",
            "keywords": [r"optical fiber", r"fiber", r"satellite", r"microwave", r"total internal", r"single.?mode", r"multi.?mode"],
            "answer": r"""### Simple Intuition
**Optical Fiber** traps laser light inside a glass hair using **Total Internal Reflection** (like mirrors lining a tunnel!), immune to lightning/EMI interference!

### Exam-Ready Answer
- **Condition for TIR:** Light travels `Core → Cladding` with **`n_core > n_cladding`** at angle `θ > θ_c`.
- **Single-Mode vs Multi-Mode:** Single (~9 µm, laser, **long distance backbone/submarine**, low dispersion) vs Multi (50/62.5 µm, LED, short LAN).
- **Fiber vs Satellite:** Fiber = ultra-high BW, low latency (~10–30 ms). GEO Satellite = huge coverage, high latency (~250–280 ms one-way at 35,786 km!).""",
            "takeaway": "Fiber = TIR (n_core > n_clad), EMI-immune | GEO Satellite ≈ 35,786 km, high RTT!",
            "rubric": [("Explain TIR physics clearly", 0.35), ("Compare Single vs Multi-mode or Fiber vs Sat", 0.40), ("Give key specs/advantages", 0.25)],
        },
    ],

    "cse-bank-12-discrete-automata": [
        {
            "tag": "Logic, Proofs, Sets & Combinatorics",
            "keywords": [r"tautology", r"contradiction", r"contrapositive", r"converse", r"inverse", r"truth table", r"combinator", r"permut", r"combination", r"pigeonhole", r"relation", r"equivalence", r"poset", r"set\b", r"venn", r"induction", r"predicate", r"quantifier", r"discrete"],
            "answer": r"""### Simple Intuition
`p → q` (*"If it rains, road is wet"*) is **ONLY FALSE** when **it rains (`T`) yet the road is dry (`F`)**! Its **Contrapositive** (`¬q → ¬p`: *"Not wet → didn't rain"*) is always 100% identical!

### Exam-Ready Answer
| Statement | Formula | Equiv. to `p → q`? |
|---|---|---|
| **Contrapositive** | `¬q → ¬p` | **YES** |
| Converse / Inverse | `q → p` / `¬p → ¬q` | NO (equiv. to each other) |

> [!FORMULA]
> `P(n,r) = n!/(n−r)!` | `C(n,r) = n!/(r!(n−r)!)` | `|A∪B| = |A|+|B|−|A∩B|` | **Equivalence Relation:** Reflexive + Symmetric + Transitive. """,
            "takeaway": "p→q ≡ ¬q→¬p (only F on T→F) | Equiv = R + S + T.",
            "rubric": [("Correct logical/set/counting formula", 0.35), ("Accurate truth table or proof", 0.40), ("Clear final conclusion", 0.25)],
        },
        {
            "tag": "Automata (DFA/NFA/Regex) & Compiler Phases",
            "keywords": [r"\bdfa\b", r"\bnfa\b", r"automata", r"regex", r"regular expression", r"pumping lemma", r"cfg\b", r"context-free", r"turing", r"compiler", r"lexical", r"token", r"parser", r"parse tree", r"syntax", r"semantic", r"ll\(1\)", r"lr\(", r"shift-reduce", r"grammar", r"chomsky"],
            "answer": r"""### Simple Intuition
A **Compiler** is a factory line: **Lexical** chops text into *words (tokens)* → **Syntax** checks *grammar* → **Semantic** checks *meaning* → **Optimizer** speeds it up → **Code Gen** emits machine instructions!

### Exam-Ready Answer
```flow
Source -> Lexical (Tokens) -> Syntax (Parse Tree) -> Semantic (Types) -> IR Gen -> Optimizer -> Target Code
```

| Chomsky Type | Language | Machine |
|---|---|---|
| Type 3 | **Regular** (Regex) | **DFA / NFA** (equal power!) |
| Type 2 | **Context-Free** (CFG) | **PDA** (1 stack) |
| Type 1 | Context-Sensitive | LBA |
| Type 0 | Recursively Enumerable | **Turing Machine** |

> [!TRAP]
> **Lexical Token Counting:** Count every keyword, identifier, operator, literal & `; , ( ) { }`. A quoted string `"hello world"` = **1 SINGLE token**!""",
            "takeaway": "Lex→Syntax→Semantic→IR→Opt→CodeGen | DFA≡NFA (Regular), PDA=CFG | Quoted string = 1 token.",
            "rubric": [("Correct phases / Chomsky level", 0.40), ("Exact state diagram or token list", 0.35), ("Note edge cases cleanly", 0.25)],
        },
    ],

    "cse-bank-13-fundamentals": [
        {
            "tag": "Memory (RAM/ROM/SRAM/DRAM/SSD/RAID)",
            "keywords": [r"ram", r"rom", r"sram", r"dram", r"eeprom", r"ssd", r"hdd", r"raid", r"storage", r"cache", r"bios", r"firmware", r"memory"],
            "answer": r"""### Simple Intuition
**RAM** = desk workspace (clears when power cuts!). **SSD/HDD** = filing cabinet (permanent!). **SRAM** is super-fast cache memory that never needs refreshing; **DRAM** is cheaper main RAM that refreshes constantly!

### Exam-Ready Answer
| Type | Volatile? | Refresh? | Typical Use |
|---|---|---|---|
| **SRAM** | Yes | **No** (6T cell) | CPU L1/L2/L3 Cache |
| **DRAM** | Yes | **Yes** (capacitor) | Main system RAM |
| **ROM / Flash** | **No** | No | BIOS/UEFI **Firmware**, SSD |

- **RAID 0:** Striping (fast, 0 redundancy) • **RAID 1:** Mirroring (50% capacity, safe) • **RAID 5:** Striping + distributed parity (min 3 disks, survives 1 failure).

> [!TIP]
> **SSD vs HDD:** SSD uses NAND flash (no moving parts, ~10× faster random I/O, shockproof); HDD uses spinning magnetic platters (cheaper per TB).""",
            "takeaway": "SRAM=cache (no refresh) | DRAM=RAM | Firmware=ROM/Flash | RAID 5 needs ≥3 disks.",
            "rubric": [("Accurate volatile/refresh/speed specs", 0.40), ("Clear comparison table", 0.35), ("Practical hardware example", 0.25)],
        },
        {
            "tag": "Hardware, Software Types, Encoding & Office",
            "keywords": [r"cpu", r"motherboard", r"printer", r"scanner", r"input", r"output", r"software", r"system software", r"application", r"unicode", r"ascii", r"excel", r"word", r"powerpoint", r"generation", r"supercomputer", r"speed", r"byte", r"bit", r"usb", r"hdmi", r"ups"],
            "answer": r"""### Simple Intuition
- **System Software** runs the machine itself (Linux, Windows, device drivers).
- **Application Software** helps *you* work (Excel, Chrome, Photoshop).
- **Unicode (`UTF-8`)** supports **Bangla + every world language**, unlike 7-bit English-only **ASCII**!

### Exam-Ready Answer
- **Units:** `1 Byte = 8 bits`, `1 KB = 1024 B (KiB)`, `1 MB = 1024 KB`.
- **Encoding:** `ASCII` (7-bit = 128 chars) • `Extended ASCII` (8-bit = 256) • **`Unicode / UTF-8`** (universal, Bangla `U+0980–U+09FF`).
- **Generations:** 1st Vacuum Tube → 2nd Transistor → 3rd IC → 4th Microprocessor (VLSI) → 5th AI/ULSI.
- **Excel Quick Facts:** Formulas start with `=`; `$A$1` = absolute ref; `VLOOKUP`/`INDEX-MATCH`, `COUNTIF`, `SUM`.

> [!TIP]
> **UPS vs IPS:** UPS switches in milliseconds with clean sine wave for PCs; IPS handles longer home backups.""",
            "takeaway": "System SW=OS/drivers | App SW=Excel/Browser | ASCII=7-bit, Unicode=Bangla+global.",
            "rubric": [("Clear definitions & accurate specs", 0.40), ("Concrete examples per category", 0.35), ("Include comparison/unit facts", 0.25)],
        },
    ],

    "cse-bank-14-web-tech": [
        {
            "tag": "HTML, CSS & JavaScript Validation",
            "keywords": [r"html", r"css", r"javascript", r"\bjs\b", r"dom", r"validation", r"form", r"table", r"responsive", r"bootstrap", r"box model", r"seo"],
            "answer": r"""### Simple Intuition
**HTML** = skeleton (tables, forms) • **CSS** = clothes & layout (Box Model) • **JavaScript** = reflexes (checking phone numbers before Submit!).

### Exam-Ready Answer
```html
<!-- BD 11-Digit Mobile Validation (Classic Exam Question!) -->
<form onsubmit="return checkPhone()">
  <input id="phone" placeholder="017XXXXXXXX" required />
  <button type="submit">Submit</button>
</form>
<script>
function checkPhone() {
  const val = document.getElementById('phone').value.trim();
  if (!/^01[3-9]\d{8}$/.test(val)) {
    alert('Enter a valid 11-digit BD number (013-019)!');
    return false;
  }
  return true;
}
</script>
```
**CSS Box Model (Inner → Outer):** `Content → Padding → Border → Margin`.

> [!TRAP]
> **Always repeat validation on the server** — JS validation improves UX only and is trivially bypassed!""",
            "takeaway": "HTML=structure, CSS=Box Model, JS=interactivity | BD phone regex: ^01[3-9]\\d{8}$.",
            "rubric": [("Valid clean HTML/CSS/JS syntax", 0.45), ("Correct regex / table / form logic", 0.35), ("Note server-side validation", 0.20)],
        },
        {
            "tag": "HTTP GET/POST, Cookies/Sessions, REST & MVC",
            "keywords": [r"get.*post", r"post.*get", r"cookie", r"session", r"rest", r"soap", r"json", r"xml", r"ajax", r"mvc", r"php", r"cors", r"jwt", r"api", r"framework", r"http status", r"web"],
            "answer": r"""### Simple Intuition
- **Cookie** = small sticky note saved in *your browser*. **Session** = secure folder kept *on the server* (browser holds only the ID badge!).
- **REST API** = a waiter delivering light **JSON** orders over HTTP verbs!

### Exam-Ready Answer
| Feature | `GET` | `POST` |
|---|---|---|
| Data Location | URL query (`?id=5`) | **HTTP Request Body** |
| Cached / Bookmarked? | Yes | No |
| Idempotent / Safe? | Yes | No (creates/changes data) |

- **REST vs SOAP:** REST = stateless, HTTP verbs (`GET/POST/PUT/DELETE`), **JSON** (modern/fast). SOAP = strict XML + WS-Security (legacy banking).
- **Status Codes:** `200 OK` • `201 Created` • `400 Bad Req` • **`401 Unauthorized`** (not logged in) • **`403 Forbidden`** (no permission) • `404 Not Found` • `500 Server Error`.
- **Application Frameworks (Laravel/Django/Spring):** Enforce **MVC**, built-in CSRF/SQLi/auth security, faster maintainable development.

> [!TIP]
> **AJAX** updates parts of a page asynchronously in the background **without reloading the entire page**!""",
            "takeaway": "GET=URL fetch, POST=Body submit | Cookie=client, Session=server | 401=auth?, 403=denied.",
            "rubric": [("Clear table (GET/POST or REST/SOAP or Cookie/Session)", 0.45), ("Include status codes / HTTP verbs", 0.30), ("Explain security/stateless benefit", 0.25)],
        },
    ],
}
