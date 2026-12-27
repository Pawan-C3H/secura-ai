
# Scapy TCP SYN Scanning

## 1. Scapy API

- `TCP()` has no `timeout` parameter.
- Use `sr1(packet, timeout=1, retry=1, verbose=0)` to send a packet and receive one response.
- `timeout` controls how long Scapy waits for a response.
- `retry` controls retransmission attempts.

## 2. TCP Flags

| Flag | Hex value |
|---|---|
| SYN | 0x02 |
| RST | 0x04 |
| ACK | 0x10 |
| SYN-ACK | 0x12 |

## 3. TCP SYN Scan Classification

- SYN-ACK response: port is open.
- RST response: port is closed, provided it matches the probe.
- No response after retries: classify as filtered.
- Specific ICMP Type 3 unreachable codes: classify as filtered.
- A missing response does not prove that a firewall is responsible.
- Not every ICMP Type 3 code should automatically be classified as filtered.

## 4. Sending RST After SYN-ACK

When a SYN-ACK is received, its ACK flag is set.

According to RFC 9293 reset processing:

- Send RST only, not RST+ACK.
- Reverse the original source and destination IP addresses.
- Reverse the original source and destination ports.
- Set the RST sequence number to the received SYN-ACK acknowledgment number.

Example:

```python
reset = (
    IP(src=original_syn[IP].src, dst=original_syn[IP].dst)
    / TCP(
        sport=original_syn[TCP].sport,
        dport=original_syn[TCP].dport,
        flags="R",
        seq=response[TCP].ack
    )
)

send(reset, verbose=0)
```

This aborts the half-open connection without completing the TCP handshake.

## 5. Permissions

- Linux: run with appropriate privileges, commonly `sudo`.
- Windows: install Npcap and run the terminal as Administrator.
