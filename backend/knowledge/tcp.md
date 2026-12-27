
# TCP (Transmission Control Protocol)

## 1. TCP Header Flags

The TCP control flags indicate connection state and packet handling.

The six traditional TCP control bits are:

| Flag | Bit mask | Meaning |
|---|---|---|
| FIN | 0x01 | Sender has no more data to send. |
| SYN | 0x02 | Synchronizes sequence numbers. |
| RST | 0x04 | Resets or aborts a connection. |
| PSH | 0x08 | Requests that data be pushed to the receiving application. |
| ACK | 0x10 | Acknowledgment field is significant. |
| URG | 0x20 | Urgent pointer field is significant. |

Common combinations:

- SYN-ACK = 0x12
- RST-ACK = 0x14
- FIN-ACK = 0x11

Important:
- These are bit masks, not mutually exclusive values.
- Modern TCP also defines additional control bits, including ECE, CWR, and NS.
- PSH does not guarantee immediate application processing.
- URG indicates urgent data semantics; it does not mean the entire packet has priority.
- The ACK field is meaningful only when the ACK flag is set.

## 2. TCP Three-Way Handshake

TCP establishes a connection through three segments.

Example:
- Client initial sequence number: 1000
- Server initial sequence number: 5000

### Packet 1: SYN

Client -> Server

- Flags: SYN
- Sequence number: 1000
- ACK flag: unset

### Packet 2: SYN-ACK

Server -> Client

- Flags: SYN, ACK
- Sequence number: 5000
- Acknowledgment number: 1001

### Packet 3: ACK

Client -> Server

- Flags: ACK
- Sequence number: 1001
- Acknowledgment number: 5001

Important:
- SYN consumes one sequence-number position.
- FIN also consumes one sequence-number position.
- Pure ACK segments do not consume sequence-number space.
- The acknowledgment number normally identifies the next sequence number expected.
- The client enters ESTABLISHED after sending the final ACK.
- The server enters ESTABLISHED after receiving the final ACK.

## 3. TCP Sequence and Acknowledgment Numbers

TCP sequence numbers count bytes in the TCP data stream.

The acknowledgment number indicates the next sequence number expected from the other endpoint.

Example:

If a segment has:
- Sequence number: 1001
- Payload length: 200 bytes

The next expected sequence number is:

1001 + 200 = 1201

Therefore, the receiver can acknowledge it with ACK = 1201.

Important:
- Sequence numbers are 32-bit values.
- TCP sequence numbers wrap around modulo 2^32.
- SYN and FIN each consume one sequence-number position.
- An acknowledgment does not necessarily mean that an application has processed the data.

## 4. TCP Connection Termination

A normal TCP connection termination commonly uses four segments:

1. First endpoint sends FIN.
2. Other endpoint acknowledges the FIN.
3. Other endpoint sends its own FIN when ready.
4. First endpoint acknowledges that FIN.

Important:
- TCP is full-duplex.
- Each direction is closed independently.
- A FIN consumes one sequence-number position.
- Simultaneous close is possible.
- RST is an abortive reset, not the normal graceful termination procedure.

## 5. TCP Reset Processing

TCP reset generation depends on whether the incoming segment has the ACK flag set.

### Case 1: Incoming segment has ACK set

The generated reset:

- Sets RST.
- Does not set ACK.
- Uses the incoming acknowledgment number as its sequence number.

Example:

Incoming:
- SEQ = 7000
- ACK = 9000
- ACK flag = set

Response:
- RST
- SEQ = 9000
- ACK flag = unset

### Case 2: Incoming segment does not have ACK set

The generated reset:

- Sets RST and ACK.
- Uses SEQ = 0.
- Uses the incoming segment's sequence number plus its sequence-space length as ACK.

Example:

Incoming:
- SEQ = 7000
- SYN = set
- Payload = 100 bytes
- FIN = unset
- ACK flag = unset

Response:
- RST-ACK
- SEQ = 0
- ACK = 7101

Calculation:

7000 + 1 (SYN) + 100 (payload) = 7101

Important:
- SYN and FIN each consume one sequence-number position.
- Payload length contributes its number of bytes.
- A pure ACK consumes no sequence-number space.
- The reset rules depend on the incoming segment, not a universal preference for RST or RST-ACK.

## 6. TCP SYN Scanning

A TCP SYN scan sends SYN packets without completing the normal TCP handshake.

Common Nmap command:

    nmap -sS <target>

Typical interpretation:

| Response | Nmap interpretation |
|---|---|
| SYN-ACK | open |
| RST | closed |
| No response after retransmissions | filtered |
| Certain ICMP unreachable responses | filtered |

Important:
- A SYN scan does not complete the normal three-way handshake.
- A SYN-ACK indicates that the target responded as if the port is open.
- A RST indicates that the port is closed, subject to network-device behavior.
- No response does not prove that a firewall exists.
- Firewalls and other network devices can influence scan results.
- A SYN scan is not guaranteed to be invisible or undetectable.

## 7. TCP Port States in Nmap

Nmap uses six port states:

- open
- closed
- filtered
- unfiltered
- open|filtered
- closed|filtered

For a standard TCP SYN scan (-sS):

- SYN-ACK normally indicates open.
- RST normally indicates closed.
- No response after retransmissions normally indicates filtered.
- Certain ICMP unreachable codes indicate filtered.

Do not automatically apply UDP scan state interpretations to TCP SYN scans.

## 8.ICMP responses in TCP SYN scanning

Nmap TCP SYN scan (-sS) classifies these ICMP
Destination Unreachable responses as filtered:

- Type 3, Code 0: Network unreachable
- Type 3, Code 1: Host unreachable
- Type 3, Code 2: Protocol unreachable
- Type 3, Code 3: Port unreachable
- Type 3, Code 9: Network administratively prohibited
- Type 3, Code 10: Host administratively prohibited
- Type 3, Code 13: Communication administratively prohibited

Important:
- Code 0 is valid and must not be treated as invalid.
- Do not classify every ICMP Type 3 response automatically.
- A filtered result does not prove that a firewall exists.
- The ICMP error may originate from an intermediate router,
  the destination host, or a filtering device.

## 9. Common TCP Misconceptions

1. TCP flags are not all mutually exclusive.
2. SYN consumes one sequence-number position, not one byte of application data.
3. ACK numbers indicate the next expected sequence number.
4. PSH does not guarantee immediate application processing.
5. URG does not mean the packet has general network priority.
6. A SYN scan does not complete the TCP handshake.
7. A missing response does not prove a firewall exists.
8. RST and RST-ACK are generated according to TCP reset rules.
9. An ACK field should not be interpreted as meaningful when ACK is unset.
10. TCP sequence numbers count bytes, with SYN and FIN each consuming one position.

## References

- RFC 9293 - Transmission Control Protocol:
  https://www.rfc-editor.org/rfc/rfc9293

- Nmap TCP SYN Scan Documentation:
  https://nmap.org/book/synscan.html

- Nmap Port Scanning Basics:
  https://nmap.org/book/man-port-scanning-basics.html
