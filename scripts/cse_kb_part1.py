"""
High-precision dual-layer CSE concept knowledge base — Part 1 (Topics 1–5).
Every answer uses raw strings (zero SyntaxWarnings) and contains:
  ### Simple Intuition   (beginner-friendly analogy for a 1st-year CSE student)
  ### Exam-Ready Answer  (structured definition, flow/ASCII diagram, table/code, callouts)
"""

CONCEPTS_PART1 = {
    "cse-bank-01-networks": [
        {
            "tag": "OSI & TCP/IP Models",
            "keywords": [r"\bosi\b", r"tcp/ip\s+(model|suite|layer)", r"data unit", r"\bpdu\b", r"protocol.*layer", r"encapsulation", r"layer.*function", r"end-to-end delivery", r"not work of data link"],
            "answer": r"""### Simple Intuition
Think of sending a parcel from Dhaka to London. You pack the gift (**Application**), seal and lock it (**Presentation**), track the conversation (**Session**), pick express vs regular courier and slice big boxes (**Transport**), write the full city address for routing (**Network**), stick the local bike tag (**Data Link**), and put it on the actual road/truck (**Physical**). The receiver unpacks it in reverse order!

### Exam-Ready Answer
The **OSI Model** divides communication into **7 standard layers**, while **TCP/IP** groups them into **4 (or 5) layers**.

```flow
Application (Data) -> Presentation (Data) -> Session (Data) -> Transport (Segment) -> Network (Packet) -> Data Link (Frame) -> Physical (Bits)
```

| # | OSI Layer | PDU | TCP/IP Layer | Protocols & Devices | Core Function |
|---|---|---|---|---|---|
| 7 | **Application** | Data | Application | HTTP, HTTPS, DNS, DHCP, SMTP, FTP | User-facing network services |
| 6 | **Presentation** | Data | Application | SSL/TLS, JPEG, ASCII, gzip | Encryption, compression, syntax |
| 5 | **Session** | Data | Application | NetBIOS, RPC, SQL sessions | Dialog control & sync |
| 4 | **Transport** | **Segment / Datagram** | Transport | **TCP, UDP** (Ports) | End-to-end delivery, reliability, flow control |
| 3 | **Network** | **Packet** | Internet | **IP, ICMP, OSPF, RIP, BGP**, **Router** | Logical addressing & routing |
| 2 | **Data Link** | **Frame** | Network Access | Ethernet, PPP, CSMA/CD, VLAN, **Switch/Bridge** | MAC addressing, framing, CRC |
| 1 | **Physical** | **Bits** | Network Access | UTP, Fiber, **Hub, Repeater** | Raw 0/1 voltage/light/radio signals |

> [!TIP]
> **Bottom → Top Mnemonic:** **P**lease **D**o **N**ot **T**hrow **S**ausage **P**izza **A**way.

> [!TRAP]
> **Hub/Repeater = Layer 1**, **Switch/Bridge = Layer 2 (MAC)**, **Router = Layer 3 (IP)**, **Cabling** is Physical Layer (NOT Data Link!).""",
            "takeaway": "Data→Segment→Packet→Frame→Bits | Hub=L1, Switch=L2, Router=L3.",
            "rubric": [("List all 7 OSI layers in exact order", 0.35), ("Map PDU + core function per layer", 0.35), ("Map devices/protocols & TCP/IP comparison", 0.30)],
        },
        {
            "tag": "TCP vs UDP & Handshake",
            "keywords": [r"\btcp\b.*\budp\b", r"\budp\b.*\btcp\b", r"3-way", r"three-way", r"handshake", r"flow control", r"congestion control", r"sequence number", r"\back\b", r"retransmission", r"sliding window"],
            "answer": r"""### Simple Intuition
**TCP** is like a **phone call**: first you confirm *"Hello, hear me?"* → *"Yes!"* → *"Let's talk!"* (3-way handshake). If a sentence drops, you repeat it. **UDP** is like a **live match commentary**: super fast, zero waiting, and if one word drops you keep moving!

### Exam-Ready Answer
```flow
Client: SYN (seq=x) -> Server: SYN-ACK (seq=y, ack=x+1) -> Client: ACK (ack=y+1) -> Data Transfer
```

| Feature | TCP | UDP |
|---|---|---|
| Connection | **Connection-oriented** (3-way handshake) | **Connectionless** |
| Reliability | Reliable (ACK, timeout, retransmission) | Best-effort (no ACK) |
| Ordering | Guaranteed via **Sequence Numbers** | No ordering guarantee |
| Flow / Congestion | Sliding Window, Slow Start, AIMD | None |
| Header Size | **20 bytes** (min, up to 60B) | **8 bytes** (fixed) |
| Use Cases | HTTP/HTTPS, SMTP, FTP, SSH, DB | **DNS, DHCP, VoIP, Video Streaming, Gaming** |

> [!FORMULA]
> `Next SEQ = Prev SEQ + Payload Bytes`  |  `ACK = Next Expected Contiguous Byte`. Duplicate ACKs trigger **Fast Retransmit** (after 3 dup ACKs).""",
            "takeaway": "TCP = reliable 20B header + 3-way handshake; UDP = fast 8B header for DNS/VoIP/streaming.",
            "rubric": [("Compare TCP vs UDP across 5+ criteria", 0.45), ("Show 3-way handshake or SEQ/ACK math", 0.35), ("Cite real protocol examples", 0.20)],
        },
        {
            "tag": "IPv4 Subnetting / CIDR / VLSM",
            "keywords": [r"subnet", r"\bcidr\b", r"\bvlsm\b", r"supernet", r"broadcast", r"usable host", r"network address", r"network id", r"borrowed bits", r"private ip"],
            "answer": r"""### Simple Intuition
An IPv4 address is a **city postal code + house number**. The prefix (`/24`, `/26`, `/28`) locks the **Neighborhood (Network ID)** bits, and the remaining `32 − prefix` bits number the **Houses (Hosts)** inside it!

### Exam-Ready Answer
```flow
32-bit IPv4 = [ n Network Bits ] + [ h = 32 - n Host Bits ] -> Total = 2^h -> Usable Hosts = 2^h - 2
```

| CIDR | Subnet Mask | Block Size | Total IPs | Usable (`2^h − 2`) |
|---|---|---|---|---|
| `/24` | `255.255.255.0` | 256 | 256 | 254 |
| `/25` | `255.255.255.128` | 128 | 128 | 126 |
| `/26` | `255.255.255.192` | 64 | 64 | 62 |
| `/27` | `255.255.255.224` | 32 | 32 | 30 |
| `/28` | `255.255.255.240` | 16 | 16 | 14 |
| `/29` | `255.255.255.248` | 8 | 8 | 6 |
| `/30` | `255.255.255.252` | 4 | 4 | 2 |

**Private IPv4 Ranges (RFC 1918):** Class A `10.0.0.0/8` • Class B `172.16.0.0/12` • Class C `192.168.0.0/16`.

> [!FORMULA]
> Subnets from `b` borrowed bits = **`2^b`** | **VLSM rule:** Always allocate **largest host requirement FIRST**, rounding up to `2^h − 2 ≥ required`.

> [!TRAP]
> Always subtract **2** for Network ID (all-0s host) and Broadcast Address (all-1s host).""",
            "takeaway": "Block size = 256 − mask octet | Usable = 2^(32−n) − 2 | VLSM: largest dept first.",
            "rubric": [("State correct subnet mask & prefix", 0.25), ("Compute Network ID & Broadcast", 0.30), ("Show usable range & host count", 0.25), ("Clear step-by-step working", 0.20)],
        },
        {
            "tag": "IPv4 vs IPv6 & SLAAC",
            "keywords": [r"ipv6", r"ipv4.*ipv6", r"slaac", r"dad\b", r"router solicitation", r"static ip", r"public.*private"],
            "answer": r"""### Simple Intuition
**IPv4** ran out of 4.3 billion phone numbers (32 bits), so **IPv6** jumped to **128 bits** (`3.4 × 10³⁸` addresses — enough for every grain of sand on Earth to have billions!). **SLAAC** lets an IPv6 device give *itself* an address without even needing a DHCP server!

### Exam-Ready Answer
| Feature | IPv4 | IPv6 |
|---|---|---|
| Address Size | **32 bits** (dotted decimal) | **128 bits** (8 hex groups, colon-separated) |
| Address Space | `~4.3 × 10⁹` | `~3.4 × 10³⁸` |
| Header Size | 20–60 bytes (variable) | **40 bytes (fixed, simpler)** |
| Broadcast / NAT | Broadcast + heavy NAT | **No broadcast** (uses Multicast), NAT unnecessary |
| Security (IPsec) | Optional | Built-in support |
| Auto-config | DHCP | **SLAAC** or DHCPv6 |

**IPv6 SLAAC 5-Step Process:**
```flow
Generate Link-Local (fe80::) -> Router Solicitation (RS) -> Router Advertisement (RA with /64 prefix) -> Build 128-bit Address -> DAD (verify unique)
```

> [!TRAP]
> In IPv6 abbreviation, **`::` (double colon)** may appear **ONLY ONCE** per address to avoid ambiguity!""",
            "takeaway": "IPv4=32-bit (20B hdr), IPv6=128-bit (40B fixed hdr, no broadcast) | SLAAC: RS→RA→Gen→DAD.",
            "rubric": [("Contrast IPv4 vs IPv6 header/bits/features", 0.45), ("List SLAAC steps or address validity check", 0.35), ("Give valid example notation", 0.20)],
        },
        {
            "tag": "DNS, DHCP & NAT",
            "keywords": [r"\bdns\b", r"\bdhcp\b", r"\bnat\b", r"domain name", r"icann", r"iana", r"name resolution", r"dora"],
            "answer": r"""### Simple Intuition
- **DNS** is the internet's **phonebook** (`mygov.bd` → IP address).
- **DHCP** is the **hotel receptionist** automatically handing your laptop an IP, Mask, Gateway & DNS.
- **NAT** is an **office switchboard**: 100 private PCs (`192.168.x.x`) share 1 public IP online.

### Exam-Ready Answer
**DNS Resolution Flow:**
```flow
Browser -> Local Cache -> Recursive Resolver -> Root (.) -> TLD (.bd/.com) -> Authoritative NS -> IP Returned
```

**DHCP 4-Step DORA Process (UDP 67/68):**
```flow
1. Discover (Client broadcast) -> 2. Offer (Server IP) -> 3. Request (Client accepts) -> 4. ACK (Lease confirmed)
```

| Protocol | Port | Transport | Failure Cause & Fix |
|---|---|---|---|
| **DNS** | `53` | **UDP** (TCP >512B/zone xfer) | Stale cache / bad resolver → `nslookup`, `flushdns` |
| **DHCP** | `67/68` | UDP | Pool exhausted / VLAN mismatch → expand scope, check relay |
| **NAT/PAT** | — | L3/L4 | Port exhaustion / broken forwarding → check NAT table |

**ICANN / IANA** manages global IP allocations and DNS root coordination (APNIC covers Bangladesh).

> [!TIP]
> **Why DNS uses UDP:** A typical lookup + reply fits in one tiny packet — skipping TCP's 3-way handshake makes every web page load dramatically faster!""",
            "takeaway": "DNS=53/UDP (phonebook) | DHCP=DORA (auto IP) | NAT maps private ↔ public IP.",
            "rubric": [("Define purpose, port & transport protocol", 0.35), ("Show DNS hierarchy / DORA step flow", 0.40), ("Mention common failure & diagnosis", 0.25)],
        },
        {
            "tag": "HTTP/HTTPS & Email Protocols (SMTP/POP3/IMAP)",
            "keywords": [r"\bsmtp\b", r"\bpop3\b", r"\bimap\b", r"\bhttp\b", r"https", r"mail transfer", r"email", r"url\b", r"ftp\b", r"ssh\b", r"telnet", r"full form"],
            "answer": r"""### Simple Intuition
Sending an email works like **post offices**:
- **SMTP** is the **delivery truck** that *pushes* your letter from your device to your mail server and across to the receiver's server.
- **POP3 / IMAP** is **you opening your mailbox** to *pull/read* the letter (POP3 moves it home; IMAP syncs across phone + laptop!).

### Exam-Ready Answer
```flow
Sender MUA -> SMTP (587/25) -> Sender MTA -> DNS MX Lookup -> SMTP (25) -> Receiver MTA -> POP3 (110) / IMAP (143) -> Recipient MUA
```

| Protocol | Port | Transport | Role |
|---|---|---|---|
| **HTTP / HTTPS** | `80 / 443` | TCP | Web request/response; HTTPS wraps HTTP inside **TLS** |
| **SMTP** | `25 / 587` | TCP | **Push/Send** email |
| **POP3** | `110` (`995` SSL) | TCP | **Download** mail to 1 device (often deletes on server) |
| **IMAP** | `143` (`993` SSL) | TCP | **Sync** mail folders across multiple devices |
| **FTP / SFTP** | `20,21 / 22` | TCP | File transfer (SFTP runs encrypted over SSH) |
| **SSH / Telnet** | `22 / 23` | TCP | Remote CLI (SSH encrypted; Telnet plain text!) |

> [!TIP]
> **Full Forms Quick Sheet:** HTTP (*HyperText Transfer Protocol*), SMTP (*Simple Mail Transfer Protocol*), DHCP (*Dynamic Host Configuration Protocol*), ICMP (*Internet Control Message Protocol*), NAT (*Network Address Translation*), RIP (*Routing Information Protocol*), EIGRP (*Enhanced Interior Gateway Routing Protocol*).""",
            "takeaway": "SMTP sends (25/587), POP3 downloads (110), IMAP syncs (143), HTTPS=443 (TLS), SSH=22.",
            "rubric": [("Identify application & transport layer protocols", 0.35), ("Trace step-by-step mail/HTTPS flow", 0.40), ("List accurate ports & POP3 vs IMAP distinction", 0.25)],
        },
        {
            "tag": "Routing Protocols (OSPF, RIP, BGP & ARP)",
            "keywords": [r"\bospf\b", r"\brip\b", r"\bbgp\b", r"eigrp", r"\bdvr\b", r"distance vector", r"link state", r"static route", r"\barp\b", r"routing table", r"routing"],
            "answer": r"""### Simple Intuition
- **RIP** asks only the neighbor *"How many hops?"* (max **15 hops**, slow).
- **OSPF** gives every router the **complete city map** inside one organization and runs **Dijkstra** instantly!
- **BGP** is the **agreement between countries/ISPs** (Autonomous Systems) across the global Internet.
- **ARP** shouts inside a single LAN: *"Hey, who owns IP `192.168.1.1`? Send me your MAC!"*

### Exam-Ready Answer
| Feature | RIP | OSPF | BGP |
|---|---|---|---|
| Type | Distance Vector (IGP) | **Link State (IGP)** | Path Vector (**EGP**) |
| Algorithm | Bellman-Ford | **Dijkstra (SPF)** | Policy / AS-Path |
| Metric | Hop count (max **15**) | Cost (`Ref BW / Link BW`) | AS-path, Local Pref |
| Convergence | Slow (count-to-infinity) | **Fast** | Moderate |
| Scope | Small LAN | Enterprise / ISP | Global Internet |

```flow
OSPF: Hello (Neighbors) -> Exchange LSAs -> Identical LSDB -> Dijkstra SPF -> Routing Table
```

**Static Route Example (Cisco):** `ip route 192.168.20.0 255.255.255.0 10.0.0.2`

> [!TRAP]
> **ARP** maps **IP → MAC** on the *same LAN* (L2/L3 bridge). **RARP/DHCP** does the reverse!""",
            "takeaway": "RIP=Bellman-Ford (15 hops), OSPF=Dijkstra, BGP=AS-path, ARP=IP→MAC.",
            "rubric": [("State algorithm, metric & scope accurately", 0.35), ("Explain step-by-step routing/ARP process", 0.40), ("Give concrete comparison or Cisco config", 0.25)],
        },
        {
            "tag": "Switching, Delay & Multiplexing Math",
            "keywords": [r"packet switching", r"circuit switching", r"latency", r"delay", r"bandwidth", r"throughput", r"arrival rate", r"\brtt\b", r"information transmission", r"entropy", r"shannon", r"nyquist", r"fdm", r"tdm", r"multiplex"],
            "answer": r"""### Simple Intuition
**Circuit Switching** reserves a **whole empty highway lane** just for your call (guaranteed smooth, wasted when silent). **Packet Switching** lets all cars (packets) **share open roads** dynamically (super efficient, slight queuing possible).

### Exam-Ready Answer
| Feature | Circuit Switching | Packet Switching |
|---|---|---|
| Path Setup | Dedicated circuit reserved first | Dynamic per-packet routing |
| Efficiency | Low (idle slots wasted) | **High** (statistical multiplexing) |
| Delay | Constant, low jitter | Variable (queuing delay) |
| Example | Legacy PSTN telephone | **Internet (IP), Ethernet** |

**FDM vs TDM:** **FDM** shares spectrum by giving each user a *separate frequency band* simultaneously; **TDM** rotates full bandwidth in *time slots*.

> [!FORMULA]
> - `T_t` (Transmission) = `Packet (bits) / Bandwidth (bps)`
> - `T_p` (Propagation) = `Distance (m) / Speed (m/s)` *(fiber ≈ `2×10⁸ m/s`)*
> - `Total Latency` = `T_t + T_p + T_queue + T_proc`
> - `Max Packet Rate` = `Bandwidth (bps) / Avg Packet Size (bits)`
> - `Shannon Capacity` = `B · log₂(1 + SNR)` | `Entropy H(X) = -Σ P(i) log₂ P(i)`""",
            "takeaway": "T_t=L/B | T_p=d/v | Always convert Bytes → bits (×8) before dividing by Mbps/Gbps!",
            "rubric": [("State correct formula with matching units", 0.35), ("Show clear step-by-step substitution", 0.40), ("Give final answer with unit / switching comparison", 0.25)],
        },
        {
            "tag": "Error Control (CRC, Checksum, Parity)",
            "keywords": [r"checksum", r"\bcrc\b", r"hamming", r"parity", r"error detection", r"error correction", r"data integrity"],
            "answer": r"""### Simple Intuition
Error detection is like adding a **quick math receipt total** at the bottom of a grocery bill. If a single digit gets smudged on the way home, the receiver re-adds the items, sees the receipt doesn't match, and yells *"Resend!"*

### Exam-Ready Answer
| Method | How It Works | Strength |
|---|---|---|
| **Parity Bit** | Adds 1 bit for even/odd count of `1`s | Only detects odd-number bit flips |
| **Checksum** | Sums `k`-bit words using **1's complement**, sends `~Sum` | Fast software check (IP/TCP/UDP) |
| **CRC** | Modulo-2 XOR division by generator `G(x)`; appends remainder | **Catches burst errors strongly** (Ethernet) |
| **Hamming Code** | Parity bits at powers of 2 (`1, 2, 4, 8...`) | **Detects 2-bit & CORRECTS 1-bit error** |

```flow
Sender: Sum words (1's comp wrap carry) -> Complement (~Sum) -> Append Checksum | Receiver: Sum all + Checksum -> Expect ALL 1s (0 after complement)
```

> [!TIP]
> **Check Hamming redundancy bits `r`:** Smallest `r` such that **`2^r ≥ m + r + 1`** (where `m` = data bits).""",
            "takeaway": "Checksum=1's comp sum | CRC=XOR mod-2 poly div | Hamming corrects 1-bit errors (2^r ≥ m+r+1).",
            "rubric": [("Explain checksum/CRC/Hamming logic step-by-step", 0.45), ("Show sample calculation or receiver check", 0.35), ("State detection vs correction capability", 0.20)],
        },
        {
            "tag": "Ethernet, CSMA, Topologies & CLI Tools",
            "keywords": [r"csma", r"ethernet", r"100base", r"10base", r"gigabit", r"vlan", r"topology", r"mesh", r"star", r"bus", r"ring", r"iig", r"igw", r"optical fiber", r"broadband", r"intranet", r"extranet", r"workgroup", r"voip", r"cable", r"wi-?fi", r"putty", r"ping", r"traceroute", r"ipconfig", r"ifconfig", r"netstat", r"lan\b", r"wan\b", r"transmission", r"communication system"],
            "answer": r"""### Simple Intuition
**CSMA/CD** (wired cable) is *"talk while listening; if two people collide, stop and retry after a random pause."* **CSMA/CA** (Wi-Fi) is *"raise your hand (`RTS/CTS`) and wait for permission BEFORE talking!"*

### Exam-Ready Answer
**1. CSMA/CD vs CSMA/CA:**
| Feature | CSMA/CD (IEEE 802.3 Wired) | CSMA/CA (IEEE 802.11 Wi-Fi) |
|---|---|---|
| Strategy | Detect collision during transmit + jam/backoff | Avoid before transmit via **RTS/CTS + backoff** |
| Hidden Node | No | Yes (solved with RTS/CTS) |

**2. Topologies & Standards:**
- **Star:** Central switch; easy fault isolation; hub/switch is SPOF.
- **Bus:** Single backbone; break stops entire LAN.
- **Mesh:** Full `n(n−1)/2` links; highest fault tolerance, costliest.
- **100Base-T:** 100 Mbps, Baseband, Twisted Pair (100m). **10Base2/5:** Thinnet (185m) / Thicknet (500m) coax.
- **IGW vs IIG (BD):** **IGW** handles international *voice*; **IIG** handles international *internet data*.
- **Domain vs Workgroup:** Domain = centralized Active Directory auth; Workgroup = peer-to-peer local accounts.
- **Intranet vs Extranet:** Intranet = internal company network; Extranet = extends access to trusted partners.

**3. Essential Network Commands:**
```bash
ip addr / ipconfig          # Current IP address & subnet mask
ping <host>                 # Test ICMP connectivity & RTT
traceroute / tracert <host> # Show router hops to destination
ss -tan / netstat -an       # View active TCP connections
```

> [!TIP]
> **3 components of a communication system:** **Transmitter (Sender)**, **Transmission Medium (Link)**, and **Receiver** (+ Message & Protocol = 5 components).""",
            "takeaway": "CSMA/CD=wired detect, CSMA/CA=Wi-Fi avoid | IGW=Voice, IIG=Internet | Full mesh links = n(n−1)/2.",
            "rubric": [("Explain protocol/topology/standard accurately", 0.40), ("Include comparison table / diagram / command", 0.35), ("Highlight practical use case", 0.25)],
        },
    ],

    "cse-bank-02-programming-oop": [
        {
            "tag": "Flowcharts & Pseudocode",
            "keywords": [r"flowchart", r"pseudocode", r"pseudo-?code", r"algorithm.*largest", r"largest of three", r"atm pin", r"decision box"],
            "answer": r"""### Simple Intuition
A **Flowchart** is a **cartoon roadmap** of a program before you write a single line of code!
- **Oval** = Start / Stop
- **Parallelogram** = Input / Output (`Read PIN`, `Print Max`)
- **Rectangle** = Action/Calculation (`tries = tries + 1`)
- **Diamond** = Yes/No Decision (`A > B?`)

### Exam-Ready Answer
**Example 1 — Largest of 3 Distinct Numbers (`A, B, C`):**
```flow
(Start) -> [Input A, B, C] -> <Is A > B?> --Yes--> <Is A > C?> -> Print A / C | --No--> <Is B > C?> -> Print B / C -> (Stop)
```

**Example 2 — ATM PIN Verification Flowchart (with 3 attempts):**
```flow
(Start) -> [Set tries = 0, CORRECT = 1234] -> [Input PIN] -> <PIN == CORRECT?> --Yes--> [Print "Access Granted"] -> (Stop) | --No--> [tries = tries + 1] -> <tries < 3?> --Yes--> Loop Input | --No--> [Print "Card Blocked"] -> (Stop)
```

**Standard Flowchart Symbols:**
| Symbol | Shape | Purpose |
|---|---|---|
| **Terminal** | Rounded Oval | `Start` / `End` |
| **Input / Output** | Parallelogram | `Read x`, `Display y` |
| **Process** | Rectangle | Assignment, math (`sum += i`) |
| **Decision** | Diamond | Condition with **Yes / No** branches |
| **Flowline** | Arrow `→` | Direction of execution |

> [!TIP]
> Always label **both** outgoing arrows of every Diamond (`Yes`/`True` and `No`/`False`) — forgetting arrow labels loses easy marks!""",
            "takeaway": "Oval=Start/Stop | Parallelogram=I/O | Rectangle=Process | Diamond=Decision (label Yes/No!).",
            "rubric": [("Use correct standard flowchart shapes", 0.35), ("Cover all branches & termination/retry logic", 0.40), ("Clean readable pseudocode or arrows", 0.25)],
        },
        {
            "tag": "Bitwise & Number Algorithms",
            "keywords": [r"count.*1s", r"set bit", r"32-bit", r"unsigned integer", r"bitwise", r"power of 2", r"prime", r"fibonacci", r"factorial", r"\bgcd\b", r"\blcm\b", r"armstrong", r"leap year", r"swap.*without", r"even.*odd", r"sum of digits"],
            "answer": r"""### Simple Intuition
Numbers in a computer are just switches (`0`/`1`). **Brian Kernighan's trick (`n = n & (n − 1)`)** magically **turns off the rightmost `1` bit in one shot** — so if a 32-bit number has only 3 ones, the loop runs just **3 times instead of 32**!

### Exam-Ready Answer
**1. Count Set Bits (`1`s) in a 32-bit Unsigned Integer:**
```c
int countSetBits(unsigned int n) {
    int count = 0;
    while (n != 0) {
        n = n & (n - 1);   // clears lowest set 1-bit
        count++;
    }
    return count;          // Time: O(number of 1s) ≤ O(32), Space: O(1)
}
```
*Alternative simple loop:* `while (n) { count += (n & 1); n >>= 1; }`

**2. Prime Check, Iterative Fibonacci & Euclid GCD:**
```c
int isPrime(int n) {
    if (n <= 1) return 0;
    for (int i = 2; i * i <= n; i++)
        if (n % i == 0) return 0;
    return 1;  // O(√n)
}

int gcd(int a, int b) {
    while (b != 0) { int t = b; b = a % b; a = t; }
    return a;  // O(log min(a,b))  |  LCM = (a / gcd(a,b)) * b
}

void fib(int n) {
    long long a = 0, b = 1;
    for (int i = 0; i < n; i++) {
        printf("%lld ", a);
        long long c = a + b; a = b; b = c;
    }
}
```

> [!FORMULA]
> **Power of 2 check:** `(n > 0) && ((n & (n - 1)) == 0)` | **Swap without temp:** `a ^= b; b ^= a; a ^= b;`.

> [!TRAP]
> Always use **`unsigned int`** for right-shift bit counting so negative sign-extension doesn't create an **infinite loop**!""",
            "takeaway": "n &= (n−1) clears rightmost 1-bit | Prime loop to √n | Euclid GCD: (b, a % b).",
            "rubric": [("Write correct loop & handle edge cases (0, 1, negatives)", 0.40), ("Clean syntax without overflow/signed bugs", 0.35), ("Include sample trace & Time/Space complexity", 0.25)],
        },
        {
            "tag": "Arrays, Strings & Scenario Coding",
            "keywords": [r"write a (c|c\+\+|java|python|program|function|code|structured)", r"palindrome", r"reverse", r"vowel", r"pattern", r"tax", r"equilibrium", r"subarray", r"matrix", r"anagram", r"duplicate", r"second largest", r"file handling", r"string", r"array", r"salary", r"grade", r"series", r"pyramid"],
            "answer": r"""### Simple Intuition
On pen-and-paper coding exams, graders want **clean, readable logic with edge cases handled** — start with **(1) Inputs & edge checks**, **(2) Core loop/two-pointers**, **(3) Print output + state Time/Space Big-O**!

### Exam-Ready Answer
**1. String Palindrome (Two-Pointer — `O(n)` time, `O(1)` space):**
```c
int isPalindrome(const char *s) {
    int l = 0, r = (int)strlen(s) - 1;
    while (l < r) {
        if (s[l++] != s[r--]) return 0;
    }
    return 1;
}
```

**2. Max Subarray Sum (Kadane's — `O(n)`) & Equilibrium Index:**
```c
int maxSubArray(int a[], int n) {
    int cur = a[0], best = a[0];
    for (int i = 1; i < n; i++) {
        cur = (a[i] > cur + a[i]) ? a[i] : cur + a[i];
        if (cur > best) best = cur;
    }
    return best;
}

int equilibriumIndex(int a[], int n) {
    int total = 0, left = 0;
    for (int i = 0; i < n; i++) total += a[i];
    for (int i = 0; i < n; i++) {
        if (left == total - left - a[i]) return i;
        left += a[i];
    }
    return -1;
}
```

**3. Progressive Tax-Slab Pattern (Common BUET Question):**
Compute slab-by-slab with `if / else if` boundaries from lowest slab upward, charging each percentage **only on the slice inside that slab** (never on the whole income!).

> [!TIP]
> Always add a 2-line **Sample Input/Output** dry run and write **`Time: O(n), Space: O(1)`** at the bottom — earns full structure marks!""",
            "takeaway": "Two-pointers for strings, Kadane for max subarray, prefix sum for equilibrium, slab-wise math for tax.",
            "rubric": [("Correct algorithm & loop bounds (no off-by-one)", 0.40), ("Clean edge-case handling", 0.25), ("Readable code + dry run + complexity", 0.35)],
        },
        {
            "tag": "Pointers, Memory & Scope Traps",
            "keywords": [r"pointer", r"malloc", r"calloc", r"realloc", r"dynamic memory", r"dangling", r"memory leak", r"call by", r"pass by", r"sizeof", r"struct", r"\bunion\b", r"macro", r"storage class", r"\bstatic\b", r"scope", r"floor\(\)", r"ceil\(\)"],
            "answer": r"""### Simple Intuition
Think of a **variable** as a **mailbox** (`x = 5`) and a **pointer** (`int *p = &x`) as a **sticky note containing that mailbox's street address**! Changing `*p = 15` walks to that address and edits `x` directly inside the mailbox.

### Exam-Ready Answer
| Concept | Key Exam Fact |
|---|---|
| **`p + 1` arithmetic** | Advances by **`sizeof(*p)` bytes** (e.g., `+4` for `int*`), NOT `+1`! |
| **`malloc` vs `calloc`** | `malloc(n*sz)`: uninitialized (garbage). `calloc(n, sz)`: **zero-initialized**. |
| **Call-by-Value vs Ref** | Value sends a copy (caller safe). Pointer/Reference modifies caller's variable. |
| **`static` local var** | Stored in Data Segment; **initialized once**, keeps value across calls. |
| **`struct` vs `union`** | `struct`: sum of members' sizes (padded). `union`: shares memory = **size of largest member**. |
| **Dangling Pointer** | Points to freed memory → fix by `free(p); p = NULL;`. |
| **`floor` vs `ceil`** | `floor(9.87) = 9`, **`ceil(9.87) = 10`**. |

```c
int *arr = (int *)calloc(n, sizeof(int)); // zero-filled heap array
if (!arr) return -1;
free(arr);
arr = NULL;                               // prevents dangling pointer
```

> [!TRAP]
> **Memory Leak** = forgetting `free()` on heap memory. **Dangling Pointer** = using a pointer *after* `free()` or returning the address of a local stack variable!""",
            "takeaway": "p+1 jumps sizeof(*p) | calloc zeroes, malloc doesn't | Always free(p); p = NULL;",
            "rubric": [("Explain pointer/memory mechanism clearly", 0.40), ("Contrast malloc/calloc or struct/union or value/ref", 0.35), ("Include clean C snippet or leak/dangling warning", 0.25)],
        },
        {
            "tag": "Output Tracing & Debugging",
            "keywords": [r"find output", r"output", r"trace", r"predict", r"what will", r"find the error", r"debug", r"if\s*\(", r"switch", r"for\s*\(", r"while\s*\(", r"i\+\+", r"\+\+i", r"ambiguous", r"operator precedence", r"cout<<", r"printf"],
            "answer": r"""### Simple Intuition
Output-tracing questions are **mini detective puzzles**! Never guess in your head — write a tiny **variable-by-variable trace table** (`Step | x | y | Output`) so you catch pointer edits, missing `break`s, and `=` vs `==` traps instantly.

### Exam-Ready Answer
**Top 6 Tracing Traps Checked by BUET & DU:**
| Trap | Rule | Classic Catch |
|---|---|---|
| **Pointer parameter** | `int fun(int *p) { *p += 10; return *p; }` | Mutates caller's `x` from `5` → **`15`**! |
| **Missing `break` in `switch`** | Falls through all remaining cases! | Keep executing down until `break;` or `}` |
| **`if (x = 0)` vs `if (x == 0)`** | Single `=` **assigns**; `0` is false, non-zero is true | Watch assignments inside conditions! |
| **`static` variable** | Keeps value between function calls | Prints `1, 2, 3` instead of `1, 1, 1` |
| **Short-circuit `&&` / `||`** | Skips RHS if LHS decides result | `0 && ++x` does **NOT** increment `x`! |
| **Ambiguous C++ overload** | `f(int a, int b=5)` vs `f(int &a)` | Calling `f(x)` matches **both** → compile error! |

**Step-by-Step Trace Method:**
```flow
List All Variables -> Execute Line-by-Line -> Track Stack/Pointer Changes -> Record Every printf/cout -> Verify Final Output
```

> [!TIP]
> For **recursion traces**, draw a small **call tree** showing base case first, then unwind upward writing exact return values!""",
            "takeaway": "Always build a column trace table! Watch *p mutations, missing break, = vs ==, and short-circuit &&.",
            "rubric": [("Trace variables/calls step-by-step", 0.45), ("Spot the exact language trap", 0.30), ("State exact printed output or fix", 0.25)],
        },
        {
            "tag": "OOP 4 Pillars & Inheritance Types",
            "keywords": [r"encapsulation", r"inheritance", r"abstraction", r"four pillar", r"4 pillar", r"\boop\b", r"object-oriented", r"multiple inheritance", r"diamond problem", r"class.*object", r"member function", r"access specifier", r"private"],
            "answer": r"""### Simple Intuition
Think of a **Car**:
- **Encapsulation:** Engine locked under the hood; you use steering wheel & pedals.
- **Abstraction:** Hit *Brake* without knowing hydraulic physics.
- **Inheritance:** `SportsCar` reuses `Car` and adds `turbo()`.
- **Polymorphism:** *"Start"* behaves differently on Petrol vs Electric cars!

### Exam-Ready Answer
**1. Four Pillars of OOP:**
1. **Encapsulation:** Bundling data + methods inside a class with `private`/`protected`/`public` access control. *(Data hiding fails when members are made `public` or accessed freely without getters/setters!)*
2. **Abstraction:** Showing essential contract while hiding implementation details.
3. **Inheritance:** Reusing parent attributes/methods (`IS-A`). Types: **Single, Multilevel, Hierarchical, Multiple** (via interfaces in Java; **virtual inheritance** in C++ to fix the **Diamond Problem**), **Hybrid**.
4. **Polymorphism:** One interface, multiple behaviors (Overloading & Overriding).

```cpp
class Vehicle { public: virtual void start() { cout << "Vehicle\n"; } };
class EV : public Vehicle { public: void start() override { cout << "Silent EV!\n"; } };
```

> [!TIP]
> **Structured (C) vs OOP (C++/Java):** Structured focuses on **functions/top-down** with exposed global data. OOP focuses on **objects/bottom-up** with data hiding, reuse & easier scaling.""",
            "takeaway": "E-A-I-P = Lock hood, Press brake, Reuse parent, One button many behaviors.",
            "rubric": [("Define pillars / inheritance types clearly", 0.40), ("Give concise class/code example", 0.35), ("Highlight benefit (security/reuse/diamond fix)", 0.25)],
        },
        {
            "tag": "Overloading, Overriding, Abstract & Interface",
            "keywords": [r"overload", r"overrid", r"polymorphism", r"virtual", r"abstract class", r"interface", r"constructor", r"destructor", r"friend", r"exception", r"try.*catch", r"solid", r"garbage collect", r"jvm", r"bytecode", r"compile.*interpret", r"structured programming", r"what is programming", r"language.*paradigm"],
            "answer": r"""### Simple Intuition
- **Overloading:** Same word (*"cut"*), different inputs (*cut paper*, *cut hair*, *cut cake*) — decided **at compile time**.
- **Overriding:** Child replaces parent's behavior (*Dog.speak()* barks instead of generic *Animal.speak()*) — decided **at runtime**!

### Exam-Ready Answer
| Feature | Method Overloading | Method Overriding |
|---|---|---|
| Scope | Same class | Parent ↔ Child class |
| Parameters | **Must differ** | **Must match exactly** |
| Binding | Compile-time (static) | Runtime (dynamic / `virtual` vtable) |

| Feature | Abstract Class | Interface |
|---|---|---|
| Methods | Abstract + concrete | Contract methods (default/static allowed in Java 8+) |
| Fields / Constructors | Instance vars + constructors | `public static final` constants only; no constructor |
| Multiple Inheritance | Single (`extends`) | **Multiple (`implements`)** |

**Compiler vs Interpreter & Java JVM:**
- **Compiler** (C/C++): translates entire source → native machine code ahead of run (fast).
- **Interpreter** (Python/JS): executes line-by-line (flexible, slower).
- **Java Hybrid:** `javac` compiles to **Bytecode (`.class`)** → **JVM** executes anywhere (**Write Once, Run Anywhere**).

> [!TIP]
> **Constructors** initialize objects (same name as class, no return type); **Destructors (`~ClassName()`)** free resources when an object ends (make base destructors `virtual` in C++!).""",
            "takeaway": "Overload=same class/compile-time | Override=child/runtime | Interface enables multiple inheritance.",
            "rubric": [("Clear comparison table (overload/override or abstract/interface)", 0.45), ("Mention binding time / virtual / constructors", 0.30), ("Include concise example", 0.25)],
        },
    ],

    "cse-bank-03-dsa": [
        {
            "tag": "Big-O Complexity & Recurrences",
            "keywords": [r"complexity", r"big-?o", r"theta", r"omega", r"recurrence", r"master theorem", r"\bnp\b", r"asymptotic", r"time.*space"],
            "answer": r"""### Simple Intuition
Big-O shows **how fast time grows when input `n` becomes huge**: `O(1)` grab shelf slot → `O(log n)` halve dictionary → `O(n)` scan once → `O(n log n)` smart sort → `O(n²)` everyone shakes hands with everyone → `O(2^n)` explosion!

### Exam-Ready Answer
- **`O(g(n))`:** Tight **Upper bound** (worst case) • **`Ω(g(n))`:** **Lower bound** (best case) • **`Θ(g(n))`:** **Tight average/exact bound**.

**Master Theorem for `T(n) = aT(n/b) + f(n)`:**
| Case | Condition vs `n^(log_b a)` | Result `T(n)` | Example |
|---|---|---|---|
| **Case 1** | `f(n)` polynomially **smaller** | `Θ(n^(log_b a))` | `4T(n/2)+n → Θ(n²)` |
| **Case 2** | `f(n)` **equal** (`× log^k n`) | `Θ(n^(log_b a) log^(k+1) n)` | Merge Sort `2T(n/2)+n → Θ(n log n)` |
| **Case 3** | `f(n)` polynomially **larger** | `Θ(f(n))` | `2T(n/2)+n² → Θ(n²)` |

**P vs NP:** **P** = solvable in polynomial time. **NP** = *verifiable* in polynomial time. **NP-Complete** = hardest problems in NP (SAT, TSP decision, 0/1 Knapsack decision).

> [!FORMULA]
> **Growth order:** `1 < log n < √n < n < n log n < n² < n³ < 2^n < n!`""",
            "takeaway": "O=upper, Ω=lower, Θ=tight | Master Case 2: 2T(n/2)+n = Θ(n log n).",
            "rubric": [("Define asymptotic bounds cleanly", 0.35), ("Apply Master Theorem / recurrence steps accurately", 0.40), ("Give concrete algorithm examples", 0.25)],
        },
        {
            "tag": "Sorting & Searching Algorithms",
            "keywords": [r"\bsort", r"quick\s*sort", r"merge\s*sort", r"heap\s*sort", r"insertion", r"selection", r"bubble", r"counting sort", r"radix", r"binary search", r"linear search"],
            "answer": r"""### Simple Intuition
- **Binary Search:** Guessing a number 1–100 by always picking the **middle** — max **7 guesses**!
- **Merge Sort:** Split cards in half, sort each, zip them back in order (always `O(n log n)`!).
- **Quick Sort:** Pick a pivot, put smaller left & bigger right (blazingly fast, beware sorted input!).

### Exam-Ready Answer
| Algorithm | Best | Average | Worst | Space | Stable? |
|---|---|---|---|---|---|
| **Bubble** | `O(n)`* | `O(n²)` | `O(n²)` | `O(1)` | Yes |
| **Insertion** | **`O(n)`** | `O(n²)` | `O(n²)` | `O(1)` | Yes |
| **Selection** | `O(n²)` | `O(n²)` | `O(n²)` | `O(1)` | No |
| **Merge Sort** | `O(n log n)` | `O(n log n)` | **`O(n log n)`** | `O(n)` | **Yes** |
| **Quick Sort** | `O(n log n)` | `O(n log n)` | **`O(n²)`** | `O(log n)` | No |
| **Heap Sort** | `O(n log n)` | `O(n log n)` | **`O(n log n)`** | **`O(1)`** | No |
| **Counting** | `O(n+k)` | `O(n+k)` | `O(n+k)` | `O(k)` | Yes |

```c
int binarySearch(int a[], int n, int key) {
    int l = 0, r = n - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (a[mid] == key) return mid;
        else if (a[mid] < key) l = mid + 1;
        else r = mid - 1;
    }
    return -1; // O(log n) — array MUST be sorted!
}
```

> [!TRAP]
> Quick Sort hits `O(n²)` on sorted arrays with first/last pivot — fix with **random pivot** or **median-of-three**!""",
            "takeaway": "Merge=guaranteed+stable | Heap=guaranteed+O(1) space | Quick=fastest avg, O(n²) worst.",
            "rubric": [("State exact Best/Avg/Worst & Space", 0.40), ("Trace partition/merge/search steps", 0.35), ("Note stability & worst-case trigger", 0.25)],
        },
        {
            "tag": "BST, Binary Trees & AVL",
            "keywords": [r"\bbst\b", r"binary.*tree", r"traversal", r"inorder", r"preorder", r"postorder", r"\bavl\b", r"b-?tree", r"b\+", r"height of", r"level order"],
            "answer": r"""### Simple Intuition
In a **BST**, every node is a road sign: **smaller goes LEFT, larger goes RIGHT**. Reading **Inorder (`L → Root → R`)** prints every number **perfectly sorted**! An **AVL Tree** auto-rotates if one side gets too tall (`|BF| > 1`).

### Exam-Ready Answer
- **Preorder (`Root→L→R`):** Copy/serialize tree, prefix.
- **Inorder (`L→Root→R`):** **Sorted output** for BST.
- **Postorder (`L→R→Root`):** Safe deletion/free, postfix.

**BST Deletion — 3 Cases:**
1. **0 children (leaf):** Remove directly.
2. **1 child:** Link parent straight to that single child.
3. **2 children:** Replace key with **Inorder Successor** (smallest in right subtree) or **Predecessor**, then delete that node!

**AVL Rotations (`BF = h(L) − h(R)`):**
| Case | Fix |
|---|---|
| **LL** | Single **Right** rotation |
| **RR** | Single **Left** rotation |
| **LR** | Left on child, then **Right** on node |
| **RL** | Right on child, then **Left** on node |

> [!FORMULA]
> Max nodes at level `L` = `2^L` | Max nodes in height `h` = `2^(h+1) − 1` | Full binary tree leaves = internal + 1.""",
            "takeaway": "BST Inorder = sorted | Delete 2 kids = Inorder Successor | AVL: LL→R, RR→L, LR→L+R, RL→R+L.",
            "rubric": [("Draw clean tree diagram", 0.35), ("Show exact insert/delete/rotation steps", 0.40), ("Give accurate traversal output", 0.25)],
        },
        {
            "tag": "Heaps & Priority Queue",
            "keywords": [r"\bheap\b", r"priority queue", r"heapify", r"extract-?max", r"extract-?min"],
            "answer": r"""### Simple Intuition
A **Max-Heap** is a corporate chart where **every boss earns ≥ both direct reports**, so the CEO (maximum!) is always sitting at index `1` for instant `O(1)` lookup!

### Exam-Ready Answer
```flow
1-Based Array Index i -> Left Child = 2i -> Right Child = 2i + 1 -> Parent = floor(i / 2)
```

- **Insert (`O(log n)`):** Append at end → **sift-up (bubble-up)** swapping with parent while larger (Max-Heap).
- **Extract-Max (`O(log n)`):** Save root → move last element to root → **heapify-down** swapping with largest child.
- **Build-Heap (`O(n)`):** Call `heapify-down` backward from `i = ⌊n/2⌋` down to `1`.

> [!TRAP]
> **Build-Heap is `O(n)`**, NOT `O(n log n)`! Only calling `insert()` `n` times takes `O(n log n)`.""",
            "takeaway": "1-based Heap: 2i, 2i+1, ⌊i/2⌋ | Insert/Extract = O(log n) | Build-Heap = O(n).",
            "rubric": [("Show both tree and array representation", 0.35), ("Trace heapify-up / heapify-down swaps", 0.45), ("State exact complexities", 0.20)],
        },
        {
            "tag": "Stack, Queue, Linked List & Expressions",
            "keywords": [r"\bstack\b", r"\bqueue\b", r"linked list", r"infix", r"postfix", r"prefix", r"circular queue", r"deque", r"array.*list", r"list.*array", r"lifo", r"fifo", r"sparse matrix", r"row major", r"column major"],
            "answer": r"""### Simple Intuition
- **Stack (LIFO):** Pile of plates (Undo, recursion call stack).
- **Queue (FIFO):** Ticket counter line (BFS, CPU ready queue).
- **Linked List:** Treasure hunt of scattered boxes linked by `next` pointers!

### Exam-Ready Answer
| Feature | Array | Linked List |
|---|---|---|
| Memory | Contiguous, fixed | Scattered + pointer overhead |
| Access `a[i]` | **`O(1)`** | `O(n)` |
| Head Insert/Delete | `O(n)` (shift) | **`O(1)`** |
| Cache Locality | **Excellent** | Poor |

**Infix → Postfix (Stack):** Operand → output; `(` → push; `)` → pop until `(`; Operator → pop higher/equal precedence (except right-assoc `^`), then push; End → pop all.

**Queue via 2 Stacks (`S1` in, `S2` out):** `enqueue`: push `S1`. `dequeue`: if `S2` empty, transfer all `S1 → S2`; pop `S2`.

> [!FORMULA]
> Circular Queue Full: `(rear + 1) % size == front` | Row-Major: `B + w·[(i−r0)·N + (j−c0)]`.""",
            "takeaway": "Stack=LIFO, Queue=FIFO, Array=O(1) access, LL=O(1) head insert.",
            "rubric": [("Clear table / stack-conversion trace", 0.45), ("Exact Big-O operations", 0.30), ("Edge cases (empty/full/precedence)", 0.25)],
        },
        {
            "tag": "Graphs, MST & Shortest Paths",
            "keywords": [r"\bbfs\b", r"\bdfs\b", r"dijkstra", r"bellman", r"kruskal", r"prim", r"\bmst\b", r"topological", r"graph", r"shortest path", r"floyd", r"spanning tree"],
            "answer": r"""### Simple Intuition
**BFS** spreads like **pond ripples** (Queue → shortest hops!). **DFS** dives deep into a **maze** (Stack/Recursion). **Dijkstra** finds cheapest roads (no negative tolls!). **Kruskal/Prim** wire all cities with minimum cable and zero loops!

### Exam-Ready Answer
| Algorithm | Structure | Complexity | Use / Negative Weights? |
|---|---|---|---|
| **BFS** | Queue | `O(V + E)` | Unweighted shortest path, level order |
| **DFS** | Stack / Rec | `O(V + E)` | Cycle detection, SCC, Topo sort |
| **Dijkstra** | Min-Heap | `O((V+E) log V)` | SSSP — **NO negative edges!** |
| **Bellman-Ford** | Edge list | `O(V · E)` | SSSP + **handles negative edges/cycles** |
| **Kruskal** | Sort + DSU | `O(E log E)` | MST (best for sparse graphs) |
| **Prim** | Min-Heap | `O((V+E) log V)` | MST (best for dense graphs) |
| **Topo Sort** | Kahn Queue / DFS | `O(V + E)` | Ordering tasks in **DAG only** |

> [!TRAP]
> **Topological Sort works ONLY on a DAG** (Directed Acyclic Graph). Any cycle makes ordering impossible!""",
            "takeaway": "BFS=Queue (min hops), Dijkstra=no negatives, Bellman=negatives ok, Kruskal=sort+DSU.",
            "rubric": [("Select right algorithm & structure", 0.30), ("Show step-by-step vertex/edge trace", 0.45), ("State Big-O & limitation", 0.25)],
        },
        {
            "tag": "Hashing & Design Paradigms (Greedy/DP/D&C)",
            "keywords": [r"\bhash", r"collision", r"probing", r"chaining", r"dynamic programming", r"\bdp\b", r"greedy", r"divide and conquer", r"backtrack", r"knapsack", r"activity selection", r"huffman", r"\blcs\b", r"memoiz", r"branch and bound", r"data structure"],
            "answer": r"""### Simple Intuition
**Hashing** is a **numbered coat-check (`key % size`)** giving `O(1)` lookup! **Greedy** picks the best option right now; **DP** remembers solved mini-problems in a table so you never recompute them!

### Exam-Ready Answer
**Hash Collision Resolution:**
- **Separate Chaining:** Linked list per bucket (handles `α > 1`).
- **Linear Probing:** `(h(k) + i) mod m` (causes *primary clustering*).
- **Quadratic Probing:** `(h(k) + i²) mod m`.
- **Double Hashing:** `(h₁(k) + i·h₂(k)) mod m` (best open addressing).

| Paradigm | Subproblems | Examples |
|---|---|---|
| **Divide & Conquer** | Independent | Merge Sort, Quick Sort, Binary Search |
| **Greedy** | Locally optimal | **Fractional Knapsack**, Activity Selection, Huffman |
| **Dynamic Programming** | **Overlapping** | **0/1 Knapsack**, LCS, Matrix Chain, Edit Distance |
| **Backtracking** | Prune tree | N-Queens, Sudoku, Subset Sum |

> [!FORMULA]
> **Load Factor `α = n / m`** — keep `α ≤ 0.75` in open addressing to stay near `O(1)`!""",
            "takeaway": "Hashing=O(1) avg (chaining vs probing) | Fractional Knapsack=Greedy, 0/1 Knapsack=DP.",
            "rubric": [("Explain collision / paradigm clearly", 0.35), ("Show hash slot table or DP/Greedy table", 0.40), ("State exact complexity", 0.25)],
        },
    ],

    "cse-bank-04-dbms-sql": [
        {
            "tag": "SQL JOINs & Multi-Table Queries",
            "keywords": [r"\bjoin\b", r"self.?join", r"inner join", r"left join", r"right join", r"outer join", r"manager.*employee", r"employees.*departments", r"deptid", r"cross join"],
            "answer": r"""### Simple Intuition
`JOIN` staples two Excel sheets together side-by-side wherever a shared ID (`DeptID`) matches!
- **INNER JOIN:** Keep *only* matching rows from both sheets.
- **LEFT JOIN:** Keep *everyone* from the left sheet (fill `NULL` if no match on right!).
- **SELF JOIN:** Join a table to *itself* (matching each Employee's `manager_id` to another row's `emp_id`).

### Exam-Ready Answer
```sql
-- Employees with their Department Name (INNER JOIN)
SELECT e.ID, e.Name, d.DeptName
FROM EMPLOYEES e
INNER JOIN DEPARTMENTS d ON e.DeptID = d.DeptID;

-- Include departments with ZERO employees (LEFT JOIN)
SELECT d.DeptName, COUNT(e.ID) AS emp_count
FROM DEPARTMENTS d
LEFT JOIN EMPLOYEES e ON d.DeptID = e.DeptID
GROUP BY d.DeptName;

-- Self-Join: Employee & Manager Name
SELECT e.Name AS Employee, m.Name AS Manager
FROM EMPLOYEES e
LEFT JOIN EMPLOYEES m ON e.ManagerID = m.ID;
```

> [!TRAP]
> When counting with `LEFT JOIN`, use **`COUNT(e.ID)`** (NOT `COUNT(*)`) so an empty department correctly shows **`0`** instead of `1`!""",
            "takeaway": "INNER=matches only | LEFT=all left rows + NULL | SELF=table joins itself (Employee→Manager).",
            "rubric": [("Correct JOIN type & ON condition", 0.45), ("Accurate SELECT/alias/NULL handling", 0.35), ("Clean valid SQL syntax", 0.20)],
        },
        {
            "tag": "SQL Aggregation, Duplicates & HAVING",
            "keywords": [r"duplicate", r"group by", r"having", r"count\(", r"avg\(", r"sum\(", r"aggregate", r"where.*having", r"having.*where"],
            "answer": r"""### Simple Intuition
- `WHERE` filters **individual rows** *before* putting them into buckets.
- `GROUP BY` sorts rows into buckets (one per Email or Dept).
- `HAVING` filters **whole buckets** *after* counting/averaging!

### Exam-Ready Answer
```sql
-- Classic Exam Query: Find all duplicate emails!
SELECT Email
FROM Customer
GROUP BY Email
HAVING COUNT(*) > 1;

-- Departments with average salary > 50,000 and at least 5 staff
SELECT dept_id, COUNT(*) AS staff_cnt, AVG(salary) AS avg_sal
FROM employees
WHERE status = 'ACTIVE'
GROUP BY dept_id
HAVING COUNT(*) >= 5 AND AVG(salary) > 50000
ORDER BY avg_sal DESC;
```

**SQL Logical Execution Order:**
```flow
FROM / JOIN -> WHERE (filter rows) -> GROUP BY (buckets) -> HAVING (filter buckets) -> SELECT -> ORDER BY -> LIMIT
```

> [!TRAP]
> **Never put `COUNT()` / `AVG()` / `SUM()` inside `WHERE`!** SQL evaluates `WHERE` *before* grouping exists — always use **`HAVING`**. """,
            "takeaway": "Duplicates: GROUP BY col HAVING COUNT(*) > 1 | WHERE=rows, HAVING=groups.",
            "rubric": [("Correct GROUP BY column(s)", 0.35), ("Proper HAVING aggregate condition", 0.40), ("Clean SQL syntax & edge-case clarity", 0.25)],
        },
        {
            "tag": "SQL Subqueries & Nth Highest Salary",
            "keywords": [r"highest salary", r"second highest", r"2nd highest", r"nth", r"subquery", r"above.*avg", r"above.*average", r"below.*avg", r"exists", r"dense_rank", r"max\("],
            "answer": r"""### Simple Intuition
A **Subquery** is a *"question inside a question"*: first ask *"What is the highest salary?"* → then ask *"Now give me the highest salary STRICTLY BELOW that number!"*

### Exam-Ready Answer
```sql
-- 1. Second Highest Salary (safe with duplicates & NULL!)
SELECT MAX(salary) AS second_highest
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);

-- 2. Nth Highest Salary (Modern SQL — handles ties via DENSE_RANK!)
SELECT DISTINCT salary
FROM (
    SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
    FROM employees
) t
WHERE rnk = 3;   -- replace 3 with N

-- 3. Employees earning above THEIR OWN department average (Correlated)
SELECT e.emp_name, e.dept_id, e.salary
FROM employees e
WHERE e.salary > (
    SELECT AVG(e2.salary) FROM employees e2 WHERE e2.dept_id = e.dept_id
);
```

> [!TIP]
> **`DENSE_RANK()` vs `RANK()`:** For salaries `100, 100, 90`: `DENSE_RANK` gives `1, 1, 2` (correct 2nd highest = `90`!), while `RANK` skips to `1, 1, 3`.""",
            "takeaway": "2nd max = MAX < (SELECT MAX) | Nth max = DENSE_RANK() = N | Correlated links inner to outer row.",
            "rubric": [("Handle duplicate salaries correctly", 0.35), ("Accurate outer/inner subquery logic", 0.45), ("Clean valid SQL syntax", 0.20)],
        },
        {
            "tag": "SQL DDL/DML/DCL, DELETE vs TRUNCATE vs DROP",
            "keywords": [r"\bddl\b", r"\bdml\b", r"\bdcl\b", r"\btcl\b", r"truncate", r"delete.*drop", r"drop.*delete", r"view\b", r"trigger", r"stored procedure", r"constraint", r"\bsql\b", r"\bselect\b", r"\bunion\b", r"query"],
            "answer": r"""### Simple Intuition
Think of a table like a **notebook**: `DELETE` erases specific lines (you can undo it!), `TRUNCATE` rips out all pages cleanly in one pull, and `DROP` throws the **entire notebook in the trash**!

### Exam-Ready Answer
| Feature | `DELETE` (DML) | `TRUNCATE` (DDL) | `DROP` (DDL) |
|---|---|---|---|
| Removes | Selected rows (`WHERE`) | **All rows** | **All rows + Schema** |
| Rollback? | **Yes** (logged row-by-row) | Usually no (auto-commit) | No |
| Speed | Slower | **Very fast** | Instant |
| Keeps Table? | Yes | Yes | **No** |

**SQL Command Families:**
- **DDL:** `CREATE`, `ALTER`, `DROP`, `TRUNCATE`, `RENAME`
- **DML:** `SELECT`, `INSERT`, `UPDATE`, `DELETE`
- **DCL:** `GRANT`, `REVOKE`
- **TCL:** `COMMIT`, `ROLLBACK`, `SAVEPOINT`

> [!TIP]
> **`UNION` vs `UNION ALL`:** `UNION` removes duplicates (slower sort); `UNION ALL` keeps all rows (faster!).""",
            "takeaway": "DELETE=selected rows (rollback), TRUNCATE=all rows fast, DROP=entire table + data.",
            "rubric": [("State accurate SQL family & syntax", 0.35), ("Contrast DELETE/TRUNCATE/DROP or View/Trigger", 0.40), ("Give concise working example", 0.25)],
        },
        {
            "tag": "ER / EER Diagrams & Schema Design",
            "keywords": [r"\ber\b", r"\beer\b", r"entity", r"cardinalit", r"relational schema", r"designing a database", r"design a database", r"library", r"hospital", r"desco", r"prepaid meter", r"relationship between", r"weak entity", r"generalization", r"specialization", r"requirements or scenario"],
            "answer": r"""### Simple Intuition
An **ER Diagram** is the **architect's blueprint** before writing `CREATE TABLE`! Real-world nouns become **Rectangles (Entities)** (`Book`, `Member`, `Customer`, `Meter`), actions become **Diamonds (Relationships)** (`Borrows`, `Pays`), and `1:N` / `M:N` tell you **where to put the Foreign Key**!

### Exam-Ready Answer
```flow
[Strong Entity] -> Attributes (PK underlined) -> <Relationship 1:1 / 1:N / M:N> -> Relational Tables with FKs
```

| ER Construct | Symbol | Mapping Rule → Relational Table |
|---|---|---|
| **Strong Entity** | Single Rectangle | Table with attrs; PK underlined |
| **Weak Entity** | Double Rectangle | Owner's PK + partial key = composite PK |
| **1:N** (e.g., Customer → Meter/Payment) | `1 : N` | Put **`1`-side PK as FK in `N`-side table** |
| **M:N** (e.g., Book ↔ Author / Member) | `M : N` | **New junction table** with both PKs as composite PK |
| **Multivalued Attr** | Double Oval | Separate table `(Owner_PK, Value)` |

**Quick Scenario Examples:**
- **Library:** `Book` **1:N** `BookCopy` (1 title, many physical copies!); `Book` **M:N** `Author` → `BookAuthor(book_id, author_id)`. `Member` **1:N** `Loan(loan_id, member_id, copy_id, issue_date, return_date)`.
- **DESCO Prepaid:** `Customer(cust_id PK)` **1:N** `Meter(meter_id PK, cust_id FK)` **1:N** `Payment(pay_id PK, meter_id FK, amount, paid_at)`.

> [!TIP]
> **Exam Gold:** Always explicitly state **(1) Entities + PKs, (2) Relationship cardinalities (`1:N`, `M:N`), (3) Final normalized SQL/Relational schema with FKs!**""",
            "takeaway": "1:N → FK on N-side | M:N → new junction table | Weak entity → double box + owner PK.",
            "rubric": [("List all entities, attributes & PKs", 0.35), ("Correct cardinalities (1:1 / 1:N / M:N)", 0.35), ("Clean relational schema mapping with FKs", 0.30)],
        },
        {
            "tag": "Keys & Relational Algebra",
            "keywords": [r"primary key", r"foreign key", r"candidate key", r"super key", r"alternate key", r"composite key", r"referential integrity", r"relational algebra"],
            "answer": r"""### Simple Intuition
Think of a **NID card** vs **Roll No + Dept**: a **Super Key** uniquely finds a student (even with extra fluff like `{NID, Name}`). Strip the fluff → **Candidate Key** (`{NID}` or `{Roll, Dept}`). Pick *one* winner → **Primary Key**!

### Exam-Ready Answer
| Key | Definition | NULL allowed? |
|---|---|---|
| **Super Key** | Any set of columns uniquely identifying a row | Possibly |
| **Candidate Key** | **Minimal** super key (no redundant column) | Minimal |
| **Primary Key** | Chosen candidate key | **NO (`UNIQUE + NOT NULL`)** |
| **Alternate Key** | Unchosen candidate keys | Unique |
| **Foreign Key** | References PK of another table (**referential integrity**) | Yes |

**Relational Algebra Core Operators:** `σ` (Select rows) • `π` (Project columns) • `⋈` (Join) • `∪ / ∩ / −` (Set ops) • `ρ` (Rename).

> [!TRAP]
> A table can have **multiple Candidate Keys**, **multiple Foreign Keys**, but **ONLY ONE Primary Key**!""",
            "takeaway": "Minimal Super = Candidate | Chosen Candidate = Primary (UNIQUE+NOT NULL) | FK links tables.",
            "rubric": [("Define key hierarchy cleanly", 0.45), ("Give concrete table example", 0.30), ("Explain referential integrity / constraints", 0.25)],
        },
        {
            "tag": "Normalization (1NF–BCNF) & Anomalies",
            "keywords": [r"normal", r"1nf", r"2nf", r"3nf", r"bcnf", r"functional dependenc", r"anomal", r"redundan", r"denormaliz", r"transitive", r"partial dependenc"],
            "answer": r"""### Simple Intuition
One giant messy Excel sheet causes **3 nightmares**: editing 1 phone number in 500 rows (**Update Anomaly**), failing to save an empty dept (**Insert Anomaly**), or losing dept info when the last employee quits (**Delete Anomaly**). Normalization splits it cleanly!

### Exam-Ready Answer
| Form | Rule | Eliminates |
|---|---|---|
| **1NF** | Atomic single values (no lists/repeating groups) | Non-atomic cells |
| **2NF** | 1NF + **No Partial Dependency** (non-key depends on *whole* composite PK) | Partial deps |
| **3NF** | 2NF + **No Transitive Dependency** (`non-key → non-key`) | Transitive deps |
| **BCNF** | For every non-trivial `X → Y`, **`X` must be a Super Key** | Remaining key anomalies |

> [!FORMULA]
> **BCNF Split Rule:** If `A → B` violates BCNF (`A` not super key), split into `R1(A, B)` and `R2(R − B)`. Every BCNF is 3NF, not vice-versa!""",
            "takeaway": "1NF=Atomic | 2NF=No Partial | 3NF=No Transitive | BCNF=LHS is Super Key.",
            "rubric": [("Identify FDs, candidate key & anomalies", 0.30), ("Decompose cleanly step-by-step", 0.45), ("Verify lossless join / dependency preservation", 0.25)],
        },
        {
            "tag": "ACID Transactions & Concurrency (2PL)",
            "keywords": [r"\bacid\b", r"atomicity", r"consistency", r"isolation", r"durability", r"fund transfer", r"transaction", r"concurrency", r"2pl", r"two-phase", r"serializab", r"dirty read", r"phantom", r"deadlock.*db", r"lock"],
            "answer": r"""### Simple Intuition
Transferring **Tk 5,000** from **A to B** has 2 steps: debit A, credit B. If power fails halfway, **Atomicity** rolls BOTH back so money never vanishes! **Consistency** ensures total balance stays conserved (`A + B` unchanged!). **Isolation** hides half-done transfers from other users. **Durability** keeps it saved forever after `COMMIT`!

### Exam-Ready Answer
| Property | Guarantee | Bank Transfer Example |
|---|---|---|
| **Atomicity** | **All-or-Nothing** (undo log rollback) | If credit to B fails, **debit from A is undone!** |
| **Consistency** | Preserves rules & invariants | Total money `A + B` & `balance ≥ 0` stay valid |
| **Isolation** | Concurrent txns don't clash | No dirty / non-repeatable / phantom reads |
| **Durability** | Committed writes survive crashes | Stored safely in **WAL / Redo Log** |

**Two-Phase Locking (2PL):**
```flow
Growing Phase (acquire locks ONLY) -> Lock Point -> Shrinking Phase (release locks ONLY)
```
Guarantees **conflict serializability**. **Strict 2PL** holds exclusive locks until `COMMIT/ROLLBACK` to prevent cascading aborts!

> [!TRAP]
> *"A debited, B not credited"* = **Atomicity** failure! *"Negative balance allowed"* = **Consistency** failure! *"Two users withdraw same balance simultaneously"* = **Isolation** failure!""",
            "takeaway": "A=All-or-nothing | C=Rules valid | I=No clash | D=Survives crash (WAL).",
            "rubric": [("Define required ACID property accurately", 0.40), ("Connect directly to bank transfer failure case", 0.35), ("Explain recovery (undo/redo log) or 2PL", 0.25)],
        },
        {
            "tag": "Indexing (B+ Tree), Warehouse & NoSQL",
            "keywords": [r"index", r"b\+", r"b-?tree", r"data warehouse", r"data mining", r"\bolap\b", r"\boltp\b", r"nosql", r"star schema", r"snowflake", r"three-schema", r"rdbms", r"file system", r"dbms", r"cap theorem", r"sharding", r"partition", r"etl\b"],
            "answer": r"""### Simple Intuition
**Indexing (`B+ Tree`)** is the **alphabetical index at the back of a textbook** — jump straight to page 312 instead of flipping 800 pages! **OLTP** runs today's live bank counter; **OLAP** analyzes 10 years of trends for the CEO.

### Exam-Ready Answer
| Feature | OLTP (Operational RDBMS) | OLAP (Data Warehouse) |
|---|---|---|
| Purpose | Live transactions (ATM, POS) | BI, analytics, trend forecasting |
| Schema | Normalized (**3NF**) | Denormalized (**Star / Snowflake**) |
| Queries | Tiny, fast read/write | Huge historical aggregations |

- **B+ Tree vs B-Tree:** B+ stores **all data pointers in horizontally linked leaf nodes**, making range scans (`BETWEEN`) ultra-fast!
- **SQL vs NoSQL:** SQL (PostgreSQL/Oracle) = strict schema, ACID, vertical scale. NoSQL (MongoDB/Redis/Cassandra) = flexible schema, horizontal sharding, **CAP theorem** (pick 2 of Consistency, Availability, Partition Tolerance).

> [!TIP]
> **ETL Pipeline:** **Extract** (from source DBs) → **Transform** (clean/aggregate) → **Load** (into Data Warehouse).""",
            "takeaway": "B+ Tree = linked leaves for fast range scans | OLTP=3NF live, OLAP=Star analytics | CAP=C/A/P.",
            "rubric": [("Contrast concepts cleanly in table", 0.40), ("Explain performance / scaling mechanism", 0.35), ("Give real banking/enterprise example", 0.25)],
        },
    ],

    "cse-bank-05-os-linux": [
        {
            "tag": "Deadlock & Banker's Algorithm",
            "keywords": [r"deadlock", r"banker", r"coffman", r"safe sequence", r"resource allocation graph", r"\brag\b"],
            "answer": r"""### Simple Intuition
**Deadlock** = two cars face-to-face on a single-lane bridge, neither backing up. **Banker's Algorithm** = a cautious banker who checks *"If I lend this cash now, can I still safely finish every customer?"* before saying yes!

### Exam-Ready Answer
**4 Necessary (Coffman) Conditions** *(break ANY ONE to prevent deadlock)*:
1. **Mutual Exclusion** (non-shareable resource)
2. **Hold and Wait** (holds one, waits for another)
3. **No Preemption** (cannot forcibly take back)
4. **Circular Wait** (cycle `P1 → P2 → ... → P1`)

**Banker's Safety Steps:**
```flow
Need[i] = Max[i] - Allocation[i] -> Find Pi with Need[i] ≤ Available -> Run Pi & Available += Allocation[i] -> All done = SAFE!
```

> [!TIP]
> Easy prevention of **Circular Wait**: impose a **global ascending lock-ordering rule** across all resources!""",
            "takeaway": "Deadlock=M-H-N-C | Banker: Need = Max − Alloc, free Alloc when Need ≤ Available.",
            "rubric": [("List all 4 Coffman conditions", 0.35), ("Calculate Need matrix & safe sequence", 0.45), ("State prevention/recovery option", 0.20)],
        },
        {
            "tag": "Synchronization (Semaphore, Mutex & Race)",
            "keywords": [r"semaphore", r"mutex", r"race condition", r"critical section", r"producer", r"dining philosopher", r"synchroniz", r"monitor\b"],
            "answer": r"""### Simple Intuition
A **Race Condition** happens when two people edit the **exact same bank balance** at the same millisecond and overwrite each other! A **Mutex** is the **single washroom key** (only the person inside can unlock it). A **Counting Semaphore** is a **parking lot counter** tracking `N` open spots!

### Exam-Ready Answer
| Feature | Mutex | Counting Semaphore |
|---|---|---|
| Type | Binary lock with **ownership** | Integer counter (`≥ 0`), signaling |
| Unlock | **Only owner** thread unlocks | Any thread can call `signal()/V()` |
| Use Case | Protect 1 critical section | Manage `N` identical pool resources |

**3 Critical Section Requirements:** (1) Mutual Exclusion, (2) Progress, (3) Bounded Waiting.

> [!TRAP]
> Always check `wait()`/`P()` decrements (blocks if `0`) and `signal()`/`V()` increments (wakes waiting thread).""",
            "takeaway": "Mutex=owner lock | Semaphore=signaling counter | CS needs Mutual Exclusion, Progress, Bounded Wait.",
            "rubric": [("Define race condition / CS clearly", 0.35), ("Contrast Mutex vs Semaphore accurately", 0.40), ("Give producer-consumer or bank example", 0.25)],
        },
        {
            "tag": "CPU Scheduling & Gantt Charts",
            "keywords": [r"scheduling", r"\bfcfs\b", r"\bsjf\b", r"\bsrtf\b", r"round robin", r"gantt", r"turnaround", r"waiting time", r"convoy", r"starvation", r"aging"],
            "answer": r"""### Simple Intuition
CPU Scheduling is a **single cashier line**: **FCFS** serves whoever came first (one giant cart slows everyone = **Convoy Effect**!). **SJF** lets 2-item baskets jump ahead (shortest average wait!). **Round Robin** gives everyone a quick fixed turn (`quantum q`)!

### Exam-Ready Answer
> [!FORMULA]
> - **Turnaround (`TAT`)** = `Completion (CT) − Arrival (AT)`
> - **Waiting (`WT`)** = `TAT − Burst (BT)`
> - **Response (`RT`)** = `First CPU Run − AT`

| Algorithm | Preemptive? | Key Property |
|---|---|---|
| **FCFS** | No | Simple queue; **convoy effect** |
| **SJF / SRTF** | No / Yes | **Optimal min avg WT**; risks **starvation** |
| **Round Robin** | Yes (`q`) | Fair time-sharing; best response time |
| **Priority** | Either | **Aging** prevents low-priority starvation |

> [!TIP]
> Always draw a labeled **Gantt Chart** (`0 | P1 | 4 | P2 | 9 ...`) and verify final timestamp = sum of bursts + idle gaps!""",
            "takeaway": "TAT = CT − AT | WT = TAT − BT | Aging fixes starvation | SJF minimizes avg WT.",
            "rubric": [("Draw accurate Gantt chart", 0.40), ("Compute CT, TAT, WT & averages", 0.40), ("Note starvation/convoy trade-off", 0.20)],
        },
        {
            "tag": "Process vs Thread & States",
            "keywords": [r"process.*thread", r"thread.*process", r"process state", r"\bpcb\b", r"context switch", r"multithreading", r"multi-?task", r"fork\(", r"zombie", r"orphan", r"\bipc\b"],
            "answer": r"""### Simple Intuition
A **Process** is a **whole restaurant kitchen** (private walls, stove, fridge = isolated memory). **Threads** are **chefs sharing that kitchen** (shared fridge = fast communication, cheap to spawn!).

### Exam-Ready Answer
```flow
New -> Ready -> Running -> Terminated  |  Running -> Waiting (I/O) -> Ready
```

| Feature | Process | Thread |
|---|---|---|
| Memory | Isolated address space | Shares code, data, heap (**own stack/regs**) |
| Context Switch | Heavyweight (slow) | **Lightweight (fast)** |
| IPC | Pipe, socket, shared mem | Direct shared memory (needs mutex) |

- **PCB (Process Control Block):** Stores PID, state, PC, CPU registers, memory map, open files.
- **Zombie:** Child finished, parent hasn't called `wait()` yet. **Orphan:** Parent died first (adopted by `init/systemd`).

> [!TIP]
> `fork()` returns **`0` to child**, **child PID to parent**, and **`-1` on error**! `n` sequential `fork()` calls create **`2^n`** total processes.""",
            "takeaway": "Threads share heap/code, own stack/regs | fork() returns 0 in child | n forks = 2^n processes.",
            "rubric": [("Compare Process vs Thread clearly", 0.40), ("Draw 5-state diagram or PCB contents", 0.35), ("Cover fork/zombie/IPC note", 0.25)],
        },
        {
            "tag": "Virtual Memory, Paging & Page Replacement",
            "keywords": [r"virtual memory", r"paging", r"segmentation", r"page fault", r"\blru\b", r"\bfifo\b", r"optimal", r"thrashing", r"\btlb\b", r"fragmentation", r"memory management", r"demand paging", r"effective access", r"belady"],
            "answer": r"""### Simple Intuition
**Virtual Memory** keeps *only the active book chapters* on your desk (**RAM**) and the rest on the shelf (**SSD/Swap**). Grabbing a missing page = **Page Fault**. **Thrashing** = running back and forth to the shelf nonstop with zero real reading!

### Exam-Ready Answer
| Feature | Paging | Segmentation |
|---|---|---|
| Size | **Fixed** (Pages ↔ Frames) | **Variable** logical units |
| Fragmentation | **Internal** | **External** |
| Address | `(Page#, Offset)` | `(Segment#, Offset)` |

- **FIFO:** Evicts oldest (suffers **Belady's Anomaly**!).
- **LRU:** Evicts least recently used (practical, no Belady's anomaly).
- **Optimal:** Evicts farthest future use (theoretical minimum benchmark).

> [!FORMULA]
> `EMAT = h·(TLB + Mem) + (1 − h)·(TLB + 2·Mem)` | Fix **Thrashing** by lowering multiprogramming or adding RAM / Working-Set!""",
            "takeaway": "Paging=fixed (internal frag), Seg=var (external) | FIFO has Belady's Anomaly.",
            "rubric": [("Trace frame table accurately & count faults", 0.45), ("Contrast paging vs segmentation / thrashing", 0.30), ("Correct EMAT formula", 0.25)],
        },
        {
            "tag": "Linux Commands, Kernel & Virtualization",
            "keywords": [r"linux", r"unix", r"chmod", r"chown", r"grep", r"\bwc\b", r"\bls\b", r"hidden file", r"shell", r"kernel", r"boot", r"virtualization", r"docker", r"container", r"hypervisor", r"operating system", r"\bos\b", r"user.*group", r"permission", r"\bfind\b", r"cron", r"inode"],
            "answer": r"""### Simple Intuition
The **Kernel** is the **car engine** managing CPU, RAM, and disks. The **Shell (Bash)** is the **steering wheel** where you type commands! A **Docker Container** shares the host's engine (light & fast), while a **VM** ships a whole second car!

### Exam-Ready Answer
| Command | Purpose | Example |
|---|---|---|
| `ls -la` | Show **all** incl. hidden (`.dot`) files | `ls -la /etc` |
| `chmod` | Permissions (`r=4, w=2, x=1`) | `chmod 755 app.sh` (`rwxr-xr-x`) |
| `chown` | Owner & group | `chown bob:dev file` |
| `grep` | Pattern search | `grep -rn "ERR" logs/` |
| `find` + `wc -l` | Count lines across `.c`/`.h` | `find . \( -name "*.c" -o -name "*.h" \) -exec cat {} + \| wc -l` |
| `top` / `ps aux` | Live CPU/RAM / processes | `top` |
| `df -h` / `free -h` | Disk / RAM free | `df -h` |

```flow
Power On -> BIOS/UEFI (POST) -> Bootloader (GRUB) -> Load Kernel -> init/systemd -> Shell
```

> [!FORMULA]
> Octal perms: **`r=4, w=2, x=1`**. `755 = rwxr-xr-x`, `644 = rw-r--r--`, `700 = rwx------`.""",
            "takeaway": "r=4 w=2 x=1 | find+wc -l counts lines | Docker shares host kernel, VM runs full guest OS.",
            "rubric": [("Exact valid Linux command & flags", 0.45), ("Clear kernel/boot/VM vs container note", 0.35), ("Include concise output/example", 0.20)],
        },
    ],
}
