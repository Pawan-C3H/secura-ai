Scapy TCP SYN scan: checked facts
- TCP() has no timeout field. Use sr1(packet, timeout=1, retry=1, verbose=0).
- Flags: SYN = 0x02, RST = 0x04, ACK = 0x10.
- SYN+ACK reply = open. Then send an RST.
- RST reply = closed (nothing is listening).
- No reply, or ICMP type 3 = filtered.
- Linux: run with sudo. Windows: install Npcap, run as Administrator.