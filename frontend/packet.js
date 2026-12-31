/* PACKET INSPECTOR
   The handshake from backend/knowledge/tcp.md, shown as real TCP headers.
   Header layout: RFC 9293, figure 1. Checksums are valid for
   192.0.2.10 (client) and 198.51.100.20 (server), with no TCP options. */

const PACKETS = [
    { name: "SYN", from: "client", source: 49152, destination: 443, sequence: 1000, acknowledgment: 0, flags: 0x02, window: 64240, checksum: 0x02fc },
    { name: "SYN-ACK", from: "server", source: 443, destination: 49152, sequence: 5000, acknowledgment: 1001, flags: 0x12, window: 65160, checksum: 0xebca },
    { name: "ACK", from: "client", source: 49152, destination: 443, sequence: 1001, acknowledgment: 5001, flags: 0x10, window: 64240, checksum: 0xef63 }
];

const FLAG_BITS = ["CWR", "ECE", "URG", "ACK", "PSH", "RST", "SYN", "FIN"];

const flagNames = packet => FLAG_BITS.filter((_, i) => packet.flags & (0x80 >> i)).reverse();

const portNote = port => port === 443
    ? "Port 443 is where the server listens for HTTPS."
    : "Port 49152 is a temporary port the client picked for this connection.";

const FIELDS = [
    { key: "source", label: "Source port", bits: 16, note: p => portNote(p.source) },
    { key: "destination", label: "Destination port", bits: 16, note: p => portNote(p.destination) },
    {
        key: "sequence", label: "Sequence number", bits: 32,
        note: p => ({
            "SYN": "The client's starting number. Real systems make it hard to guess, so an attacker cannot forge packets into the connection.",
            "SYN-ACK": "The server's own starting number. Each side counts its bytes separately.",
            "ACK": "The client's SYN used up number 1000, so its next number is 1001."
        })[p.name]
    },
    {
        key: "acknowledgment", label: "Acknowledgment number", bits: 32,
        note: p => ({
            "SYN": "Not used yet. This field only counts when the ACK flag is set.",
            "SYN-ACK": "The client's 1000 plus 1. The server got the SYN and expects 1001 next.",
            "ACK": "The server's 5000 plus 1. Both sides have now confirmed each other."
        })[p.name]
    },
    { key: "offset", label: "Offset", bits: 4, value: () => 5, note: () => "The header is 5 words of 4 bytes, 20 bytes in total. Data would start after that." },
    { key: "reserved", label: "Rsvd", bits: 4, value: () => 0, note: () => "Reserved for future use, so it is sent as zero." },
    {
        key: "flags", label: "Flags", bits: 8, decoded: p => flagNames(p).join(" "),
        note: p => ({
            "SYN": "Only SYN is set. A SYN scan sends this packet and reads the answer: SYN-ACK means open, RST means closed.",
            "SYN-ACK": "SYN is 0x02 and ACK is 0x10. Together they make 0x12, which tells a scanner the port is open.",
            "ACK": "Only ACK is set. A SYN scan never sends this packet, so the connection stays half open."
        })[p.name]
    },
    { key: "window", label: "Window", bits: 16, note: p => `The ${p.from} can take ${p.window} more bytes before it needs a pause.` },
    { key: "checksum", label: "Checksum", bits: 16, decoded: () => "valid", note: () => "Catches damage in transit. It is not a security check: anyone who changes the packet can recalculate it." },
    { key: "urgent", label: "Urgent pointer", bits: 16, value: () => 0, note: () => "Only used when the URG flag is set. It is not set here." }
];

const wires = document.getElementById("wires");
const header = document.getElementById("packet-header");
const fieldTitle = document.getElementById("field-title");
const fieldNote = document.getElementById("field-note");
const fieldAsk = document.getElementById("field-ask");

let selectedPacket = PACKETS[1];
let selectedField = FIELDS.find(field => field.key === "acknowledgment");

const fieldValue = (field, packet) => field.value ? field.value(packet) : packet[field.key];

const fieldHex = (field, packet) =>
    fieldValue(field, packet).toString(16).padStart(field.bits / 4, "0").replace(/..(?=.)/g, "$& ");

function element(tag, className, text = "") {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
}

const wireButtons = PACKETS.map(packet => {
    const button = element("button", `wire from-${packet.from}`);
    button.type = "button";

    const label = element("span", "wire-label");
    label.append(element("span", "wire-name", packet.name), element("span", "tone-sequence", `seq ${packet.sequence}`));
    if (packet.acknowledgment) label.append(element("span", "tone-acknowledgment", `ack ${packet.acknowledgment}`));

    const line = element("span", "wire-line");
    line.append(element("span", "wire-pulse"));

    button.append(label, line);
    button.addEventListener("click", () => {
        selectedPacket = packet;
        renderInspector();
    });
    wires.append(button);
    return button;
});

const fieldButtons = FIELDS.map(field => {
    const button = element("button", `field tone-${field.key}`);
    button.type = "button";
    button.style.gridColumn = `span ${field.bits}`;
    button.append(element("span", "field-label", field.label), element("span", "field-hex"), element("span", "field-value"));
    button.addEventListener("click", () => {
        selectedField = field;
        renderInspector();
    });
    header.append(button);
    return button;
});

function renderInspector() {
    PACKETS.forEach((packet, i) => wireButtons[i].setAttribute("aria-pressed", packet === selectedPacket));

    FIELDS.forEach((field, i) => {
        const [, hex, value] = fieldButtons[i].children;
        hex.textContent = fieldHex(field, selectedPacket);
        value.textContent = field.bits < 8 ? "" : field.decoded ? field.decoded(selectedPacket) : fieldValue(field, selectedPacket);
        fieldButtons[i].setAttribute("aria-pressed", field === selectedField);
    });

    const name = selectedField.label === "Rsvd" ? "Reserved bits" : selectedField.label;
    fieldTitle.textContent = `${name} in the ${selectedPacket.name}`;
    fieldNote.textContent = selectedField.note(selectedPacket);
    fieldAsk.dataset.prompt = `In the TCP three-way handshake, explain the ${name.toLowerCase()} in the ${selectedPacket.name} packet and how attackers or defenders use it`;
}

renderInspector();
