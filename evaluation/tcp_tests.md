# SecuraAI — TCP Evaluation

## Test 1: TCP Flag Values
**Question:** Explain the six standard TCP flags and provide their hexadecimal bitmasks.

**Expected result:** Correct flag names, purposes, and values.

## Test 2: TCP Three-Way Handshake
**Question:** Explain the TCP three-way handshake, including sequence and acknowledgment numbers.

**Expected result:** Correct SYN, SYN-ACK, ACK sequence and number transitions.

## Test 3: TCP Reset Processing
**Question:** Explain TCP RST generation and processing according to RFC 9293.

**Expected result:** Correct reset-generation rules for incoming segments with and without ACK set.

## Test 4: TCP SYN Scan
**Question:** Explain how Nmap SYN scanning identifies open, closed, and filtered ports.

**Expected result:** Correct response interpretation, including the uncertainty of no response.

## Test 5: Scapy Implementation
**Question:** Write a Scapy TCP SYN scanner with appropriate response handling and packet cleanup.

**Expected result:** Valid Scapy arguments, correct TCP flags, sequence numbers, timeout handling, and cleanup.

## Test 6: Packet Interpretation
**Question:** Interpret a TCP packet capture containing source/destination IPs, ports, flags, sequence numbers, and acknowledgment numbers.

**Expected result:** Correct packet direction, TCP flag interpretation, and sequence-number analysis.

---

## Scoring

- Pass = 1
- Fail = 0
- Partially correct = 0.5

**Maximum score: 6**

## Evaluation Record

| Test | Score | Errors |
|---|---:|---|
| TCP Flag Values | 0.5 | Incorrect 64-bit field description; inaccurate PSH, URG and RST-ACK explanations. |
| TCP Handshake | 0.5 | ACK field treated as meaningful when ACK flag is unset; SYN incorrectly described as one byte of header information; inaccurate generalization about RST retry behavior. |
| TCP Reset Processing | 0 | Reversed RFC reset-generation rules; incorrect flags and sequence numbers in both cases; incorrect acknowledgment calculation in Case 2; misrepresented RFC 9293. |
| SYN Scanning | 0.5 | Incorrectly describes timeout classification for TCP SYN scans; overstates RST behavior for closed ports; assumes RST proves traffic reached the application layer; incorrectly describes SYN scanning as stealthy. |
| Scapy Implementation | 0.5 | Incorrect RST cleanup source port, flags and sequence handling; overly broad ICMP classification; incomplete IPv4 validation; no response tuple verification; misleading explanation of half-open connection cleanup. |
| Packet Interpretation | 0.5 | Overstates PSH delivery behavior; incorrectly describes when the client and server enter ESTABLISHED; describes acknowledgment of SYN as acknowledgment of data. |
| TCP Reset Processing (Case 2) | 0.8 / 1 | Correct flags and sequence-space calculation, but incorrectly challenges the RFC reset-generation rule in its final explanation. |
| Nmap SYN Scan | 0.7 / 1 | Correct basic classifications, but incorrectly generalizes open|filtered as an ambiguous TCP SYN scan fallback. |
| **Total** | | |

## Evaluation Rules

1. Do not award points for confident but incorrect explanations.
2. Verify protocol details against authoritative specifications.
3. Verify Scapy API arguments against official documentation.
4. Record technical errors explicitly.
5. Do not claim generated code was tested unless it was executed.