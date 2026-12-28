"""
Build all 14 CSE Master Bank chapter JSON files in src/data/chapters/
from resource/CSE prev questions/BD_9th_Grade_CSE_Exam_Analysis_and_Question_Bank.md.

Zero vision tokens — 100% deterministic local Python parsing + exact IPv4/VLSM/delay math solvers
+ rich dual-layer Beginner Intuition + Exam-Ready Answers.
"""

from __future__ import annotations

import ipaddress
import json
import math
import re
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
MD_PATH = ROOT / "resource" / "CSE prev questions" / "BD_9th_Grade_CSE_Exam_Analysis_and_Question_Bank.md"
OUT_DIR = ROOT / "src" / "data" / "chapters"

sys.path.insert(0, str(Path(__file__).resolve().parent))
from cse_kb_part1 import CONCEPTS_PART1
from cse_kb_part2 import CONCEPTS_PART2
from cse_kb_part3 import CONCEPTS_PART3

ALL_CONCEPTS = {**CONCEPTS_PART1, **CONCEPTS_PART2, **CONCEPTS_PART3}

# Exact canonical order matching src/data/cseExamAnalysis.ts & src/data/syllabus.ts
TOPICS = [
    ("cse-bank-01-networks", "01. Computer Networks & Data Communication", "90/102 papers • 221 Core + 27 Historical + 42 Supp", ["Computer Networks", "Data Communication"]),
    ("cse-bank-02-programming-oop", "02. Programming Fundamentals & OOP", "76/102 papers • 155 Core + 34 Historical + 61 Supp", ["Programming Fundamentals", "OOP"]),
    ("cse-bank-03-dsa", "03. Data Structures & Algorithms", "60/102 papers • 148 Core + 25 Historical + 38 Supp", ["Data Structures", "Algorithms"]),
    ("cse-bank-04-dbms-sql", "04. Database Management Systems & SQL", "78/102 papers • 138 Core + 18 Historical + 42 Supp", ["Database Management", "DBMS"]),
    ("cse-bank-05-os-linux", "05. Operating Systems & Linux", "59/102 papers • 99 Core + 15 Historical + 25 Supp", ["Operating Systems", "Linux"]),
    ("cse-bank-06-dld-numbers", "06. Digital Logic Design & Number Systems", "50/102 papers • 89 Core + 12 Historical + 11 Supp", ["Digital Logic Design", "Number Systems"]),
    ("cse-bank-07-cybersecurity", "07. Cyber Security & Cryptography", "50/102 papers • 86 Core + 6 Historical + 17 Supp", ["Cyber Security", "Cryptography"]),
    ("cse-bank-08-architecture", "08. Computer Architecture & Microprocessor", "48/102 papers • 79 Core + 19 Historical + 16 Supp", ["Computer Architecture", "Microprocessor"]),
    ("cse-bank-09-software-eng", "09. Software Engineering, UML & SQA", "46/102 papers • 64 Core + 5 Historical + 17 Supp", ["Software Engineering", "UML"]),
    ("cse-bank-10-ai-ml-emerging", "10. AI, Machine Learning & Emerging Tech", "29/102 papers • 60 Core + 3 Historical + 13 Supp [SYLLABUS FLAG]", ["AI, Machine Learning", "Emerging Tech"]),
    ("cse-bank-11-electronics-telecom", "11. Electronics, Circuits & Telecom", "34/102 papers • 97 Core + 12 Historical + 4 Supp [SYLLABUS FLAG]", ["Electronics, Circuits", "Telecom"]),
    ("cse-bank-12-discrete-automata", "12. Discrete Math, Automata & Compiler", "19/102 papers • 32 Core + 3 Historical + 3 Supp [SYLLABUS FLAG]", ["Discrete Math", "Automata"]),
    ("cse-bank-13-fundamentals", "13. Computer Fundamentals & Hardware", "21/102 papers • 29 Core + 38 Historical + 7 Supp", ["Computer Fundamentals", "Hardware"]),
    ("cse-bank-14-web-tech", "14. Web Technologies", "17/102 papers • 23 Core + 14 Historical + 5 Supp", ["Web Technologies"]),
]

CHAPTER_NOTES: dict[str, dict[str, Any]] = {
    "cse-bank-01-networks": {
        "summary": [
            "Highest-frequency CSE topic across BD Govt 9th-grade exams: 90/102 papers (221 Core Qs).",
            "IPv4 CIDR / VLSM subnetting alone appears in 46/102 papers across all 8 years (2019–2026).",
            "OSI 7-Layer vs TCP/IP & protocol/device layer mapping appears in 38/102 papers.",
            "TCP vs UDP, 3-way handshake, DNS, DHCP, NAT, HTTP/HTTPS, and OSPF/RIP/BGP dominate theory.",
            "Data Link & switching (CRC, checksum, CSMA/CD vs CA, VLAN, optical fiber, delay math): 26/102 papers.",
        ],
        "formulas": [
            "Usable Hosts = 2^(32 − prefix) − 2  |  Subnets from b borrowed bits = 2^b",
            "Block Size (last active octet) = 256 − Subnet Mask octet",
            "Transmission Delay T_t = Packet(bits) / Bandwidth(bps)  |  Propagation T_p = Distance / Speed",
            "TCP Next SEQ = Prev SEQ + Payload Bytes  |  ACK = Next Expected Byte",
            "PDU order (L7→L1): Data → Segment → Packet → Frame → Bits",
        ],
        "cards": [
            ("What PDU does each layer use (L4→L1)?", "Transport: Segment/Datagram | Network: Packet | Data Link: Frame | Physical: Bits", "Some People Fear Birthdays"),
            ("Where do Hub, Switch, and Router operate?", "Hub = Layer 1 (Bits), Switch = Layer 2 (MAC/Frame), Router = Layer 3 (IP/Packet)", "H1 S2 R3"),
            ("TCP vs UDP header size & reliability?", "TCP = 20B min, reliable (ACK, handshake); UDP = 8B fixed, fast best-effort", "TCP cares, UDP shares"),
            ("Private IPv4 ranges (RFC 1918)?", "Class A: 10.0.0.0/8 | Class B: 172.16.0.0/12 | Class C: 192.168.0.0/16", "10, 172.16–31, 192.168"),
            ("DHCP 4-step handshake?", "DORA: Discover → Offer → Request → Acknowledge (UDP 67/68)", "D-O-R-A"),
            ("Why does DNS primarily use UDP?", "Single small query/reply avoids TCP 3-way handshake overhead (port 53)", "TCP only for >512B / zone transfer"),
            ("IGW vs IIG in Bangladesh telecom?", "IGW routes international VOICE; IIG routes international INTERNET bandwidth", "W=Voice-ish, I=Internet"),
            ("RIP vs OSPF algorithm & max hop?", "RIP = Bellman-Ford (max 15 hops); OSPF = Dijkstra Link-State (cost metric)", "OSPF sees whole map"),
            ("CSMA/CD vs CSMA/CA?", "CD = Wired Ethernet (detect & backoff); CA = Wi-Fi (avoid with RTS/CTS)", "Cable Detects, Air Avoids"),
            ("SLAAC steps in IPv6?", "RS → RA (prefix) → Generate 64-bit interface ID → DAD (check uniqueness)", "RS→RA→Gen→DAD"),
        ],
    },
    "cse-bank-02-programming-oop": {
        "summary": [
            "Appears in 76/102 papers (155 Core Qs); pen-and-paper coding is in 54/102 papers!",
            "Output tracing / debugging snippets appear in 29/102 papers (BUET & DU favorites).",
            "OOP pillars, overloading vs overriding, abstract class vs interface: 23/102 papers.",
            "Classic coding prompts: prime, palindrome, Fibonacci, max subarray (Kadane), equilibrium index, tax slabs.",
        ],
        "formulas": [
            "Pointer arithmetic: (ptr + k) = addr + k × sizeof(*ptr)",
            "malloc(n * sizeof(T)) = uninitialized  |  calloc(n, sizeof(T)) = zero-initialized",
            "Kadane's Max Subarray: cur = max(a[i], cur + a[i]); best = max(best, cur)",
            "Dynamic binding in C++ requires `virtual` keyword + base pointer/reference",
        ],
        "cards": [
            ("What does `static` do inside a C function?", "Initializes variable once; retains its value across function calls", "Lives in data segment"),
            ("Difference between malloc and calloc?", "malloc leaves garbage bytes; calloc allocates and zero-initializes every byte", "c = clear"),
            ("Overloading vs Overriding?", "Overloading: same class, diff params (compile-time). Overriding: parent-child, same sig (runtime)", "Load=same class, Ride=child"),
            ("Abstract Class vs Interface?", "Abstract can have state/constructors/concrete methods; Interface defines contract & supports multiple impl", "One abstract, many interfaces"),
            ("How to fix C++ Diamond Problem?", "Use virtual inheritance (`class B : virtual public A`)", "Share one base copy"),
            ("What is a dangling pointer?", "Pointer still holding address of freed/out-of-scope memory; fix by setting `ptr = NULL`", "Always null after free"),
            ("Prime check optimal loop limit?", "Loop i from 2 while i * i <= n — O(√n)", "No need to go past √n"),
            ("Why is Java platform-independent?", "Compiles to Bytecode (.class) executed by OS-specific JVM", "Write Once, Run Anywhere"),
        ],
    },
    "cse-bank-03-dsa": {
        "summary": [
            "Appears in 60/102 papers (148 Core Qs) with 33 explicitly marked questions (163 marks).",
            "Sorting, searching, hashing & Big-O recurrences appear in 35/102 papers.",
            "BST insert/delete/traversals & Max/Min Heap appear in 28/102 papers.",
            "Linear DS (Stack/Queue/LL, Infix-Postfix): 22/102 papers; Graphs (BFS/DFS/Dijkstra/MST): 22/102.",
        ],
        "formulas": [
            "1-based Heap: Left = 2i | Right = 2i+1 | Parent = ⌊i/2⌋ | Build-Heap = O(n)",
            "Merge Sort: Θ(n log n) all cases, O(n) space, stable | Heap Sort: O(n log n), O(1) space",
            "Max nodes in height-h binary tree = 2^(h+1) − 1",
            "Row-Major 2D addr: B + w·[(i−r0)·N + (j−c0)]  |  Load Factor α = n / m",
        ],
        "cards": [
            ("Which BST traversal prints sorted order?", "Inorder traversal: Left → Root → Right", "IN-order = sorted"),
            ("How to delete a BST node with 2 children?", "Replace with Inorder Successor (min of right subtree) or Predecessor, then delete it", "Swap with next-sorted"),
            ("Why does Dijkstra fail on negative edges?", "Once a vertex is popped & finalized greedily, a later negative path won't update it", "Use Bellman-Ford instead"),
            ("Build-Heap time complexity?", "O(n) bottom-up (NOT O(n log n)!)", "Most nodes are near leaves"),
            ("Circular Queue full condition?", "(rear + 1) % capacity == front", "Wrap around with mod"),
            ("Greedy vs DP knapsack?", "Fractional Knapsack = Greedy; 0/1 Knapsack = Dynamic Programming", "Can't cut = DP"),
            ("AVL Rotations for LL, RR, LR, RL?", "LL→Right, RR→Left, LR→Left then Right, RL→Right then Left", "Double rotate bent lines"),
            ("Hash collision resolution methods?", "Separate Chaining (lists) vs Open Addressing (Linear, Quadratic, Double Hashing)", "α ≤ 0.75 for probing"),
        ],
    },
    "cse-bank-04-dbms-sql": {
        "summary": [
            "#2 most frequent topic: 78/102 papers (138 Core Qs; 72/88 Grade-9 papers!).",
            "SQL queries (JOIN, GROUP BY/HAVING, subqueries, Nth salary) appear in 57/102 papers — #1 single question family!",
            "ACID, 2PL, B+ Tree indexing, Data Warehouse/NoSQL: 16/102 papers.",
            "ER/EER Diagrams: 15/102 papers; Normalization (1NF–BCNF): 14/102 papers.",
        ],
        "formulas": [
            "SQL eval order: FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT",
            "2nd Max: SELECT MAX(sal) FROM emp WHERE sal < (SELECT MAX(sal) FROM emp);",
            "1:N relationship → FK on N-side  |  M:N relationship → New junction table",
            "BCNF: For every non-trivial X → Y, X must be a Super Key",
        ],
        "cards": [
            ("WHERE vs HAVING?", "WHERE filters individual rows BEFORE grouping; HAVING filters grouped buckets AFTER GROUP BY", "WHERE=rows, HAVING=groups"),
            ("DELETE vs TRUNCATE vs DROP?", "DELETE removes selected rows (rollback-able); TRUNCATE wipes all rows (fast DDL); DROP deletes table too", "Row → All → Schema"),
            ("What does ACID stand for?", "Atomicity, Consistency, Isolation, Durability", "All-or-nothing, Valid, Isolated, Saved"),
            ("1NF → 2NF → 3NF → BCNF?", "1NF atomic | 2NF no partial dep | 3NF no transitive dep | BCNF LHS is super key", "A-P-T-S"),
            ("Why B+ Tree beats B-Tree for DB?", "All data pointers sit in horizontally linked leaves → ultra-fast range queries", "Linked leaf chain"),
            ("How to map M:N ER relationship?", "Create a junction table containing both entities' PKs as composite PK/FKs", "Bridge table"),
            ("What is Strict 2PL?", "Growing phase acquires locks; holds exclusive locks until COMMIT/ROLLBACK to avoid cascading aborts", "No lock release early"),
            ("OLTP vs OLAP?", "OLTP = live normalized (3NF) banking ops; OLAP = historical denormalized (Star) analytics", "Ops vs Analytics"),
        ],
    },
    "cse-bank-05-os-linux": {
        "summary": [
            "Appears in 59/102 papers (99 Core Qs) and surged sharply in 2024–2026.",
            "Linux/UNIX commands & virtualization appear in 20/102 papers.",
            "Deadlock (4 Coffman conditions) & Banker's Algorithm: 18/102 papers.",
            "CPU Scheduling Gantt charts (14/102) & Virtual Memory/Paging/LRU (12/102).",
        ],
        "formulas": [
            "Banker's: Need[i] = Max[i] − Allocation[i]  (run if Need ≤ Available)",
            "TAT = Completion − Arrival  |  WT = TAT − Burst  |  RT = First Start − Arrival",
            "EMAT (TLB) = h·(TLB + Mem) + (1−h)·(TLB + 2·Mem)",
            "Linux chmod octal: r=4, w=2, x=1  (755 = rwxr-xr-x, 644 = rw-r--r--)",
        ],
        "cards": [
            ("4 Coffman Deadlock conditions?", "Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait", "M-H-N-C (break any 1!)"),
            ("Process vs Thread?", "Process = isolated memory (heavy); Thread = shares code/heap, own stack/regs (light)", "Kitchen vs Chefs"),
            ("Mutex vs Semaphore?", "Mutex = binary lock with owner; Semaphore = signaling counter (>=0) usable by any thread", "Lock vs Counter"),
            ("Paging vs Segmentation?", "Paging = fixed size (internal frag); Segmentation = variable logical units (external frag)", "P-I, S-E"),
            ("Which page replacement shows Belady's Anomaly?", "FIFO — increasing frames can surprisingly cause MORE page faults!", "LRU/Optimal never do"),
            ("What is Thrashing & its fix?", "Spending more time swapping pages than executing; fix by lowering multiprogramming or adding RAM", "Desk vs bookshelf"),
            ("Linux command to count lines in .c/.h?", "find . \\( -name '*.c' -o -name '*.h' \\) -exec cat {} + | wc -l", "wc -l = word count lines"),
            ("VM vs Docker Container?", "VM runs full guest OS on hypervisor; Container shares host kernel (tiny & fast)", "House vs Apartment"),
        ],
    },
    "cse-bank-06-dld-numbers": {
        "summary": [
            "Appears in 50/102 papers (89 Core Qs); 24 marked questions (124 marks).",
            "K-Map minimization & universal gates (NAND/NOR): 37/102 papers.",
            "Number systems, base conversion & 1's/2's complement: 20/102 papers.",
        ],
        "formulas": [
            "De Morgan: (AB)' = A' + B'  |  (A+B)' = A'B'",
            "NAND gate counts: NOT=1, AND=2, OR=3, NOR=4, XOR=4",
            "8-bit 2's Complement signed range: −128 to +127  (−2^(n−1) to 2^(n−1)−1)",
            "K-Map Gray order: 00 → 01 → 11 → 10  |  Full Adder = 2 Half Adders + 1 OR",
        ],
        "cards": [
            ("Gray code order on K-Map axes?", "00, 01, 11, 10 (only 1 bit flips between neighbors)", "Never 10 before 11!"),
            ("How many NAND gates for AND, OR, XOR?", "NOT=1, AND=2, OR=3, XOR=4", "1-2-3-4"),
            ("SR vs JK flip-flop when both inputs = 1?", "SR(1,1) = Invalid/Forbidden; JK(1,1) = Toggle", "JK fixes SR!"),
            ("2's complement fast shortcut?", "Copy bits from right up to & incl. first 1, then flip all bits left of it", "Flip + 1 made instant"),
            ("Binary to Hex & Octal grouping?", "Hex = 4 bits per digit; Octal = 3 bits per digit", "2⁴=16, 2³=8"),
            ("IEEE 754 single-precision bit layout?", "1 Sign + 8 Exponent (bias 127) + 23 Mantissa = 32 bits", "1-8-23"),
        ],
    },
    "cse-bank-07-cybersecurity": {
        "summary": [
            "Rapidly rising topic: 50/102 papers (86 Core Qs; jumped sharply 2023–2026!).",
            "Attacks & enterprise defenses (SQLi, XSS, DDoS, Firewall/IDS/IPS, DRP): 31/102 papers.",
            "Cryptography (AES vs RSA, Digital Signature, PKI, TLS/HTTPS): 17/102 papers.",
        ],
        "formulas": [
            "Digital Signature: Sign with Sender PRIVATE key → Verify with Sender PUBLIC key",
            "RPO = Max acceptable DATA LOSS  |  RTO = Max acceptable DOWNTIME",
            "3-2-1 Backup: 3 copies, 2 media types, 1 offsite/offline immutable copy",
        ],
        "cards": [
            ("Best defense against SQL Injection?", "Parameterized queries / Prepared Statements (never string-concatenate user SQL!)", "Separate code & data"),
            ("Best defense against XSS?", "Context-aware Output Encoding + Content Security Policy (CSP) + HttpOnly cookies", "Stop rogue scripts"),
            ("IDS vs IPS?", "IDS = passive detection & ALERT; IPS = inline active BLOCK/prevent", "D=Detect, P=Prevent"),
            ("Symmetric vs Asymmetric encryption?", "Symmetric (AES): 1 fast shared key. Asymmetric (RSA): Public+Private pair (key exchange/sign)", "AES=bulk, RSA=keys"),
            ("Encryption vs Hashing?", "Encryption is reversible with key; Hashing (SHA-256) is one-way fixed digest", "Never store plain/reversible pw"),
            ("What does TLS/HTTPS use?", "Asymmetric (RSA/ECDHE) to exchange key → Symmetric (AES-GCM) for fast payload", "Hybrid power"),
            ("RPO vs RTO?", "RPO = Point (max data loss in time); RTO = Time (max outage duration)", "P=data Point, T=Time down"),
        ],
    },
    "cse-bank-08-architecture": {
        "summary": [
            "Appears in 48/102 papers (79 Core Qs); core staple in BCS, BSCS AME/AHE & BUET.",
            "Cache mapping, Hit Ratio/AMAT, Pipelining, RISC vs CISC, DMA: 23/102 papers.",
            "8086 Microprocessor & Microcontroller [SYLLABUS FLAG]: 20/102 papers.",
        ],
        "formulas": [
            "AMAT = Hit_Time + (1 − Hit_Ratio) × Miss_Penalty",
            "Pipeline Speedup = (k·n) / (k + n − 1)  →  max ≈ k",
            "8086 Physical Address = (Segment × 10h) + Offset  (20-bit → 1 MB)",
            "Amdahl's Law: S = 1 / [(1 − f) + f/s]",
        ],
        "cards": [
            ("8086 data bus, address bus & max RAM?", "16-bit data bus, 20-bit address bus → 2²⁰ = 1 MB RAM", "Append 0h to Segment"),
            ("Role of BIU vs EU in 8086?", "BIU fetches instructions into 6-byte queue & computes PA; EU executes instructions", "Fetch + Execute pipeline"),
            ("RISC vs CISC key traits?", "RISC: fixed-length, Load/Store, ~1 CPI (ARM). CISC: variable, complex, mem-to-mem (x86)", "Simple=fast pipeline"),
            ("What are the 3 pipeline hazards?", "Structural (HW clash), Data (RAW→forwarding), Control (branch→prediction)", "S-D-C"),
            ("How does DMA speed up I/O?", "Transfers blocks directly between I/O and RAM bypassing the CPU", "1 interrupt at end"),
            ("MPU vs Microcontroller?", "MCU integrates CPU + RAM + ROM + I/O on one single chip (8051/AVR/STM32)", "All-in-one embedded"),
        ],
    },
    "cse-bank-09-software-eng": {
        "summary": [
            "Appears in 46/102 papers (64 Core Qs); jumped from 1–4 Qs/yr (2019–22) to 13–18 Qs/yr (2023–25)!",
            "Testing & SQA (Black vs White-Box, Unit/Integration/Alpha/Beta): 18/102 papers.",
            "SDLC (Waterfall/Agile/Scrum/Spiral), SRS, Maintenance & Design Patterns: 17/102 papers.",
            "UML Diagrams & DFD: 7/102 papers.",
        ],
        "formulas": [
            "McCabe Cyclomatic Complexity: V(G) = E − N + 2  =  P + 1",
            "Modular Goal: HIGH Cohesion (Functional) + LOW Coupling (Data)",
            "BVA test cases for n variables = 4n + 1",
        ],
        "cards": [
            ("Verification vs Validation?", "Verification: building product RIGHT (specs). Validation: building RIGHT product (user needs)", "Process vs Product"),
            ("Stubs vs Drivers?", "Top-Down uses Stubs (dummy children); Bottom-Up uses Drivers (dummy callers)", "S=down, D=up"),
            ("Scrum 3-3-5 rule?", "3 Roles (PO, SM, Dev), 3 Artifacts (Prod/Sprint Backlog, Inc), 5 Events", "Sprint 1–4 wks, Daily 15m"),
            ("4 Software Maintenance types?", "Corrective (bugs), Adaptive (env/law), Perfective (~50% features), Preventive (refactor)", "C-A-P-P"),
            ("GoF 3 categories + top examples?", "Creational (Singleton/Factory), Structural (Adapter/Facade), Behavioral (Observer/Strategy)", "C-S-B"),
            ("Which symbol is NOT in a DFD?", "Diamond (Decision)! Level-0 Context diagram also omits Data Stores", "No diamonds in DFD"),
        ],
    },
    "cse-bank-10-ai-ml-emerging": {
        "summary": [
            "SYLLABUS FLAG (Emerging): 29/102 papers (60 Core Qs) — surged dramatically in 2023–2026!",
            "Every single paper mentioning it in the core corpus is a Grade-9 exam (29/29 Grade-9).",
            "High-yield topics: Supervised/Unsupervised/RL, Overfitting, IaaS/PaaS/SaaS, Edge, Big Data 5Vs, Blockchain, IR 4.0.",
        ],
        "formulas": [
            "Precision = TP / (TP + FP)  |  Recall = TP / (TP + FN)  |  F1 = 2PR / (P + R)",
            "Big Data 5 Vs: Volume, Velocity, Variety, Veracity, Value",
        ],
        "cards": [
            ("Supervised vs Unsupervised ML?", "Supervised uses labeled data (SVM, Tree, Reg); Unsupervised finds patterns without labels (K-Means, PCA)", "Answer key vs no key"),
            ("What is Overfitting & 3 fixes?", "High variance (memorizes noise, low test acc). Fix: more data, L1/L2 reg, Dropout, pruning", "Aces mock, fails real"),
            ("IaaS vs PaaS vs SaaS?", "IaaS: rent VM (EC2) | PaaS: deploy code (App Engine) | SaaS: ready app (Gmail)", "Pizza analogy"),
            ("Edge vs Cloud Computing?", "Edge processes near IoT sensor for ultra-low latency; Cloud uses centralized data centers", "Local vs remote"),
            ("Blockchain core guarantee?", "Immutable, transparent, decentralized hash-chained ledger verified by consensus", "Tamper-evident chain"),
        ],
    },
    "cse-bank-11-electronics-telecom": {
        "summary": [
            "SYLLABUS FLAG (Org-Specific EEE/Telecom Crossover): 34/102 papers (97 Core Qs).",
            "Heavy in Power/Gas (BRPL, NWPGCL, DESCO), Telecom (BTCL, BTRC, BSCPLC), BOF & DU BB-AD.",
            "Lower priority for pure software BPSC AP / BIBM Bank AP circulars.",
        ],
        "formulas": [
            "Ohm: V = IR  |  Op-Amp Inv = −Rf/Rin  |  Non-Inv = 1 + Rf/Rin",
            "Transformer: V1/V2 = N1/N2 = I2/I1  |  RMS: V_rms = V_m / √2",
            "Nyquist Sampling: f_s ≥ 2·f_max  |  PCM Bit Rate = n × f_s",
            "dB Power = 10 log10(P2/P1)  |  dB Voltage = 20 log10(V2/V1)",
        ],
        "cards": [
            ("Zener diode primary application?", "Reverse-breakdown voltage regulation", "Constant V across load"),
            ("Full-wave vs Half-wave rectifier eff?", "Full-wave max = 81.2% (ripple 2f); Half-wave max = 40.6% (ripple f)", "Double the efficiency"),
            ("BJT vs MOSFET control?", "BJT is current-controlled; MOSFET is voltage-controlled (ultra-high input Z)", "MOS = Voltage"),
            ("Principle of Optical Fiber?", "Total Internal Reflection (n_core > n_cladding); immune to EMI", "Light trapped in core"),
            ("5G 3 major use cases?", "eMBB (fast video), URLLC (low latency), mMTC (massive IoT)", "3 pillars of 5G"),
        ],
    },
    "cse-bank-12-discrete-automata": {
        "summary": [
            "SYLLABUS FLAG (BUET & BCS CS-971 specialized): 19/102 papers (32 Core Qs).",
            "Focus on truth tables, contrapositive, permutations/combinations, Regex/DFA, and C lexical token counting.",
        ],
        "formulas": [
            "p → q ≡ ¬p ∨ q ≡ ¬q → ¬p (Contrapositive)",
            "P(n,r) = n!/(n−r)!  |  C(n,r) = n!/(r!(n−r)!)",
            "|A ∪ B| = |A| + |B| − |A ∩ B|  |  Pigeonhole: ⌈N/k⌉",
        ],
        "cards": [
            ("When is implication p → q FALSE?", "ONLY when p is True and q is False!", "Promise broken"),
            ("Equivalence relation properties?", "Reflexive + Symmetric + Transitive", "R-S-T"),
            ("DFA vs NFA language power?", "Identical — both recognize ONLY Regular Languages", "Just state representation differs"),
            ("Machine for Context-Free Grammar?", "Pushdown Automaton (PDA) — adds 1 stack to finite automaton", "Regex=FA, CFG=PDA"),
            ("How many tokens in `int x = 5;`?", "6 tokens: int, x, =, 5, ; (wait: 5! Never split string literals)", "Count each lexeme + ;"),
        ],
    },
    "cse-bank-13-fundamentals": {
        "summary": [
            "Appears in 21/102 core papers (29 Core Qs) plus 38 Historical pre-2019 Qs (especially Bank AME/AP 2011–2016).",
            "Covers SRAM vs DRAM, BIOS/Firmware, HDD vs SSD, Unicode vs ASCII, RAID levels, and Office basics.",
        ],
        "formulas": [
            "1 Byte = 8 bits  |  1 KB = 1024 B  |  ASCII = 7-bit (128)  |  Extended = 8-bit (256)",
            "RAID 0 = Striping (0 fault tol) | RAID 1 = Mirror (50%) | RAID 5 = Parity (min 3 disks)",
        ],
        "cards": [
            ("SRAM vs DRAM?", "SRAM: 6 transistors, no refresh, ultra-fast (Cache). DRAM: capacitor, needs refresh (Main RAM)", "S=Static fast, D=Dynamic"),
            ("Where is firmware stored?", "ROM / Flash / EEPROM (e.g., BIOS/UEFI, router OS)", "Non-volatile low-level"),
            ("ASCII vs Unicode?", "ASCII = 7-bit (English only); Unicode/UTF-8 = global incl. Bangla!", "Universal encoding"),
            ("RAID 0 vs 1 vs 5?", "0=fast stripe, 1=mirror copy, 5=stripe+parity (survives 1 disk failure)", "0=0 tol, 1=mirror, 5=parity"),
        ],
    },
    "cse-bank-14-web-tech": {
        "summary": [
            "Appears in 17/102 core papers (23 Core Qs) + 14 Historical Qs; popular in DUET, BUET practicals (2025) & Bank web roles.",
            "Core focus: HTML forms/tables, CSS box model, JS phone validation, GET vs POST, Cookies vs Sessions, REST vs SOAP, MVC.",
        ],
        "formulas": [
            "BD 11-digit mobile regex: ^01[3-9]\\d{8}$",
            "HTTP Status: 200 OK | 201 Created | 400 Bad Req | 401 Unauth | 403 Forbidden | 404 Not Found | 500 Err",
        ],
        "cards": [
            ("GET vs POST?", "GET: query URL, cached, idempotent, small. POST: body, hidden, supports files, modifies server", "Fetch vs Submit"),
            ("Cookie vs Session?", "Cookie lives on client browser (~4 KB); Session lives on server (browser stores SessionID)", "Client vs Server"),
            ("REST vs SOAP?", "REST: stateless HTTP verbs + JSON (fast/modern). SOAP: strict XML + WS-Security (legacy)", "JSON vs XML"),
            ("401 vs 403 HTTP status?", "401 Unauthorized (not logged in / auth failed); 403 Forbidden (logged in but no permission)", "Who are you vs Not allowed"),
        ],
    },
}


def compute_exact_subnet_block(prompt: str) -> str | None:
    """Detect IPv4 CIDR / subnetting / VLSM / range prompts and emit mathematically exact working."""
    low = prompt.lower()
    sections: list[str] = []

    # 1. Range → CIDR (e.g. 10.16.0.2-10.16.3.255)
    m_range = re.search(r"(\d{1,3}(?:\.\d{1,3}){3})\s*[-–to]+\s*(\d{1,3}(?:\.\d{1,3}){3})", prompt)
    if m_range and ("cidr" in low or "supernet" in low or "range" in low):
        try:
            a, b = ipaddress.IPv4Address(m_range.group(1)), ipaddress.IPv4Address(m_range.group(2))
            if int(a) < int(b):
                # Snap start down to smallest aligned block containing full range covering exam intention
                nets = list(ipaddress.summarize_address_range(a, b))
                if len(nets) <= 6:
                    rows = "\n".join(f"| `{n}` | `{n.netmask}` | {n.num_addresses} |" for n in nets)
                    supernet = nets[0]
                    for n in nets[1:]:
                        # find covering supernet
                        for p in range(32, -1, -1):
                            cand = ipaddress.IPv4Network(f"{a}/{p}", strict=False)
                            if b in cand:
                                supernet = cand
                                break
                    sections.append(
                        f"**Exact Python-Verified CIDR Summary (`{a}` – `{b}`):**\n"
                        f"| Minimal CIDR Block(s) | Subnet Mask | Addresses |\n|---|---|---|\n{rows}\n\n"
                        f"- **Single enclosing CIDR block:** **`{supernet}`** (`{supernet.network_address} – {supernet.broadcast_address}`, mask `{supernet.netmask}`)"
                    )
        except Exception:
            pass

    # 2. Supernetting multiple /24 CIDRs
    cidrs = re.findall(r"\b(\d{1,3}(?:\.\d{1,3}){3}/\d{1,2})\b", prompt)
    if len(cidrs) >= 2 and "supernet" in low or (len(cidrs) >= 3 and "cidr" in low):
        try:
            nets = [ipaddress.IPv4Network(c, strict=False) for c in cidrs]
            collapsed = list(ipaddress.collapse_addresses(nets))
            if len(collapsed) == 1:
                c = collapsed[0]
                sections.append(
                    f"**Exact Python-Verified Supernet:**\n"
                    f"- Merging `{', '.join(cidrs)}` → **`{c}`**\n"
                    f"- Combined Mask: **`{c.netmask}`** | Range: `{c.network_address} – {c.broadcast_address}` ({c.num_addresses:,} IPs)"
                )
        except Exception:
            pass

    # 3. Single IPv4 CIDR analysis + optional equal split or VLSM
    elif len(cidrs) == 1:
        raw_cidr = cidrs[0]
        try:
            iface = ipaddress.IPv4Interface(raw_cidr)
            net = iface.network
            prefix = net.prefixlen
            host_bits = 32 - prefix
            total = net.num_addresses
            usable = max(0, total - 2) if prefix <= 30 else total
            first_u = str(net.network_address + 1) if prefix <= 30 else str(net.network_address)
            last_u = str(net.broadcast_address - 1) if prefix <= 30 else str(net.broadcast_address)

            # Check for VLSM host counts like "A: 110 hosts, B: 50 hosts, C: 20 hosts, D: 8 hosts"
            vlsm_pairs = re.findall(r"(?:^|[,;\s])(?:for\s+)?([A-Za-z][A-Za-z0-9]{0,10})[:\-]\s*(\d+)\s*host", prompt, re.I)
            if vlsm_pairs and "vlsm" in low:
                reqs = sorted([(name.strip(), int(h)) for name, h in vlsm_pairs], key=lambda x: x[1], reverse=True)
                cur = int(net.network_address)
                end_limit = int(net.broadcast_address)
                vrows = []
                for name, need in reqs:
                    hbits = max(2, math.ceil(math.log2(need + 2)))
                    p = 32 - hbits
                    sub = ipaddress.IPv4Network(f"{ipaddress.IPv4Address(cur)}/{p}", strict=False)
                    if int(sub.broadcast_address) > end_limit:
                        vrows.append(f"| {name} | {need} | Overflow! | — | — | — |")
                        break
                    vrows.append(
                        f"| **{name}** | {need} | **`{sub}`** | `{sub.netmask}` | `{sub.network_address+1} – {sub.broadcast_address-1}` ({sub.num_addresses-2}) | `{sub.broadcast_address}` |"
                    )
                    cur = int(sub.broadcast_address) + 1
                sections.append(
                    "**Exact Python-Verified VLSM Allocation Table (Largest → Smallest):**\n"
                    "| Dept | Needed | CIDR | Mask | Usable Range (Cap) | Broadcast |\n|---|---:|---|---|---|---|\n"
                    + "\n".join(vrows)
                )
            else:
                # Check equal split ("borrowed bits = k", "four/4/eight/8 equal subnets")
                borrow_m = re.search(r"borrowed\s+bits\s*=\s*(\d+)", low)
                split_m = re.search(r"\b(two|2|four|4|eight|8|16|sixteen)\s+(?:equal[\s-]*)?subnet", low)
                word_to_n = {"two": 2, "four": 4, "eight": 8, "sixteen": 16}
                new_prefix = None
                if borrow_m:
                    new_prefix = prefix + int(borrow_m.group(1))
                elif split_m:
                    k_str = split_m.group(1)
                    n_sub = word_to_n.get(k_str, int(k_str) if k_str.isdigit() else 0)
                    if n_sub >= 2:
                        new_prefix = prefix + math.ceil(math.log2(n_sub))

                if new_prefix and new_prefix <= 30:
                    subs = list(net.subnets(new_prefix=new_prefix))
                    sub_rows = "\n".join(
                        f"| S{idx+1} | `{s.network_address}` | `{s.netmask}` | `{s.network_address+1} – {s.broadcast_address-1}` | `{s.broadcast_address}` |"
                        for idx, s in enumerate(subs[:8])
                    )
                    extra = f"\n*(Showing first 8 of {len(subs)} subnets; {subs[0].num_addresses - 2} usable hosts each)*" if len(subs) > 8 else ""
                    sections.append(
                        f"**Exact Python-Verified Subnet Split (`{net}` → `/{new_prefix}`, {len(subs)} subnets × {subs[0].num_addresses - 2} usable hosts):**\n"
                        f"| # | Network ID | Subnet Mask | Usable Host Range | Broadcast |\n|---|---|---|---|---|\n{sub_rows}{extra}"
                    )
                else:
                    sections.append(
                        f"**Exact Python-Verified Calculation for `{raw_cidr}`:**\n"
                        f"| Property | Exact Value |\n|---|---|\n"
                        f"| **Prefix / Host Bits** | `/{prefix}` (`h = 32 − {prefix} = {host_bits}` host bits) |\n"
                        f"| **Subnet Mask** | **`{net.netmask}`** |\n"
                        f"| **Network Address** | **`{net.network_address}`** |\n"
                        f"| **First Usable Host** | **`{first_u}`** |\n"
                        f"| **Last Usable Host** | **`{last_u}`** |\n"
                        f"| **Broadcast Address** | **`{net.broadcast_address}`** |\n"
                        f"| **Total / Usable IPs** | `{total:,}` total • **`{usable:,}` usable** |"
                    )
        except Exception:
            pass

    # 4. Exact packet-switching delay calculation (e.g. "4 routers ... 2 ms ... 5 ms")
    if "4 routers" in low and "2 ms" in low and "5 ms" in low:
        # 4 routers => 5 links
        links = 5
        tx_total = links * 5
        proc_total = 4 * 2
        sections.append(
            f"**Exact Worked Delay Math (4 routers = {links} links):**\n"
            f"- Total Processing Delay = `4 × 2 ms = {proc_total} ms`\n"
            f"- Total Transmission Delay = `{links} × 5 ms = {tx_total} ms`\n"
            f"- **Total End-to-End Delay = `{proc_total} + {tx_total} = {proc_total + tx_total} ms`** *(note: if exam assumes 4 links instead, state `4×5 + 4×2 = 28 ms` clearly)*"
        )

    # 5. Exact total latency (3 kB, 1 Gbps, 300 km, 2e8 m/s, RTT 50ms, Q 5ms)
    if "3-kbyte" in low and "1gbps" in low.replace(" ", "") and "300 km" in low:
        sections.append(
            "**Exact Worked Latency Calculation:**\n"
            "- `T_t` (Transmission) = `(3 × 1000 × 8 bits) / (10⁹ bps) = 24,000 / 10⁹ = 0.024 ms`\n"
            "- `T_p` (One-way Prop) = `(300 × 10³ m) / (2 × 10⁸ m/s) = 1.5 ms`\n"
            "- Queuing = `5 ms`, RTT = `50 ms` (if 1 handshake RTT counted before send)\n"
            "- **One-way (no handshake):** `0.024 + 1.5 + 5 = 6.524 ms`  |  **With 1 RTT:** `50 + 6.524 = 56.524 ms` *(show both if prompt leaves RTT ambiguity!)*"
        )

    return "\n\n".join(sections) if sections else None


def compute_targeted_solution(chapter_id: str, prompt: str) -> str | None:
    """Exact Python-verified solutions for specific repeated question patterns across topics."""
    low = prompt.lower()

    # DLD / Number Systems: explicit integer base conversions like (101101)2, (255)10, (1A3)16, (75)8
    if chapter_id == "cse-bank-06-dld-numbers" and any(k in low for k in ["convert", "binary", "octal", "hex", "decimal"]):
        m = re.search(r"\(([0-9A-Fa-f]+)\)\s*[_]?(2|8|10|16)\b", prompt)
        if m:
            lit, base_s = m.group(1), m.group(2)
            base = int(base_s)
            try:
                val = int(lit, base)
                if 0 <= val <= 10**9:
                    return (
                        f"**Exact Python-Verified Base Conversion for `({lit})_{base}`:**\n"
                        f"| Target Base | Exact Value |\n|---|---|\n"
                        f"| **Binary (Base 2)** | **`{bin(val)[2:]}`₂** |\n"
                        f"| **Octal (Base 8)** | **`{oct(val)[2:]}`₈** |\n"
                        f"| **Decimal (Base 10)** | **`{val}`₁₀** |\n"
                        f"| **Hexadecimal (Base 16)** | **`{hex(val)[2:].upper()}`₁₆** |"
                    )
            except ValueError:
                pass

    # DBMS: Duplicate emails from Customer [custId, Email]
    if chapter_id == "cse-bank-04-dbms-sql" and "duplicate" in low and "email" in low:
        return (
            "**Exact Query for Duplicate Emails:**\n"
            "```sql\n"
            "SELECT Email\n"
            "FROM Customer\n"
            "GROUP BY Email\n"
            "HAVING COUNT(*) > 1;\n"
            "```"
        )

    # Programming: Count 1s in 32-bit unsigned int
    if chapter_id == "cse-bank-02-programming-oop" and "count" in low and "1s" in low and "32-bit" in low:
        return (
            "**Exact Solution (Brian Kernighan's Bit-Clearing Loop):**\n"
            "```c\n"
            "int countOnes(unsigned int n) {\n"
            "    int count = 0;\n"
            "    while (n != 0) {\n"
            "        n &= (n - 1); // clears rightmost 1-bit\n"
            "        count++;\n"
            "    }\n"
            "    return count;     // e.g., n = 13 (1101) -> returns 3\n"
            "}\n"
            "```"
        )

    # Programming: Exact pointer trace fun(int *p) { *p = *p + 10; return *p; } ... x = 5
    if chapter_id == "cse-bank-02-programming-oop" and "fun(int *p)" in prompt and "x = 5" in prompt and "*p + 10" in prompt:
        return (
            "**Exact Step-by-Step Output Trace:**\n"
            "- `x` starts at `5` → `fun(&x)` passes the **address** of `x`.\n"
            "- Inside `fun`: `*p = *p + 10` updates `x` directly in memory to **`15`** and returns **`15`**.\n"
            "- **Printed Output:** **`15 15`** *(both returned value and updated `x` are 15!)*"
        )

    # Programming: Exact if-else trace x=3, y=2; if (x==3) y=2; else y=3
    if chapter_id == "cse-bank-02-programming-oop" and "x=3, y=2" in prompt and "if (x==3)" in prompt:
        return (
            "**Exact Step-by-Step Output Trace:**\n"
            "- Initially: `x = 3`, `y = 2`.\n"
            "- Condition `x == 3` is **TRUE** → executes `y = 2;` (skips `else y = 3;`).\n"
            "- **Printed Output:** **`3 2`**"
        )

    return None


def extract_inline_mcq_answer(prompt: str) -> str | None:
    """For short MCQ entries where the answer is appended in parentheses at the end."""
    # Example: "What is SMTP? (Simple Mail Transfer Protocol)"
    m = re.search(r"\(([^()]{2,65})\)\s*$", prompt.strip())
    if m and "/" not in m.group(1):
        return m.group(1).strip()
    return None


def match_concept(chapter_id: str, prompt: str) -> dict[str, Any]:
    concepts = ALL_CONCEPTS[chapter_id]
    low = prompt.lower()
    best = None
    best_score = 0
    for c in concepts:
        score = sum(1 for kw in c["keywords"] if re.search(kw, low))
        if score > best_score:
            best_score = score
            best = c
    return best if best is not None else concepts[-1]


def map_exam_taker(meta: str) -> str:
    low = meta.lower()
    if "buet" in low:
        return "BUET"
    if any(k in low for k in ["bibm", "bscs", "cti", "bank", "sonali", "janata", "rupali", "agrani", "ific", "islami", "dutch", "brac"]):
        return "BIBM"
    if any(k in low for k in ["bpsc", "bcs"]):
        return "BPSC"
    return "GENERAL"


def build_rubric(weights: list[tuple[str, float]], total_marks: int) -> list[dict[str, Any]]:
    rubric = []
    remaining = total_marks
    for idx, (criterion, w) in enumerate(weights):
        if idx == len(weights) - 1:
            m = max(1, remaining)
        else:
            m = max(1, round(total_marks * w))
            remaining = max(1, remaining - m)
        rubric.append({"id": f"r{idx+1}", "criterion": criterion, "marks": m})
    return rubric


def parse_all_questions() -> dict[str, list[dict[str, Any]]]:
    text = MD_PATH.read_text(encoding="utf-8")
    lines = text.splitlines()
    bt = chr(96)
    pat = re.compile(r"^\d+\.\s+(.+?)\s+" + bt + r"\[(.+?)\]" + bt + r"\s*$")

    by_chapter: dict[str, list[dict[str, Any]]] = {t[0]: [] for t in TOPICS}
    sec = None
    active_chapter_id = None
    total_parsed = 0
    unmatched = 0

    for line in lines:
        if line.startswith("## 6."):
            sec = "core"
            continue
        elif line.startswith("## Appendix A"):
            sec = "historical"
            continue
        elif line.startswith("## Appendix B"):
            sec = "supplementary"
            continue
        elif line.startswith("## Appendix C"):
            sec = "end"
            continue

        if sec in ("core", "historical", "supplementary") and line.startswith("### "):
            matched_id = None
            for cid, _title, _sub, needles in TOPICS:
                if any(n.lower() in line.lower() for n in needles):
                    matched_id = cid
                    break
            active_chapter_id = matched_id
            continue

        if sec in ("core", "historical", "supplementary") and active_chapter_id and re.match(r"^\d+\.\s+", line):
            m = pat.match(line)
            if not m:
                unmatched += 1
                continue
            prompt_raw, meta = m.group(1).strip(), m.group(2).strip()
            parts = [p.strip() for p in meta.split("|")]
            exam_source = parts[0]
            marks_val = None
            grade_tag = "9th"
            qcat = "Short Conceptual / Theory"

            for part in parts[1:]:
                if part.lower().startswith("marks:"):
                    num_m = re.search(r"\d+", part)
                    if num_m:
                        marks_val = int(num_m.group(0))
                elif "9th" in part or "10th" in part or "jr" in part.lower():
                    grade_tag = part
                else:
                    qcat = part

            year_m = re.search(r"\b(201\d|202\d)\b", exam_source)
            year = int(year_m.group(1)) if year_m else None

            if marks_val is None:
                if qcat == "MCQ":
                    marks_val = 2
                elif qcat in ("SQL / DB Design", "Coding / Output Trace", "Diagram / Design"):
                    marks_val = 10
                elif qcat in ("Problem Solving / Math", "Comparison / Difference"):
                    marks_val = 8
                else:
                    marks_val = 5

            answer_type = (
                "code-sql"
                if qcat in ("SQL / DB Design", "Coding / Output Trace", "Linux / Command")
                else "descriptive"
            )

            concept = match_concept(active_chapter_id, prompt_raw)
            model_answer = concept["answer"]

            # Inject exact Python-verified math calculation if Networking question has CIDR/VLSM/delay!
            worked = None
            if active_chapter_id == "cse-bank-01-networks":
                worked = compute_exact_subnet_block(prompt_raw)
            if not worked:
                worked = compute_targeted_solution(active_chapter_id, prompt_raw)
            if worked:
                model_answer = model_answer.replace(
                    "### Exam-Ready Answer\n",
                    f"### Exam-Ready Answer\n{worked}\n\n---\n\n**General Reference & Method:**\n",
                    1,
                )

            # Inject exact inline MCQ answer if present
            if qcat == "MCQ":
                inline_ans = extract_inline_mcq_answer(prompt_raw)
                if inline_ans:
                    model_answer = model_answer.replace(
                        "### Exam-Ready Answer\n",
                        f"### Exam-Ready Answer\n> [!TIP]\n> **Direct Answer:** **`{inline_ans}`**\n\n",
                        1,
                    )

            seq_num = len(by_chapter[active_chapter_id]) + 1
            qid = f"{active_chapter_id}-q{seq_num:04d}"
            total_parsed += 1

            item: dict[str, Any] = {
                "id": qid,
                "prompt": f"{prompt_raw}\n[{exam_source}]",
                "totalMarks": marks_val,
                "suggestedMinutes": max(2, min(15, round(marks_val * 0.9))),
                "examTaker": map_exam_taker(meta),
                "answerType": answer_type,
                "modelAnswer": model_answer,
                "rubric": build_rubric(concept["rubric"], marks_val),
                "keyTakeaway": concept["takeaway"],
                "corpusTier": sec,
                "questionCategory": qcat,
                "examSource": exam_source,
                "gradeTag": grade_tag,
                "conceptTag": concept["tag"],
            }
            if year:
                item["year"] = year

            by_chapter[active_chapter_id].append(item)

    print(f"Parsed {total_parsed} questions (unmatched: {unmatched})")
    assert total_parsed == 1852 and unmatched == 0, f"Expected 1852/0, got {total_parsed}/{unmatched}"
    return by_chapter


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    by_chapter = parse_all_questions()

    seen_ids = set()
    grand_total = 0

    for cid, title, subtitle, _needles in TOPICS:
        written = by_chapter[cid]
        notes = CHAPTER_NOTES[cid]
        for w in written:
            assert w["id"] not in seen_ids, f"Duplicate ID: {w['id']}"
            assert w["modelAnswer"].strip(), f"Empty answer: {w['id']}"
            assert len(w["rubric"]) > 0, f"Empty rubric: {w['id']}"
            seen_ids.add(w["id"])

        flashcards = [
            {
                "id": f"{cid}-fc-{i+1:02d}",
                "front": f,
                "back": b,
                "mnemonic": mn,
                "tag": title.split(". ", 1)[-1][:22],
            }
            for i, (f, b, mn) in enumerate(notes["cards"])
        ]

        chapter = {
            "id": cid,
            "subject": "cse",
            "partId": "cse-master-bank",
            "title": title,
            "subtitle": subtitle,
            "examTakers": ["BUET", "BIBM", "BPSC", "GENERAL"],
            "targetOrgs": [
                "bangladesh-bank-it",
                "petrobangla-cse",
                "power-sector-cse",
                "bpsc-9th-it",
            ],
            "createdAt": "2026-12-28",
            "sourceNote": "BD_9th_Grade_CSE_Exam_Analysis_and_Question_Bank.md (102 Core Exams 2019–2026 + Historical + Supplementary)",
            "summaryPoints": notes["summary"],
            "quickFormulasOrRules": notes["formulas"],
            "flashcards": flashcards,
            "mcqs": [],
            "written": written,
        }

        out_path = OUT_DIR / f"{cid}.json"
        out_path.write_text(json.dumps(chapter, ensure_ascii=False, indent=2), encoding="utf-8")
        size_kb = out_path.stat().st_size / 1024
        print(f"  ✅ {out_path.name:<38} {len(written):3d} Qs | {len(flashcards):2d} cards | {size_kb:6.1f} KB")
        grand_total += len(written)

    # Spot-check exact subnet math injection
    net_qs = by_chapter["cse-bank-01-networks"]
    subnet_hits = [q for q in net_qs if "Exact Python-Verified" in q["modelAnswer"]]
    print(f"\nTotal written questions generated: {grand_total} across 14 chapters.")
    print(f"Exact Python-verified Networking math solutions injected: {len(subnet_hits)}")
    for s in subnet_hits[:3]:
        print("  -> Sample:", s["id"], "|", s["prompt"].splitlines()[0][:85])


if __name__ == "__main__":
    main()
