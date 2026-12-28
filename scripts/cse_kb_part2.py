"""
High-precision dual-layer CSE concept knowledge base — Part 2 (Topics 6–9).
Raw strings only (zero SyntaxWarnings).
"""

CONCEPTS_PART2 = {
    "cse-bank-06-dld-numbers": [
        {
            "tag": "K-Map & Boolean Simplification",
            "keywords": [r"k-?map", r"karnaugh", r"boolean", r"de ?morgan", r"sop", r"pos", r"minterm", r"maxterm", r"simplify", r"minimize", r"don't care"],
            "answer": r"""### Simple Intuition
**K-Map** is a visual shortcut for shrinking messy Boolean expressions: drop `1`s onto a checkerboard, circle the **biggest power-of-2 rectangles** (`2, 4, 8`), and read off the shortest formula!

### Exam-Ready Answer
- **De Morgan:** `(A·B)' = A' + B'`  |  `(A + B)' = A'·B'`
```text
        CD: 00   01   11   10   <-- Gray code order!
AB 00:      m0   m1   m3   m2
   01:      m4   m5   m7   m6
   11:     m12  m13  m15  m14
   10:      m8   m9  m11  m10
```
**Rules:** Groups MUST be size `1, 2, 4, 8, 16`; may **wrap edges/corners**; include Don't-Cares (`X`) only to enlarge groups!

> [!TRAP]
> **Gray order trap:** Headers go **`00 → 01 → 11 → 10`** (NOT `10` before `11`)!""",
            "takeaway": "K-Map axes: 00, 01, 11, 10 | Circle largest power-of-2 loops (wrap edges allowed).",
            "rubric": [("Correct K-Map layout with Gray order", 0.35), ("Optimal largest power-of-2 grouping", 0.35), ("Clean minimized SOP/POS & gate diagram", 0.30)],
        },
        {
            "tag": "Universal Gates (NAND / NOR) & Basic Gates",
            "keywords": [r"nand", r"nor", r"universal gate", r"logic gate", r"xor", r"xnor", r"truth table"],
            "answer": r"""### Simple Intuition
**NAND** and **NOR** are the **"LEGO master bricks"** of digital electronics — you can build *every other logic gate* (NOT, AND, OR, XOR) using **only** NANDs or **only** NORs!

### Exam-Ready Answer
| Target Gate | # NAND Gates | # NOR Gates | Key Boolean Expression |
|---|---|---|---|
| **NOT (`A'`)** | **1** | **1** | `NAND(A, A)` |
| **AND (`A·B`)** | **2** | **3** | `NAND(NAND(A,B), NAND(A,B))` |
| **OR (`A+B`)** | **3** | **2** | `NAND(NAND(A,A), NAND(B,B))` |
| **NOR** | **4** | 1 | `NOT(OR(A,B))` |
| **NAND** | 1 | **4** | `NOT(AND(A,B))` |
| **XOR (`A⊕B`)** | **4** | **5** | `A'B + AB'` |

> [!TIP]
> **Mnemonic for NAND counts:** NOT=`1`, AND=`2`, OR=`3`, NOR=`4`, XOR=`4`!""",
            "takeaway": "NAND counts: NOT=1, AND=2, OR=3, NOR=4, XOR=4 (NOR swaps AND/OR counts).",
            "rubric": [("Show exact gate conversion formula", 0.40), ("Draw clean labeled NAND/NOR diagram", 0.35), ("State minimum gate count", 0.25)],
        },
        {
            "tag": "Adders, MUX & Decoders (Combinational)",
            "keywords": [r"adder", r"subtractor", r"\bmux\b", r"multiplexer", r"demux", r"decoder", r"encoder", r"combinational", r"comparator", r"pla\b"],
            "answer": r"""### Simple Intuition
**Combinational circuits** have **zero memory** — output responds instantly to current inputs only. A **MUX** is a *railway track switch* picking 1 of many incoming trains; a **Decoder** lights up exact 1 exit door matching a binary code!

### Exam-Ready Answer
- **Half Adder:** `Sum = A ⊕ B`, `Carry = A·B`.
- **Full Adder:** `Sum = A ⊕ B ⊕ Cin`, `Cout = AB + Cin(A⊕B)` *(built from **2 Half Adders + 1 OR gate**).*
- **MUX (`2^n : 1`):** `n` select lines pick 1 of `2^n` inputs. Can implement *any* Boolean function directly!
- **Decoder (`n : 2^n`):** Activates exact 1 of `2^n` outputs.

> [!TIP]
> **4:1 MUX needs `2` select lines** (`log₂ 4`); **8:1 MUX needs `3` select lines** (`log₂ 8`).""",
            "takeaway": "Full Adder = 2 HA + 1 OR | MUX picks 1 of 2^n inputs | Decoder activates 1 of 2^n outputs.",
            "rubric": [("Write truth table & exact equations", 0.40), ("Draw clean labeled circuit/block diagram", 0.35), ("State select/input/output sizes", 0.25)],
        },
        {
            "tag": "Flip-Flops, Counters & Sequential Circuits",
            "keywords": [r"flip-?flop", r"latch", r"\bjk\b", r"\bsr\b", r"d flip", r"t flip", r"counter", r"register", r"sequential", r"race around", r"ripple", r"fsm\b", r"state diagram", r"circuit"],
            "answer": r"""### Simple Intuition
Unlike combinational circuits, **Sequential circuits HAVE memory** (like a light toggle switch!) driven by a **clock pulse** tick.

### Exam-Ready Answer
| Flip-Flop | Characteristic Eq `Q(next)` | Key Trait |
|---|---|---|
| **SR** | `S + R'Q` | **`S=1, R=1` = Invalid / Forbidden!** |
| **JK** | `JQ' + K'Q` | **`J=1, K=1` = Toggle** (Master-Slave fixes race-around!) |
| **D** | `D` | 1-bit memory/register; no invalid state |
| **T** | `T ⊕ Q` | Divides clock frequency by 2 (counters!) |

- **Latch vs Flip-Flop:** Latch = **level-triggered**; Flip-Flop = **edge-triggered** (rising/falling).
- **Mod-`N` Counter** needs `⌈log₂ N⌉` flip-flops (e.g., Mod-10 Decade counter = **4 FFs**).

> [!TIP]
> **Race-Around fix in JK:** Use **edge-triggered** JK, **Master-Slave JK**, or keep clock pulse width `t_p < Δt`!""",
            "takeaway": "SR(1,1)=invalid | JK(1,1)=toggle | Mod-N counter = ⌈log₂N⌉ flip-flops.",
            "rubric": [("Provide truth/excitation table & equation", 0.40), ("Draw clean diagram or timing/state view", 0.35), ("Explain race-around / Latch vs FF", 0.25)],
        },
        {
            "tag": "Number Systems, 2's Complement & IEEE 754",
            "keywords": [r"complement", r"binary", r"octal", r"hex", r"decimal", r"\bbcd\b", r"gray code", r"ieee 754", r"floating point", r"convert", r"radix", r"excess-?3", r"signed", r"overflow", r"base"],
            "answer": r"""### Simple Intuition
**1 Hex digit = 4 binary bits**, **1 Octal digit = 3 binary bits**. **2's Complement** lets the CPU do subtraction using the exact same adder (`A − B = A + (−B)`)!

### Exam-Ready Answer
- **1's Complement:** Flip every bit. **2's Complement:** Flip + 1 *(shortcut: copy right-to-left up to & incl. first `1`, then flip rest!)*.
- **8-bit Signed Ranges:** Signed-Mag/1's: `−127 to +127` (two zeros). **2's Comp: `−128 to +127` (unique zero)**.
- **Gray Code:** Neighbor numbers differ by **1 bit** (`G = B ⊕ (B >> 1)`).
- **IEEE 754 (32-bit):** `1 Sign` + `8 Exponent (bias 127)` + `23 Mantissa` → `(-1)^S × 1.M × 2^(E−127)`.

> [!FORMULA]
> **2's Complement overflow:** `carry_in(MSB) ≠ carry_out(MSB)` (two positives sum negative, or two negatives sum positive).""",
            "takeaway": "1 Hex=4 bits, 1 Octal=3 bits | 2's comp = flip+1 | 8-bit signed = −128 to +127.",
            "rubric": [("Show clear step-by-step base conversion", 0.45), ("Handle sign/fraction/bias correctly", 0.30), ("Write final answer with base subscript", 0.25)],
        },
    ],

    "cse-bank-07-cybersecurity": [
        {
            "tag": "CIA Triad, AuthN vs AuthZ & RBAC",
            "keywords": [r"authentication", r"authorization", r"\bcia\b", r"rbac", r"role-based", r"superuser", r"new employee", r"user account", r"least privilege", r"accountability", r"audit", r"non-repudiation", r"access control", r"2fa", r"mfa", r"password policy"],
            "answer": r"""### Simple Intuition
- **Authentication (AuthN):** *"Who are you?"* (Showing your passport / password + OTP at airport check-in.)
- **Authorization (AuthZ):** *"What are you allowed to do?"* (Your boarding pass lets you enter Economy, NOT the Cockpit!)
- **Least Privilege:** Give a new bank intern **only** the keys to their desk — never the vault master key or a shared `root`/`superuser` password!

### Exam-Ready Answer
**1. CIA Triad:**
- **Confidentiality:** Only authorized users read data (encryption, RBAC, MFA).
- **Integrity:** Data cannot be silently altered (hashes, digital signatures, checksums).
- **Availability:** Systems stay accessible 24/7 (redundancy, DDoS protection, backups).

**2. Onboarding a New Employee & Fixing Shared Superuser Passwords:**
```flow
HR Approval -> Unique Named Account (NO shared logins!) -> Apply RBAC + Least Privilege -> Enforce MFA/Strong Policy -> Enable Audit Logging -> Periodic Access Review
```
- **Why shared `'Superuser'` accounts fail audits:** Destroys **non-repudiation & accountability** (impossible to trace who modified a ledger!), impossible to revoke cleanly when one employee quits.
- **Fix:** Replace shared root with individual named accounts, **`sudo` / PAM (Privileged Access Management)**, MFA, and immutable audit logs.

> [!TIP]
> **AuthN (401 Unauthorized) vs AuthZ (403 Forbidden):** AuthN verifies identity first; AuthZ checks role permissions second!""",
            "takeaway": "AuthN=Who are you? | AuthZ=What can you do? | Never share superuser — unique ID + RBAC + MFA + audit log!",
            "rubric": [("Clearly define CIA / AuthN vs AuthZ", 0.35), ("Explain RBAC, Least Privilege & unique accounts", 0.40), ("Address audit trail & revocation lifecycle", 0.25)],
        },
        {
            "tag": "Web Attacks (SQLi, XSS, CSP, CSRF)",
            "keywords": [r"sql injection", r"sqli", r"\bxss\b", r"\bcsp\b", r"csrf", r"cross-site", r"web attack", r"owasp", r"cookie.*security", r"session hijack"],
            "answer": r"""### Simple Intuition
- **SQL Injection:** Writing `' OR 1=1--` into a login box tricks the database into thinking *"password is always TRUE!"*
- **XSS:** Posting a sneaky `<script>` inside a comment box so it runs inside every visitor's browser and steals their login cookie!
- **CSRF:** A sketchy website secretly submits a *"transfer money"* form using your already-logged-in bank tab!

### Exam-Ready Answer
| Attack | Mechanism | Primary Mitigation |
|---|---|---|
| **SQL Injection** | Untrusted input parsed as SQL code | **Parameterized queries / Prepared Statements**, least-privilege DB user |
| **XSS** (Stored/Reflected/DOM) | Injects malicious JS executed by victim browser | **Output encoding**, **CSP (`Content-Security-Policy`)**, `HttpOnly` cookies |
| **CSRF** | Forges state-changing request via victim cookies | **Anti-CSRF tokens**, `SameSite=Lax/Strict` cookies |

> [!TIP]
> **Never rely on client-side JS validation alone** for security — attackers bypass browsers using `curl`/Postman! Always sanitize/parameterize **on the server**.""",
            "takeaway": "SQLi→Prepared Statements | XSS→Encoding+CSP+HttpOnly | CSRF→Anti-CSRF Token+SameSite.",
            "rubric": [("Explain exact attack mechanism with mini example", 0.40), ("List concrete technical defenses", 0.40), ("Mention server-side validation", 0.20)],
        },
        {
            "tag": "Ransomware Incident Response & DRP",
            "keywords": [r"ransomware", r"disaster recovery", r"\bdrp\b", r"backup", r"\brto\b", r"\brpo\b", r"incident response", r"business continuity", r"\bbcp\b", r"3-2-1"],
            "answer": r"""### Simple Intuition
If **ransomware** locks your PC demanding crypto, **Rule #1 is unplug the network immediately** so it can't jump to your coworkers' PCs or the bank servers! Never pay blindly — restore from clean offline backups!

### Exam-Ready Answer
**5-Step Ransomware Incident Response Plan:**
```flow
1. Isolate (Disconnect Wi-Fi/LAN) -> 2. Report & Preserve Evidence -> 3. Identify Variant/Scope -> 4. Eradicate & Rebuild Clean OS -> 5. Restore from Verified Offline Backups
```
1. **Isolate:** Unplug Ethernet / disable Wi-Fi immediately (do NOT wipe yet — keep RAM/logs for forensics).
2. **Notify IT Security / CERT:** Alert SOC/team; do **not** pay ransom (no guarantee of decryption & funds attackers).
3. **Contain & Assess:** Check shared drives, Active Directory, and backup integrity.
4. **Eradicate:** Re-image infected workstation; rotate all credentials & patch vulnerability.
5. **Recover & Lessons Learned:** Restore from immutable offline backup; monitor closely.

> [!FORMULA]
> **RPO** = Max acceptable **data loss** (time since last backup) | **RTO** = Max acceptable **downtime** to restore | **3-2-1 Backup:** 3 copies, 2 media types, **1 offline/offsite immutable copy**. """,
            "takeaway": "Ransomware: Isolate→Notify→Assess→Rebuild→Restore (never pay!) | RPO=data loss, RTO=downtime.",
            "rubric": [("List all 5 incident response steps in right order", 0.45), ("Mention offline backups / no-ransom rule", 0.30), ("Explain RPO/RTO or recovery verification", 0.25)],
        },
        {
            "tag": "Phishing, Social Engineering & Zero-Day",
            "keywords": [r"phishing", r"spear phishing", r"whaling", r"smishing", r"vishing", r"social engineering", r"zero-?day", r"trojan", r"worm", r"virus", r"spyware", r"malware", r"logic bomb"],
            "answer": r"""### Simple Intuition
- **Phishing** tricks *humans* instead of hacking computers — a fake bank email saying *"Urgent! Click here or account locks!"*
- **Zero-Day Attack** hits a **brand-new hidden bug** that the software maker has had **0 days** to patch!

### Exam-Ready Answer
**Types of Phishing:**
| Type | Target / Medium | Example |
|---|---|---|
| **Email Phishing** | Mass generic email | Fake "verify your password" link |
| **Spear Phishing** | Targeted specific person/org | Fake email naming your manager |
| **Whaling** | Senior executives (CEO/CFO) | Urgent fake wire-transfer order |
| **Smishing / Vishing** | **SMS / Voice call** | Fake bKash OTP call! |

- **Virus vs Worm vs Trojan:** Virus needs *host file + user action*; **Worm self-replicates** across networks automatically; **Trojan** disguises itself as useful software.
- **Zero-Day Defense:** Defense-in-depth — EDR behavior detection, network segmentation, least privilege, timely patching, WAF.

> [!TIP]
> **Never share OTP/PIN over phone or SMS!** Combine **MFA + DMARC/SPF/DKIM email checks + staff awareness training** to stop phishing.""",
            "takeaway": "Spear=targeted, Whaling=CEO, Smishing=SMS, Vishing=voice | Zero-day = unpatched bug.",
            "rubric": [("Define phishing/zero-day/malware clearly", 0.35), ("Classify all key types with examples", 0.40), ("List practical defenses", 0.25)],
        },
        {
            "tag": "Network Attacks (DDoS, MitM, Botnet & Traffic Anomaly)",
            "keywords": [r"ddos", r"\bdos\b", r"mitm", r"man-in-the-middle", r"abnormal traffic", r"external system", r"botnet", r"exfiltrat", r"c2\b", r"command and control", r"spoof", r"arp poison", r"sniff", r"brute force", r"attack", r"cyber"],
            "answer": r"""### Simple Intuition
If a quiet bank server suddenly starts **blasting gigabytes of weird traffic out to strangers at 3 AM**, it may be hijacked as a **botnet soldier (DDoS)** or silently **leaking customer data (Data Exfiltration)**!

### Exam-Ready Answer
**Analyzing Abnormal Outbound Server Traffic (Causes & Response):**
1. **Possible Causes:** Compromised server joining a **DDoS botnet**, **C2 (Command & Control) beacon** from malware, **data exfiltration** to attacker IP, crypto-mining, or misconfigured backup/cron loop.
2. **Investigation & Mitigation:**
   - Capture live traffic (`tcpdump` / Wireshark) & inspect connections (`ss -tunap`, `netstat`).
   - Check processes (`ps aux`, `top`), cron jobs, logs (`/var/log/`), and unfamiliar users.
   - **Block suspicious outbound IPs/ports** at Firewall/Egress ACL, isolate host from prod VLAN, rotate secrets, rebuild clean.

**DDoS vs MitM:**
- **DDoS:** Thousands of bots flood bandwidth/CPU to break **Availability** → mitigate with CDN/Anycast scrubbing, rate limiting, WAF.
- **MitM:** Attacker secretly intercepts/alters traffic to break **Confidentiality & Integrity** → mitigate with **HTTPS/TLS, HSTS, VPN, cert pinning**.

> [!TRAP]
> Always apply **egress (outbound) firewall filtering** — most admins only block *inbound* ports and miss data exfiltration!""",
            "takeaway": "Abnormal outbound = botnet/C2/exfiltration → Inspect netstat+logs, block egress, isolate, rebuild.",
            "rubric": [("Identify realistic compromise causes", 0.35), ("Provide concrete Linux/network investigation steps", 0.40), ("Give containment & prevention controls", 0.25)],
        },
        {
            "tag": "Data in Transit/Rest, Firewall, IDS/IPS, VPN & DMZ",
            "keywords": [r"data in transit", r"data at rest", r"firewall", r"\bids\b", r"\bips\b", r"\bvpn\b", r"\bdmz\b", r"honeypot", r"zero trust", r"proxy", r"security"],
            "answer": r"""### Simple Intuition
- **Data at Rest** = cash locked *inside the bank vault* (encrypted disk/DB with **AES-256**).
- **Data in Transit** = cash riding inside an *armored truck* (encrypted tunnel with **TLS 1.3 / IPsec VPN**).
- **IDS** = CCTV alarm (*alerts*). **IPS** = guard who *tackles & blocks*!

### Exam-Ready Answer
| Layer / Control | Role | Example Tech |
|---|---|---|
| **Data at Rest** | Protects stored files/DBs/backups | **AES-256**, TDE, BitLocker/LUKS |
| **Data in Transit** | Protects moving network packets | **HTTPS/TLS 1.3**, SSH, IPsec VPN |
| **Firewall** | Stateful IP/port/protocol filter | iptables, Palo Alto, AWS SG |
| **IDS / IPS** | IDS: passive **alert** • IPS: inline **block** | Snort, Suricata |
| **DMZ** | Buffer subnet hosting public web/mail | Separates Internet from internal LAN |

> [!TIP]
> **Zero Trust principle:** *"Never trust, always verify"* — authenticate & authorize every user/device/request even *inside* the office LAN!""",
            "takeaway": "At Rest=AES-256 on disk | In Transit=TLS/VPN | IDS=alert, IPS=block | DMZ buffers public servers.",
            "rubric": [("Distinguish At Rest vs In Transit clearly", 0.35), ("Contrast Firewall vs IDS vs IPS / DMZ / VPN", 0.40), ("Name real encryption/tool examples", 0.25)],
        },
        {
            "tag": "Symmetric vs Asymmetric Crypto (AES/RSA)",
            "keywords": [r"symmetric", r"asymmetric", r"\baes\b", r"\bdes\b", r"\brsa\b", r"public key", r"private key", r"diffie", r"cipher", r"cryptograph", r"encrypt"],
            "answer": r"""### Simple Intuition
**Symmetric (AES)** uses **1 house key** — blazingly fast, tough to share safely. **Asymmetric (RSA)** uses a **public padlock** anyone can snap shut + **1 secret private key** only *you* can open!

### Exam-Ready Answer
| Feature | Symmetric (AES, DES, 3DES) | Asymmetric (RSA, ECC) |
|---|---|---|
| Keys | **1 shared secret key** | **2 keys** (Public + Private) |
| Speed | **Very fast** (bulk data) | Slow (modular math) |
| Key Distribution | Hard (needs secure channel) | Easy (share Public key openly) |
| Use Case | Encrypt files/disks/TLS payload | Key exchange, Digital Signatures |

> [!FORMULA]
> **RSA Basics:** Pick primes `p, q` → `n = p·q`, `φ(n) = (p−1)(q−1)`, choose `e` coprime to `φ(n)`, find `d ≡ e⁻¹ mod φ(n)`. Encrypt: `C = M^e mod n`. Decrypt: `M = C^d mod n`. """,
            "takeaway": "AES=1 fast key (bulk data) | RSA=2 keys (exchange & signatures) | Encrypt w/ receiver PUBLIC key.",
            "rubric": [("Compare Symmetric vs Asymmetric accurately", 0.45), ("State speed/key-exchange trade-offs", 0.30), ("Cite AES/DES vs RSA/ECC formulas or examples", 0.25)],
        },
        {
            "tag": "Hashing vs Encryption, PKI, Digital Signature & TLS",
            "keywords": [r"hashing", r"hash", r"different from encryption", r"digital signature", r"\bpki\b", r"\bssl\b", r"\btls\b", r"\bsha\b", r"\bmd5\b", r"certificate", r"ca\b", r"steganograph"],
            "answer": r"""### Simple Intuition
- **Encryption** is putting a letter in a **locked box** (reversible with the key!).
- **Hashing (`SHA-256`)** is blending a banana into a **smoothie** — you can never un-blend it back into a banana!
- **Digital Signature** = sealing the smoothie receipt with *your unique private stamp* so everyone verifies it's genuinely from you!

### Exam-Ready Answer
**1. Hashing vs Encryption:**
| Feature | Hashing (`SHA-256`, `bcrypt`) | Encryption (`AES`, `RSA`) |
|---|---|---|
| Reversibility | **One-way (irreversible!)** | **Two-way (reversible w/ key)** |
| Output Size | Fixed digest length (e.g., 256 bits) | Proportional to input size |
| Primary Use | **Passwords (salted)**, integrity check | Confidentiality of messages/files |

**2. Digital Signature Flow:**
```flow
Sender: Message -> SHA-256 Hash -> Encrypt Hash with Sender PRIVATE Key -> Attach Signature | Receiver: Decrypt w/ Sender PUBLIC Key -> Match Fresh Hash!
```

**3. HTTPS (SSL/TLS) Hybrid Handshake:** Verify server's **CA-signed X.509 certificate** → agree on session key using **RSA/ECDHE** → encrypt bulk HTTP fast using **AES-GCM**!

> [!TRAP]
> Always store passwords as **salted `bcrypt` / `Argon2` hashes** — never encrypted and never plain `MD5`/`SHA-1` (broken!).""",
            "takeaway": "Hashing=one-way (SHA-256/bcrypt) | Encryption=reversible | Sign w/ PRIVATE, verify w/ PUBLIC.",
            "rubric": [("Contrast Hashing vs Encryption clearly", 0.40), ("Show Digital Signature / TLS flow", 0.35), ("Warn against MD5/plain passwords", 0.25)],
        },
    ],

    "cse-bank-08-architecture": [
        {
            "tag": "Cache Memory, Hit Ratio & AMAT",
            "keywords": [r"cache", r"hit ratio", r"\bamat\b", r"locality", r"write-?back", r"write-?through", r"memory hierarchy", r"set associative", r"direct map"],
            "answer": r"""### Simple Intuition
**Registers** = in your hand • **Cache** = desk top (tiny, ultra-fast!) • **RAM** = closet • **SSD** = store across town. **Cache works** because programs reuse the same variable (**temporal locality**) and neighboring array items (**spatial locality**)!

### Exam-Ready Answer
> [!FORMULA]
> **`AMAT = Hit_Time + (1 − Hit_Ratio) × Miss_Penalty`**

| Mapping | Placement Rule | Comparators | Conflict Misses |
|---|---|---|---|
| **Direct Mapped** | Exact 1 line: `Block mod #lines` | 1 (fastest) | High |
| **Fully Associative** | Any line | All lines (costly) | Zero |
| **k-Way Set Associative** | Any line in `Block mod #sets` | `k` (best balance!) | Low |

- **Write-Through:** Updates cache + RAM immediately (safe, slower).
- **Write-Back:** Updates cache only, sets *dirty bit*, flushes on eviction (fast!).

> [!TIP]
> Always check whether the question gives **Miss Penalty** or **total Main Memory Access Time** when substituting into AMAT!""",
            "takeaway": "AMAT = Ht + (1−h)·Mp | Temporal=reuse soon, Spatial=reuse nearby | Write-back uses dirty bit.",
            "rubric": [("Apply exact AMAT formula", 0.40), ("Explain mapping / write policy cleanly", 0.35), ("Cover locality principle", 0.25)],
        },
        {
            "tag": "Pipelining, Hazards, RISC vs CISC & DMA",
            "keywords": [r"pipelin", r"hazard", r"risc", r"cisc", r"\bdma\b", r"interrupt", r"little endian", r"big endian", r"von neumann", r"harvard", r"\bcpi\b", r"speedup", r"amdahl"],
            "answer": r"""### Simple Intuition
**Pipelining** is a **car wash line**: while car 1 dries, car 2 soaps and car 3 rinses — throughput multiplies by `k` stages! **DMA** lets the disk pour data *straight into RAM* so the CPU doesn't waste time babysitting every byte!

### Exam-Ready Answer
| Feature | RISC (ARM, RISC-V, MIPS) | CISC (x86, 8086) |
|---|---|---|
| Instructions | **Fixed length**, simple | Variable length, complex |
| Memory Model | **Load/Store only** | Memory-to-memory allowed |
| CPI / Pipelining | **~1 cycle** (ideal pipeline) | Multi-cycle, harder pipeline |

- **3 Pipeline Hazards:** **Structural** (HW clash), **Data** (RAW → *forwarding*), **Control** (branch → *branch prediction*).
- **Von Neumann vs Harvard:** Von Neumann shares 1 bus/memory for code + data (**bottleneck**); Harvard separates instruction & data buses!

> [!FORMULA]
> Pipeline Speedup = **`(k · n) / (k + n − 1)`** (approaches `k`) | **Amdahl's Law:** `S = 1 / [(1 − f) + f / s]`.""",
            "takeaway": "RISC=fixed Load/Store ~1 CPI | Hazards=Structural/Data/Control | DMA bypasses CPU.",
            "rubric": [("Contrast RISC/CISC or Von Neumann/Harvard", 0.35), ("Explain hazards/DMA/speedup formula", 0.40), ("Include concrete example", 0.25)],
        },
        {
            "tag": "8086 Microprocessor & Microcontroller",
            "keywords": [r"8086", r"microprocessor", r"microcontroller", r"\bbiu\b", r"\beu\b", r"physical address", r"segment", r"addressing mode", r"flag register", r"assembly", r"mov ", r"8051", r"arduino", r"register", r"bus"],
            "answer": r"""### Simple Intuition
**8086** has two teammates: **BIU** (runner fetching next instructions into a **6-byte queue** and computing 20-bit addresses) and **EU** (worker executing nonstop!).

### Exam-Ready Answer
- **16-bit data bus**, **20-bit address bus** (`2²⁰ = 1 MB` RAM), **4 Segment registers** (`CS, DS, SS, ES`).
```flow
Segment (16-bit) × 10h (shift left 4) -> + Offset (16-bit) -> 20-bit Physical Address
```
- **Flags (9 active):** Status (`CF, PF, AF, ZF, SF, OF`) + Control (`TF, IF, DF`).
- **MPU vs MCU:** **Microprocessor** (`8086/i7`) needs external RAM/ROM/I/O. **Microcontroller** (`8051/AVR/STM32`) packs **CPU + RAM + ROM + I/O on 1 chip**!

> [!FORMULA]
> Example: `CS=2000h, IP=0123h` → `PA = 20000h + 0123h = 20123h`!""",
            "takeaway": "8086 = 16-bit data, 20-bit addr (1 MB), PA = Seg×10h + Offset | MCU = all-in-1 chip.",
            "rubric": [("Describe BIU/EU & 6-byte queue", 0.35), ("Compute 20-bit physical address correctly", 0.35), ("Contrast MPU vs MCU / flags / modes", 0.30)],
        },
    ],

    "cse-bank-09-software-eng": [
        {
            "tag": "SDLC Models, Agile/Scrum & SRS",
            "keywords": [r"\bsdlc\b", r"waterfall", r"spiral", r"agile", r"scrum", r"incremental", r"prototyp", r"\bsrs\b", r"requirement", r"functional.*non", r"feasibility", r"kanban", r"sprint", r"cocomo", r"git", r"ci/cd", r"devops", r"pricing"],
            "answer": r"""### Simple Intuition
**Waterfall** locks the blueprint before building (best for simple, fixed specs). **Agile/Scrum** builds **one working piece every 2–4 weeks** so the client can test & steer early! **Spiral** adds an explicit **Risk Check** on every loop.

### Exam-Ready Answer
```flow
Req Analysis (SRS) -> Design (SDD) -> Coding -> Testing -> Deployment -> Maintenance
```

| Model | Best When | Risk Focus | Feedback |
|---|---|---|---|
| **Waterfall** | Small, fixed, clear requirements | Low | Start & end |
| **Spiral** | Large, complex, **high-risk** | **Every loop** | Every cycle |
| **Agile / Scrum** | Changing requirements | Continuous | Every **2–4 wk Sprint** |

> [!TIP]
> **Scrum 3-3-5:** **3 Roles** (PO, Scrum Master, Dev), **3 Artifacts** (Product Backlog, Sprint Backlog, Increment), **5 Events** (Sprint, Planning, Daily 15m, Review, Retro). **SRS** = IEEE 830 contract (Functional vs Non-Functional).""",
            "takeaway": "Waterfall=fixed | Spiral=high risk | Scrum=3 Roles, 3 Artifacts, 5 Events | SRS=IEEE 830.",
            "rubric": [("Outline phases/models clearly", 0.40), ("Recommend model suited to scenario", 0.35), ("Mention SRS / Scrum specifics", 0.25)],
        },
        {
            "tag": "Software Maintenance & Reuse",
            "keywords": [r"maintenance", r"preventive", r"corrective", r"adaptive", r"perfective", r"refactor", r"legacy", r"reverse engineering"],
            "answer": r"""### Simple Intuition
Software spends **60–80% of its total cost** *after* launch — fixing bugs (**Corrective**), adapting to new Windows/laws (**Adaptive**), adding shiny features (**Perfective**), or cleaning messy code before it breaks (**Preventive**)!

### Exam-Ready Answer
| Type | Trigger / Goal | Share | Example |
|---|---|---|---|
| **Corrective** | Fix post-launch bugs | ~20% | Patch login crash |
| **Adaptive** | OS / HW / legal change | ~25% | New Bangladesh Bank rule |
| **Perfective** | New features / speedup | **~50%** | Add dark mode / faster report |
| **Preventive** | Prevent future failures | ~5% | Refactor legacy code |

> [!TIP]
> **Reverse Engineering** extracts design docs *from* legacy code; **Forward Engineering** builds code *from* design docs!""",
            "takeaway": "C-A-P-P: Corrective=bugs, Adaptive=env/law, Perfective=features (~50%), Preventive=refactor.",
            "rubric": [("Define all 4 maintenance types", 0.45), ("Give real banking/software example for each", 0.35), ("Note lifecycle cost share", 0.20)],
        },
        {
            "tag": "Software Testing, SQA & Cyclomatic Complexity",
            "keywords": [r"testing", r"black-?box", r"white-?box", r"unit test", r"integration", r"alpha", r"beta", r"regression", r"smoke", r"sanity", r"\bsqa\b", r"\bv&v\b", r"verification", r"validation", r"test case", r"boundary", r"equivalence", r"cyclomatic", r"cmmi", r"stub", r"driver", r"debug"],
            "answer": r"""### Simple Intuition
**Verification:** *"Are we building it **right**?"* **Validation:** *"Are we building the **right** thing?"* **Black-Box:** drive the car without opening the hood. **White-Box:** inspect every wire inside!

### Exam-Ready Answer
| Feature | Black-Box (Behavioral) | White-Box (Structural) |
|---|---|---|
| Code Access | **None** | **Full source code** |
| Techniques | Equivalence Partition, **BVA (`4n+1`)** | Statement, Branch, **Basis Path** |

```flow
Unit (Stubs/Drivers) -> Integration -> System (E2E) -> Acceptance (Alpha / Beta / UAT)
```

> [!FORMULA]
> **McCabe's Cyclomatic Complexity:** `V(G) = E − N + 2` = `P + 1` *(predicates + 1)*. **Top-Down = Stubs** (dummy children); **Bottom-Up = Drivers** (dummy callers).""",
            "takeaway": "V=right way, Validation=right product | Stubs=Top-Down, Drivers=Bottom-Up | V(G)=E−N+2.",
            "rubric": [("Compare Black vs White-Box & levels", 0.40), ("Give concrete test case / V(G) math", 0.35), ("Distinguish Alpha/Beta/Regression/Smoke", 0.25)],
        },
        {
            "tag": "UML, DFD, Cohesion/Coupling & Patterns",
            "keywords": [r"\buml\b", r"use case", r"sequence diagram", r"class diagram", r"activity diagram", r"\bdfd\b", r"design pattern", r"singleton", r"factory", r"facade", r"observer", r"adapter", r"\bmvc\b", r"microservice", r"cohesion", r"coupling"],
            "answer": r"""### Simple Intuition
**Design Patterns** are **proven blueprints**: *1 global DB instance?* **Singleton**. *Plug UK charger into BD socket?* **Adapter**. *Clean front desk hiding 10 subsystems?* **Facade**!

### Exam-Ready Answer
| GoF Category | Purpose | Top Patterns |
|---|---|---|
| **Creational** | Object creation | **Singleton**, Factory, Builder |
| **Structural** | Composition | **Adapter**, **Facade**, Decorator, Proxy |
| **Behavioral** | Messaging/behavior | **Observer**, Strategy, Command |

- **Modular Goal:** **HIGH Cohesion** (*Functional* best, *Coincidental* worst) + **LOW Coupling** (*Data* best, *Content/Global* worst).
- **UML Class Arrows:** ◆ Filled = **Composition**, ◇ Hollow = **Aggregation**, △ = **Inheritance**. Use Case: `<<include>>` mandatory, `<<extend>>` optional.
- **DFD:** **NO decision diamonds**; Level-0 Context Diagram omits data stores!

> [!TIP]
> **MVC:** Model = data/logic • View = UI • Controller = coordinates input between Model & View.""",
            "takeaway": "High Cohesion + Low Coupling | C=Singleton/Factory, S=Adapter/Facade, B=Observer | No diamonds in DFD.",
            "rubric": [("Draw clean UML/DFD notation or pattern table", 0.40), ("Include concrete scenario (login/bank)", 0.35), ("Note reuse/coupling benefits", 0.25)],
        },
    ],
}
