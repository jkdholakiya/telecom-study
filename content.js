// All study content. Saved progress depends on position: add new items at the end, never reorder.
// Picture: {h: height, n: {id: [x, y, label, kind]}, l: [[from, to, label]]}. Width is 340. kind: h = highlight, x = faded.
const LESSONS = [
{ t: "From power-on to IP address", s: "4G attach", flow: "attach", parts: [
  { t: "Four questions, always in order",
    scene: "You board a reserved coach. The TTE checks your ID, then finds your name and class on the chart, then tells you the rules for that class, and only then points to your berth. Nobody gets a berth first and an ID check later.",
    pic: { h: 250, n: { a: [170, 28, "1  Who are you?", "h"], b: [170, 92, "2  What did you buy?"], c: [170, 156, "3  How do we treat you?"], d: [170, 220, "4  How do packets reach you?"] }, l: [["a", "b"], ["b", "c"], ["c", "d"]] },
    body: "<p>When a 4G phone is switched on, the network answers four questions in this order:</p><ol><li><b>Who are you?</b> Identity and SIM check, using the HSS</li><li><b>What did you buy?</b> The subscription, also from the HSS</li><li><b>How do we treat you?</b> Policy from the PCRF, credit from the OCS</li><li><b>How do packets reach you?</b> An IP address and tunnels from the PGW and SGW</li></ol><p>If you forget a step, ask which question is still unanswered.</p>",
    note: "Identity, subscription, policy, packets." },
  { t: "Who touches your data, and who doesn't",
    scene: "In a railway, the control room decides which train goes where, but no passenger ever travels through the control room. If its phone line fails, trains already moving keep moving for a while.",
    pic: { h: 235, n: { p: [32, 205, "Phone"], e: [104, 205, "eNB", "h"], s: [208, 205, "SGW", "h"], g: [292, 205, "PGW", "h"], m: [104, 105, "MME"], h: [104, 28, "HSS"], r: [240, 60, "PCRF"], o: [310, 60, "OCS"] }, l: [["p", "e", ""], ["e", "s", "S1-U"], ["s", "g", "S5"], ["e", "m", "S1-MME"], ["m", "h", "S6a"], ["m", "s", "S11"], ["g", "r", "Gx"], ["g", "o", "Gy"]] },
    body: "<p>The coloured nodes carry your data. The others only give instructions.</p><ul><li><b>eNB</b>: the radio site</li><li><b>MME</b>: control brain for login and movement</li><li><b>HSS</b>: subscriber database and SIM keys</li><li><b>SGW</b>: local anchor while you move between sites</li><li><b>PGW</b>: gives the IP address, applies policy, exit to the internet</li><li><b>PCRF</b>: decides policy. <b>OCS</b>: holds the balance</li></ul>",
    arch: "Ask of every node: is it in the data path? If not, existing sessions can usually survive its failure for a while. If it is, they drop.",
    note: "MME controls everything but carries no user data." },
  { t: "How the SIM proves itself",
    scene: "Two friends share a secret rule learned in childhood. One calls out a random number, the other applies the rule and replies with the result. Anyone listening hears two numbers but never learns the rule.",
    pic: { h: 170, n: { s: [50, 40, "SIM  key K", "h"], m: [170, 40, "MME"], h: [290, 40, "HSS  key K", "h"], a: [55, 130, "makes RES"], b: [170, 130, "RES = XRES ?"], c: [285, 130, "makes XRES"] }, l: [["h", "m", "AIA"], ["m", "s", "RAND"], ["s", "a"], ["h", "c"], ["a", "b"], ["c", "b"]] },
    body: "<p>The SIM and the HSS both hold a secret key, <b>K</b>. It never travels.</p><ol><li>The MME asks the HSS for a challenge (<b>AIR</b>, answered by <b>AIA</b>)</li><li>The phone receives a random number, <b>RAND</b>, and <b>AUTN</b>, a proof that the network is genuine</li><li>The SIM checks AUTN first, then works out <b>RES</b></li><li>The MME compares RES with the expected answer, <b>XRES</b></li></ol><p>Both sides prove themselves. That is <b>mutual authentication</b>, and no password crosses the network.</p>",
    fail: "Rejected right after authentication starts? Look at S6a: the SIM isn't in the HSS, the key is wrong, or the HSS can't be reached.",
    note: "The key stays home. Only the challenge and the answer travel." },
  { t: "The HSS is asked twice",
    scene: "At a housing society gate, the watchman first checks who you are. Then he calls the office again: note that this person is with me at Gate 2, and tell me which facilities they have paid for.",
    pic: { h: 150, n: { m: [60, 75, "MME", "h"], h: [280, 40, "HSS: keys"], k: [280, 110, "HSS: profile"] }, l: [["m", "h", "1  AIR / AIA"], ["m", "k", "2  ULR / ULA"]] },
    body: "<p>First the MME asks for keys (<b>AIR</b>). After the SIM passes, it asks again with <b>ULR</b>, which does two jobs:</p><ul><li>Tells the HSS <b>which MME</b> now serves this phone</li><li>Fetches the <b>profile</b>: allowed APNs, default QoS, maximum speed</li></ul><p>The HSS must know the MME so that later changes, such as barring a stolen SIM, reach the right place.</p>",
    fail: "Authenticated but then rejected? Look at ULA: barred, roaming not allowed, or no 4G subscription.",
    note: "AIR gets the keys. ULR gets the profile and registers the location." },
  { t: "Building the session",
    scene: "The hotel desk confirms your booking, then gives you a room number, tells housekeeping your meal plan, and hands the porter both ends of the route: lobby and room.",
    pic: { h: 170, n: { m: [40, 125, "MME"], s: [130, 125, "SGW"], g: [230, 125, "PGW", "h"], r: [180, 35, "PCRF"], o: [290, 35, "OCS"] }, l: [["m", "s", "S11"], ["s", "g", "S5"], ["g", "r", "Gx CCR-I"], ["g", "o", "Gy"]] },
    body: "<ol><li>The MME picks an SGW by the phone's location and a PGW by the APN, normally using DNS</li><li><b>Create Session Request</b> travels MME to SGW to PGW</li><li>The <b>PGW allocates the IP address</b> and asks the PCRF for policy: <b>CCR-I</b></li><li>The PCRF returns rules and QoS: <b>CCA-I</b></li><li>For online charging, the PGW asks the OCS for quota</li><li>The IP address travels back to the phone in <b>Attach Accept</b></li><li>Last, the MME tells the SGW which eNB to use: <b>Modify Bearer</b></li></ol><p>Before that last step the SGW doesn't know where to send downlink data.</p>",
    arch: "IP pools run out. Size them for peak sessions plus the sessions you inherit when another PGW fails.",
    note: "The PGW gives the IP and starts Gx. Downlink waits for Modify Bearer." },
  { t: "Finding a fault, and what 5G changes",
    scene: "When the lift stops working, a good technician doesn't open everything. They find the last floor where it worked and look just above it.",
    pic: { h: 210, n: { a: [80, 25, "MME"], b: [80, 78, "HSS"], c: [80, 131, "SGW + PGW"], d: [80, 184, "PCRF"], e: [255, 25, "AMF + SMF", "h"], f: [255, 78, "UDM + AUSF", "h"], g: [255, 131, "SMF + UPF", "h"], h: [255, 184, "PCF", "h"] }, l: [["a", "e"], ["b", "f"], ["c", "g"], ["d", "h"]] },
    body: "<p><b>Find the last step that worked.</b> The fault is between it and the next one.</p><table><tr><th>Symptom</th><th>Look at</th></tr><tr><td>Rejected at session setup</td><td>APN, PGW, IP pool</td></tr><tr><td>Slow or refused session</td><td>Gx, Gy</td></tr><tr><td>IP but no internet</td><td>Routing, NAT, quota</td></tr><tr><td>Sends but can't receive</td><td>S1-U tunnel</td></tr></table><p>In <b>5G</b>, jobs are split more cleanly. Registration no longer includes a data session: that is a separate step. The permanent identity is sent encrypted, as <b>SUCI</b>.</p>",
    arch: "After a big outage every phone attaches again together. Design for the recovery, not only the failure.",
    note: "Last good step, next bad step: the fault lives between them." }
]},
{ t: "Lanes on the road", s: "Bearers and QoS", flow: "volte", parts: [
  { t: "What a bearer is",
    scene: "A city road has a bus lane, a cycle lane and general lanes. Same road, same direction, but each lane has its own rules.",
    pic: { h: 110, n: { p: [36, 60, "Phone"], e: [130, 60, "eNB"], s: [222, 60, "SGW"], g: [308, 60, "PGW"] }, l: [["p", "e", "radio"], ["e", "s", "S1"], ["s", "g", "S5"]] },
    body: "<p>A <b>bearer</b> is a path between the phone and the PGW in which every packet gets the same treatment.</p><p>It is three linked pieces: a radio bearer, an S1 bearer and an S5 bearer. All three must agree, or quality breaks at the weakest one.</p>",
    arch: "If the routers between eNB and SGW ignore priority, quality stops at the edge of the core. Map QCI to DSCP markings in transport.",
    note: "One bearer, one treatment, end to end." },
  { t: "Default and dedicated",
    scene: "Your flat always has a normal door. When a wedding is on, the society opens a special gate just for the baraat, and closes it afterwards. The address doesn't change.",
    pic: { h: 190, n: { p: [45, 95, "Phone"], a: [185, 30, "Internet  QCI 9"], b: [185, 95, "IMS signals  QCI 5"], c: [185, 160, "Voice  QCI 1", "h"], g: [308, 95, "PGW"] }, l: [["p", "a"], ["p", "b"], ["p", "c"], ["a", "g"], ["b", "g"], ["c", "g"]] },
    body: "<table><tr><th></th><th>Default</th><th>Dedicated</th></tr><tr><td>Created</td><td>With each APN</td><td>When a service needs it</td></tr><tr><td>IP address</td><td>Gets one</td><td>Shares it</td></tr><tr><td>Guaranteed</td><td>Never</td><td>Possible</td></tr><tr><td>Example</td><td>Internet</td><td>Voice in a call</td></tr></table><p>During a VoLTE call a phone typically has three: internet, call signalling, and voice. The voice bearer disappears when the call ends.</p>",
    note: "Default gives connection. Dedicated gives special treatment." },
  { t: "QCI and ARP are not the same",
    scene: "At a full restaurant, one rule decides who gets a table at all. A different rule decides how quickly each table is served.",
    pic: { h: 130, n: { q: [40, 65, "Request"], a: [150, 65, "ARP: enter?", "h"], c: [272, 65, "QCI: how served?", "h"] }, l: [["q", "a"], ["a", "c"]] },
    body: "<p><b>ARP</b> is about admission: priority 1 (highest) to 15, plus whether you can push others out or be pushed out. It matters only when a bearer is set up or dropped.</p><p><b>QCI</b> is about treatment once inside: delay, loss and scheduling priority.</p><table><tr><th>QCI</th><th>Use</th><th>Guaranteed</th></tr><tr><td>1</td><td>Voice</td><td>Yes</td></tr><tr><td>2</td><td>Video call</td><td>Yes</td></tr><tr><td>5</td><td>IMS signalling</td><td>No</td></tr><tr><td>8, 9</td><td>Internet</td><td>No</td></tr></table>",
    arch: "A police or ambulance product needs both: ARP to get in, QCI to be served first.",
    note: "ARP opens the door. QCI serves the table." },
  { t: "A ceiling is not a promise",
    scene: "An expressway sign says 120. On Diwali evening you move at 15. The sign was a limit, never a guarantee.",
    pic: { h: 150, n: { a: [90, 40, "APN-AMBR", "h"], b: [90, 110, "UE-AMBR", "h"], c: [255, 40, "one APN, at PGW"], d: [255, 110, "whole phone, at eNB"] }, l: [["a", "c"], ["b", "d"]] },
    body: "<p><b>AMBR</b> is the maximum total speed for non-guaranteed traffic. A 100 Mbps plan is simply an APN-AMBR of 100 Mbps.</p><p><b>GBR</b> is the guaranteed rate, and only guaranteed bearers have it.</p><p>A customer with a 1 Gbps AMBR can still get 1 Mbps in a full cell.</p>",
    arch: "Never sell priority by raising AMBR. QoS decides who waits. It doesn't create capacity.",
    note: "AMBR is a speed limit, not a speed." },
  { t: "Slowing down without dropping",
    scene: "The gas supplier turns your valve down a little. The flame gets smaller, but the stove never goes off and nobody rebuilds the pipe.",
    pic: { h: 110, n: { r: [32, 60, "PCRF"], g: [102, 60, "PGW", "h"], s: [172, 60, "SGW"], m: [242, 60, "MME"], e: [308, 60, "eNB"] }, l: [["r", "g", "1"], ["g", "s", "2"], ["s", "m", "3"], ["m", "e", "4"]] },
    body: "<ol><li>The PCRF sends a new APN-AMBR to the PGW</li><li>The PGW starts limiting at once</li><li><b>Update Bearer Request</b> travels through the SGW and MME to the radio side</li><li>Confirmations come back the same way</li></ol><p>The bearer is <b>modified, not deleted</b>. The session and the IP address stay.</p><p>In 5G a bearer becomes a <b>QoS flow</b>, QCI becomes <b>5QI</b> and APN becomes <b>DNN</b>. One tunnel carries many flows.</p>",
    note: "Modify the bearer and the session survives." }
]},
{ t: "Policy and money together", s: "PCRF, OCS, Gx, Gy, Sy, Rx", flow: "fupb", parts: [
  { t: "Three jobs, three owners",
    scene: "In a family, one person sets the rules, another keeps the wallet, and the shopkeeper hands over goods only after checking with both.",
    pic: { h: 180, n: { r: [80, 40, "PCRF decides"], o: [260, 40, "OCS holds money"], g: [170, 135, "PGW enforces", "h"] }, l: [["r", "g", "Gx"], ["o", "g", "Gy"], ["r", "o", "Sy"]] },
    body: "<ul><li><b>Gx</b>: how should this session be treated?</li><li><b>Gy</b>: is there credit for this usage?</li><li><b>Sy</b>: has a spending limit changed?</li><li><b>Rx</b>: what does this call need?</li><li><b>Gz</b>: what was used, for the bill later?</li></ul><p>What many people call the <b>IN</b> is the OCS in this picture.</p>",
    note: "PCRF decides, PGW enforces, OCS holds the money." },
  { t: "Gx: the policy conversation",
    scene: "A new cashier asks the manager when a customer arrives, when something changes, and when they leave. But the manager can also walk over at any time and change the rule.",
    pic: { h: 150, n: { g: [50, 75, "PGW"], r: [290, 40, "PCRF"], q: [290, 110, "PCRF", "h"] }, l: [["g", "r", "CCR: PGW asks"], ["q", "g", "RAR: PCRF acts first"]] },
    body: "<table><tr><th>Message</th><th>When</th></tr><tr><td>CCR-I</td><td>Session starts</td></tr><tr><td>CCR-U</td><td>A trigger fires</td></tr><tr><td>CCR-T</td><td>Session ends</td></tr><tr><td><b>RAR</b></td><td>PCRF must change something now</td></tr></table><p>An <b>event trigger</b> is the PCRF saying: tell me if this happens. Without it the PGW stays silent.</p><p>A rule also carries a <b>rating group</b>. The PGW uses that same number on Gy, so policy tells charging what to count.</p>",
    note: "CCR: the PGW asks. RAR: the PCRF acts first." },
  { t: "Gy: money in small chunks",
    scene: "A parent doesn't hand over the full month's pocket money. They give 500, and when it is nearly gone the child comes back, shows what was spent and asks for more.",
    pic: { h: 130, n: { g: [60, 65, "PGW"], o: [280, 65, "OCS", "h"] }, l: [["g", "o", "used 100 MB, next chunk?"]] },
    body: "<p>The OCS reserves part of the balance and grants a chunk. Near the end the PGW reports use and asks again.</p><p>For 50 GB of use:</p><table><tr><th>Chunk</th><th>Requests</th></tr><tr><td>10 MB</td><td>5,000</td></tr><tr><td>100 MB</td><td>500</td></tr><tr><td>1 GB</td><td>50</td></tr></table><p>Small chunks load the OCS. Large chunks lock up balance that others in a family plan may need.</p>",
    arch: "A common design starts with large chunks and shrinks them as the balance runs low.",
    note: "Reserve, use, report, ask again." },
  { t: "Fair usage: two designs",
    scene: "Two ways to know the water tank is low: the person at the tap counts buckets, or the person who owns the meter calls to say it has crossed the line. Trouble starts when both count and disagree.",
    pic: { h: 220, n: { r: [60, 40, "PCRF"], g: [60, 150, "PGW counts", "h"], q: [180, 40, "PCRF"], o: [292, 40, "OCS counts", "h"], p: [235, 150, "PGW"], a: [60, 200, "Design A", "x"], b: [235, 200, "Design B", "x"] }, l: [["g", "r", "CCR-U"], ["o", "q", "Sy"], ["q", "p", "RAR"], ["p", "o", "Gy"]] },
    body: "<p><b>Design A: usage over Gx.</b> The PCRF gives a 50 GB threshold. The PGW counts and reports with CCR-U. The answer carries 2 Mbps.</p><p><b>Design B: OCS and Sy.</b> The OCS counts through Gy. At 50 GB it tells the PCRF over Sy (<b>SNR</b>). The PCRF pushes 2 Mbps with <b>RAR</b>.</p><p>Choose <b>A</b> for simple unlimited plans. Choose <b>B</b> for top-ups, rollover, boosters and shared data.</p>",
    fail: "In B the OCS must keep granting quota after 50 GB, often at zero price. If it says final unit, terminate, the customer is disconnected.",
    note: "One counter, one owner." },
  { t: "Rx: when a call needs quality",
    scene: "The caterer tells the hall manager that dinner starts now. The manager opens the service gate. The caterer never carries food through the manager's office.",
    pic: { h: 170, n: { c: [60, 40, "P-CSCF"], r: [280, 40, "PCRF", "h"], g: [280, 130, "PGW"], p: [60, 130, "Phone"] }, l: [["c", "r", "Rx: need voice"], ["r", "g", "Gx RAR"], ["g", "p", "QCI 1 bearer"]] },
    body: "<ol><li>A call starts and both sides agree the media. The <b>P-CSCF</b> then tells the PCRF about the voice stream over <b>Rx</b></li><li>The PCRF turns that into a rule and pushes it over Gx</li><li>The PGW creates a dedicated bearer with QCI 1</li><li>The call ends and the bearer is removed</li></ol><p>Rx carries the <b>request</b>, never the voice.</p>",
    fail: "Only Rx down? Browsing is fine, but calls are refused or run without guaranteed quality.",
    note: "Rx asks, Gx orders, the bearer carries." },
  { t: "When something fails",
    scene: "The card machine at a shop stops. Does the shopkeeper refuse everyone, or write it in a notebook and trust them? That is the owner's decision, not the cashier's.",
    pic: { h: 150, n: { f: [170, 30, "Gy fails"], b: [84, 115, "Block: upset users", "h"], a: [256, 115, "Allow: lost revenue", "h"] }, l: [["f", "b"], ["f", "a"]] },
    body: "<ul><li><b>PCRF down</b>: existing sessions continue, but policy is <b>frozen</b>. New ones are rejected or get a default policy set on the PGW</li><li><b>OCS down</b>: sessions run until the chunk ends, then follow the failure setting</li><li><b>Sy down</b>: the slowdown at the limit doesn't happen</li></ul><p>The Gy settings are TERMINATE, CONTINUE, and RETRY_AND_TERMINATE.</p>",
    arch: "Block or allow is a business decision. Get a named person to make it before go-live.",
    note: "Frozen policy is a failure too, just a quiet one." },
  { t: "High availability, and the return rush",
    scene: "A power cut ends and the whole building switches on its ACs in the same minute. The mains trips again. The second failure is caused by the recovery.",
    pic: { h: 190, n: { g: [45, 95, "PGWs"], d: [160, 95, "DRA", "h"], a: [285, 40, "PCRF site 1"], b: [285, 150, "PCRF site 2"] }, l: [["g", "d", "Gx"], ["d", "a"], ["d", "b"], ["a", "b", "copy"]] },
    body: "<p>High availability must contain:</p><ol><li>Two sites, each able to carry the <b>full</b> load</li><li>Session data copied between them</li><li>Routing agents (<b>DRA</b>) that keep one customer's Gx and Rx on the same PCRF</li><li>Overload control: reject early rather than collapse</li><li>Failover tested at busy-hour load</li></ol><p><b>Example:</b> 5 million customers with 3 Gx transactions each in the busy hour is about 4,200 a second. If 1 million phones retry in 60 seconds, that is about 16,700 a second: four times normal.</p>",
    arch: "Don't build four times the capacity. Limit the return rate at the DRA, then resync sessions that started on the default policy.",
    note: "Size for the recovery, or throttle it." }
]},
{ t: "One home, four ways in", s: "WiFi, FTTH, FWA beside mobile", flow: "ftth", parts: [
  { t: "Five questions for any access",
    scene: "You can enter a mall from the metro, the parking, the street or the hotel. Each door looks different, but every guard asks the same things.",
    pic: { h: 215, n: { a: [70, 25, "4G"], b: [70, 78, "WiFi"], c: [70, 131, "FTTH"], d: [70, 184, "FWA"], q: [250, 105, "Same five questions", "h"] }, l: [["a", "q"], ["b", "q"], ["c", "q"], ["d", "q"]] },
    body: "<table><tr><th></th><th>4G, FWA</th><th>FTTH</th><th>WiFi</th></tr><tr><td>Who are you?</td><td>SIM</td><td>ONT, line or login</td><td>SIM or login</td></tr><tr><td>Who checks?</td><td>HSS</td><td>OLT, AAA</td><td>AAA</td></tr><tr><td>Who gives the IP?</td><td>PGW</td><td>BNG</td><td>Gateway or PGW</td></tr><tr><td>Who limits speed?</td><td>PGW, eNB</td><td>BNG, OLT</td><td>Controller or gateway</td></tr><tr><td>What is scarce?</td><td>Radio</td><td>Shared port</td><td>Channels, backhaul</td></tr></table>",
    note: "Names change. The five questions don't." },
  { t: "WiFi with a SIM",
    scene: "Your office badge works at a partner company. Their guard doesn't know you, so he calls your company, repeats its question to you and passes back your answer.",
    pic: { h: 110, n: { p: [38, 60, "Phone"], w: [128, 60, "WiFi AP"], a: [222, 60, "AAA", "h"], h: [308, 60, "HSS"] }, l: [["p", "w", "EAP"], ["w", "a", "RADIUS"], ["a", "h", "SWx"]] },
    body: "<ol><li><b>Passpoint</b> lets the phone recognise the operator, not just a network name</li><li>The phone and AAA run <b>EAP-AKA</b>, or <b>EAP-AKA'</b> when trusted WiFi connects to the 4G core: the same challenge idea as the 4G attach</li><li>The WiFi side carries it over <b>RADIUS</b></li><li>The AAA gets SIM data from the HSS over <b>SWx</b>, which is Diameter</li><li><b>Access-Accept</b> returns a key and the radio link is encrypted</li></ol>",
    arch: "The AAA translates RADIUS to Diameter, so size it and protect it. Never use a MAC address as identity: phones randomise it.",
    note: "Same SIM challenge, carried inside EAP." },
  { t: "Trusted or untrusted",
    scene: "Posting a letter through your own office boy, you just hand it over. Through a stranger, you seal it in a locked box first. The stranger may be perfectly honest. You simply don't depend on it.",
    pic: { h: 190, n: { p: [45, 95, "Phone"], t: [175, 35, "TWAG"], e: [175, 155, "ePDG", "h"], g: [295, 95, "PGW"] }, l: [["p", "t", "trusted"], ["p", "e", "IPsec"], ["t", "g", "S2a"], ["e", "g", "S2b"]] },
    body: "<ul><li><b>Untrusted</b>: home or cafe WiFi. The phone builds an <b>IPsec tunnel to the ePDG</b>. WiFi calling works this way</li><li><b>Trusted</b>: usually the operator's own WiFi. No extra tunnel from the phone; the gateway is the <b>TWAG</b></li></ul><p>With the PGW as common anchor, a call can move between WiFi and 4G and keep its IP address.</p><p>In 5G the ePDG role becomes <b>N3IWF</b>, and the TWAG role becomes <b>TNGF</b>.</p>",
    note: "Trusted is the operator's decision, not a WiFi feature." },
  { t: "FTTH: plug in to internet",
    scene: "A new gas connection: the meter number must match the order before gas flows. Then you register as a customer, and only then does your plan apply.",
    pic: { h: 170, n: { r: [36, 50, "Router"], o: [112, 50, "ONT"], l: [200, 50, "OLT", "h"], b: [300, 50, "BNG", "h"], a: [300, 135, "AAA"] }, l: [["r", "o"], ["o", "l", "fibre"], ["l", "b"], ["b", "a", "RADIUS"]] },
    body: "<ol><li>The ONT finds light and reports its serial number, which the OLT checks against the order</li><li>The OLT measures its distance (<b>ranging</b>)</li><li>The OLT sets up the ONT over <b>OMCI</b></li><li>The router asks for a connection: <b>PPPoE</b> or <b>DHCP</b></li><li>The BNG asks the AAA: <b>Access-Request</b></li><li><b>Access-Accept</b> returns the speed profile</li><li>The BNG gives the IP and starts accounting</li></ol><p>A GPON port has about 2.5 Gbps down. Split 64 ways, that is about 39 Mbps each if everyone is busy.</p>",
    arch: "The split ratio is a product decision, not only a cable decision.",
    note: "OLT checks the box. AAA checks the customer." },
  { t: "FWA: mobile core, home customer",
    scene: "A tiffin service for office workers starts delivering to wedding halls. The kitchen and the scooters are the same, but one order now equals a hundred lunches.",
    pic: { h: 130, n: { h: [46, 65, "Home TV"], c: [140, 65, "Router + SIM"], e: [232, 65, "Cell", "h"], g: [305, 65, "PGW"] }, l: [["h", "c"], ["c", "e", "radio"], ["e", "g"]] },
    body: "<p>The router attaches exactly like a phone. The core barely notices. The business does:</p><ul><li>Usage is often many times higher, with an evening peak</li><li>The customer expects home broadband, not mobile</li><li>It should stay at one address</li></ul><p>Design in a separate APN, a location lock, a limit on customers per cell, and remote router management (<b>TR-069</b> or <b>TR-369</b>).</p>",
    arch: "Coverage isn't enough. Check spare capacity in that cell before accepting the order.",
    note: "Fibre shares a port. FWA shares a cell, which fills far sooner." },
  { t: "The convergence problem in small",
    scene: "A family has one budget but three people with cards from different banks. Each bank says there is money left. Together they have overspent.",
    pic: { h: 190, n: { b: [170, 28, "One balance", "h"], r: [80, 100, "PCRF"], a: [260, 100, "AAA"], g: [80, 165, "PGW"], n: [260, 165, "BNG"] }, l: [["b", "r"], ["b", "a"], ["r", "g", "RAR"], ["a", "n", "CoA"]] },
    body: "<p>The product says: slow down at the limit.</p><table><tr><th>Access</th><th>Message</th><th>Enforced by</th></tr><tr><td>4G, FWA</td><td>Gx RAR</td><td>PGW</td></tr><tr><td>FTTH</td><td>RADIUS CoA</td><td>BNG</td></tr><tr><td>WiFi, local exit</td><td>RADIUS CoA</td><td>Controller or gateway</td></tr></table><p>One customer and one limit, but two decision points and two protocols. Somebody must own the shared balance.</p>",
    arch: "Convergence means one owner for identity, one for policy, one for balance. Decide the owners before choosing products.",
    note: "CoA is to RADIUS what RAR is to Gx." }
]}
];

// Call flow step: [from, to, short label, interface, what it does and why, what breaks (optional)]. Same from and to = work inside a node.
const FLOWS = {
attach: { t: "4G attach", s: "Power-on to IP address", n: ["Phone", "eNB", "MME", "HSS", "SGW", "PGW", "PCRF"], st: [
  [0, 1, "Attach Request", "Uu", "The phone connects by radio and asks to join. A request for a data connection is packed inside."],
  [1, 2, "Attach Request", "S1-MME", "The eNB picks an MME and forwards the request."],
  [2, 3, "AIR", "S6a", "The MME asks the HSS for a SIM challenge.", "HSS unreachable: nobody new can attach."],
  [3, 2, "AIA", "S6a", "The HSS returns RAND, AUTN, the expected answer XRES and a session key.", "Unknown SIM: the attach is rejected here."],
  [2, 0, "RAND + AUTN", "NAS", "The phone gets the challenge. The SIM first checks that the network is genuine."],
  [0, 2, "RES", "NAS", "The SIM's answer. The MME compares it with XRES, then turns on encryption.", "Wrong key: authentication fails."],
  [2, 3, "ULR", "S6a", "The MME says: this phone is with me now, send its profile."],
  [3, 2, "ULA", "S6a", "The profile: allowed APNs, default QoS, maximum speed.", "Barred or no 4G subscription: rejected here."],
  [2, 4, "Create Session", "S11", "The MME has chosen an SGW by location and a PGW by APN, normally using DNS."],
  [4, 5, "Create Session", "S5/S8", "The SGW passes the request to the PGW.", "Wrong APN or PGW down: session refused."],
  [5, 5, "Pick IP address", "inside PGW", "The PGW takes an address from its pool.", "Pool empty: no session, even though everything else works."],
  [5, 6, "CCR-I", "Gx", "The PGW asks how to treat this session."],
  [6, 5, "CCA-I", "Gx", "Rules, QoS and event triggers come back.", "PCRF down: reject, or use the default policy set on the PGW."],
  [5, 4, "Session + IP", "S5/S8", "The IP address and tunnel numbers start their way back."],
  [4, 2, "Session + IP", "S11", "The MME now has everything it needs."],
  [2, 1, "Context Setup", "S1-MME", "Carries Attach Accept, the security key and the SGW tunnel number."],
  [1, 0, "Attach Accept", "Uu", "The radio bearer is ready and the phone has its IP address."],
  [0, 2, "Attach Complete", "NAS", "The phone confirms."],
  [2, 4, "Modify Bearer", "S11", "The MME tells the SGW which eNB to use. Only now can downlink data arrive.", "Missing: the phone can send but not receive."] ] },
volte: { t: "VoLTE call setup", s: "How Rx becomes a voice bearer", n: ["Phone", "eNB", "MME", "SGW", "PGW", "PCRF", "P-CSCF"], st: [
  [0, 6, "INVITE", "SIP", "The phone starts a call. This travels on the IMS default bearer, QCI 5. The P-CSCF passes it on and waits for the other side to agree the codec."],
  [6, 5, "AAR", "Rx", "Once the other side has answered with its media details, the P-CSCF describes the voice stream and asks for quality.", "Rx down: the call is refused or runs best-effort."],
  [5, 5, "Make a rule", "inside PCRF", "The PCRF matches the request to the customer's session and builds a rule with QCI 1."],
  [5, 6, "AA-Answer", "Rx", "The PCRF accepts the request. This AAA is a message name, not a server."],
  [5, 4, "RAR", "Gx", "The PCRF acts first and pushes the rule."],
  [4, 5, "RAA", "Gx", "The PGW confirms that it has the rule."],
  [4, 3, "Create Bearer", "S5/S8", "The PGW asks for a dedicated bearer."],
  [3, 2, "Create Bearer", "S11", "The SGW passes it to the MME."],
  [2, 1, "Bearer Setup", "S1-MME", "The MME asks the eNB to reserve guaranteed radio capacity.", "Cell full: ARP decides whether this bearer gets in."],
  [1, 0, "Radio bearer", "Uu", "The voice lane is open. Confirmations then return along the same path."] ] },
fupa: { t: "Fair usage, design A", s: "The PGW counts for the PCRF", n: ["Phone", "eNB", "MME", "SGW", "PGW", "PCRF"], st: [
  [5, 4, "CCA-I: 50 GB", "Gx", "At session start the PCRF sets a 50 GB threshold and asks to be told when it is reached."],
  [4, 4, "Count usage", "inside PGW", "The PGW counts traffic against that threshold."],
  [4, 5, "CCR-U", "Gx", "50 GB reached. The PGW reports it."],
  [5, 4, "CCA-U: 2 Mbps", "Gx", "The answer carries the new limit, a lower APN-AMBR."],
  [4, 4, "Limit now", "inside PGW", "The PGW slows the session straight away."],
  [4, 3, "Update Bearer", "S5/S8", "The change moves towards the radio side."],
  [3, 2, "Update Bearer", "S11", "The SGW passes it to the MME."],
  [2, 1, "New limit", "S1-MME", "The MME updates the radio side."],
  [1, 0, "New limit", "Uu", "The phone learns the new limit. Same session, same IP address."] ] },
fupb: { t: "Fair usage, design B", s: "The OCS counts and tells the PCRF", n: ["Phone", "SGW", "PGW", "PCRF", "OCS"], st: [
  [2, 3, "CCR-I", "Gx", "The session starts and the PGW asks for policy."],
  [3, 4, "SLR", "Sy", "The PCRF asks the OCS about this customer's counters and subscribes to changes."],
  [4, 3, "SLA: normal", "Sy", "The customer is under the limit."],
  [3, 2, "CCA-I: full speed", "Gx", "Full-speed policy goes to the PGW."],
  [2, 4, "CCR: quota?", "Gy", "The PGW asks for a chunk of data."],
  [4, 2, "CCA: 100 MB", "Gy", "The OCS reserves balance and grants a chunk. This repeats many times.", "OCS down: block or allow, as the business decided."],
  [4, 4, "50 GB reached", "inside OCS", "The balance owner sees the limit crossed. It must keep granting quota.", "If it returns a final unit with terminate, the customer is disconnected."],
  [4, 3, "SNR: limit hit", "Sy", "The OCS tells the PCRF that the counter status changed.", "Sy down: the slowdown never happens."],
  [3, 2, "RAR: 2 Mbps", "Gx", "The PCRF acts first and pushes the lower speed."],
  [2, 2, "Limit now", "inside PGW", "The PGW slows the session straight away."],
  [2, 1, "Update Bearer", "S5/S8", "The change moves on through the SGW and MME towards the radio."],
  [1, 0, "2 Mbps", "to the phone", "The customer is slower, but was never disconnected."] ] },
wifi: { t: "WiFi login with a SIM", s: "RADIUS on one side, Diameter on the other", n: ["Phone", "WiFi AP", "AAA", "HSS"], st: [
  [0, 1, "Join (802.1X)", "WiFi", "Passpoint helps the phone recognise its operator. It starts a secure login."],
  [0, 1, "EAP identity", "EAP", "The phone gives an identity based on the SIM, ideally a temporary one.", "Sending the real IMSI openly is a privacy risk."],
  [1, 2, "Access-Request", "RADIUS", "The WiFi side carries the EAP message to the AAA."],
  [2, 3, "MAR", "SWx", "The AAA asks the HSS for SIM challenge data, over Diameter."],
  [3, 2, "MAA", "SWx", "The HSS returns the challenge data."],
  [2, 1, "Access-Challenge", "RADIUS", "The challenge travels back inside RADIUS."],
  [1, 0, "EAP challenge", "EAP", "The SIM checks the network and works out its answer."],
  [0, 1, "EAP answer", "EAP", "The phone replies."],
  [1, 2, "Access-Request", "RADIUS", "The answer reaches the AAA, which checks it."],
  [2, 1, "Access-Accept", "RADIUS", "Success, with a key for the radio link.", "Access-Reject here means a wrong answer or no WiFi subscription."],
  [1, 0, "Encrypted link", "WiFi", "The phone and access point set up encryption. No password, no portal."] ] },
ftth: { t: "FTTH activation", s: "Plugging in to internet", n: ["Router", "ONT", "OLT", "BNG", "AAA"], st: [
  [1, 2, "Light + serial", "PON", "The ONT finds light and reports its serial number. The OLT checks it against the order.", "No light: a fibre or splitter problem. Wrong serial: the ONT stays blocked. This is a common activation failure."],
  [2, 1, "Ranging", "PON", "The OLT measures the distance and sets a delay so that homes don't talk over each other."],
  [2, 1, "Service profile", "OMCI", "The OLT sets up the ONT: service and VLAN."],
  [0, 3, "PPPoE or DHCP", "Ethernet", "The router asks for a connection.", "Wrong VLAN: this request never reaches the BNG."],
  [3, 4, "Access-Request", "RADIUS", "The BNG asks who this is and what they bought."],
  [4, 3, "Access-Accept", "RADIUS", "The speed profile and address pool come back.", "Reject: the order may not have reached the AAA."],
  [3, 0, "IP address", "Ethernet", "The BNG gives the address and applies the speed."],
  [3, 4, "Accounting-Start", "RADIUS", "Usage recording starts."],
  [4, 3, "CoA (later)", "RADIUS", "To change speed during a session, the AAA pushes a CoA. It does the job of RAR on Gx."] ] }
};

// Break it: [node, area, c = carries on for now / d = drops, already connected, connecting now, what to design]
const BREAK = [
  ["PCRF", "4G", "c", "Data continues, but policy is frozen. The slowdown at the limit may not happen, and new calls can't get a voice bearer.", "Rejected, or allowed on a default policy.", "Default policy on the PGW, two full-size sites, DRA, and a limited return rate."],
  ["HSS", "4G", "c", "They continue, because their profile is already in the MME.", "Nobody new can attach. This spreads everywhere.", "The most protected node in the network: copies at several sites."],
  ["PGW", "4G", "d", "Sessions on it drop, because every packet passed through it.", "They can use another PGW, if the pool has room.", "Several PGWs with spare capacity and spare IP addresses."],
  ["MME", "4G", "c", "Phones moving data can continue for a while. Trouble starts when they go idle or need signalling.", "Handled by other MMEs, if they are pooled.", "MME pool: every eNB can use several MMEs."],
  ["OCS", "4G", "c", "They continue until the current chunk ends. Then the failure setting decides.", "Blocked or allowed, by the same setting.", "A business decision on block or allow, plus a second OCS."],
  ["SGW", "4G", "d", "Sessions on it drop, because it is in the data path.", "The MME can choose another SGW.", "Several SGWs, and restoration procedures that rebuild sessions quickly."],
  ["AAA server", "WiFi and FTTH", "c", "They stay connected, but speed changes by CoA and re-logins fail.", "They can't log in.", "Two AAA sites, with BNG and WiFi controllers pointing to both."],
  ["BNG", "FTTH", "d", "Every home behind it loses internet.", "They can't connect until a standby takes over.", "A standby BNG with session copies for fast takeover."],
  ["OLT", "FTTH", "d", "Every home on it loses service.", "They can't connect.", "Duplicate control cards and uplinks. A whole-OLT failure usually needs a site visit."]
];

// Questions per lesson: [question, right answer, wrong, wrong, wrong, explanation]. Answers are shuffled on screen.
const QUIZ = [
 [ ["Which question does the network answer first when a phone attaches?", "Who are you?", "What speed did you buy?", "Which IP address is free?", "How much balance is left?", "Identity always comes first. Subscription, policy and packets follow."],
   ["Which node gives the phone its IP address in 4G?", "PGW", "MME, during login", "HSS, with the profile", "SGW, with the tunnel", "The PGW takes it from its pool, then asks the PCRF for policy."],
   ["Why does the MME contact the HSS a second time, with ULR?", "To register itself and get the profile", "To fetch a second key for encryption", "To ask the HSS for an IP address", "To report how much data was used", "AIR gets the keys. ULR records the serving MME and brings the profile."],
   ["A phone can send data but receives nothing. Which step is the best suspect?", "Modify Bearer to the SGW", "AIR to the HSS for the keys", "ULR to the HSS for the profile", "The radio Attach Request", "Without it the SGW doesn't know which eNB to send downlink data to."],
   ["What makes SIM authentication mutual?", "The SIM checks the network too", "Both sides send the key K", "The PCRF confirms the result", "It is repeated every hour", "AUTN lets the SIM check that the network is genuine. K never travels."],
   ["What is clearly different in 5G registration?", "A data session is a separate step", "The SIM is no longer checked", "The base station gives the IP", "There is no subscriber database", "A 5G device can register without any PDU session."] ],
 [ ["A cell is full. What decides whether a new bearer gets in?", "ARP", "QCI alone", "APN-AMBR", "The TFT filter", "ARP is about admission. QCI is about treatment after that."],
   ["What does a customer with a 1 Gbps AMBR surely have?", "A ceiling of 1 Gbps", "A minimum of 1 Gbps", "Priority in a full cell", "A guaranteed bearer", "AMBR is a limit. In a busy cell the real speed can be far lower."],
   ["Which bearer carries the voice in a VoLTE call?", "A dedicated bearer, QCI 1", "The internet bearer, QCI 9", "The IMS default, QCI 5", "A second default, QCI 8", "QCI 5 carries the signalling. The voice gets its own guaranteed bearer."],
   ["Why does a customer stay connected when speed drops to 2 Mbps?", "The bearer is modified", "A second bearer takes over", "The phone attaches again fast", "The SGW hides the restart", "Update Bearer changes the limit. The session and IP address stay."],
   ["Where is APN-AMBR mainly enforced?", "At the PGW", "At the HSS", "At the MME", "At the PCRF", "The PCRF decides the value and the PGW applies it. UE-AMBR is applied at the eNB."] ],
 [ ["The PCRF must change a live session now. Which message does it send?", "RAR on Gx", "CCR-U on Gx", "SLR on Sy", "AAR on Rx", "CCR always comes from the PGW. RAR lets the PCRF act first."],
   ["In design B, how does the PCRF learn that 50 GB is reached?", "The OCS tells it over Sy", "The PGW reports it over Gy", "The P-CSCF reports it over Rx", "The HSS updates the profile", "The OCS owns the counter and sends SNR to the PCRF."],
   ["A plan has top-ups and shared family data. Who should count usage?", "The OCS", "The PCRF and OCS together", "The PGW on its own", "The eNB in each cell", "The balance already lives in the OCS. Two counters drift apart."],
   ["What happens to existing sessions when the PCRF goes down?", "They continue with frozen policy", "They drop within a few seconds", "They move to another APN", "They lose their IP address", "The PCRF isn't in the data path, but no policy changes can reach them."],
   ["What does Rx carry?", "A request for call quality", "The voice packets themselves", "The customer's balance", "The usage records for billing", "The P-CSCF asks. The PCRF then orders a bearer over Gx."],
   ["Why is a returning PCRF in danger?", "Retries arrive all together", "Its licence must be renewed", "Phones refuse the old rules", "The HSS deletes its records", "The return rush can be several times the normal peak. Limit it at the DRA."],
   ["Who should decide whether to block or allow when Gy fails?", "The business owner", "The PGW supplier alone", "The engineer on night shift", "The customer's phone", "It trades customer experience against revenue, so it must be agreed before go-live."] ],
 [ ["In SIM-based WiFi login, what does the AAA translate between?", "RADIUS and Diameter", "PPPoE and DHCP", "IPsec and Ethernet", "Gx and Gy", "The WiFi side speaks RADIUS. The HSS side, SWx, is Diameter."],
   ["What decides whether WiFi is trusted?", "The operator's choice", "The strength of its password", "The brand of access point", "Whether it uses 5 GHz", "Trusted or untrusted describes how the operator chooses to treat that network."],
   ["Where does the phone's IPsec tunnel end in WiFi calling?", "At the ePDG", "At the WiFi access point", "At the HSS", "At the BNG", "The ePDG then connects to the PGW over S2b."],
   ["Which message changes an FTTH customer's speed mid-session?", "RADIUS CoA", "Gx RAR", "OMCI ranging", "Sy SNR", "The AAA sends CoA to the BNG. RAR does the same job on Gx."],
   ["What must be checked before accepting an FWA order?", "Spare capacity in that cell", "Only that there is coverage", "The splitter ratio nearby", "The phone model they own", "One home can use what dozens of phones do. Coverage alone isn't enough."],
   ["A GPON port of about 2.5 Gbps is split 64 ways. What does each home get if all are busy?", "About 39 Mbps", "About 390 Mbps", "About 156 Mbps", "About 2.5 Gbps", "2,500 divided by 64 is about 39."] ]
];

const WORDS = `AAA|Authentication, Authorization, Accounting. On Rx it is also the name of a message, AA-Answer.
AIR / AIA|S6a messages: the MME gets SIM challenge data from the HSS.
AMBR|Maximum total speed for non-guaranteed traffic. A ceiling, not a promise.
AMF|5G function for registration and mobility. Takes over part of the MME's job.
APN|Name of the network a phone connects to, such as internet or IMS. DNN in 5G.
ARP|Decides which bearer gets in, or is pushed out, when resources are short.
AUSF|5G function that runs authentication.
BNG|Gateway for fixed broadband: gives the IP and applies speed.
CCR / CCA|Diameter request and answer on Gx and Gy. I = start, U = update, T = end.
CHF|5G charging function. Combines online and offline charging.
CoA|RADIUS message that changes a live session. Like RAR on Gx.
Diameter|Protocol used between 4G core nodes. Runs on TCP or SCTP.
DRA|Diameter routing agent. Steers traffic and keeps a customer on one PCRF.
EAP-AKA / EAP-AKA'|SIM login carried over WiFi. Trusted WiFi into the 4G core uses the AKA' version.
eNB|4G base station. gNB in 5G.
ePDG|Gateway that ends the phone's IPsec tunnel from untrusted WiFi.
FWA|Fixed Wireless Access: home broadband over 4G or 5G.
GBR|Guaranteed bit rate.
Gx|PGW to PCRF: policy.
Gy|PGW to OCS: live credit.
Gz|PGW to offline charging: usage records.
HSS|Subscriber database with SIM keys.
IMSI|Permanent subscription identity on the SIM.
MME|4G control node. Carries no user data.
N3IWF|5G gateway for untrusted WiFi. Successor to the ePDG role.
N7|SMF to PCF. The 5G version of Gx.
N28|PCF to CHF. The 5G version of Sy.
N40|SMF to CHF. Replaces Gy and Gz.
OCS|Online charging system. Holds the balance. Often called the IN.
OLT|Operator end of the fibre.
OMCI|How the OLT configures an ONT.
ONT|Customer end of the fibre.
Passpoint|Lets a phone recognise and join operator WiFi by itself.
PCF|5G policy function. Successor to the PCRF.
PCRF|Decides policy in 4G.
P-CSCF|First IMS node for a phone. Asks for call quality over Rx.
PGW|Gives the IP, enforces policy, exit to the internet.
QCI|Number that sets how packets are treated. 5QI in 5G.
RADIUS|Login and accounting protocol for WiFi and fixed broadband.
RAR / RAA|Lets the PCRF change a live session without being asked.
Rating group|Number that links a policy rule to how it is charged.
Rx|P-CSCF to PCRF: what a call needs.
S6a|MME to HSS.
SGW|Local anchor for user data as the phone moves.
SMF|5G function that manages data sessions.
SNR|Sy message: the OCS tells the PCRF that a counter changed.
SUCI|Encrypted form of the permanent 5G identity.
SWx|AAA to HSS, for WiFi.
Sy|PCRF to OCS: spending limits.
TEID|Tunnel number for a bearer.
TR-069 / TR-369|Remote management of home routers.
TWAG|Gateway for trusted WiFi.
UDM|5G subscriber data function. Successor to part of the HSS.
ULR / ULA|S6a messages: register the MME and get the profile.
UPF|5G user-plane function. Carries the data.`.split("\n").map(x => x.split("|"));

const PHASES = [
  ["Foundation refresh", "4 Jan to 7 Feb 2027", "4G, policy and charging, WiFi, FTTH and FWA", "Explain power-on to first packet without notes"],
  ["5G Core", "8 Feb to 11 Apr 2027", "Service-based core, PCF, slicing, migration", "Defend a 4G-to-5G migration design"],
  ["Charging and BSS", "12 Apr to 13 Jun 2027", "CHF, billing, catalog, order-to-cash, TM Forum", "List every system a new tariff changes, and why"],
  ["Modern OSS", "14 Jun to 18 Jul 2027", "Inventory, orchestration, assurance, activation", "Trace one failed activation end to end"],
  ["Convergence capstone", "19 Jul to 12 Sep 2027", "One customer, one identity, one policy, one bill", "Present the design to a CTO and a product head"]
];
const LAB = ["Install VirtualBox and Wireshark", "Create the VM", "Install Ubuntu with OpenSSH", "Check that the VM sees AVX", "Install MongoDB and Open5GS", "Open the WebUI", "Build UERANSIM", "Add the subscriber", "Connect the simulated phone and ping", "Open the capture and find the SMF asking the PCF"];

// ---------- Phase 2: 5G Core ----------
LESSONS.push(
{ ph: 2, t: "The core becomes a set of services", s: "5G service-based architecture", flow: "disc", parts: [
  { t: "From big boxes to small services",
    scene: "An old restaurant has one cook who takes orders, cooks, bills and washes up. A food court has a separate counter for each job. If the juice counter is busy, you add a second juice counter, not a second restaurant.",
    pic: { h: 235, n: { a: [70, 25, "MME"], b: [70, 95, "HSS"], c: [70, 165, "PCRF"], d: [70, 210, "OCS"], e: [250, 10 + 15, "AMF  +  SMF", "h"], f: [250, 95, "UDM  +  AUSF", "h"], g: [250, 165, "PCF", "h"], h: [250, 210, "CHF", "h"] }, l: [["a", "e"], ["b", "f"], ["c", "g"], ["d", "h"]] },
    body: "<p>5G splits the core into <b>network functions</b>, each with a smaller job:</p><ul><li><b>AMF</b>: registration and movement</li><li><b>SMF</b>: data sessions and IP addresses</li><li><b>UPF</b>: carries the data. The only one in the data path</li><li><b>AUSF</b>: runs authentication. <b>UDM</b>: subscriber data</li><li><b>PCF</b>: policy. <b>CHF</b>: charging</li></ul><p>The MME's job is divided: movement goes to the AMF, sessions go to the SMF. The PGW is divided too: control goes to the SMF, data goes to the UPF.</p>",
    arch: "Smaller functions scale separately. A network of quiet meters needs many registrations but little data: more AMF, hardly any more UPF.",
    note: "AMF moves you, SMF connects you, UPF carries you." },
  { t: "How services find each other",
    scene: "In a new housing society, every plumber and electrician registers with the office: name, skill, phone number, free or busy. Residents don't keep their own lists. They ask the office.",
    pic: { h: 175, n: { s: [60, 130, "SMF"], n: [170, 35, "NRF", "h"], p: [280, 130, "PCF"] }, l: [["p", "n", "I am here"], ["s", "n", "who does policy?"], ["s", "p", "direct request"]] },
    body: "<p>The <b>NRF</b> is the register of all network functions.</p><ol><li>Each function <b>registers</b> when it starts, and sends regular heartbeats</li><li>A function that needs a service <b>asks the NRF</b> who offers it</li><li>It then talks to that function directly</li></ol><p>In 4G you typed peer addresses into each node or used DNS and a DRA. In 5G a new PCF can join and be found without changing every SMF.</p>",
    fail: "NRF down? Functions keep using what they already know, so live sessions continue. New discovery and new functions suffer first.",
    note: "Register, discover, then talk directly." },
  { t: "Same conversation, new language",
    scene: "You used to pay the milkman by cheque. Now you scan and pay by phone. The amount, the payer and the reason are the same. Only the way it travels has changed.",
    pic: { h: 150, n: { g: [45, 40, "PGW"], r: [290, 40, "PCRF"], s: [45, 110, "SMF", "h"], p: [290, 110, "PCF", "h"] }, l: [["g", "r", "Diameter: CCR-I"], ["s", "p", "HTTP/2: create policy"]] },
    body: "<p>Core functions talk with <b>HTTP/2</b> and <b>JSON</b>, like modern web services. Your Gx knowledge maps almost one to one:</p><table><tr><th>4G on Gx</th><th>5G on N7</th></tr><tr><td>CCR-I</td><td>Create policy</td></tr><tr><td>CCR-U</td><td>Update policy</td></tr><tr><td>CCR-T</td><td>Delete policy</td></tr><tr><td>RAR</td><td>Notification from the PCF</td></tr></table><p>Not everything changed. The radio side (N2) and the link to the UPF (N4) use their own protocols, <b>NGAP</b> and <b>PFCP</b>.</p>",
    arch: "Your troubleshooting skill carries over. You read JSON and HTTP status codes in place of AVPs and result codes.",
    note: "Gx logic, web transport." },
  { t: "Why the data path is separate",
    scene: "A grocery app has one head office but keeps small stores in every area, so milk arrives in ten minutes. Nobody needs a head office in every area.",
    pic: { h: 190, n: { s: [170, 30, "SMF, central"], g: [40, 130, "gNB"], e: [150, 130, "UPF, near you", "h"], c: [285, 130, "UPF, central", "h"] }, l: [["s", "e", "N4"], ["s", "c", "N4"], ["g", "e", "N3"]] },
    body: "<p>One central SMF can control many UPFs. Each <b>UPF</b> can sit where its traffic is.</p><p>Light in fibre takes about 5 microseconds per km. So distance alone costs, there and back:</p><table><tr><th>UPF distance</th><th>Round trip</th></tr><tr><td>20 km</td><td>0.2 ms</td></tr><tr><td>200 km</td><td>2 ms</td></tr><tr><td>1,000 km</td><td>10 ms</td></tr></table><p>Radio and routers add more on top.</p>",
    arch: "A near UPF helps only if the application is near too. Edge UPF with a server 1,000 km away gains nothing.",
    note: "Centralise control. Place data where it is needed." },
  { t: "Failing without forgetting",
    scene: "In a good dosa place the waiter writes each order on a slip and pins it to a common board. If he goes home sick, another waiter reads the board and nobody has to order again.",
    pic: { h: 170, n: { a: [80, 35, "SMF copy 1"], b: [260, 35, "SMF copy 2", "h"], d: [170, 130, "Shared session store"] }, l: [["a", "d", "writes"], ["d", "b", "reads"]] },
    body: "<p>In many 5G cores the functions run as software copies on servers, often in containers. Session data is kept in a <b>shared store</b> rather than only inside one copy.</p><p>This is called <b>stateless</b> design. The state still exists. It just isn't trapped in the copy that failed.</p><p>AMFs are also grouped in an <b>AMF set</b>, so another member can take over a phone.</p>",
    arch: "The shared store is now the critical part. Ask every supplier where the state lives, how it is copied between sites, and what happens when the store itself fails.",
    note: "Stateless means the state lives elsewhere, not nowhere." },
  { t: "Who may ask whom",
    scene: "At a big office, the reception desk gives you a pass that opens one floor until 5 pm. The guard on that floor checks the pass, not your face or your story.",
    pic: { h: 165, n: { s: [55, 125, "SMF"], n: [170, 35, "NRF", "h"], p: [285, 125, "UDM"] }, l: [["s", "n", "token please"], ["s", "p", "request + token"]] },
    body: "<p>Web-style interfaces need web-style security:</p><ul><li><b>TLS</b> protects traffic between functions</li><li><b>OAuth 2.0 tokens</b>, issued by the NRF, say which service may be used</li><li>The <b>SCP</b> can sit in the middle and route requests, a role you know from the DRA</li><li>The <b>SEPP</b> guards the border between operators for roaming</li></ul>",
    arch: "A core built on common web technology is easier to integrate and more familiar to attackers. Plan certificates, token lifetimes and API monitoring from day one.",
    note: "NRF issues the pass. The service checks it." }
]},
{ ph: 2, t: "Joining a 5G network", s: "Registration and identity", flow: "reg5", parts: [
  { t: "Joining is not the same as using data",
    scene: "You can enter a club with your membership and just sit in the lobby. Booking the badminton court is a separate request at a separate desk.",
    pic: { h: 175, n: { p: [45, 90, "Phone"], a: [170, 35, "1  Registration, AMF", "h"], s: [170, 145, "2  Data session, SMF"] }, l: [["p", "a"], ["p", "s"]] },
    body: "<p>A 4G attach normally builds a data connection too. 5G separates them:</p><ol><li><b>Registration</b> with the AMF: who you are, where you are, what you may use</li><li><b>PDU session</b> with the SMF: only when data is needed</li></ol><p>A device can stay registered with no session, or have several sessions to different networks.</p>",
    arch: "This suits sensors that wake once a day. But most phones still open a session straight away, so size the SMF for that.",
    note: "Register first. Connect when needed." },
  { t: "Hiding who you are",
    scene: "At a clinic, the receptionist used to shout your full name across the waiting room. Now you hold a sealed slip that only the doctor's desk can open.",
    pic: { h: 110, n: { p: [50, 60, "Phone: SUCI"], a: [180, 60, "AMF"], u: [290, 60, "UDM opens it", "h"] }, l: [["p", "a", "sealed"], ["a", "u", "sealed"]] },
    body: "<table><tr><th>Name</th><th>What it is</th></tr><tr><td><b>SUPI</b></td><td>The permanent identity. Usually the IMSI</td></tr><tr><td><b>SUCI</b></td><td>The SUPI, encrypted with the home operator's public key</td></tr><tr><td><b>5G-GUTI</b></td><td>A temporary name used after registration</td></tr></table><p>Only the home network can open a SUCI. This is aimed at fake base stations that collect IMSIs.</p>",
    fail: "Protection depends on the SIM and operator settings. With the null scheme the SUCI isn't really encrypted. Ask whether the feature is switched on.",
    note: "SUPI is the name. SUCI is the sealed envelope." },
  { t: "The home network has the last word",
    scene: "A bank branch in another city checks your signature, but the payment goes through only after your home branch also confirms it.",
    pic: { h: 110, n: { p: [40, 60, "SIM"], a: [128, 60, "AMF"], s: [218, 60, "AUSF", "h"], u: [305, 60, "UDM"] }, l: [["p", "a", "RES*"], ["a", "s", "confirm"], ["s", "u", "result"]] },
    body: "<p><b>5G-AKA</b> is the 4G challenge with one important addition:</p><ol><li>The UDM creates the challenge from the SIM key</li><li>The AMF passes it to the phone and checks a <b>hash</b> of the answer</li><li>The <b>AUSF, in the home network,</b> checks the real answer too</li></ol><p>So a visited operator can't simply claim that your customer is roaming there. The home network has seen the proof.</p><p>5G also allows <b>EAP-AKA'</b>, the same family you know from WiFi.</p>",
    note: "Two checks: a hash in the serving network, the real answer at home." },
  { t: "What you receive when you are in",
    scene: "After check-in at a resort you get a wristband with a number instead of your name, a list of pools you may use, and a rule: if you move to another block, tell us.",
    pic: { h: 200, n: { a: [70, 100, "AMF", "h"], g: [235, 30, "Temporary name"], s: [235, 100, "Allowed slices"], r: [235, 170, "Registration area"] }, l: [["a", "g"], ["a", "s"], ["a", "r"]] },
    body: "<p><b>Registration Accept</b> brings:</p><ul><li>A temporary identity, the <b>5G-GUTI</b></li><li>The <b>allowed slices</b> for this area</li><li>A <b>registration area</b>. The phone reports again when it leaves it, and also periodically</li></ul><p>Before that, the AMF registered itself in the UDM and fetched the profile. That is the same idea as <b>ULR</b> on S6a.</p>",
    arch: "A large registration area means fewer updates but more paging to find an idle phone. A small one means the opposite. It is a classic tuning trade-off.",
    note: "New name, allowed slices, home area." }
]},
{ ph: 2, t: "Sessions and policy in 5G", s: "PDU session, PCF, QoS flows", flow: "pdu5", parts: [
  { t: "Building a data session",
    scene: "You ask the travel desk for a car. The desk picks a company, the company checks your entitlement, chooses a driver, and finally the driver is told your exact pickup point.",
    pic: { h: 190, n: { a: [50, 40, "AMF"], s: [160, 40, "SMF", "h"], p: [285, 40, "PCF"], g: [50, 145, "gNB"], u: [160, 145, "UPF", "h"], d: [285, 145, "Internet"] }, l: [["a", "s", "N11"], ["s", "p", "N7"], ["s", "u", "N4"], ["a", "g", "N2"], ["g", "u", "N3"], ["u", "d", "N6"]] },
    body: "<ol><li>The phone asks for a session, naming a <b>DNN</b> (the APN of 5G) and a slice</li><li>The AMF chooses an <b>SMF</b> and passes the request on</li><li>The SMF checks the subscription in the UDM</li><li>The SMF asks the <b>PCF</b> for policy over <b>N7</b></li><li>The SMF chooses a <b>UPF</b> and programs it over <b>N4</b></li><li>The gNB is set up through the AMF</li><li>Last, the UPF is told which gNB to use</li></ol><p>Step 7 is the same idea as <b>Modify Bearer</b> in 4G: downlink waits for it.</p>",
    note: "AMF forwards, SMF builds, UPF carries." },
  { t: "The PCF does more than the PCRF",
    scene: "The old society manager only set rules for the gym. The new one also decides which gate you may use, which areas you can visit, and gives your family a printed guide on which door is for what.",
    pic: { h: 200, n: { p: [70, 100, "PCF", "h"], a: [240, 30, "AMF: access rules"], s: [240, 100, "SMF: session rules"], u: [240, 170, "Phone: app routing"] }, l: [["p", "a"], ["p", "s"], ["p", "u"]] },
    body: "<ul><li><b>Session policy</b> to the SMF over N7. This is your PCRF job</li><li><b>Access and mobility policy</b> to the AMF over N15, such as area restrictions</li><li><b>URSP</b> rules delivered to the phone: which app should use which slice and DNN</li></ul><p>The PCF also learns about spending limits from the <b>CHF</b> over <b>N28</b>, just like Sy.</p>",
    arch: "URSP depends on phone and operating system support. Check real devices before you promise a slice per application.",
    note: "One policy brain: session, access and phone." },
  { t: "QoS flows inside one tunnel",
    scene: "A courier company used to send a separate van for each class of parcel. Now one van goes, and each parcel carries a coloured sticker that says how to handle it.",
    pic: { h: 170, n: { u: [45, 85, "UPF"], a: [170, 25, "flow 1: voice", "h"], b: [170, 85, "flow 2: signalling"], c: [170, 145, "flow 3: video call"], g: [300, 85, "gNB"] }, l: [["u", "a"], ["u", "b"], ["u", "c"], ["a", "g"], ["b", "g"], ["c", "g"]] },
    body: "<p>A <b>QoS flow</b> is the 5G version of a bearer. The sticker is the <b>QFI</b>, a number on each packet.</p><table><tr><th>4G</th><th>5G</th></tr><tr><td>Bearer</td><td>QoS flow</td></tr><tr><td>QCI</td><td>5QI</td></tr><tr><td>One core tunnel per bearer</td><td>One per session</td></tr><tr><td>APN-AMBR</td><td>Session-AMBR</td></tr></table><p>5QI 1 is still voice. ARP still decides who gets in.</p><p>Internet and IMS are separate sessions, so each has its own tunnel.</p>",
    note: "One tunnel per session, many stickers." },
  { t: "One charging function",
    scene: "A shop kept two books: one for customers who pay before, one for those who pay later. The new software uses one screen, and the payment type is just a setting.",
    pic: { h: 170, n: { s: [55, 85, "SMF"], c: [175, 85, "CHF", "h"], b: [285, 30, "Balance"], r: [285, 140, "Billing"] }, l: [["s", "c", "N40"], ["c", "b"], ["c", "r"]] },
    body: "<p>In 4G, live credit went over <b>Gy</b> and records over <b>Gz</b>. In 5G the SMF talks to one <b>CHF</b> over <b>N40</b>.</p><p>The same exchange can reserve quota and collect usage for the bill. Your Gy thinking stays: reserve, use, report, ask again.</p>",
    arch: "Converged charging is a technical merge. Whether prepaid and postpaid products are also merged is a BSS project, often bigger than the core upgrade.",
    note: "Gy and Gz meet in N40." },
  { t: "Fair usage, the 5G way",
    scene: "The same family rule applies in the new house: when the pocket money is finished, the one with the wallet tells the one who sets the rules, and the shopkeeper is informed.",
    pic: { h: 190, n: { c: [285, 40, "CHF counts", "h"], p: [70, 40, "PCF decides"], s: [70, 145, "SMF"], u: [200, 145, "UPF enforces", "h"] }, l: [["c", "p", "N28"], ["p", "s", "N7 notify"], ["s", "u", "N4"]] },
    body: "<ol><li>The CHF sees 50 GB reached</li><li>It notifies the PCF over <b>N28</b></li><li>The PCF notifies the SMF over <b>N7</b> with a Session-AMBR of 2 Mbps</li><li>The SMF updates the UPF over <b>N4</b>, and the gNB and phone through the AMF</li></ol><p>This is <b>design B</b> from lesson 3 with new names. The session and IP address stay.</p>",
    fail: "The old trap is still here: if the CHF stops granting quota at 50 GB, the customer is cut off rather than slowed.",
    note: "Sy became N28. RAR became a notification." }
]},
{ ph: 2, t: "Slices and the road from 4G", s: "Slicing, NSA, SA, migration", flow: "fallback", parts: [
  { t: "What a slice really is",
    scene: "One big ground hosts a wedding, a cricket match and a school fair. Same land, same electricity, but each has its own entry, its own staff and its own promise about noise.",
    pic: { h: 190, n: { r: [60, 95, "Same radio"], a: [225, 30, "Phones: SMF, UPF"], b: [225, 95, "Factory: SMF, UPF", "h"], c: [225, 160, "Meters: SMF, UPF"] }, l: [["r", "a"], ["r", "b"], ["r", "c"]] },
    body: "<p>A <b>network slice</b> is a logical network with its own behaviour, running on shared infrastructure.</p><p>Its label is the <b>S-NSSAI</b>, made of:</p><ul><li><b>SST</b>, the type: 1 broadband, 2 low latency, 3 massive IoT</li><li><b>SD</b>, optional: tells two slices of the same type apart</li></ul><p>Some functions can be shared between slices, such as the AMF. Others are often separate, such as the SMF and UPF. The <b>NSSF</b> helps choose.</p>",
    note: "One infrastructure, separate promises." },
  { t: "Selling a slice",
    scene: "Anyone can say VIP service. The caterer who gets paid for it has written down what VIP means, checks it during the event, and knows what to refund if it fails.",
    pic: { h: 235, n: { a: [170, 25, "Product in the catalog"], b: [170, 85, "Order and feasibility check"], c: [170, 145, "Create across radio, core, transport", "h"], d: [170, 205, "Measure and bill"] }, l: [["a", "b"], ["b", "c"], ["c", "d"]] },
    body: "<p>Building a slice is the easier half. To sell it you need:</p><ul><li><b>Catalog</b>: a product with clear limits, area and price</li><li><b>Feasibility</b>: is there radio capacity at the customer's site?</li><li><b>Orchestration</b>: set up radio, transport and core together</li><li><b>Assurance</b>: measure this slice, not the average network</li><li><b>Charging</b>: by slice, quality or site, not only GB</li></ul>",
    arch: "Ask first: could a separate APN with good QoS do this? If yes, that is cheaper. Use a slice when isolation or a contract needs it.",
    note: "No measurement, no SLA. No SLA, no slice product." },
  { t: "NSA and SA",
    scene: "One shop puts a new glass front on the old building. Another builds a new shop from the foundation. From the street both look new.",
    pic: { h: 190, n: { a: [70, 40, "NSA: 5G radio"], b: [70, 140, "4G radio leads"], c: [205, 90, "4G core"], d: [290, 40, "SA: gNB", "h"], e: [290, 140, "5G core", "h"] }, l: [["a", "c"], ["b", "c"], ["d", "e"]] },
    body: "<table><tr><th></th><th>NSA</th><th>SA</th></tr><tr><td>Core</td><td>4G EPC</td><td>5G core</td></tr><tr><td>Control</td><td>4G radio leads</td><td>5G on its own</td></tr><tr><td>Gives</td><td>More speed, quickly</td><td>Slicing, edge, new services</td></tr><tr><td>Cost</td><td>Lower at first</td><td>New core and new integration</td></tr></table><p>So a phone can show 5G while everything in the core is still 4G, including your PCRF and Gx.</p>",
    arch: "NSA is a speed upgrade. SA is a business platform. Don't fund SA on speed alone.",
    note: "NSA: new radio, old core. SA: both new." },
  { t: "Living with both cores",
    scene: "A family moves house over several months. For that time one person keeps keys to both homes, so nobody is ever locked out and letters reach the right place.",
    pic: { h: 215, n: { m: [70, 35, "MME"], a: [270, 35, "AMF", "h"], c: [170, 105, "SMF + PGW control", "h"], u: [170, 180, "UPF + PGW data", "h"] }, l: [["m", "a", "N26"], ["m", "c"], ["a", "c"], ["c", "u"]] },
    body: "<p>4G and 5G run side by side for years. <b>Combined functions</b> make it smooth:</p><ul><li>SMF with PGW control, and UPF with PGW data: the <b>IP address survives</b> a move between 4G and 5G</li><li>PCF with PCRF, and UDM with HSS: one policy and one subscriber record</li><li><b>N26</b> links AMF and MME, so the move is quick</li></ul>",
    fail: "Two separate policy or subscriber systems drift apart. The customer gets one speed on 4G and another on 5G.",
    note: "Combine the anchor and the IP survives the move." },
  { t: "What about voice?",
    scene: "The new house has no kitchen yet. When it is dinner time, everyone walks to the old house, eats, and comes back. It works, but you notice the walk.",
    pic: { h: 170, n: { p: [50, 85, "Call starts"], v: [220, 30, "VoNR: stay on 5G", "h"], e: [220, 140, "EPS fallback: go to 4G"] }, l: [["p", "v"], ["p", "e"]] },
    body: "<p>5G has no old-style voice. All calls use IMS:</p><ul><li><b>VoNR</b>: the call stays on 5G. Needs good 5G coverage and tuning</li><li><b>EPS fallback</b>: the phone moves to 4G for the call and uses VoLTE. Common in early SA networks</li></ul><p>With fallback, set-up takes a little longer, and data runs on 4G during the call.</p>",
    arch: "An SA launch still depends on VoLTE, N26 and 4G coverage. Voice belongs on the first page of the plan, not in the appendix.",
    note: "VoNR stays. EPS fallback walks to 4G." },
  { t: "A migration you can defend",
    scene: "Nobody replaces a railway bridge by closing the line for a year. They build beside it, move one track at a time, and keep the old one until the new one has carried a full monsoon.",
    pic: { h: 235, n: { a: [170, 25, "1  Combine data and policy"], b: [170, 85, "2  Launch 5G core, friendly users"], c: [170, 145, "3  Move FWA and enterprise", "h"], d: [170, 205, "4  Move the mass market"] }, l: [["a", "b"], ["b", "c"], ["c", "d"]] },
    body: "<ol><li><b>Prepare</b>: one subscriber record and one policy system for 4G and 5G</li><li><b>Prove</b>: a small group, real phones, voice tested first</li><li><b>Earn</b>: move customers who gain most. FWA is a good candidate, because the operator controls the router</li><li><b>Scale</b>: the mass market by device model and region, with a way back at each step</li></ol><p>4G stays for older phones, roaming and coverage.</p>",
    arch: "For each step write down: who benefits, what could break, how you go back, and which number tells you to stop. That page is what convinces a CTO.",
    note: "Build beside, move in steps, keep a way back." }
]}
);

Object.assign(FLOWS, {
disc: { t: "How an SMF finds a PCF", s: "Register, discover, talk", n: ["SMF", "NRF", "PCF", "UDM"], st: [
  [2, 1, "Register", "HTTP/2", "The PCF starts and tells the NRF what it offers, where it is and how busy it is."],
  [3, 1, "Register", "HTTP/2", "The UDM does the same. Every function registers itself."],
  [2, 1, "Heartbeat", "HTTP/2", "The PCF repeats that it is alive.", "Heartbeats stop: the NRF marks it as unavailable, so others stop choosing it."],
  [0, 1, "Who does policy?", "HTTP/2", "The SMF needs session policy and asks the NRF."],
  [1, 0, "List of PCFs", "HTTP/2", "The NRF answers with suitable PCFs. The SMF remembers the answer for a while.", "NRF down: the SMF can use its remembered list, but it can't learn about anything new."],
  [0, 1, "Token please", "OAuth 2.0", "The SMF asks for permission to use that service."],
  [1, 0, "Access token", "OAuth 2.0", "The token says who may use which service, and until when."],
  [0, 2, "Create policy", "N7", "The SMF contacts the PCF directly and shows the token. This is the old CCR-I."],
  [2, 0, "Policy rules", "N7", "The rules come back in JSON. This is the old CCA-I."] ] },
reg5: { t: "5G registration", s: "Joining, with a sealed identity", n: ["Phone", "gNB", "AMF", "AUSF", "UDM", "PCF"], st: [
  [0, 1, "Registration", "radio", "The phone asks to join. On first contact it sends the SUCI, its sealed identity."],
  [1, 2, "Registration", "N2", "The gNB picks an AMF and forwards the request."],
  [2, 3, "Authenticate", "N12", "The AMF asks the home network's AUSF to authenticate this phone."],
  [3, 4, "Get challenge", "N13", "The AUSF asks the UDM for a challenge."],
  [4, 4, "Open the SUCI", "inside UDM", "The home network unseals the identity and builds a challenge from the SIM key.", "Unknown customer or wrong key settings: registration fails here."],
  [4, 3, "Challenge", "N13", "The challenge and the expected answer go to the AUSF."],
  [3, 2, "Challenge", "N12", "The AUSF keeps the real expected answer. The AMF gets only a hash of it."],
  [2, 0, "RAND + AUTN", "NAS", "The SIM checks that the network is genuine."],
  [0, 2, "RES*", "NAS", "The phone answers. The AMF checks the hash."],
  [2, 3, "Confirm RES*", "N12", "The AUSF checks the real answer. The home network has the last word.", "Mismatch: rejected, even if the visited network was satisfied."],
  [2, 0, "Security on", "NAS", "Encryption and integrity protection start."],
  [2, 4, "I serve this phone", "N8", "The AMF registers itself and fetches the profile. This is the old ULR."],
  [2, 5, "Access policy", "N15", "The AMF can ask the PCF for access and mobility rules."],
  [2, 0, "Accept", "NAS", "The phone gets a temporary name, its allowed slices and its registration area. It has no data session yet."] ] },
pdu5: { t: "5G data session", s: "PDU session set-up", n: ["Phone", "gNB", "AMF", "SMF", "PCF", "CHF", "UPF"], st: [
  [0, 2, "Session request", "NAS", "The phone names a DNN and a slice."],
  [2, 3, "Create session", "N11", "The AMF chooses an SMF, usually with help from the NRF.", "Wrong DNN or slice: refused about here."],
  [3, 3, "Check profile", "with UDM", "The SMF reads the session part of the subscription from the UDM, over N10."],
  [3, 4, "Create policy", "N7", "How should this session be treated? This is the old CCR-I."],
  [4, 3, "Rules + QoS", "N7", "The PCF answers with rules, 5QI and Session-AMBR.", "PCF down: reject, or use local policy if the SMF is set up for it."],
  [3, 5, "Quota request", "N40", "For online charging the SMF asks for quota, now or at first traffic."],
  [5, 3, "Quota", "N40", "The CHF grants a chunk, as the OCS did on Gy."],
  [3, 6, "Program session", "N4", "The SMF tells the UPF what to detect, forward, limit and count."],
  [6, 3, "Ready", "N4", "The UPF confirms and gives its tunnel address."],
  [3, 2, "Session details", "N11", "Everything for the gNB and the phone, including the IP address."],
  [2, 1, "Set up radio", "N2", "The gNB receives the QoS flows and the UPF's tunnel address."],
  [1, 0, "Accept", "radio", "The phone has its session. Uplink can start."],
  [1, 2, "gNB tunnel", "N2", "The gNB returns its own tunnel address."],
  [2, 3, "gNB tunnel", "N11", "The AMF passes it on."],
  [3, 6, "Update path", "N4", "The UPF learns where to send downlink data. Same idea as Modify Bearer in 4G.", "Missing: the phone sends but doesn't receive."] ] },
fallback: { t: "EPS fallback call", s: "A 5G phone moves to 4G for voice", n: ["Phone", "gNB", "AMF", "MME", "SMF+PGW", "IMS"], st: [
  [0, 5, "INVITE", "SIP", "The phone is on 5G and starts a call through IMS."],
  [5, 4, "Need voice", "via the PCF", "IMS asks for call quality. The PCF turns this into a rule."],
  [4, 2, "Add voice flow", "N11", "The network tries to add a flow with 5QI 1."],
  [2, 1, "Add voice flow", "N2", "The request reaches the gNB."],
  [1, 2, "Fallback", "N2", "This gNB isn't set up for voice. It answers that fallback is in progress."],
  [1, 0, "Go to 4G", "radio", "The phone is sent to a 4G cell.", "Weak 4G coverage here: the call fails, even with perfect 5G."],
  [0, 3, "I am here now", "NAS", "The phone reports to the MME through a 4G site, which isn't drawn."],
  [3, 2, "Send context", "N26", "The MME asks the AMF for the phone's details.", "No N26: the move is slower."],
  [2, 3, "Context", "N26", "Identity, security and session details arrive."],
  [3, 4, "Move session", "S11 and S5", "The combined SMF and PGW stays the anchor, so the IP address is kept."],
  [4, 3, "Voice bearer", "S5 and S11", "The voice request is repeated on 4G as a dedicated bearer, QCI 1."],
  [3, 0, "Voice bearer", "through 4G", "The call continues as normal VoLTE. Afterwards the phone can return to 5G."] ] }
});

BREAK.push(
  ["UPF", "5G", "d", "Sessions on it drop, because it carries the data.", "The SMF can choose another UPF.", "Several UPFs with spare capacity, and an SMF that detects the loss quickly over N4."],
  ["NRF", "5G", "c", "They continue. Functions keep using the partners they already know.", "They mostly work from remembered lists, until those expire or something new is needed.", "At least two NRFs, and sensible times for remembered answers."],
  ["PCF", "5G", "c", "Data continues, but policy is frozen, exactly as with the PCRF.", "Rejected, or allowed on local policy in the SMF.", "Local policy in the SMF, two full-size sites, and a limited return rate."],
  ["SMF", "5G", "c", "The UPF can keep forwarding for a while, but nothing can be changed, and quota can't be renewed.", "Phones can register, but can't open sessions on that SMF.", "Several SMFs with session data in a shared store. Check how the UPF behaves when it loses its SMF."]
);

QUIZ.push(
 [ ["Which 5G function carries the customer's data?", "UPF", "SMF", "AMF", "PCF", "Everything else in the core is control. Only the UPF sits in the data path."],
   ["What does the NRF do?", "Keeps a register of functions", "Forwards all customer traffic", "Stores the SIM keys safely", "Decides the speed of a session", "Functions register with it, then ask it who offers a service."],
   ["What replaces RAR when the PCF must change a live session?", "A notification to the SMF", "A new registration by the phone", "A Diameter message over N4", "A restart of the PDU session", "The PCF notifies the SMF over N7. The purpose is the same as RAR."],
   ["A UPF is 200 km away. How much round-trip time does the fibre distance add?", "About 2 ms", "About 20 ms", "About 0.2 ms", "About 200 ms", "5 microseconds per km, times 200 km, times two directions, is 2 ms."],
   ["What does stateless mean for an SMF?", "State is kept outside the copy", "It has no session data at all", "It can never fail in service", "It restarts after each session", "The data lives in a shared store, so another copy can continue."],
   ["Who issues the token that lets one function use another's service?", "The NRF", "The UPF nearby", "The phone's SIM", "The gNB", "The NRF issues OAuth 2.0 tokens. The service checks them."] ],
 [ ["A 5G device is registered but has no data session. Is that normal?", "Yes, they are separate steps", "No, registration has failed", "Only when it is roaming", "Only when the UPF is down", "Registration is with the AMF. A PDU session is a separate request to the SMF."],
   ["What is a SUCI?", "The permanent identity, sealed", "A temporary name from the AMF", "The key stored on the SIM", "A label for a network slice", "It is the SUPI encrypted for the home network. The temporary name is the 5G-GUTI."],
   ["Who makes the final authentication check in 5G-AKA?", "The AUSF in the home network", "The gNB that the phone is using", "The AMF in the visited network", "The PCF, using its policy rules", "The AMF checks a hash. The AUSF checks the real answer."],
   ["When the AMF registers itself in the UDM, which 4G message does that resemble?", "ULR", "AIR", "CCR-I", "RAR", "ULR told the HSS which MME serves the phone and brought back the profile."],
   ["What does a very large registration area increase?", "Paging to find idle phones", "Updates from moving phones", "The number of SIM checks", "The speed of each session", "Fewer updates, but the network must search a wider area for an idle phone."] ],
 [ ["Which function chooses and programs the UPF?", "SMF", "AMF", "PCF", "UDM", "The SMF controls the UPF over N4."],
   ["Which 4G step does the final N4 update resemble?", "Modify Bearer", "Attach Request", "AIR to the HSS", "Rx request", "Both tell the user plane which base station should receive downlink data."],
   ["How does the PCF learn that a spending limit is reached?", "From the CHF over N28", "From the UPF over N4", "From the gNB over N2", "From the UDM over N8", "N28 does the job that Sy did in 4G."],
   ["What marks packets of different quality inside one 5G tunnel?", "The QFI", "The SUCI", "The DNN", "The TEID", "One tunnel per session carries many QoS flows, each with its own QFI."],
   ["What do URSP rules tell the phone?", "Which slice an app should use", "How much balance is left", "Which SIM key to use next", "When to restart its radio", "They come from the PCF and link applications to slices and DNNs."],
   ["Which two 4G charging interfaces come together in N40?", "Gy and Gz", "Gx and Rx", "S6a and Sy", "Gx and Gy", "Live credit and usage records both go to the CHF."] ],
 [ ["A phone on an NSA network shows 5G. Which core is it using?", "The 4G core", "The 5G core", "Both at once", "No core at all", "NSA adds 5G radio to the 4G EPC. Policy is still PCRF and Gx."],
   ["What keeps the IP address when a phone moves between 4G and 5G?", "A combined SMF and PGW", "A separate PCF for each core", "The same gNB for both", "A new PDU session each time", "The anchor stays the same, so the address does too."],
   ["Which part of the S-NSSAI gives the slice type?", "SST", "SD", "QFI", "DNN", "SST is the type, such as 1 for broadband. SD separates slices of the same type."],
   ["What is needed before a slice can be sold with a guarantee?", "Measurement of that slice", "A new SIM for every user", "Removal of the 4G network", "A dedicated tower per slice", "You can't promise or refund what you don't measure."],
   ["What happens in EPS fallback?", "The phone moves to 4G for the call", "The call is changed to a text message", "The 5G core restarts its voice service", "The phone calls through a WiFi network", "The call then runs as VoLTE, so 4G coverage still matters."],
   ["Why is FWA a good early candidate for a 5G core?", "The operator controls the router", "It uses almost no radio capacity", "It doesn't need any policy", "It works without a SIM card", "One known device model is far easier to test than thousands of phone types."] ]
);

WORDS.push(...`5G-GUTI|Temporary identity a phone uses after registering in 5G.
5QI|Number that sets how a 5G QoS flow is treated. Like QCI.
DNN|Name of the data network in 5G. Like APN.
EPS fallback|A 5G phone moves to 4G for a voice call.
gNB|5G base station.
N2|gNB to AMF: control.
N3|gNB to UPF: customer data.
N4|SMF to UPF: programs the data path. Uses PFCP.
N6|UPF to the internet or another data network.
N26|AMF to MME: helps a phone move between 5G and 4G.
NRF|Register where 5G functions announce themselves and find each other.
NSA|5G radio added to a 4G core.
NSSF|Helps choose the right slice.
PDU session|A data connection in 5G.
QFI|Marks which QoS flow a packet belongs to.
SA|5G radio with a 5G core.
SCP|Routes requests between 5G functions. A role similar to the DRA.
SEPP|Protects the border between operators' 5G cores.
Slice|A logical network with its own promises on shared infrastructure.
S-NSSAI|Label of a slice: a type (SST) and an optional detail (SD).
SUPI|Permanent 5G identity. Usually the IMSI.
URSP|Rules that tell a phone which slice and DNN an app should use.
VoNR|Voice calls that stay on 5G.`.split("\n").map(x => x.split("|")));
WORDS.sort((a, b) => a[0].localeCompare(b[0], "en"));

// Phase 3: charging and BSS
LESSONS.push(
{ ph: 3, t: "Where the rupee lives", s: "Rating, balances, CHF", flow: "recharge", parts: [
  { t: "Usage, price, bill",
    scene: "At a sweet shop, the weighing scale knows the weight. The price board knows the price. The khata knows who owes how much. The scale has no idea whose sweets they are.",
    pic: { h: 235, n: { a: [170, 25, "Network: how much was used"], b: [170, 85, "Rating: what it costs", "h"], c: [170, 145, "Balance: can they pay now"], d: [170, 205, "Billing: what they owe"] }, l: [["a", "b"], ["b", "c"], ["c", "d"]] },
    body: "<p>Money questions in telecom become easy when you split them into four jobs:</p><ul><li><b>Network</b>: the SMF and UPF, or the PGW, count seconds and bytes</li><li><b>Rating</b>: turns that usage into a price</li><li><b>Balance</b>: checks and reserves money or data while the service runs</li><li><b>Billing</b>: collects everything for the month, adds rent and tax, and asks for payment</li></ul><p>You already know the first line well. This phase is about the other three.</p>",
    arch: "When someone says the bill is wrong, ask which of the four is wrong. A counting error, a price error and an invoice error go to three different teams.",
    note: "Count, price, check, bill. Four jobs, four owners." },
  { t: "Rating: the auto meter",
    scene: "An auto meter knows the minimum fare, the rate per kilometre and the extra charge at night. The same trip costs more at midnight, because the rule changed, not the road.",
    pic: { h: 190, n: { a: [80, 30, "What was used"], b: [80, 95, "When and where"], c: [80, 160, "Which plan"], r: [215, 95, "Rating", "h"], p: [300, 95, "Price"] }, l: [["a", "r"], ["b", "r"], ["c", "r"], ["r", "p"]] },
    body: "<p>The rating function takes facts and returns a price:</p><table><tr><th>Fact</th><th>Example</th></tr><tr><td>Rating group</td><td>Normal data, or a free app</td></tr><tr><td>Time</td><td>Free from midnight to 6 am</td></tr><tr><td>Place</td><td>Home network or roaming</td></tr><tr><td>Plan</td><td>Family plan, or pay per use</td></tr></table><p>The network must <b>separate</b> the traffic first. If a free app isn't detected as its own rating group, rating can't make it free.</p>",
    fail: "A free app eats the main balance? Check detection and the rating group in the network before you blame the price table.",
    note: "Rating can only price what the network tells apart." },
  { t: "One customer, many pockets",
    scene: "In your bag you have cash, a canteen coupon book and a gift card that expires on Sunday. At the counter you use the gift card first, because it dies first.",
    pic: { h: 215, n: { u: [60, 105, "Usage"], a: [225, 30, "1  Bonus 1 GB, ends today", "h"], b: [225, 105, "2  Plan 50 GB, ends 30th"], c: [225, 180, "3  Main balance, rupees"] }, l: [["u", "a"], ["u", "b"], ["u", "c"]] },
    body: "<p>A customer rarely has one balance. There are pockets for data, minutes and money, each with its own expiry.</p><ul><li><b>Order of use</b> is a product decision. Earliest expiry first is common and feels fair</li><li>A quota grant is a <b>reservation</b>, not yet spent</li></ul><p>Example: 1 GB is left and two family phones each hold a grant of 100 MB. Only <b>800 MB</b> can still be granted to others, although nothing may have been used.</p>",
    arch: "Write the order of use in the product description, not only in the system. Most balance complaints are about this order.",
    note: "Available is what is left minus what is reserved." },
  { t: "CHF: one door for charging",
    scene: "The old office had one window for cash and another for monthly accounts, and they argued at month end. The new office has a single window that handles both.",
    pic: { h: 190, n: { s: [55, 45, "SMF"], p: [55, 145, "PCF"], c: [190, 95, "CHF", "h"], b: [295, 95, "Billing"] }, l: [["s", "c", "N40"], ["p", "c", "N28"], ["c", "b"]] },
    body: "<p>In 5G the <b>CHF</b> takes over from two older systems, the OCS (live credit) and the OFCS (records for later).</p><table><tr><th>4G</th><th>5G</th></tr><tr><td>Gy, credit</td><td rowspan='2'>N40, one conversation</td></tr><tr><td>Gz, records</td></tr><tr><td>Sy, spending limits</td><td>N28</td></tr></table><p>On N40 the SMF uses three requests: <b>Create</b>, <b>Update</b> and <b>Release</b>. They feel like CCR-I, CCR-U and CCR-T. The CHF can also start: <b>Notify</b> asks the SMF to come back and check again, like RAR. It can also tell the SMF to end the charging session.</p><p>Behind the CHF sit rating and balance management.</p>",
    note: "Create, Update, Release, and Notify from the CHF side." },
  { t: "A recharge in the middle of a video",
    scene: "The canteen card is empty, so you get only water. A friend adds money at the counter. You don't leave and queue again: the next plate simply arrives.",
    pic: { h: 295, n: { a: [170, 25, "Recharge system"], b: [170, 85, "CHF: new balance", "h"], c: [170, 148, "PCF: new decision"], d: [170, 211, "SMF"], e: [170, 274, "UPF: full speed"] }, l: [["a", "b"], ["b", "c", "N28"], ["c", "d", "N7"], ["d", "e", "N4"]] },
    body: "<p>The customer used all data and now runs at 64 kbps. They buy 10 GB. For full speed without a restart:</p><ol><li>The recharge system adds the pack in the CHF</li><li>The CHF tells the PCF that the limit status changed</li><li>The PCF makes a new decision and sends it to the SMF</li><li>The SMF tells the UPF to raise the speed</li></ol><p>Each arrow is a promise between teams. The customer sees only one thing: I paid, so is it fast now?</p>",
    fail: "Paid, but still slow until the phone restarts? The balance is fine. The chain after the CHF is broken: N28, N7 or N4.",
    note: "Money changes first. Speed changes only if the news travels." },
  { t: "Never add the same money twice",
    scene: "You press the lift button three times because you're in a hurry. The lift still comes once. It understands that this is the same request.",
    pic: { h: 170, n: { r: [65, 85, "Recharge"], c: [205, 85, "CHF", "h"], o: [270, 30, "Add once"], x: [270, 142, "Same ID: skip"] }, l: [["r", "c", "ID 7781"], ["c", "o"], ["c", "x"]] },
    body: "<p>The recharge system sends add 10 GB and hears nothing back. Was it added or not? It must try again, or a paying customer gets nothing.</p><p>So every request carries a <b>unique ID</b>. If the CHF has already seen that ID, it answers success and adds nothing. This is called <b>idempotent</b>: doing it twice has the effect of doing it once.</p><p>The same rule protects orders, payments and refunds.</p>",
    arch: "Ask every supplier: what happens if I send you the same request twice? If they need time to think, you've found next year's incident.",
    note: "Retry safely: same ID, one effect." }
]},
{ ph: 3, t: "From usage to a paid bill", s: "Records, bill run, collections", flow: "bill", parts: [
  { t: "Pay first, pay later, or both",
    scene: "One family buys a milk packet each morning. Another takes milk all month and settles the khata on the 1st. The milk is the same. The difference is who carries the risk.",
    pic: { h: 190, n: { a: [80, 35, "Prepaid"], b: [80, 95, "Hybrid"], c: [80, 155, "Postpaid"], x: [240, 35, "Customer pays first"], y: [240, 95, "Bill with a hard limit", "h"], z: [240, 155, "Operator trusts first"] }, l: [["a", "x"], ["b", "y"], ["c", "z"]] },
    body: "<table><tr><th></th><th>Prepaid</th><th>Postpaid</th></tr><tr><td>Money</td><td>Before use</td><td>After use</td></tr><tr><td>Risk</td><td>Customer</td><td>Operator</td></tr><tr><td>At the limit</td><td>Stop or slow down</td><td>Credit limit, then act</td></tr><tr><td>Document</td><td>Receipt</td><td>Invoice</td></tr></table><p><b>Hybrid</b> mixes them: a monthly bill for the plan, and prepaid balance for extras.</p><p>Many operators now check postpaid use live as well, so a customer never gets a shocking bill.</p>",
    arch: "Don't build two separate worlds. One charging system can serve both, with a different rule for what happens at the limit.",
    note: "Prepaid and postpaid differ in risk, not in network." },
  { t: "Mediation: the sorting office",
    scene: "Letters arrive at the post office from every village: some torn, some without a PIN code, some posted twice. The sorting office cleans this up, so the postman gets one neat bag.",
    pic: { h: 215, n: { a: [70, 30, "4G records"], b: [70, 105, "5G records"], c: [70, 180, "Partner files"], m: [200, 105, "Mediation", "h"], d: [298, 105, "Billing"] }, l: [["a", "m"], ["b", "m"], ["c", "m"], ["m", "d"]] },
    body: "<p>Usage is written in <b>CDRs</b>, charging data records. <b>Mediation</b> stands between the network and billing:</p><ol><li><b>Collect</b> files and check that none is missing</li><li><b>Validate</b> and set aside bad records</li><li><b>Remove duplicates</b></li><li><b>Join</b> partial records of one long session</li><li><b>Convert</b> to the format each system needs</li></ol><p>With a CHF, records can arrive already rated. Mediation gets smaller, but it stays for older systems, partners and reports.</p>",
    fail: "A gap in the file numbers means lost usage. If nobody watches the gaps, nobody notices the lost money.",
    note: "Collect, check, remove doubles, join, convert." },
  { t: "What the bill run adds up",
    scene: "A restaurant bill isn't only the food. There's a cover charge, a discount from your coupon, and tax at the end. Change the order of these lines and the total changes.",
    pic: { h: 250, n: { a: [170, 25, "Rent for the month"], b: [170, 80, "+ usage outside the plan"], c: [170, 135, "- discounts"], d: [170, 190, "+ tax"] , e: [170, 232, "= amount to pay", "x"] }, l: [["a", "b"], ["b", "c"], ["c", "d"]] },
    body: "<p>Someone joins a 600 rupee plan on the 11th of a 30-day month. They have it for 20 days:</p><table><tr><td>Rent: 600 x 20 / 30</td><td>400</td></tr><tr><td>Tax at 18%</td><td>72</td></tr><tr><td><b>To pay</b></td><td><b>472</b></td></tr></table><p>Charging only part of the month is <b>proration</b>. Now imagine they change plan twice, pause for a week and get a discount. That is why billing is hard: not the sums, but the dates.</p>",
    arch: "For every new plan, write three sample bills by hand: a normal month, joining mid-month, and changing plan mid-month. Agree on them before anyone builds.",
    note: "Rent, usage, discount, tax. The dates are the hard part." },
  { t: "Bill cycles and the test run",
    scene: "A ration shop doesn't call the whole city on the 1st. Each street gets its own day, so the queue stays short and a mistake in one street doesn't reach the others.",
    pic: { h: 235, n: { a: [170, 25, "Close the period"], b: [170, 85, "Calculate"], c: [170, 145, "Check samples and totals", "h"], d: [170, 205, "Send the bills"] }, l: [["a", "b"], ["b", "c"], ["c", "d"]] },
    body: "<p>Customers are split into <b>bill cycles</b>, for example the 1st, 8th, 15th and 22nd. This spreads the load on systems, call centre and payments.</p><p>Before sending, a good team compares:</p><ul><li>Total amount against last month</li><li>Number of bills against number of customers</li><li>Unusual ones: zero, negative, or ten times normal</li></ul><p>A wrong bill is cheap to fix before sending. Afterwards it needs a correction, an apology and often a refund.</p>",
    fail: "Usage that arrives after the period closed goes on the next bill. Tell customers, or it looks like a mistake.",
    note: "Calculate, check, then send. Never skip the middle." },
  { t: "When someone doesn't pay",
    scene: "The housing society doesn't cut the water on the first day. First a notice, then a call, then a meeting. And before any step, someone checks whether the cheque already came.",
    pic: { h: 250, n: { a: [170, 25, "Reminder"], b: [170, 85, "Limit the service"], c: [170, 145, "Suspend"], d: [170, 205, "End the contract"], p: [295, 115, "Paid", "h"] }, l: [["a", "b"], ["b", "c"], ["c", "d"], ["b", "p"], ["c", "p"]] },
    body: "<p>Following up unpaid bills is called <b>collections</b>, or <b>dunning</b>. Good design includes:</p><ul><li>Steps by customer type. A hospital isn't treated like a new SIM</li><li>A check for payments and open disputes before each step</li><li>A payment page that still works while the service is limited</li><li><b>Fast return</b>: paid means restored within minutes</li></ul><p>Rules on notice and on what must stay open, such as emergency calls, come from the regulator.</p>",
    arch: "Suspending is an order like any other. It goes from billing through order management to the network, and it needs a way back.",
    note: "Check the payment first. Restore as fast as you suspend." },
  { t: "Revenue assurance: finding the leak",
    scene: "The shopkeeper compares three numbers each night: what left the shelf, what the till says, and what is in the cash box. If they differ, something leaks.",
    pic: { h: 190, n: { a: [70, 35, "Network used"], b: [70, 95, "System charged"], c: [70, 155, "Bank received"], x: [245, 65, "Not charged?", "h"], y: [245, 125, "Not collected?", "h"] }, l: [["a", "x"], ["b", "x"], ["b", "y"], ["c", "y"]] },
    body: "<p><b>Revenue assurance</b> compares systems that should agree:</p><ul><li>Customers active in the network, but not in billing: <b>free service</b></li><li>Customers billed, but not active: <b>complaints and refunds</b></li><li>Usage counted by the network against usage charged</li><li>Amount billed against amount received</li></ul><p>Small shares matter. If 1 crore records arrive each day and 0.5% are lost, that is 50,000 records a day.</p>",
    arch: "Design these comparisons with the product, not after the first loss. Every new plan needs one line: how will we know it's charged correctly?",
    note: "Compare what was used, charged and paid." }
]},
{ ph: 3, t: "From a click to a connection", s: "Catalog, order, activation", flow: "order", parts: [
  { t: "The menu, the dish, the stove",
    scene: "The menu says Special Thali, 250 rupees. The kitchen sees dal, rice, sabzi and roti. Behind that are gas, pans and a cook. The guest orders the first, and never sees the third.",
    pic: { h: 190, n: { a: [170, 30, "Product: Home Fibre 200", "h"], b: [170, 95, "Service: internet access"], c: [170, 160, "Resource: port, ONT, IP"] }, l: [["a", "b"], ["b", "c"]] },
    body: "<p>A <b>catalog</b> describes what you sell, in three layers:</p><ul><li><b>Product</b>: what the customer buys, with price and terms</li><li><b>Service</b>: what must work, such as internet access or voice</li><li><b>Resource</b>: what it uses, such as an OLT port, a SIM or an IP address</li></ul><p>Marketing changes products every month. Services change slowly. If the layers are mixed, each new price needs a network project.</p>",
    arch: "Test for a good catalog: can marketing launch a Diwali offer with a new price and no change in the network systems?",
    note: "Product is sold, service works, resource is used." },
  { t: "Can we, how much, yes",
    scene: "A good tailor measures you before taking money. A bad one takes the money, then finds there isn't enough cloth.",
    pic: { h: 235, n: { a: [170, 25, "Is it possible here?", "h"], b: [170, 85, "What can this customer have?"], c: [170, 145, "Choose and price"], d: [170, 205, "Order"] }, l: [["a", "b"], ["b", "c"], ["c", "d"]] },
    body: "<p>Before an order comes a set of checks:</p><ol><li><b>Service qualification</b>: is there a free fibre port, or room in the cell for FWA?</li><li><b>Offer eligibility</b>: is this plan open to this customer?</li><li><b>CPQ</b>, configure, price, quote: options, discounts and approval. Mostly for business customers</li></ol><p>The <b>CRM</b> holds the customer: who they are, what they asked and what was promised.</p>",
    fail: "Sold but not possible is the most expensive error in the chain. The customer waits, then leaves, then tells others.",
    note: "Measure first, sell second." },
  { t: "One order becomes many",
    scene: "You tell the wedding planner one thing: 300 guests on the 12th. By evening there are orders for the tent, the food, the flowers and the band. You will never see most of them.",
    pic: { h: 250, n: { o: [170, 28, "Family: fibre + 2 SIMs", "h"], a: [65, 100, "Fibre"], b: [170, 100, "SIM 1"], c: [275, 100, "SIM 2"], d: [65, 165, "Port, ONT"], e: [222, 165, "UDM, number"], f: [170, 228, "One charging account"] }, l: [["o", "a"], ["o", "b"], ["o", "c"], ["a", "d"], ["b", "e"], ["c", "e"], ["d", "f"], ["e", "f"]] },
    body: "<p>Splitting a customer's order into service orders, and those into resource orders, is called <b>decomposition</b>. The catalog holds the recipe.</p><p><b>Order management</b> keeps the whole picture: what is done, what waits, what failed. The customer should see one simple status, not nine internal ones.</p>",
    arch: "Decide what may arrive separately. If the SIMs are ready today and fibre next week, should the customer wait for both? That is a product decision, so ask early.",
    note: "One order outside, many orders inside." },
  { t: "The right sequence, and the way back",
    scene: "You can't paint before the plaster is dry. And if the wall falls down, someone has to cancel the painter too.",
    pic: { h: 250, n: { a: [100, 28, "Reserve port"], b: [100, 92, "Create account"], c: [100, 156, "Configure"], d: [100, 220, "Start billing"], x: [265, 156, "Failed", "h"], y: [265, 60, "Undo or resume"] }, l: [["a", "b"], ["b", "c"], ["c", "d"], ["c", "x"], ["x", "y"]] },
    body: "<p>Some steps depend on others. Create the charging account <b>before</b> the first session, or the first session finds no balance.</p><p>An order that stops in the middle is called <b>fallout</b>. Every step needs an answer to three questions:</p><ul><li>Can it be tried again safely?</li><li>Can it be undone?</li><li>After which step is there no way back?</li></ul>",
    arch: "Ask for the fallout rate before you ask for new features. An order system that handles 95% well and hides the other 5% is a call centre problem.",
    note: "Retry, undo, or resume. Never leave it half done." },
  { t: "Three lists that must agree",
    scene: "A library has a list of members with their books, a list of what each shelf should hold, and the shelf itself. When they disagree, somebody goes home without a book.",
    pic: { h: 235, n: { a: [170, 28, "Product inventory: what they bought"], b: [170, 92, "Service inventory: what is running"], c: [170, 156, "Resource inventory: what it uses"], d: [170, 215, "The real network", "h"] }, l: [["a", "b"], ["b", "c"], ["c", "d"]] },
    body: "<ul><li><b>Product inventory</b>: this customer has Home Fibre 200 since March</li><li><b>Service inventory</b>: internet access is active, 200 Mbps</li><li><b>Resource inventory</b>: OLT 4, port 7, this ONT serial, this VLAN</li></ul><p>When a customer calls, the agent needs all three linked: from the person, to the service, to the port. Without the link, every fault starts with a search.</p>",
    fail: "Changes made by hand in the network never reach the lists. After a year the lists describe a network that no longer exists.",
    note: "Bought, running, used. Linked, and compared with reality." },
  { t: "When does the bill start?",
    scene: "You join a gym on the 1st, but it opens on the 10th. If they charge from the 1st, you'll argue with them before your first exercise.",
    pic: { h: 170, n: { a: [55, 45, "Ordered"], b: [170, 45, "Working", "h"], c: [285, 45, "Billed"], d: [170, 130, "Tested by us or used by them"] }, l: [["a", "b"], ["b", "c"], ["d", "b"]] },
    body: "<p>Billing should start when the service <b>works</b>, not when it was ordered. So the message <b>service active</b> from the network side starts the bill.</p><p>This whole chain, from order to money received, is called <b>order-to-cash</b>. Two numbers show its health:</p><ul><li>Time from order to working service</li><li>Share of orders that go through without a human touching them</li></ul>",
    arch: "If activation says done too early, billing starts for a dead line. Define active as a test that passed, not a command that was sent.",
    note: "Working starts the bill. A sent command isn't working." }
]},
{ ph: 3, t: "Designing with the whole map", s: "TM Forum, partners, new tariffs", flow: "unpaid", parts: [
  { t: "Front office, back office, network",
    scene: "In a restaurant, waiters face the guests and the kitchen faces the stove. Trouble starts at the small window between them, where orders are passed.",
    pic: { h: 250, n: { a: [170, 25, "Customer: app, shop, call centre"], b: [170, 88, "BSS: sell, charge, bill", "h"], c: [170, 156, "OSS: build, watch, repair", "h"], d: [170, 220, "Network"] }, l: [["a", "b"], ["b", "c", "orders"], ["c", "d"]] },
    body: "<p><b>BSS</b> handles the customer and the money: CRM, catalog, orders, charging, billing.</p><p><b>OSS</b> handles the network's work: inventory, activation, monitoring, repair.</p><p>The hard problems sit between them. A customer order becomes a service order, and the answer must come back. Charging is special: it is a BSS job, but the network waits for its answer in real time.</p>",
    arch: "Your background covers the network edge of this map: AAA, PCRF, charging links. Few people can explain both sides of that window. That is your strength as an architect.",
    note: "BSS sells and charges. OSS builds and repairs. Watch the window between." },
  { t: "TM Forum in four words",
    scene: "Trains from different builders run on the same track because someone fixed the width once. Nobody discusses it again at every station.",
    pic: { h: 225, n: { a: [90, 40, "eTOM"], b: [250, 40, "SID"], c: [90, 160, "Open APIs"], d: [250, 160, "ODA", "h"], e: [90, 80, "the activities", "x"], f: [250, 80, "the shared words", "x"], g: [90, 200, "the doors", "x"], h: [250, 200, "the building plan", "x"] }, l: [] },
    body: "<p><b>TM Forum</b> is the industry group for this area, as 3GPP is for the mobile network. Four of its results matter to you:</p><ul><li><b>eTOM</b>: a map of the activities an operator does, such as order handling</li><li><b>SID</b>: agreed names for things, so that customer or product means the same everywhere</li><li><b>Open APIs</b>: standard REST interfaces between systems</li><li><b>ODA</b>: an architecture of replaceable components that use those APIs</li></ul><p>You don't need to memorise them. Use them as a checklist, and as a shared language with suppliers.</p>",
    note: "Activities, words, doors, building plan." },
  { t: "The APIs you'll meet first",
    scene: "Two sockets have the same shape. That doesn't promise the same voltage. A wise person checks the label before plugging in.",
    pic: { h: 235, n: { a: [170, 25, "620  Product catalog"], b: [170, 85, "622  Product order", "h"], c: [170, 145, "641  Service order"], d: [170, 205, "638  Service inventory"] }, l: [["a", "b"], ["b", "c"], ["c", "d"]] },
    body: "<table><tr><th>API</th><th>Question it answers</th></tr><tr><td>TMF620</td><td>What do we sell?</td></tr><tr><td>TMF679, TMF645</td><td>Can they have it? Can we build it?</td></tr><tr><td>TMF622</td><td>Please deliver this product</td></tr><tr><td>TMF641</td><td>Please set up this service</td></tr><tr><td>TMF637, 638, 639</td><td>What exists? Product, service, resource</td></tr><tr><td>TMF654</td><td>Prepaid balance and top-up</td></tr><tr><td>TMF678</td><td>Show the customer's bill</td></tr></table><p>The standard fixes the shape. Which optional fields and which status values are used still has to be agreed.</p>",
    arch: "In a tender, don't accept supports TMF622. Ask for the version, the fields used, and a live test with your real product.",
    note: "Same shape isn't the same meaning. Test with your own product." },
  { t: "Partners who use your network",
    scene: "The biscuits carry the supermarket's name but come from a big factory. Some shops only print the label. Others bring their own recipe.",
    pic: { h: 190, n: { a: [85, 35, "Reseller"], b: [85, 95, "Light MVNO"], c: [85, 155, "Full MVNO", "h"], x: [235, 35, "Brand and shops"], y: [235, 95, "+ own plans and bills"], z: [235, 155, "+ own core and SIMs"] }, l: [["a", "x"], ["b", "y"], ["c", "z"]] },
    body: "<p>An <b>MVNO</b> sells mobile service without its own radio network. The more it owns, the more freedom and cost it has. The exact names and lines differ by country.</p><p>Money now flows twice:</p><ul><li><b>Retail</b>: the MVNO charges its customers</li><li><b>Wholesale</b>: the host operator charges the MVNO, often at volume prices</li></ul><p><b>Roaming</b> works in a similar way: the visited network records usage and sends it to the home operator for settlement, traditionally in <b>TAP</b> files.</p>",
    arch: "Keep partners apart in every system: their customers, prices, reports and data access. Adding that separation later is far harder than starting with it.",
    note: "Two bills for one usage: retail and wholesale." },
  { t: "A new tariff: who must change?",
    scene: "The chef says it's only one new dish. Then someone must print the menu, buy the fish, teach the waiters, set the price in the till and think about allergies.",
    pic: { h: 250, n: { t: [170, 28, "Free video on weekends", "h"], a: [70, 105, "Catalog, app"], b: [170, 105, "CHF"], c: [275, 105, "PCF, UPF"], d: [70, 185, "Bill, tax"], e: [170, 185, "Care"], f: [275, 185, "Assurance"] }, l: [["t", "a"], ["t", "b"], ["t", "c"], ["a", "d"], ["b", "e"], ["c", "f"]] },
    body: "<p>Idea: <b>video is free on weekends</b>. Walk through the map:</p><table><tr><th>System</th><th>Change</th></tr><tr><td>Catalog, app</td><td>New offer, clear terms</td></tr><tr><td>UPF, SMF, PCF</td><td>Detect video, own rating group</td></tr><tr><td>CHF</td><td>Zero price from Saturday 00:00 to Sunday 24:00</td></tr><tr><td>Billing</td><td>How it appears on the bill</td></tr><tr><td>Care</td><td>Answers for: why was this video charged?</td></tr><tr><td>Revenue assurance</td><td>Check that only video is free</td></tr></table><p>Also ask what happens to a video that runs past midnight on Sunday. And check that local net neutrality rules allow it at all.</p>",
    arch: "This table is the job. An architect who brings it to the first meeting saves months. Try it with any advertisement you see on the street.",
    note: "Walk the map: catalog, network, charging, bill, care, check." },
  { t: "One owner for every fact",
    scene: "Two cousins each keep a guest list for the same wedding. Both are careful. On the day, forty people have no chair.",
    pic: { h: 250, n: { a: [80, 28, "Customer"], b: [80, 78, "Offer"], c: [80, 128, "Balance"], d: [80, 178, "Running service"], e: [80, 228, "Invoice"], v: [255, 28, "CRM", "h"], w: [255, 78, "Catalog", "h"], x: [255, 128, "CHF", "h"], y: [255, 178, "Service inventory", "h"], z: [255, 228, "Billing", "h"] }, l: [["a", "v"], ["b", "w"], ["c", "x"], ["d", "y"], ["e", "z"]] },
    body: "<p>Every important fact needs <b>one owner</b>. Others may keep a copy, but they ask the owner or listen for changes. They never edit their copy.</p><p>This rule solves most convergence problems: who is the customer, which plan do they have, how much is left?</p><p>When you replace a system, move ownership <b>one fact at a time</b>, and compare old and new before you switch.</p>",
    arch: "First question in any BSS project: who owns this fact today? If two teams raise their hands, start there.",
    note: "One fact, one owner, many readers." }
]});

Object.assign(FLOWS, {
recharge: { t: "A recharge brings back full speed", s: "From payment to packets, without a restart", n: ["App", "Recharge", "CHF", "PCF", "SMF", "UPF"], st: [
  [0, 1, "Buy 10 GB", "HTTPS", "The customer is slowed to 64 kbps and buys a pack in the app."],
  [1, 1, "Take payment", "Payment gateway", "The recharge system collects the money first.", "Money is taken but no answer arrives. Check the payment status before asking the customer to pay again."],
  [1, 2, "Add 10 GB", "Balance API", "The request carries a unique ID. The CHF side adds the pack and confirms.", "No answer, so it is sent again. With the same ID the pack is still added only once."],
  [2, 2, "Limit cleared", "Inside the CHF", "The spending limit status changes from reached to not reached."],
  [2, 3, "Status changed", "N28", "The PCF had subscribed to this limit, so the CHF notifies it. In 4G this was Sy.", "The PCF never hears about it: the balance is right, but the customer stays slow."],
  [3, 3, "New decision", "Inside the PCF", "The slow-speed rule no longer applies. The PCF chooses the full-speed rule."],
  [3, 4, "New policy", "N7", "The PCF sends the new rule to the SMF without being asked. In 4G this was RAR on Gx."],
  [4, 5, "Raise the speed", "N4", "The SMF changes the limit in the UPF. If the session's maximum speed changes, the gNB and phone are told too.", "The UPF refuses the change: every system above shows full speed, but packets are still slow."],
  [5, 0, "Full speed", "User plane", "The video sharpens. The session was never restarted."]
]},
bill: { t: "One month becomes one bill", s: "Postpaid, from usage to payment", n: ["SMF", "CHF", "Mediation", "Billing", "Customer", "Bank"], st: [
  [0, 1, "Usage report", "N40", "The SMF reports what was used in the session."],
  [1, 1, "Rate and record", "Inside the CHF", "The CHF prices the usage and writes a charging record, a CDR."],
  [1, 2, "CDR files", "File transfer", "Records leave in numbered files.", "One file number is missing. Usage is lost unless someone watches for gaps."],
  [2, 2, "Check and clean", "Inside mediation", "Bad records are set aside, duplicates removed, partial records joined.", "Duplicates slip through, so customers are charged twice for the same usage."],
  [2, 3, "Clean usage", "Usage feed", "Billing receives usage in the format it needs."],
  [3, 3, "Close the period", "Bill run", "On the cycle date the month is closed. Later usage goes on the next bill."],
  [3, 3, "Add rent and tax", "Bill run", "Rent, extra usage, discounts and tax are combined. Part months are prorated."],
  [3, 3, "Check samples", "Quality check", "Totals and unusual bills are checked before anything is sent.", "Nobody checks, and a wrong discount reaches every customer in the cycle."],
  [3, 4, "Send the bill", "Email or app", "The customer sees one amount and one date."],
  [4, 5, "Pay", "UPI or card", "The customer pays with the bill number as reference."],
  [5, 3, "Payment received", "Bank file or API", "The payment is matched to the customer and the bill is closed.", "The payment has no usable reference. A customer who has paid gets a reminder."]
]},
order: { t: "Fibre order to first bill", s: "One click, six systems", n: ["App", "Order", "Service", "Network", "Charging", "Billing"], st: [
  [0, 1, "Can I get it?", "TMF679", "The customer enters the address and asks for available offers."],
  [1, 2, "Check address", "TMF645", "The service side checks for coverage and a free port.", "Inventory says a port is free when it isn't. The order is accepted and fails on the day of the visit."],
  [2, 1, "Yes, possible", "TMF645", "A port is available at this address."],
  [1, 0, "Offer and price", "TMF679", "The customer sees only offers that can really be delivered."],
  [0, 1, "Order it", "TMF622", "This is the product order. The promise starts now."],
  [1, 4, "Create account", "Charging API", "The account and data limit are ready before the first session."],
  [1, 2, "Service order", "TMF641", "Order management splits the product into services and asks for internet access at 200 Mbps."],
  [2, 3, "Configure", "Network API", "The ONT, the OLT port and the speed profile are set up.", "It stops halfway: the port is taken, but the profile is missing. Undo or resume, never leave it."],
  [3, 2, "Test passed", "Network API", "The line is up and a test confirms the speed."],
  [2, 1, "Service active", "TMF641", "The service order is completed. This message is worth money.", "It is lost: the customer enjoys fibre, and no bill ever starts."],
  [1, 5, "Start billing", "Billing API", "The bill starts today, from the working service."],
  [1, 0, "Welcome", "TMF622", "The order is shown as complete, with the first bill date."]
]},
unpaid: { t: "Unpaid bill: suspend and restore", s: "Billing reaches the network, and comes back", n: ["Customer", "Billing", "Order", "Service", "UDM", "AMF"], st: [
  [1, 0, "Reminder", "SMS or email", "The due date has passed. The first step is always a message."],
  [1, 1, "Check payments", "Inside billing", "After the notice period, billing looks for payments and open disputes.", "A payment is waiting unmatched, so a customer who has paid is suspended."],
  [1, 2, "Suspend", "TMF622", "Suspending is an order, so it is tracked like any other."],
  [2, 3, "Bar service", "TMF641", "Order management asks the service side to bar this customer."],
  [3, 4, "Set barring", "Provisioning", "The bar is written in the subscriber record. In 4G this was the HSS."],
  [4, 5, "Profile changed", "N8", "The UDM notifies the AMF that serves the phone.", "The AMF isn't told: sessions already running continue, although the SMF can refuse new ones."],
  [5, 0, "Service limited", "N1", "The AMF ends the running data sessions, and new ones are refused. Emergency calls follow local rules."],
  [0, 1, "Pay", "UPI or card", "The customer pays over WiFi, on another phone or in a shop. With a full bar, this phone has no mobile data."],
  [1, 2, "Restore", "TMF622", "The payment is matched, and a restore order starts at once."],
  [2, 3, "Lift the bar", "TMF641", "The same path is used in the other direction.", "It waits in a nightly batch. The customer has paid, and stays cut off until morning."],
  [3, 4, "Clear barring", "Provisioning", "The subscriber record allows service again."],
  [4, 5, "Profile restored", "N8", "The AMF learns this, or reads it when the phone registers again."],
  [5, 0, "Service is back", "N1", "Minutes after paying, the customer is online."]
]}});

BREAK.push(
["CHF", "5G charging", "c", "They use the quota they already hold. When it runs out, the SMF follows its failure rule: continue for a limited time, or stop.", "New sessions can't get quota. They are allowed or refused by the same failure rule.", "A second CHF that can carry the full load, a failure rule approved by the business, and usage kept for charging later."],
["Order management", "BSS", "c", "Nothing changes. Their service doesn't depend on it from day to day.", "New orders, plan changes, suspensions and restores all wait in the queue. Someone who has just paid may stay suspended.", "A durable queue, steps that can be repeated safely, and restores handled before new orders."],
["Mediation", "BSS", "c", "Nothing changes for them. Records pile up behind the scenes.", "They connect normally. The risk is money: if the network side runs out of space, records are lost.", "Several days of storage at the source, alarms on file age and gaps, and a tested catch-up run."]);

QUIZ.push([
["A free app uses up the main balance. Where do you look first?", "Traffic detection and the rating group", "The date on which the bill was last closed", "The number of SIMs on the account", "The tax rule in the billing system", "Rating can only make traffic free if the network reports it separately."],
["1 GB is left, and two phones hold grants of 100 MB each. How much can still be granted?", "800 MB", "1 GB", "900 MB", "200 MB", "Grants are reserved, even if they aren't used yet."],
["Which two older systems does the CHF take over from?", "OCS and OFCS", "PCRF and HSS", "MME and SGW", "CRM and billing", "Live credit and offline records come together."],
["The recharge worked, but the customer is still slow. The balance is right. What is most likely?", "The news didn't reach the PCF or UPF", "The bank has not yet confirmed the payment", "The phone needs a new SIM profile", "The recharge was added two times", "After the CHF the chain is N28, N7 and N4."],
["Why does every recharge request carry a unique ID?", "So a repeat has no extra effect", "So the customer can choose a plan", "So the PCF can find the right rule", "So the UPF can count data faster", "This is idempotency: retry safely."]
], [
["What is the main difference between prepaid and postpaid?", "Who carries the payment risk", "Which radio network is used", "How the phone is authenticated", "Whether usage is counted at all", "The network can be exactly the same."],
["What does mediation do with a record that arrives twice?", "Keeps one and removes the other", "Sends both on, so billing can choose", "Returns both of them to the phone", "Halves the price of each record", "Otherwise the customer pays twice."],
["A 900 rupee plan starts on the 21st of a 30-day month. What is the rent before tax?", "300", "600", "270", "900", "The 21st to the 30th is 10 days: 900 x 10 / 30."],
["Why are customers split into bill cycles?", "To spread load and limit mistakes", "To charge a different tax each week", "To give every city its own price", "To avoid keeping usage records", "It also spreads calls and payments."],
["What must be checked just before suspending someone?", "Payments and open disputes", "The signal strength at home", "The age of the customer's phone", "The number of bills sent so far", "Suspending someone who has paid is the worst mistake here."],
["Active in the network, but missing in billing. What is this?", "Revenue leakage", "A dunning step", "A prorated bill", "Order decomposition", "They get service for free until someone compares the lists."]
], [
["Home Fibre 200 at 799 rupees. Which catalog layer is this?", "Product", "Service", "Resource", "Inventory", "It has a name, a price and terms. That is what the customer buys."],
["What is order decomposition?", "Splitting one order into smaller ones", "Cancelling an order that is too old", "Joining the bills of a whole family", "Removing duplicate usage records", "The catalog holds the recipe."],
["Why create the charging account before activating the line?", "The first session needs a balance", "The OLT can't start without a bill", "The customer must pay the tax first", "The ONT stores the account number", "Without it, the first session may be refused."],
["What should start the bill?", "A confirmed working service", "The moment the order is placed", "The first visit to the website", "The command sent to the network", "A sent command isn't proof that it works."],
["What is fallout?", "An order that stops partway", "A bill that isn't paid on time", "A customer who changes operator", "A file that arrives out of order", "Each step needs a retry, an undo or a resume."],
["Which list says that this customer uses OLT 4, port 7?", "Resource inventory", "Product inventory", "Product catalog", "Customer record in the CRM", "Ports, serials and VLANs are resources."]
], [
["Which of these is an OSS job?", "Network inventory", "Monthly invoice", "Customer quote", "Price of a plan", "OSS builds, watches and repairs. The others are BSS."],
["Which TM Forum result gives shared names for things like customer and product?", "SID", "eTOM", "ODA", "TMF622", "eTOM maps activities. SID defines the words."],
["Which API carries a customer's product order?", "TMF622", "TMF620", "TMF641", "TMF678", "620 is the catalog, 641 the service order, 678 the bill."],
["A supplier says they support TMF622. What do you ask next?", "Which version and fields, with a live test", "Whether they also support the Gx interface", "How many towers they have installed", "Nothing, because a standard is enough", "The standard fixes the shape. Meaning still has to be agreed."],
["A full MVNO, compared with a reseller, usually has...", "its own core and SIMs", "its own radio towers in every city", "no customers of its own", "no need for a host network", "It still uses the host operator's radio."],
["The catalog and billing both let staff change a plan's price. What is wrong?", "The price has two owners", "The price is stored too safely", "Billing should own every fact", "The catalog can't hold prices", "One fact, one owner. Others read or listen."]
]);

WORDS.push(...`BSS|Systems for the customer and the money: CRM, catalog, orders, charging, billing.
OSS|Systems that build, watch and repair the network.
CDR|Charging data record. One piece of recorded usage.
Mediation|Collects, checks and converts usage records before billing.
Rating|Turning usage into a price.
Proration|Charging only part of a month.
Dunning|Following up unpaid bills, step by step. Also called collections.
eTOM|TM Forum's map of the activities an operator does.
SID|TM Forum's agreed names for things such as customer, product and service.
ODA|TM Forum's architecture of replaceable components.
CPQ|Configure, price, quote. Used mostly for business sales.
MVNO|Sells mobile service on another operator's radio network.
TAP|File format used between operators to settle roaming usage.
OFCS|Offline charging system in 4G. Collects records for a later bill.
Decomposition|Splitting a customer order into service and resource orders.
Fallout|An order that stops partway and needs help.
Idempotent|Sent twice, done once.
Revenue assurance|Comparing used, charged and paid to find lost money.
TMF622|Product order API.
TMF641|Service order API.`.split("\n").map(x => x.split("|")));
WORDS.sort((a, b) => a[0].localeCompare(b[0], "en"));

// Phase 4: modern OSS
LESSONS.push(
{ ph: 4, t: "Knowing and changing the network", s: "Inventory, orchestration, activation", flow: "plug", parts: [
  { t: "Three maps of one building",
    scene: "A building has a drawing of walls and pipes, a wiring plan that shows which switch feeds which room, and a list of tenants. A plumber, an electrician and the owner each need a different one.",
    pic: { h: 190, n: { a: [170, 30, "Service: internet for flat 12", "h"], b: [170, 95, "Logical: VLAN, IP, speed profile"], c: [170, 160, "Physical: OLT, card, port, fibre"] }, l: [["a", "b"], ["b", "c"]] },
    body: "<p>In lesson 11, resource inventory was one list. Inside the OSS it has two layers:</p><ul><li><b>Physical</b>: things you can touch. Sites, racks, cards, ports, fibres, splitters</li><li><b>Logical</b>: things you configure. VLANs, IP addresses, profiles, tunnels</li></ul><p>On top sits the <b>service</b>, which uses both. One fibre can carry many logical links, and one logical link can cross many fibres.</p>",
    arch: "When buying an inventory system, ask to see one customer's path from service to fibre on one screen. Many can store all layers but can't join them.",
    note: "Physical you touch, logical you configure, service you sell." },
  { t: "From a cut fibre to a name",
    scene: "A water pipe bursts in the street. The good engineer opens one page and says: these 40 houses, one of them a clinic. The other engineer waits for 40 phone calls.",
    pic: { h: 250, n: { a: [170, 25, "Fibre 18 is cut", "h"], b: [170, 88, "Splitter S7"], c: [170, 151, "64 ONTs"], d: [95, 220, "63 homes"], e: [245, 220, "1 clinic", "h"] }, l: [["a", "b"], ["b", "c"], ["c", "d"], ["c", "e"]] },
    body: "<p>A linked inventory answers questions in <b>both directions</b>:</p><ul><li><b>Upwards</b>: this fibre is cut, so who is affected?</li><li><b>Downwards</b>: this customer has no service, so what do they depend on?</li></ul><p>The first is needed for outages and planned work. The second is needed for every complaint.</p>",
    fail: "Two links sold as main and backup may share one duct. Only the physical layer can show that.",
    note: "Upwards finds the people. Downwards finds the cause." },
  { t: "The list and the truth",
    scene: "The shop's stock book says 20 bags of rice. The shelf has 17. You can argue about who is guilty, or you can count every week and correct the book.",
    pic: { h: 190, n: { a: [80, 35, "Inventory says"], b: [80, 155, "Network shows"], c: [205, 95, "Compare", "h"], d: [295, 95, "Correct"] }, l: [["a", "c"], ["b", "c"], ["c", "d"]] },
    body: "<p><b>Discovery</b> reads what is really in the network. <b>Reconciliation</b> compares it with the inventory. Each difference needs a decision:</p><table><tr><th>Difference</th><th>Often means</th></tr><tr><td>In the network, not in the list</td><td>Added by hand, or never recorded</td></tr><tr><td>In the list, not in the network</td><td>Removed, moved or failed</td></tr><tr><td>In both, but different</td><td>Changed during a repair</td></tr></table><p>Passive parts, such as splitters and ducts, usually can't be read by a system. People must record them correctly.</p>",
    arch: "Don't correct everything automatically. If a port disappears because of a fault, an automatic clean-up could delete a paying customer.",
    note: "Read, compare, decide, correct. Every week, not every year." },
  { t: "The conductor and the players",
    scene: "The conductor plays no instrument. They know the whole piece, who comes in when, and what to do if the violin stops.",
    pic: { h: 190, n: { o: [170, 35, "Orchestration", "h"], a: [55, 145, "OLT"], b: [130, 145, "BNG"], c: [205, 145, "AAA"], d: [285, 145, "Router"] }, l: [["o", "a"], ["o", "b"], ["o", "c"], ["o", "d"]] },
    body: "<ul><li><b>Orchestration</b> knows the whole service: which steps, in which order, and what to do when one fails</li><li><b>Activation</b> does one step on one kind of system, such as creating a speed profile on an OLT</li></ul><p>Keep them separate. If you change your OLT supplier, only the OLT activation part should change. The service recipe stays the same.</p>",
    arch: "Warning sign: supplier names inside the service recipe. Each one is a small lock that you'll have to open later.",
    note: "Orchestration knows the piece. Activation plays one instrument." },
  { t: "Commands, or the wanted result",
    scene: "You can tell a taxi driver: left, right, second lane, left. Or you can say: Central Station, please. With the first, one closed road ruins the plan.",
    pic: { h: 170, n: { a: [90, 40, "CLI: do these steps"], b: [90, 125, "NETCONF: this result", "h"], c: [275, 40, "Half done?"], d: [275, 125, "All or nothing", "h"] }, l: [["a", "c"], ["b", "d"]] },
    body: "<p>Old automation types commands, <b>CLI</b>, as a person would. It works until the text on the screen changes after an upgrade.</p><p>Newer devices offer:</p><ul><li><b>YANG</b>: a language for writing models of what can be configured</li><li><b>NETCONF</b>: a protocol that sends the wanted configuration using such a model</li></ul><p>Many NETCONF devices can prepare a change, check it, then apply it <b>completely or not at all</b>. Some can also undo it if nobody confirms in time.</p>",
    fail: "A script stops after command 7 of 12. The device now has a configuration that nobody designed.",
    note: "Describe the result, apply all or nothing." },
  { t: "Zero-touch: the box installs itself",
    scene: "At a good hotel your name is already at the desk, so check-in takes a minute. The work wasn't avoided. It was done before you arrived.",
    pic: { h: 235, n: { a: [170, 25, "Prepare: port, profile, account"], b: [170, 85, "Scan the ONT serial"], c: [170, 145, "Plug in", "h"], d: [170, 205, "Test and finish the order"] }, l: [["a", "b"], ["b", "c"], ["c", "d"]] },
    body: "<p><b>Zero-touch provisioning</b> means that nobody types configuration in the customer's home. It works because everything is prepared, and one thing links the real box to the order: its <b>serial number</b>.</p><p>For FWA the same idea uses the SIM and the router's identity. The router gets its settings from the operator at first power-on.</p>",
    arch: "Zero-touch needs a plan for the unknown box: a serial that no order expects. Put it in a small waiting area with no service, and raise an alert.",
    note: "Prepare first, plug in later. The serial joins them." }
]},
{ ph: 4, t: "Watching the network", s: "Faults, performance, service impact", flow: "fault", parts: [
  { t: "Fever, pulse, and how you feel",
    scene: "A doctor looks at three things: is something broken, are the numbers drifting, and how does the patient feel? All tests can be normal while the patient still can't sleep.",
    pic: { h: 190, n: { a: [90, 35, "Fault: is it broken?"], b: [90, 95, "Performance: drifting?"], c: [90, 155, "Experience: happy?", "h"], d: [280, 95, "Assurance", "h"] }, l: [["a", "d"], ["b", "d"], ["c", "d"]] },
    body: "<p><b>Assurance</b> means making sure the service really works. It uses three kinds of signal:</p><ul><li><b>Faults</b>: alarms, such as port down</li><li><b>Performance</b>: numbers over time, such as light level, delay or load</li><li><b>Experience</b>: what customers get, such as video start time or failed logins</li></ul><p>Faults tell you about today. Slow changes in performance tell you about next week.</p>",
    arch: "A green dashboard with angry customers means you measure boxes, not services. Add one test that behaves like a customer.",
    note: "Broken, drifting, unhappy. Watch all three." },
  { t: "One cut, sixty-four alarms",
    scene: "The power fails in your street and every shop owner calls the electricity office. It isn't sixty faults. It's one, with sixty voices.",
    pic: { h: 190, n: { a: [70, 30, "ONT 1 lost"], b: [70, 95, "ONT 2 lost"], c: [70, 160, "... ONT 64 lost"], d: [225, 95, "One cause: fibre", "h"] }, l: [["a", "d"], ["b", "d"], ["c", "d"]] },
    body: "<p><b>Correlation</b> groups alarms that belong together and looks for the shared cause. It uses time (all within seconds) and the inventory (all behind one splitter).</p><p>A clue from the ONT itself: when its power fails, it usually sends a last short message, the <b>dying gasp</b>.</p><table><tr><th>What you see</th><th>Likely cause</th></tr><tr><td>One ONT lost, dying gasp</td><td>Power off at home</td></tr><tr><td>One ONT lost, no dying gasp</td><td>Its own fibre</td></tr><tr><td>All ONTs on a splitter lost, no dying gasp</td><td>Shared fibre, or the OLT port if the whole port is dark</td></tr><tr><td>Many lost, most with dying gasp</td><td>Power cut in the area</td></tr></table>",
    note: "Same time, same parent: one cause. Dying gasp means power." },
  { t: "Who is hurt, and how much?",
    scene: "Two roads are closed. One leads to a park, the other to the hospital. The holes are the same size. The repair order isn't.",
    pic: { h: 190, n: { a: [70, 45, "Alarm: port down"], b: [70, 145, "Inventory: who?"], c: [205, 95, "Impact", "h"], d: [295, 95, "Priority"] }, l: [["a", "c"], ["b", "c"], ["c", "d"]] },
    body: "<p><b>Service impact</b> turns a technical alarm into a business fact: 63 homes and one clinic have no internet.</p><p>Priority should depend on:</p><ul><li>How many customers, and which kind</li><li>What was promised to them</li><li>Whether a backup still works</li></ul><p>A failed card with a working backup may look red, but nobody is hurt yet. It still needs repair soon, because the next failure will hurt.</p>",
    arch: "Severity comes from the device. Priority comes from the business. If your tickets copy one into the other, the clinic waits behind an empty office.",
    note: "Severity is technical. Priority is about people." },
  { t: "Promises in numbers",
    scene: "A bus that is on time 99 times out of 100 sounds perfect. If you ride it twice a day, you're still late about seven times a year.",
    pic: { h: 170, n: { a: [60, 45, "OLT 99.9%"], b: [170, 45, "BNG 99.9%"], c: [282, 45, "Core 99.9%"], d: [170, 130, "Together: about 99.7%", "h"] }, l: [["a", "b"], ["b", "c"], ["b", "d"]] },
    body: "<table><tr><th>Availability</th><th>Down in a 30-day month</th></tr><tr><td>99%</td><td>7.2 hours</td></tr><tr><td>99.9%</td><td>43 minutes</td></tr><tr><td>99.99%</td><td>4.3 minutes</td></tr></table><ul><li><b>In a row</b>, availability gets worse. Three parts of 99.9% give about 99.7%</li><li><b>Side by side</b>, it gets better. Two independent parts of 99% give 99.99%, if either can carry everything</li></ul><p>An <b>SLA</b> is the promise to the customer, with a penalty. Keep your internal target stricter than the promise.</p>",
    arch: "The word independent does the work here. Two routers on one power supply are one router with extra paperwork.",
    note: "In a row it drops. Side by side it rises, if truly independent." },
  { t: "Asking, or being told",
    scene: "You can phone your son every 15 minutes to ask where he is. Or he can share his live location. With the calls, you'll never know about the minute between them.",
    pic: { h: 190, n: { a: [80, 45, "SNMP: ask every 5 min"], b: [80, 145, "Telemetry: tells you", "h"], c: [275, 45, "Misses peaks"], d: [275, 145, "Sees seconds"] }, l: [["a", "c"], ["b", "d"]] },
    body: "<p><b>SNMP polling</b> asks each device for its numbers every few minutes. It's simple and found almost everywhere, but short peaks disappear in the average.</p><p><b>Streaming telemetry</b> lets the device send its data continuously, or as soon as something changes. You see more, and you must store and handle more.</p><p>Alarms can also be sent without being asked: SNMP traps, syslog messages or NETCONF notifications.</p>",
    fail: "A link shows 60% load on average, but customers complain every evening. For a few seconds at a time it is full, and the 5-minute average hides it.",
    note: "Polling asks. Telemetry tells. Averages hide peaks." },
  { t: "Closed doesn't mean fixed",
    scene: "The mechanic returns your scooter and says it's done. You ride to the corner and it stops. He repaired the part, not the problem.",
    pic: { h: 235, n: { a: [170, 25, "One ticket, one owner"], b: [170, 85, "Repair"], c: [170, 145, "Check from the customer's side", "h"], d: [170, 205, "Tell them, then close"] }, l: [["a", "b"], ["b", "c"], ["c", "d"]] },
    body: "<p>A good trouble ticket has one owner, a list of affected customers, and a history. Before closing it, check that the <b>service</b> is back, not only the alarm.</p><p><b>MTTR</b>, mean time to repair, has several parts: notice, find, travel, fix, confirm. In many outages, finding takes longer than fixing.</p><p>Planned work needs its own rule: tell customers before, and mark the expected alarms so nobody chases them.</p>",
    arch: "Before you buy faster repair, measure where the minutes go. If finding takes an hour and splicing takes twenty minutes, better inventory wins.",
    note: "Notice, find, fix, confirm. Close only after the last one." }
]},
{ ph: 4, t: "From complaint to cause", s: "Home devices, tracing, closed loop", flow: "remote", parts: [
  { t: "The last ten metres",
    scene: "The courier brings the parcel safely across the country, then leaves it at the wrong flat. For the customer, the whole company failed.",
    pic: { h: 130, n: { a: [48, 65, "OLT"], b: [120, 65, "ONT"], c: [205, 65, "Router"], d: [293, 65, "Phone", "h"] }, l: [["a", "b", ""], ["b", "c", ""], ["c", "d", "WiFi"]] },
    body: "<p>Customers don't say my WiFi channel is crowded. They say your internet is bad. A large share of home complaints comes from the last ten metres:</p><ul><li>A router in a cupboard, or behind a TV</li><li>Neighbours on the same channel</li><li>An old phone that only uses the 2.4 GHz band</li><li>Thick walls between rooms</li></ul><p>If you can't see inside the home, every one of these can become a visit.</p>",
    arch: "Measure speed at the router as well as on the phone. If the router gets 200 Mbps and the phone gets 20, the fibre team can stay at home.",
    note: "Good fibre, bad WiFi is still bad internet." },
  { t: "TR-069 and TR-369",
    scene: "Old way: the guard calls the office at fixed times, and the office can ring him to say: call me now. New way: an open line that several offices can share, each with its own permissions.",
    pic: { h: 190, n: { r: [60, 95, "Router", "h"], a: [210, 40, "ACS (TR-069)"], b: [210, 150, "Controllers (TR-369)"] }, l: [["r", "a"], ["r", "b"]] },
    body: "<p>Both are standards of the <b>Broadband Forum</b> for managing home devices from far away.</p><table><tr><th></th><th>TR-069</th><th>TR-369 (USP)</th></tr><tr><td>Managed by</td><td>One ACS</td><td>One or more controllers</td></tr><tr><td>Connection</td><td>The device opens a session when needed</td><td>Can stay connected</td></tr><tr><td>Good for</td><td>Settings, firmware, checks</td><td>The same, plus live data and smart homes</td></tr></table><p>With TR-069 the device always opens the session. The <b>ACS</b>, auto configuration server, can only ask it to do so. The device starts with a message called <b>Inform</b>.</p>",
    fail: "A device behind another router may not hear the ACS calling. Then changes wait until its next regular Inform.",
    note: "TR-069: the device calls the ACS. TR-369: an open line, several controllers." },
  { t: "Walk the chain",
    scene: "The street light is dark. Before replacing the lamp, a good electrician asks: does the next lamp work? Then they check the middle of the line, not every metre from the start.",
    pic: { h: 250, n: { a: [90, 28, "1  Order"], b: [90, 78, "2  Account"], c: [90, 128, "3  ONT online", "h"], d: [90, 178, "4  AAA login", "h"], e: [90, 228, "5  IP and DNS"], x: [260, 78, "BSS", "x"], y: [260, 153, "Start in the middle"], z: [260, 228, "Network", "x"] }, l: [["y", "c"], ["y", "d"]] },
    body: "<p>New fibre customer: I paid, but I have no internet. The chain is order, account, port, ONT, login, IP address.</p><p>Start with a question that <b>cuts the chain in half</b>: has the AAA seen a login from this line?</p><ul><li><b>No login</b>: the fault is before it. Look at the ONT, the VLAN, the router and the BNG. If many customers are affected, check the link from BNG to AAA</li><li><b>Login refused</b>: the request reached the AAA. Check the AAA profile, the order data and the line ID</li><li><b>Login accepted</b>: look after it. IP address, DNS, speed rule or quota</li></ul><p>One question removes half of the suspects.</p>",
    arch: "Give the care agent this one screen: order, account, ONT, last login, IP. It can save more visits than any new feature.",
    note: "Ask the middle first. Has the AAA seen a login?" },
  { t: "Reading the evidence",
    scene: "A detective doesn't ask who looks guilty. They ask what must have happened for this cup to be here.",
    pic: { h: 190, n: { a: [85, 35, "What do I see?"], b: [85, 95, "What must be true?", "h"], c: [85, 155, "What is left?"], d: [255, 95, "One test to prove it"] }, l: [["a", "b"], ["b", "c"], ["c", "d"]] },
    body: "<table><tr><th>Evidence</th><th>Look at</th></tr><tr><td>ONT never seen by the OLT</td><td>ONT power, fibre, light level, wrong port</td></tr><tr><td>ONT seen, but not accepted</td><td>Serial number doesn't match the order</td></tr><tr><td>ONT online, no RADIUS request</td><td>VLAN, router settings, BNG port, BNG to AAA link</td></tr><tr><td>Access-Reject</td><td>User or line not in the AAA, wrong line ID, barred, wrong password</td></tr><tr><td>Access-Accept, but no internet</td><td>IP pool, DNS, routing, redirect rule</td></tr><tr><td>Works, but slow</td><td>Speed profile on the OLT or BNG, light level, then WiFi</td></tr></table><p>Each line shows how far the connection got. It doesn't prove that every earlier setting was right: a wrong port can still reach the AAA, with the wrong line ID.</p>",
    note: "Every sign shows how far it got." },
  { t: "The loop that repairs itself",
    scene: "An air conditioner measures, decides, cools and measures again. It also has a limit, so a broken sensor can't freeze the room.",
    pic: { h: 215, n: { a: [80, 45, "1  Measure"], b: [260, 45, "2  Decide"], c: [260, 165, "3  Act", "h"], d: [80, 165, "4  Check"] }, l: [["a", "b"], ["b", "c"], ["c", "d"], ["d", "a"]] },
    body: "<p>A <b>closed loop</b> fixes known problems without a person. Example: a crowded WiFi channel is found at night, changed, and measured again.</p><p>Every loop needs brakes:</p><ul><li>A limit on how many devices it changes in an hour</li><li>A stop if the result is worse</li><li>A record of what it did, and why</li><li>A person for anything it hasn't seen before</li></ul>",
    arch: "Start with a loop that only advises. When people have accepted its advice many times without a change, let it act alone on that one case.",
    note: "Measure, decide, act, check. And always a brake." },
  { t: "Fix the reason, not the case",
    scene: "The same pothole is filled every monsoon. Someone finally asks where the water comes from, and repairs a drain.",
    pic: { h: 190, n: { a: [85, 35, "One failed order"], b: [85, 95, "80 of the same kind"], c: [85, 155, "One shared cause", "h"], d: [260, 155, "Change the process"] }, l: [["a", "b"], ["b", "c"], ["c", "d"]] },
    body: "<p>Repairing a case helps one customer. Finding the shared cause helps the next thousand. Give each failure a <b>reason code</b> that is easy to choose and honest, then count.</p><p>Numbers that show OSS health:</p><ul><li><b>Right first time</b>: orders that need no repair</li><li><b>Repeat faults</b>: the same customer again within 30 days</li><li><b>Visits avoided</b>: problems solved from far away</li><li><b>Inventory accuracy</b>: checked by sampling</li></ul>",
    arch: "Exit test for this phase: take one failed activation and tell its story across BSS, OSS and network, with the evidence at each step. Try it aloud with the family order from lesson 11.",
    note: "Solve the case today, remove the cause this month." }
]});

Object.assign(FLOWS, {
plug: { t: "The ONT that installs itself", s: "Zero-touch fibre activation", n: ["Installer", "ONT", "OLT", "OSS", "AAA", "Router"], st: [
  [3, 3, "Reserve a port", "Inventory", "The order arrives. A free port is reserved and the speed profile is chosen."],
  [0, 3, "Scan the serial", "Field app", "The installer scans the ONT in the home. Now this box belongs to this order.", "The installer scans the wrong label, so the OLT waits for a box that never comes."],
  [3, 2, "Expect this ONT", "NETCONF", "The OLT is told which serial will appear on which port, and with which profile."],
  [0, 1, "Plug in", "Fibre and power", "The fibre is connected and the ONT is switched on.", "A dirty or bent connector: the light is too weak, and the ONT comes and goes."],
  [1, 2, "I am here", "PON", "The ONT shows its serial, and the OLT recognises it."],
  [2, 1, "Service profile", "OMCI", "The OLT configures the ONT: ports, VLAN and speed classes."],
  [2, 3, "ONT is online", "Notification", "The OSS hears that the expected box has arrived on the expected port."],
  [5, 4, "Login", "RADIUS via BNG", "The router starts its connection, and the BNG asks the AAA.", "The AAA has no record of this line, so it answers with a reject. Fibre and ONT are fine."],
  [4, 5, "Accept + speed", "RADIUS via BNG", "The AAA accepts and returns the speed. The BNG gives the router its IP address."],
  [5, 3, "First contact", "TR-069", "The router introduces itself to the operator's ACS, which is part of the OSS here."],
  [3, 5, "WiFi settings", "TR-069", "Name, password and firmware rules are sent to the router."],
  [3, 3, "Test and finish", "Service test", "A real test passes. Only now is the order complete.", "The order is marked complete without a test, and billing starts for a dead line."]
]},
fault: { t: "One fibre cut, one ticket", s: "From alarm to happy customers", n: ["OLT", "Monitor", "Inventory", "Ticket", "Field", "Customer"], st: [
  [0, 1, "64 ONTs lost", "Alarms", "Within seconds, every ONT on one port is lost. None sent a dying gasp."],
  [1, 1, "Group alarms", "Correlation", "Same time and same port, so this is one event and not 64.", "No grouping: 64 tickets are opened, and three teams travel to the same street."],
  [1, 2, "Who is on it?", "TMF639, TMF638", "Monitoring asks which fibre, splitter and customers belong to this port."],
  [2, 1, "63 homes, 1 clinic", "TMF639, TMF638", "The alarm becomes a list of people. The clinic raises the priority.", "The list is old. The clinic was moved here last month, and nobody knows it is affected."],
  [1, 3, "Open one ticket", "TMF621", "One ticket, one owner, with the place and the affected customers attached."],
  [3, 5, "We know", "SMS or app", "Customers hear it from you first, with an expected time. Calls drop."],
  [3, 4, "Send a team", "Workforce app", "The team gets the fibre route and brings the right tools."],
  [4, 0, "Repair the fibre", "On site", "The break is found with a light test, and the fibre is joined."],
  [0, 1, "Signal is back", "Alarms", "The alarms clear as the ONTs return."],
  [1, 3, "All 64 online", "Service check", "Monitoring compares the returned ONTs with the affected list.", "Only the main alarm is checked. Two homes stay offline, and their ticket is already closed."],
  [3, 5, "It works again", "SMS or app", "Customers are told, and can answer if it still doesn't work for them."],
  [3, 3, "Learn and close", "Review", "Cause, time and place are recorded. A third cut on this street means a different route is needed."]
]},
remote: { t: "Slow WiFi, repaired from a chair", s: "A home visit avoided with TR-069", n: ["Customer", "Care", "ACS", "Router"], st: [
  [0, 1, "Internet is slow", "Call or chat", "The customer sees slow video in the evening."],
  [1, 2, "Check the router", "Care screen", "The agent opens the customer's home view and starts a check."],
  [2, 3, "Please call me", "Connection request", "The ACS can't open the session itself. It asks the router to do it.", "The router sits behind another router and never hears the request."],
  [3, 2, "Inform", "TR-069 session", "The router opens the session and says who it is and why it is calling."],
  [2, 3, "Read WiFi values", "Get parameters", "The ACS asks for channel, signal, connected devices and the router's last scan of nearby networks. A new scan takes extra messages."],
  [3, 2, "Crowded channel", "Get parameters", "The scan shows many neighbours on the same channel. The OLT separately shows a healthy fibre."],
  [2, 1, "Result and advice", "Care screen", "The agent sees the cause in plain words, not 200 values.", "The agent sees only raw values, can't judge them, and books a visit anyway."],
  [1, 0, "May I change it?", "Call or chat", "The WiFi will drop for a moment, so the agent asks first."],
  [0, 1, "Yes", "Call or chat", "The customer agrees."],
  [1, 2, "Change channel", "Care action", "The agent chooses the suggested action. If the session has closed, the ACS asks the router to call again."],
  [2, 3, "Set the channel", "Set parameters", "The new channel is written to the router."],
  [3, 2, "Done", "Set parameters", "The router confirms the change."],
  [1, 0, "Is it better?", "Call or chat", "The agent checks the new values and asks the customer to try a video.", "The case is closed without asking, and the same customer calls again tomorrow."]
]}});

BREAK.push(
["Inventory system", "OSS", "c", "Nothing changes. The network doesn't ask the inventory how to carry packets.", "New orders can't find or reserve ports. Repairs are slower, because nobody can see who is affected.", "A read-only copy for care and repair teams, orders that wait safely, and a comparison with the network after it returns."],
["ACS", "FTTH and FWA", "c", "They keep their settings and stay online.", "New routers don't get their settings from the operator, so new homes may start with default WiFi or none at all.", "Safe default settings in the router, spread-out retry times, and enough capacity for the moment all devices call back."],
["Feeder fibre", "FTTH", "d", "Every home behind it drops at the same moment, without a dying gasp.", "Nobody behind it can connect until it is repaired or a second route takes over.", "A second route to the splitter where the promise justifies it, a separate duct, and mobile backup for customers such as clinics."]);

QUIZ.push([
["A VLAN number belongs to which layer of the inventory?", "Logical", "Physical", "Product", "Customer", "You configure it, you can't touch it."],
["Main and backup links fail together. Which record would have shown the risk?", "The physical route of the fibres", "The list of customer invoices", "The names of the VLANs in use", "The speed profile on each link", "They shared a duct. Only the physical layer shows that."],
["Reconciliation finds a port in the inventory that the network no longer shows. What is the safest reaction?", "Check why before you correct it", "Delete the record straight away", "Ignore it until the next audit", "Close the customer's account", "It could be a fault on a paying customer's line."],
["You replace the OLT supplier. In a good design, what changes?", "The OLT activation part only", "The whole service recipe", "The product catalog and prices", "The customers' bills and plans", "Orchestration stays. Only the player changes."],
["What is a main advantage of NETCONF over typed commands?", "A change can apply fully or not at all", "It needs no login to the network device", "It works only on very old equipment", "It makes the fibre itself carry more data", "Many devices support preparing, checking and then applying a change as one step."],
["What links a real ONT to a customer's order?", "Its serial number", "Its WiFi password", "The colour of its light", "The customer's phone model", "That is why scanning it on site matters so much."]
], [
["All 64 ONTs on a port vanish together, with no dying gasp. What is most likely?", "A shared fibre is cut", "64 homes switched off", "The AAA is overloaded", "The WiFi is crowded", "A power cut would normally bring dying gasps."],
["Three systems in a row are each 99.9% available. Together they give about...", "99.7%", "99.9%", "99.99%", "97%", "0.999 x 0.999 x 0.999 is about 0.997."],
["How long may a 99.9% service be down in a 30-day month?", "About 43 minutes", "About 4 minutes", "About 7 hours", "About 3 days", "0.1% of 43,200 minutes is 43.2 minutes."],
["What turns an alarm into a business priority?", "Knowing which customers are affected", "The colour that the device gives to it", "The age of the equipment in the rack", "The number of lines in the log file", "Inventory gives the link from the port to the people."],
["Evening complaints, but the 5-minute average load is only 60%. What do you suspect?", "Short peaks hidden by the average", "A wrong tax rule in the billing run", "Too many ports in the inventory list", "A missing record in the CRM system", "Streaming telemetry would show the seconds."],
["When should a trouble ticket be closed?", "When the customer's service is confirmed", "When the repair team has left the street", "When the first alarm has disappeared from view", "When the ticket has been open for one day", "The alarm can clear while some homes stay offline."]
], [
["Who opens a TR-069 session?", "The device in the home", "The ACS", "The care agent", "The OLT", "The ACS can only ask the device to call."],
["What is a clear difference in TR-369?", "Several controllers can be used", "It works only over a phone line", "It replaces the ONT with a SIM", "It can't change any settings", "It can also stay connected for live data."],
["New customer, no internet. Which first question cuts the chain in half?", "Has the AAA seen a login?", "Which colour is the router?", "When was the OLT installed?", "Is the tax on the bill right?", "It separates the line side from the policy and IP side."],
["The AAA answers Access-Reject. What does that prove?", "The line works as far as the AAA", "The fibre is cut near the home", "The ONT has no electrical power", "The customer's WiFi is crowded", "A request arrived, so the path to the AAA works."],
["ONT online, but no RADIUS request arrives. Where do you look?", "VLAN, router or BNG port", "The invoice of last month", "The price in the catalog", "The power at the ONT", "The light works, but the login doesn't reach the AAA."],
["What must every closed loop have?", "A limit and a way to stop", "A separate slice for its data", "A person to approve each step", "A new router in every home", "Without a brake, one bad measurement changes the whole network."]
]);

WORDS.push(...`ACS|Auto configuration server. Manages home routers with TR-069.
Activation|Making one change on one kind of system, such as a profile on an OLT.
Orchestration|Runs all steps of a service in the right order and handles failures.
Reconciliation|Comparing the inventory with the real network.
Correlation|Grouping alarms that share one cause.
Dying gasp|Last message from an ONT when its power fails.
NETCONF / YANG|A protocol, and the language for its models, for changing network devices safely.
SNMP|Older, common way to ask devices for numbers and receive alarms.
Telemetry|Devices send their data continuously, without being asked.
SLA|A promise to the customer, with a penalty.
MTTR|Mean time to repair.
Closed loop|Measure, decide, act and check without a person.
Service impact|Which customers a fault affects, and how much.
TMF621|Trouble ticket API.`.split("\n").map(x => x.split("|")));
WORDS.sort((a, b) => a[0].localeCompare(b[0], "en"));

// Phase 5: convergence and the architect's craft
LESSONS.push(
{ ph: 5, t: "One customer, many networks", s: "Convergence of identity, balance, policy", flow: "shared", parts: [
  { t: "One person, five names",
    scene: "At home she is Mummy, at work Mrs Shah, at the bank an account number, at the gym card 4471. If the four places ever need to help her together, someone must know that they are all the same person.",
    pic: { h: 250, n: { p: [270, 125, "One customer", "h"], a: [75, 25, "SIM: IMSI, SUPI"], b: [75, 90, "Phone number"], c: [75, 155, "Fibre: line ID"], d: [75, 220, "WiFi: user name"] }, l: [["a", "p"], ["b", "p"], ["c", "p"], ["d", "p"]] },
    body: "<p>Each network knows the customer by its own name. Convergence starts with a table that links them:</p><table><tr><th>Where</th><th>Name used</th></tr><tr><td>Mobile</td><td>SUPI (the IMSI), and the phone number</td></tr><tr><td>Fibre</td><td>Line ID, ONT serial, login name</td></tr><tr><td>WiFi</td><td>SIM identity, or a user name</td></tr><tr><td>BSS</td><td>Customer and account number</td></tr></table><p>A <b>family</b> adds one more level: several people, one payer, one shared limit.</p>",
    fail: "Matching by name and address joins two people called R. Patel in the same building. One of them now sees the other's bill.",
    note: "Link the names first. Everything else builds on it." },
  { t: "One decision, many hands",
    scene: "The captain says: defend. The bowler, the keeper and the fielders each do something different. Nobody asks the keeper to bowl.",
    pic: { h: 215, n: { a: [170, 28, "Limit reached", "h"], b: [70, 105, "PCF"], c: [270, 105, "AAA"], d: [70, 185, "SMF, UPF: rule"], e: [270, 185, "BNG: CoA"] }, l: [["a", "b"], ["a", "c"], ["b", "d"], ["c", "e"]] },
    body: "<p>You don't need one protocol everywhere. You need <b>one decision</b>, carried out by each network in its own way.</p><ul><li>Mobile: CHF to PCF to SMF to UPF</li><li>Fibre: CHF, or a policy layer, to AAA to BNG</li></ul><p>The plan should say <b>what</b> the customer gets at the limit. The networks decide <b>how</b>.</p>",
    arch: "Describe the product without node names first: at the limit, 2 Mbps on every access within one minute. Then map it. If the text already says CoA, you've started in the wrong place.",
    note: "One brain, several hands, each with its own tool." },
  { t: "WiFi that enters the 5G core",
    scene: "The office has a main gate and a side gate. Both have a guard with the same visitor list. It doesn't matter which one you use.",
    pic: { h: 215, n: { a: [70, 35, "5G radio"], b: [70, 105, "Untrusted WiFi"], c: [70, 175, "Trusted WiFi"], n: [195, 105, "N3IWF"], t: [195, 175, "TNGF"], m: [295, 105, "AMF", "h"] }, l: [["a", "m"], ["b", "n"], ["n", "m"], ["c", "t"], ["t", "m"]] },
    body: "<p>In 4G, WiFi came in through the ePDG or TWAG, beside the radio. The 5G core accepts other access types more directly:</p><ul><li><b>N3IWF</b> for WiFi that the operator doesn't trust. The phone builds an encrypted tunnel to it, as it did to the ePDG</li><li><b>TNGF</b> for trusted WiFi</li></ul><p>Both speak N2 and N3 to the core, as a gNB does. So the same AMF, SMF and PCF can serve the phone.</p>",
    arch: "The standard allows it. Whether phones on sale support it is a separate question, so ask for a list of tested devices.",
    note: "Another gate, the same guard." },
  { t: "Fibre that enters the 5G core",
    scene: "A family business has two shops with two cash books. You can compare the books every night, or put both shops on one till. The till is better, but someone has to close each shop for a day.",
    pic: { h: 190, n: { a: [60, 45, "Home router"], b: [175, 45, "BNG + AAA"], c: [290, 45, "Internet"], d: [60, 145, "Home router"], e: [175, 145, "W-AGF", "h"], f: [290, 145, "5G core", "h"] }, l: [["a", "b"], ["b", "c"], ["d", "e"], ["e", "f"]] },
    body: "<p>3GPP and the Broadband Forum defined <b>wireline access to the 5G core</b>. A gateway, the <b>W-AGF</b>, connects fixed lines to the AMF (N2) and the UPF (N3), as a gNB does.</p><table><tr><th>Path</th><th>Good when</th></tr><tr><td>Keep BNG and AAA, join only the BSS</td><td>The BNG is healthy and you need results soon</td></tr><tr><td>W-AGF and one core</td><td>The BNG is near its end, and one policy system saves real cost</td></tr></table><p>The router can be a normal one, or a <b>5G-RG</b> that speaks to the 5G core itself.</p>",
    arch: "Customers buy one bill and one limit. They never ask for one core. Do it for cost and simplicity, not as a feature.",
    note: "Join the money first. Join the cores when the old one is due." },
  { t: "Using both at the same time",
    scene: "Two taps fill one bucket. If one runs dry, the other continues. If you need water fast, you open both.",
    pic: { h: 170, n: { p: [45, 85, "Phone"], a: [160, 35, "5G"], b: [160, 135, "WiFi"], u: [285, 85, "Same UPF", "h"] }, l: [["p", "a"], ["p", "b"], ["a", "u"], ["b", "u"]] },
    body: "<p><b>ATSSS</b> lets one session use 5G and WiFi together. The letters stand for three things:</p><ul><li><b>Steering</b>: choose the better path for new traffic</li><li><b>Switching</b>: move traffic without breaking it</li><li><b>Splitting</b>: use both paths at once</li></ul><p>It needs support in the phone or router and in the core. Both paths must enter the 5G core, so fibre needs a W-AGF. With a separate BNG, the router can still switch to 5G, but the IP address changes and calls may drop. When that is in place, the story is easy to sell: the fibre is cut, and the video call continues.</p>",
    note: "Steer, switch, split: two paths, one session." },
  { t: "The convergence ladder",
    scene: "Nobody jumps to the fifth floor. And if the lift stops at the third, you still have a good view.",
    pic: { h: 285, n: { a: [170, 262, "1  One customer record"], b: [170, 204, "2  One bill"], c: [170, 146, "3  One shared balance", "h"], d: [170, 88, "4  One policy decision"], e: [170, 30, "5  One core"] }, l: [["a", "b"], ["b", "c"], ["c", "d"], ["d", "e"]] },
    body: "<p>Each step is useful even if you stop there:</p><ol><li><b>Record</b>: care sees everything the family has</li><li><b>Bill</b>: one payment, one discount</li><li><b>Balance</b>: one limit across fibre and mobile</li><li><b>Policy</b>: the same treatment on every access</li><li><b>Core</b>: fewer systems to run</li></ol><p>The customer feels steps 1 to 4. The operator's cost feels step 5.</p>",
    arch: "For each step write the benefit, the cost and the way back. A plan that pays only at step 5 will be stopped at step 2.",
    note: "Climb one step at a time, and earn on each one." }
]},
{ ph: 5, t: "Sizing it, and surviving", s: "Load, redundancy, failure rules, security", flow: "failover", parts: [
  { t: "From customers to messages per second",
    scene: "A caterer doesn't ask how many people live in the city. They ask how many will eat between 1 and 2 o'clock, and how many rotis each will take.",
    pic: { h: 235, n: { a: [170, 25, "Active sessions in the busy hour"], b: [170, 85, "x exchanges per session"], c: [170, 145, "/ 3600 seconds"], d: [170, 205, "x headroom = size", "h"] }, l: [["a", "b"], ["b", "c"], ["c", "d"]] },
    body: "<p>Example for Gx. In the busy hour there are 30 lakh sessions, and each makes 2 request-answer exchanges:</p><table><tr><td>3,000,000 x 2</td><td>6,000,000 an hour</td></tr><tr><td>/ 3600</td><td>about 1,670 a second</td></tr><tr><td>x 1.5 headroom</td><td><b>about 2,500 a second</b></td></tr></table><p>The most uncertain number is the 2. It depends on triggers, such as location changes. Measure it in your own network. Don't take it from a brochure.</p>",
    arch: "Show your sum with every assumption written beside it. A customer can correct an assumption. They can't correct a bare number.",
    note: "Busy hour, exchanges, seconds, headroom." },
  { t: "The return rush",
    scene: "The cinema has five doors and works well all evening. Then the film ends, and everyone wants to leave in the same three minutes.",
    pic: { h: 170, n: { a: [85, 40, "All at once"], b: [85, 130, "Spread over an hour"], c: [255, 40, "1,670 devices a second"], d: [255, 130, "280 devices a second", "h"] }, l: [["a", "c"], ["b", "d"]] },
    body: "<p>After a failure, all devices come back together. If 10 lakh devices return in 10 minutes, that is about <b>1,670 a second</b>. Each one needs several messages to the HSS, PCRF and AAA. Spread over an hour it's only about 280.</p><p>Ways to protect the core:</p><ul><li>Devices wait a <b>random time</b> before trying again</li><li>Systems accept only what they can handle, and refuse the rest <b>quickly</b></li><li>Traffic returns in steps, not all at once</li></ul>",
    fail: "A slow answer is worse than a quick refusal. Devices repeat the request, and the load doubles while nothing gets done.",
    note: "Size for the return, not only for the evening." },
  { t: "Two sites are not double",
    scene: "Two brothers carry a sofa. If each uses 60% of his strength and one lets go, the other needs 120%. The sofa falls.",
    pic: { h: 190, n: { a: [80, 40, "Site A: 60%"], b: [80, 140, "Site B: 60%"], c: [240, 40, "A fails"], d: [240, 140, "B needs 120%", "h"] }, l: [["a", "c"], ["b", "d"], ["c", "d"]] },
    body: "<p>With two sites that share the work, each must stay <b>below 50%</b>. Otherwise the second one falls after the first.</p><p>With three sites, each can go up to about 66%, because two others take the load. That uses hardware better, but costs one more site.</p><p>Redundancy is real only if the sites don't share power, a fibre route, a software fault or the same administrator's mistake.</p>",
    arch: "Watch the growth. A design that was safe at 45% in year one isn't safe at 55% in year two, and nothing will turn red to tell you.",
    note: "Two sites: under half each. Check it every quarter." },
  { t: "Decide the failure before it happens",
    scene: "A lift that loses power can stop where it is, or go gently to the ground floor. Someone chose that years before, at a desk, and not in the dark.",
    pic: { h: 190, n: { a: [80, 95, "No answer", "h"], b: [240, 35, "Continue, with a limit"], c: [240, 95, "Use a local rule"], d: [240, 155, "Refuse"] }, l: [["a", "b"], ["a", "c"], ["a", "d"]] },
    body: "<table><tr><th>What can't be reached</th><th>A common choice</th></tr><tr><td>Policy (PCRF, PCF)</td><td>A default local rule</td></tr><tr><td>Charging (OCS, CHF)</td><td>Continue for a limited time or amount</td></tr><tr><td>Identity (HSS, UDM, AAA)</td><td>Refuse new logins, keep existing sessions</td></tr></table><p>These are <b>business decisions</b> with a technical switch. Being generous costs money. Being strict costs customers. The architect prepares the choice, and the business signs it.</p>",
    arch: "Put this table in every design. Then test it once a year in the real network, at a quiet hour, with the team watching.",
    note: "Continue, local rule, or refuse. Choose it in daylight." },
  { t: "Where the memory lives",
    scene: "One waiter keeps all orders in his head. If he goes home, dinner is lost. Another writes them on the kitchen board, so any waiter can continue.",
    pic: { h: 190, n: { a: [70, 45, "PCF 1"], b: [170, 45, "PCF 2"], c: [270, 45, "PCF 3"], d: [170, 145, "Shared session data", "h"] }, l: [["a", "d"], ["b", "d"], ["c", "d"]] },
    body: "<p><b>State</b> is what a system remembers about running sessions. If it lives inside one server, it dies with that server.</p><p>A modern design keeps it in a shared, copied store, so any instance can continue. In 5G this role belongs to the <b>UDSF</b>, or to a store from the supplier.</p><p>Two questions for every system:</p><ul><li><b>RTO</b>: how long may it be away?</li><li><b>RPO</b>: how much recent data may be lost?</li></ul><p>For a balance, losing even one minute means real money. For statistics, an hour may be fine.</p>",
    note: "Keep state outside the server. RTO is time, RPO is data." },
  { t: "Locks on every door",
    scene: "The building has a strong front gate, but the back door is open for the milkman. Thieves don't choose the strong gate.",
    pic: { h: 235, n: { a: [170, 25, "Partners and roaming"], b: [170, 85, "Between core functions"], c: [170, 145, "Administrators", "h"], d: [170, 205, "Customer data"] }, l: [] },
    body: "<ul><li><b>Partners</b>: filter signalling from outside. A Diameter firewall in 4G, the SEPP in 5G</li><li><b>Inside the core</b>: encrypt with TLS and check permission with tokens. The inside isn't automatically safe</li><li><b>Administrators</b>: personal accounts, two-step login, and a record of every action</li><li><b>Data</b>: keep only what is needed, for as long as the law and the business require. Mask identities in logs that are shared</li></ul>",
    arch: "Ask in every review: who can see one customer's location or browsing records today, and would we know if they looked?",
    note: "Partners, inside, administrators, data. Check all four." }
]},
{ ph: 5, t: "From a request to a proposal", s: "Requirements, options, decisions, cost", flow: "cutover", parts: [
  { t: "The need behind the request",
    scene: "A man asks the shop for a drill. He doesn't want a drill. He wants a shelf on the wall by Sunday, because his mother is coming.",
    pic: { h: 235, n: { a: [170, 25, "We want a 5G slice"], b: [170, 85, "Why? Robots stop working"], c: [170, 145, "Why? WiFi loses them"], d: [170, 205, "Need: steady coverage", "h"] }, l: [["a", "b"], ["b", "c"], ["c", "d"]] },
    body: "<p>Customers often bring a solution instead of a problem. Good first questions:</p><ul><li>What happens today that shouldn't?</li><li>Who feels it, and what does it cost?</li><li>What would be better in six months, and how would we see it?</li><li>What has already been tried?</li></ul><p>Then say it back in one sentence. When the customer answers yes, exactly, you may start designing.</p>",
    arch: "Write that sentence at the top of page one. When the discussion gets lost in month four, it will bring everyone back.",
    note: "Ask why until you find something that hurts." },
  { t: "Words you can test",
    scene: "Come early means 9 o'clock to one person and 11 to another. Come at 9:15 needs no discussion afterwards.",
    pic: { h: 170, n: { a: [70, 40, "It must be fast"], b: [70, 130, "Always available"], c: [245, 40, "95% within 200 ms", "h"], d: [245, 130, "99.95% a month", "h"] }, l: [["a", "c"], ["b", "d"]] },
    body: "<p>There are two kinds of requirement:</p><ul><li><b>Functional</b>: what it does. A member can buy a booster</li><li><b>Quality</b>: how well. Speed, availability, capacity, security, time to recover</li></ul><p>Projects often fail on the second kind, because nobody wrote it down. A testable one has a <b>number, a condition and a place</b>:</p><p>95% of policy answers within 200 ms, at 2,500 a second, measured at the PGW.</p>",
    fail: "Real time, scalable, user-friendly: three words that can mean anything and will be argued about on delivery day.",
    note: "Number, condition, place. Then it can be tested." },
  { t: "Three options, one recommendation",
    scene: "A good doctor doesn't list twelve treatments and leave. They say: there are three ways, here is what each costs you, and in your place I'd choose this one.",
    pic: { h: 190, n: { a: [90, 35, "A  Change nothing"], b: [90, 95, "B  Extend what exists", "h"], c: [90, 155, "C  Replace it"], d: [270, 95, "Recommend one"] }, l: [["a", "d"], ["b", "d"], ["c", "d"]] },
    body: "<p>Compare options by what the customer cares about, usually four or five things: benefit, cost over five years, time, risk, and the way back.</p><ul><li>Always include <b>change nothing</b>. It has a cost too</li><li>Every option must be one that you could really build. A fake option is noticed, and costs trust</li><li>Say clearly when your recommendation would be <b>wrong</b></li></ul>",
    arch: "The last point is the strongest one in the room: if you expect more than 50 lakh customers within two years, choose C instead.",
    note: "Three honest options, one clear choice, and when it would change." },
  { t: "Write down why",
    scene: "A house has a step in a strange place, and everyone trips on it. One day someone removes it, and rain comes in. The builder knew. He never wrote it down.",
    pic: { h: 235, n: { a: [170, 25, "Situation"], b: [170, 85, "Decision", "h"], c: [170, 145, "Reason, and what we refused"], d: [170, 205, "What it costs us"] }, l: [["a", "b"], ["b", "c"], ["c", "d"]] },
    body: "<p>A <b>decision record</b> is half a page:</p><ul><li><b>Situation</b>: the shared limit needs one owner</li><li><b>Decision</b>: the charging system owns it, not the PCRF</li><li><b>Reason</b>: boosters and family balances are already there</li><li><b>Refused</b>: counting in both, because the numbers drift apart</li><li><b>Price</b>: every fibre session now depends on the charging system, so it needs two sites</li></ul><p>Ten of these explain a design better than a hundred slides.</p>",
    arch: "Never leave out the price. A decision without a disadvantage is either obvious or not understood.",
    note: "Situation, decision, reason, refused, price." },
  { t: "What it really costs",
    scene: "The cheap printer costs 3,000 rupees. The ink costs 1,500 every two months. After a year, the expensive printer next to it was the cheap one.",
    pic: { h: 190, n: { a: [80, 40, "A: low price"], b: [80, 140, "B: high price"], c: [245, 40, "7 crore in 5 years"], d: [245, 140, "6 crore in 5 years", "h"] }, l: [["a", "c"], ["b", "d"]] },
    body: "<table><tr><th></th><th>A</th><th>B</th></tr><tr><td>To buy</td><td>2 crore</td><td>4 crore</td></tr><tr><td>Each year</td><td>1 crore</td><td>40 lakh</td></tr><tr><td><b>5 years</b></td><td><b>7 crore</b></td><td><b>6 crore</b></td></tr></table><p>Look for costs that hide: integration, moving the data, training, the second site, test systems, price per customer as you grow, and <b>leaving</b> the supplier one day.</p>",
    arch: "Ask what happens to the price when customers double. Some licences are cheap exactly until you succeed.",
    note: "Buy, run, grow, leave. Add all four." },
  { t: "Three listeners, and your capstone",
    scene: "You tell the same holiday to your mother, your boss and your best friend. Same trip, three stories, and none of them is a lie.",
    pic: { h: 190, n: { a: [80, 35, "CEO"], b: [80, 95, "Product head"], c: [80, 155, "Engineers"], x: [240, 35, "Money, risk, date"], y: [240, 95, "What customers feel"], z: [240, 155, "Flows and failures"] }, l: [["a", "x"], ["b", "y"], ["c", "z"]] },
    body: "<p>Start with the conclusion, then the reason, then the proof. For a CEO, one page and one picture. For engineers, the failure cases.</p><p><b>Your capstone:</b> an operator with mobile, fibre and WiFi wants one customer, one bill and one shared limit. Prepare:</p><ol><li>The need in one sentence</li><li>One picture of the whole solution</li><li>Three flows, one of them a failure</li><li>A sizing sum with assumptions</li><li>Five decision records</li><li>A plan in steps, with a way back</li></ol>",
    arch: "You've practised every piece in this app. Do a rough version in one weekend. A rough whole teaches more than a perfect half.",
    note: "Conclusion first. Then defend it." }
]});

Object.assign(FLOWS, {
shared: { t: "One limit slows fibre and mobile", s: "One balance, two networks", n: ["UPF", "SMF", "PCF", "CHF", "AAA", "BNG", "App"], st: [
  [1, 3, "Mobile usage", "N40", "The family's phones report their usage."],
  [5, 4, "Fibre usage", "Accounting", "The BNG sends a regular usage update for the home line.", "Updates come only once an hour: the family can go far over the limit before anyone knows."],
  [4, 3, "Fibre usage", "Charging API", "The AAA side passes it to the one place that owns the balance."],
  [3, 3, "Limit reached", "Inside the CHF", "Both are taken from the same balance. Now it is used up."],
  [3, 2, "Limit reached", "N28", "The PCF hears it, for the mobile side.", "The PCF isn't subscribed to this shared counter: fibre slows down, and mobile stays fast."],
  [2, 1, "Slow rule", "N7", "The PCF sends the 2 Mbps rule for each active phone."],
  [1, 0, "2 Mbps", "N4", "The phones are slowed, without losing their sessions."],
  [3, 4, "Limit reached", "Charging API", "The same news goes to the fibre side."],
  [4, 5, "New speed", "CoA", "The AAA asks the BNG to change the running session.", "The AAA uses an old session ID and gets a NAK: mobile slows down, and fibre stays fast."],
  [5, 4, "CoA-ACK", "CoA", "The home line is slowed. Both networks now agree."],
  [3, 6, "Tell the family", "Notification", "One message, one number, and a button for a booster."]
]},
failover: { t: "A PCRF fails, and comes back", s: "The DRA protects both moments", n: ["PGW", "DRA", "PCRF A", "PCRF B", "Monitor"], st: [
  [0, 1, "CCR-I", "Gx", "A new session needs policy."],
  [1, 2, "CCR-I", "Gx", "It is this server's turn, so the DRA forwards the request to A."],
  [1, 1, "No answer", "Timer", "The waiting time ends without an answer."],
  [1, 2, "Are you there?", "DWR", "The DRA sends a watchdog message to A, and hears nothing.", "The watchdog timer is far too long. For minutes, half of all new sessions wait for a dead server."],
  [1, 1, "Mark A as down", "Routing table", "From now on, A gets no traffic."],
  [1, 3, "CCR-I again", "Gx, T flag", "The waiting request goes to B, marked as a possible repeat. Many DRAs do this as soon as the waiting time ends.", "B was already at 60% load. It now gets everything, and slows down too."],
  [3, 1, "CCA-I", "Gx", "B answers with the policy."],
  [1, 0, "CCA-I", "Gx", "The customer noticed only a short delay."],
  [1, 4, "A is lost", "Alarm", "People are told, while the service continues."],
  [2, 1, "I am back", "CER / CEA", "A has restarted. The connection is set up again, and A must answer a few watchdogs before it gets traffic."],
  [1, 2, "A small share", "Gx", "The DRA gives A a few new sessions first.", "A gets its full share at once, with an empty memory, and falls over again."],
  [1, 2, "Normal share", "Gx", "A is stable, so the load is shared again."]
]},
cutover: { t: "Moving families to one bill", s: "In groups, with proof and a way back", n: ["Architect", "Old", "New", "Compare", "Family"], st: [
  [1, 2, "Copy group 1", "Data copy", "A small, simple group first. The old system still owns everything."],
  [2, 2, "Make test bills", "Bill run", "The new system calculates last month again. Nobody receives these."],
  [1, 3, "Old bills", "Report", "The real bills from last month."],
  [2, 3, "New bills", "Report", "The test bills for the same month and the same families."],
  [3, 3, "Compare all", "Comparison", "Every bill is compared, not a sample.", "Only the totals are compared. Two opposite errors cancel each other, and nobody sees them."],
  [3, 0, "14 differences", "Report", "Each difference needs a reason. Sometimes the old bill was wrong."],
  [0, 2, "Fix the rule", "Change", "The rule is corrected, not the 14 bills.", "The bills are corrected by hand. The next group has 1,400 of the same error."],
  [2, 3, "New test bills", "Report", "The same month is calculated again."],
  [3, 0, "All explained", "Report", "Every remaining difference is understood and approved."],
  [0, 4, "What changes", "Letter or app", "Families hear what is new, from when, and whom to ask."],
  [1, 2, "Hand over", "Switch", "The new system becomes the owner for this group. The old data stays readable.", "Both systems stay active for the same family, so they get two bills."],
  [2, 4, "First real bill", "Email or app", "One family, one bill."],
  [0, 0, "Go on or stop?", "Decision", "Complaints and errors are counted before the next group moves."]
]}});

BREAK.push(
["DRA", "4G", "c", "Their data continues. But policy and charging messages can't travel, so when quota runs out, the failure rule decides.", "If the nodes have no second DRA to use, new sessions can't get policy, and logins can't reach the HSS.", "At least two DRAs in different places, each node connected to both, and each one able to carry everything."],
["A whole core site", "4G and 5G", "d", "Sessions whose PGW or UPF was in that site drop, because their IP address lived there.", "Devices connect again through the other site, all in the same few minutes.", "A second site under half load, limits on how fast devices return, address pools for both groups, and a rehearsal every year."]);

QUIZ.push([
["What should a convergence project build first?", "A link between the customer's identities", "One core network for fibre and mobile", "One router model for all of the homes", "A new app with a better design", "Bill, balance and policy all need to know who is who."],
["At the shared limit, how are fibre and mobile slowed?", "Each in its own way, on one decision", "Both through a Gx message to the BNG", "Both through a CoA message to the SMF", "Only by restarting both connections", "One brain, several hands."],
["Which function brings untrusted WiFi into the 5G core?", "N3IWF", "NRF", "W-AGF", "SEPP", "The phone builds an encrypted tunnel to it, as it did to the ePDG."],
["What does the W-AGF connect to the 5G core?", "Fixed lines", "Roaming partners", "Billing systems", "Base stations", "It is the gateway for wireline access."],
["A session moves from WiFi to 5G without breaking. Which ATSSS word is that?", "Switching", "Splitting", "Slicing", "Sizing", "Steering chooses for new traffic, switching moves it, splitting uses both."],
["The BNG works well and has years left. What is a sensible path?", "Join the BSS and keep the BNG", "Replace the BNG in the first month", "Move mobile users onto the BNG", "Wait until the BNG breaks down", "The customer gains one bill and one limit without touching the network."]
], [
["1,800,000 sessions in the busy hour, 2 exchanges each. How many a second?", "1,000", "500", "3,600", "60,000", "3,600,000 / 3,600 = 1,000, before headroom."],
["Two sites share the load, each at 60%. One fails. What happens?", "The other one is overloaded", "Nothing, since there are two", "The load drops by one half", "Each session gets faster", "It would need 120%."],
["Why should devices wait a random time before trying again?", "To spread the load after a failure", "To save battery during the night", "To hide their identity from others", "To get a better IP address", "Otherwise everyone returns in the same minute."],
["Who should decide whether data continues when charging is down?", "The business, prepared by the architect", "The engineer who is on duty that night", "The supplier of the charging system", "The customer, in the app's settings", "It is a choice between lost revenue and lost customers."],
["What does RPO describe?", "How much recent data may be lost", "How long a repair is allowed to take", "How many sites are needed in total", "How many users can log in at once", "RTO is about time away. RPO is about data lost."],
["Why can a slow answer be worse than a quick refusal?", "Devices repeat, and the load grows", "The refusal costs more to bill", "Slow answers use a different port", "Customers prefer an error message", "Repeats add load exactly when there is none to spare."]
], [
["A customer asks for a 5G slice. What is the best first question?", "What goes wrong today?", "How many slices do you want?", "Which supplier do you prefer?", "When can you sign the order?", "Find the need behind the requested solution."],
["Which requirement can be tested?", "95% of answers in 200 ms at 2,500 a second", "The system must be modern, fast and scalable", "Answers must arrive in real time for all users", "The platform should be easy to use every day", "It has a number and a condition. Add where it is measured."],
["Which option should every comparison include?", "Change nothing", "The most expensive one", "The newest technology", "One that can't be built", "Doing nothing also has a cost and a risk."],
["What is often missing from a decision record, although it matters most later?", "The price of the decision", "The logo of the supplier", "The name of the meeting room", "The number of pages", "Every real decision has a disadvantage."],
["A costs 1 crore plus 80 lakh a year. B costs 3 crore plus 30 lakh a year. Which is cheaper over 5 years?", "B, with 4.5 crore", "A, with 4 crore", "A, with 1.8 crore", "Both are the same", "A: 1 + 5 x 0.8 = 5 crore. B: 3 + 5 x 0.3 = 4.5 crore."],
["In a migration, 14 of 1,000 test bills differ. What do you do?", "Find the reason and fix the rule", "Correct the 14 bills by hand", "Accept it, since 14 is few", "Move everyone and wait for calls", "The same rule will fail again in the next group."]
]);

WORDS.push(...`5G-RG|Home router that connects to the 5G core itself.
ATSSS|One session that can use 5G and WiFi: steering, switching, splitting.
Decision record|Half a page that says what was decided, why, and at what price.
DWR / DWA|Diameter watchdog: are you still there?
Fail open / fail closed|When a system can't be reached: continue, or refuse.
Headroom|Capacity kept free for growth and bad days.
RPO|How much recent data may be lost in a failure.
RTO|How long a system may be away after a failure.
State|What a system remembers about running sessions.
TNGF|Brings trusted WiFi into the 5G core.
TPS|Transactions per second.
UDSF|5G store where functions can keep their session data.
W-AGF|Gateway that connects fixed lines to the 5G core.`.split("\n").map(x => x.split("|")));
WORDS.sort((a, b) => a[0].localeCompare(b[0], "en"));

// Phase 2 in depth: every 5G node, end to end (lessons 19 to 23, shown after lesson 8)
LESSONS.push(
{ ph: 2, g: "5G in depth: every node, end to end", t: "The nodes that carry you", s: "gNB, AMF, SMF, UPF", flow: "wake", parts: [
  { t: "The whole 5G map on one page",
    scene: "A big hospital looks confusing until you see the board at the entrance: reception, doctors, records, pharmacy, billing. After that, every corridor makes sense.",
    pic: { h: 275, n: { d: [170, 25, "UDM  AUSF  PCF  CHF"], a: [110, 100, "AMF", "h"], s: [250, 100, "SMF", "h"], p: [40, 185, "Phone"], g: [140, 185, "gNB", "h"], u: [250, 185, "UPF", "h"], i: [250, 250, "Internet"] }, l: [["a", "d"], ["s", "d"], ["a", "s", "N11"], ["p", "g"], ["g", "a", "N2"], ["s", "u", "N4"], ["g", "u", "N3"], ["u", "i", "N6"]] },
    body: "<p>Group the nodes by job, and the map becomes small:</p><table><tr><th>Job</th><th>Nodes</th></tr><tr><td>Carry you</td><td>gNB, AMF, SMF, UPF</td></tr><tr><td>Know you</td><td>UDM, UDR, AUSF</td></tr><tr><td>Decide for you</td><td>PCF, CHF, NSSF</td></tr><tr><td>Help the others</td><td>NRF, SCP, BSF</td></tr><tr><td>Guard the doors</td><td>SEPP, NEF</td></tr></table><p>The <b>data path</b> is only phone, gNB, UPF, internet. Everything else is <b>control</b>: it decides how that path behaves.</p>",
    arch: "When someone shows you a diagram with thirty boxes, ask one question first: which of these does a customer's packet really pass through?",
    note: "Three nodes carry the packet: phone, gNB, UPF. The rest give orders." },
  { t: "gNB: the only node that touches the air",
    scene: "A traffic policeman at a busy crossing decides, second by second, who moves and who waits. He doesn't know where you're going or who pays for your petrol.",
    pic: { h: 205, n: { p: [45, 100, "Phone"], d: [135, 100, "DU", "h"], c: [225, 45, "CU control", "h"], u: [225, 155, "CU data", "h"], a: [315, 45, "AMF"], f: [315, 155, "UPF"] }, l: [["p", "d"], ["d", "c", "F1"], ["d", "u", "F1"], ["c", "a"], ["u", "f"]] },
    body: "<p>The <b>gNB</b> is the 5G base station. It:</p><ul><li>decides who sends and who waits, a thousand times a second or more</li><li>encrypts the radio link</li><li>puts each QoS flow into a radio lane, called a <b>DRB</b></li><li>decides on handovers</li></ul><p>It can be split: the <b>DU</b> stays near the antenna for fast work, the <b>CU</b> can sit further away and serve many DUs. The link between them is <b>F1</b>.</p><p>It speaks <b>N2</b> to the AMF for control and <b>N3</b> to the UPF for data.</p>",
    fail: "The phones in that area lose service or move to a neighbour cell. The core is healthy, so core alarms alone may show only a lost N2 link.",
    note: "The gNB shares the air. It doesn't know the plan or the balance." },
  { t: "AMF: the front desk that never carries bags",
    scene: "A hotel receptionist checks your ID, gives you a key card and knows if you're in or out. She calls the porter for your bags. She never carries them.",
    pic: { h: 225, n: { a: [170, 110, "AMF", "h"], p: [45, 60, "Phone"], g: [45, 160, "gNB"], u: [170, 28, "AUSF, UDM"], s: [295, 60, "SMF"], c: [295, 160, "PCF"], n: [170, 195, "NSSF"] }, l: [["p", "a", "N1"], ["g", "a", "N2"], ["a", "u"], ["a", "s", "N11"], ["a", "c", "N15"], ["a", "n"]] },
    body: "<p>The <b>AMF</b> looks after access and movement:</p><ul><li>registration, and starting the identity check</li><li>encryption of its own talk with the phone (<b>N1</b>, called <b>NAS</b>)</li><li>knowing the area where the phone is, and paging it</li><li>choosing an SMF, then passing session messages on <b>without handling them itself</b></li></ul><p>One phone has <b>one AMF</b>, even with several sessions. Each session can have its own SMF.</p>",
    fail: "Open data sessions can continue for a while. But nobody can join, sleeping phones can't be paged, and some moves fail. An <b>AMF set</b> lets another member take over.",
    note: "AMF: who you are, where you are, awake or asleep." },
  { t: "SMF: the planner of every session",
    scene: "A wedding planner books the hall, the menu and the cars, and tells each team what to do. On the day, she serves no food and drives no car.",
    pic: { h: 235, n: { s: [170, 115, "SMF", "h"], a: [45, 115, "AMF"], d: [75, 30, "UDM"], p: [170, 30, "PCF"], c: [265, 30, "CHF"], u: [170, 205, "UPF"] }, l: [["a", "s", "N11"], ["s", "d", "N10"], ["s", "p", "N7"], ["s", "c", "N40"], ["s", "u", "N4"]] },
    body: "<p>The <b>SMF</b> owns each data session from start to end:</p><ul><li>checks the session subscription in the UDM (<b>N10</b>)</li><li>gives the phone its IP address</li><li>asks the PCF for rules (<b>N7</b>) and the CHF for quota (<b>N40</b>)</li><li>chooses a UPF and programs it (<b>N4</b>)</li></ul><p>If you know the PGW, you know most of this. The SMF is the thinking half of the PGW, plus the session work of the MME.</p>",
    fail: "Existing traffic keeps flowing on the rules that the UPF already has. New sessions and changes stop, and quota can't be renewed.",
    arch: "The SMF has the most neighbours of any node. In a project, most integration problems appear here first. Plan its tests early.",
    note: "SMF plans the session. UPF does the work." },
  { t: "UPF: the only core node in the data path",
    scene: "At a toll plaza, a worker follows a printed list: this lane, this price, this speed. He doesn't write the list. If it's empty, he can't let you through.",
    pic: { h: 215, n: { s: [170, 28, "SMF"], g: [50, 115, "gNB"], u: [170, 115, "UPF", "h"], i: [290, 115, "Internet"], o: [170, 195, "Another UPF"] }, l: [["s", "u", "N4"], ["g", "u", "N3"], ["u", "i", "N6"], ["u", "o", "N9"]] },
    body: "<p>The SMF gives the <b>UPF</b> four kinds of rules over N4:</p><table><tr><th>Rule</th><th>Question it answers</th></tr><tr><td><b>PDR</b></td><td>Which packets is this about?</td></tr><tr><td><b>FAR</b></td><td>Forward, hold or drop them?</td></tr><tr><td><b>QER</b></td><td>How fast, and with what marking?</td></tr><tr><td><b>URR</b></td><td>What to count, and when to report?</td></tr></table><p>So a speed limit is a <b>QER</b>, and a used-up quota is noticed through a <b>URR</b>.</p>",
    fail: "Sessions anchored here lose data at once, because their IP address lives here. The phones must build new sessions through another UPF.",
    note: "PDR finds, FAR sends, QER limits, URR counts." },
  { t: "Five languages, and where to listen",
    scene: "In one Mumbai office you hear Marathi, Hindi, Gujarati and English. If you know who speaks what, you know which desk is talking before you see it.",
    pic: { h: 225, n: { p: [45, 40, "Phone"], a: [170, 40, "AMF", "h"], n: [295, 40, "Other NFs"], g: [45, 125, "gNB"], s: [295, 125, "SMF"], u: [170, 195, "UPF", "h"] }, l: [["p", "a", "NAS"], ["a", "n", "HTTP/2"], ["g", "a", "NGAP"], ["s", "u", "PFCP"], ["g", "u", "GTP-U"]] },
    body: "<p>Five protocols cover almost every core trace:</p><table><tr><th>Where</th><th>Protocol</th><th>Runs on</th></tr><tr><td>N1</td><td>NAS</td><td>inside N2</td></tr><tr><td>N2</td><td>NGAP</td><td>SCTP 38412</td></tr><tr><td>N3, N9</td><td>GTP-U</td><td>UDP 2152</td></tr><tr><td>N4</td><td>PFCP</td><td>UDP 8805</td></tr><tr><td>Between core functions</td><td>HTTP/2, JSON</td><td>TCP, usually TLS</td></tr></table><p>N1 is encrypted after security starts, so a capture on N2 shows you NGAP but not always the NAS inside.</p>",
    arch: "Ask for trace access in the design phase. With TLS everywhere, you can't simply capture between two functions, so agree how engineers will see the messages.",
    note: "NAS, NGAP, GTP-U, PFCP, HTTP/2. Five languages, one core." }
]},
{ ph: 2, t: "The nodes that know and decide", s: "UDM, AUSF, PCF, CHF, NSSF and helpers", flow: "boost", parts: [
  { t: "UDM and UDR: the clerk and the cupboard",
    scene: "In a records office, the clerk checks who you are and what you may see. The papers are in the cupboard behind him. Change the clerk, and the papers stay.",
    pic: { h: 230, n: { a: [50, 35, "AMF"], s: [50, 105, "SMF"], u: [170, 70, "UDM", "h"], r: [280, 125, "UDR", "h"], p: [170, 190, "PCF"] }, l: [["a", "u", "N8"], ["s", "u", "N10"], ["u", "r", "N35"], ["p", "r", "N36"]] },
    body: "<p>Your HSS becomes two parts:</p><ul><li><b>UDM</b>: the logic. It opens the SUCI, creates the challenge, gives out the profile, and remembers which AMF and SMF serve you</li><li><b>UDR</b>: the store. Subscriptions for the UDM, policy data for the PCF</li></ul><p>The PCF reads the UDR directly over N36. This is your <b>SPR</b>, with a new name and a shared home.</p>",
    fail: "UDM down: people already registered carry on. New registrations and new sessions fail. UDR down can hurt the UDM and the PCF together.",
    arch: "Provisioning writes into the UDR. So \"the customer paid but nothing changed\" is often a provisioning question, not a core one.",
    note: "UDM thinks, UDR remembers." },
  { t: "AUSF, and the chain of keys",
    scene: "A bank keeps the master key in a vault. The branch gets a key made for that branch, the cashier gets one for the drawer. Lose the drawer key, and the vault is still safe.",
    pic: { h: 280, n: { k: [170, 25, "K: SIM and UDM only"], a: [170, 92, "Key at the AUSF", "h"], m: [170, 159, "Key at the AMF"], n: [85, 235, "NAS keys"], g: [255, 235, "Key at the gNB"] }, l: [["k", "a"], ["a", "m"], ["m", "n"], ["m", "g"]] },
    body: "<p>The <b>AUSF</b> runs the check in the home network. After success, each level gets a key <b>made from</b> the one above:</p><ol><li><b>K</b> never leaves the SIM and the home network</li><li>A key for the AUSF</li><li>From it, a key for the serving network and its AMF</li><li>From that, keys for NAS and for the gNB</li></ol><p>Nobody can calculate upwards. And the phone makes the same keys by itself, so none of them travels over the air.</p>",
    fail: "AUSF down: phones that are already in can stay. Anyone who needs a new full check can't get in.",
    note: "Keys flow down, never up, and never over the air." },
  { t: "PCF and BSF: who holds this customer's rules?",
    scene: "A school has six counsellors. A parent calls about one child. The office keeps a list of which counsellor has which child, so the call goes to the right person.",
    pic: { h: 245, n: { a: [50, 140, "App or IMS"], b: [170, 35, "BSF", "h"], p: [285, 35, "PCF 1"], q: [285, 140, "PCF 2", "h"], r: [285, 210, "PCF 3"] }, l: [["q", "b", "I have her"], ["a", "b", "who has her?"], ["a", "q", "request"]] },
    body: "<p>The <b>PCF</b> gives rules for sessions (N7), for access and movement (N15), and for the phone itself (URSP).</p><p>With several PCFs, a new problem appears: IMS wants quality for one customer. <b>Which PCF has her session?</b></p><p>The <b>BSF</b> keeps that link: IP address and data network on one side, PCF on the other. In 4G, your <b>DRA</b> did this so that Rx reached the same PCRF as Gx.</p>",
    fail: "No link in the BSF: the voice call starts, but the request for quality can't find the right PCF. Data works, voice doesn't. You've seen this with Rx.",
    note: "BSF: the DRA's session binding, as its own node." },
  { t: "CHF: the counter that never closes",
    scene: "At a petrol pump you say: fill for 500. The pump stops at 500. If the meter is broken, the owner must decide: close, or trust people and write it down?",
    pic: { h: 205, n: { s: [55, 65, "SMF"], c: [170, 65, "CHF", "h"], p: [285, 65, "PCF"], b: [170, 170, "Billing"] }, l: [["s", "c", "N40"], ["p", "c", "N28"], ["c", "b", "records"]] },
    body: "<p>The <b>CHF</b> has two neighbours in the core and one outside:</p><ul><li><b>SMF, N40</b>: give quota, collect usage. Your Gy and Gz in one</li><li><b>PCF, N28</b>: tell it when a spending limit is reached. Your Sy</li><li><b>Billing</b>: the records for the invoice</li></ul><p>The chain for one counted megabyte: the UPF counts it (URR), the SMF reports it, the CHF prices it, billing bills it.</p>",
    arch: "Decide the failure rule for each product, not for the whole network. Continuing free may be fine for home internet and wrong for international roaming.",
    note: "UPF counts, SMF reports, CHF prices, billing bills." },
  { t: "NSSF: which building do you belong to?",
    scene: "A campus has one gate and several buildings. The guard at the gate looks at your card and sends you to the right building. Sometimes that building has its own reception, so he sends you there.",
    pic: { h: 215, n: { p: [45, 105, "Phone"], a: [140, 105, "AMF"], n: [140, 28, "NSSF", "h"], x: [275, 60, "Slice 1: phones"], y: [275, 155, "Slice 2: factory"] }, l: [["p", "a"], ["a", "n", "N22"], ["a", "x"], ["a", "y"]] },
    body: "<p>Three lists are easy to mix up:</p><table><tr><th>List</th><th>Meaning</th></tr><tr><td>Subscribed</td><td>What the customer has bought</td></tr><tr><td>Requested</td><td>What the phone asks for now</td></tr><tr><td><b>Allowed</b></td><td>What it gets, here, now</td></tr></table><p>The AMF can work this out itself, or ask the <b>NSSF</b>. If the first AMF can't serve those slices, the phone is passed to an AMF that can.</p>",
    fail: "Subscribed but not allowed here: the slice was sold, but it isn't set up in this area. Check area by area before you sell it.",
    note: "Bought, asked for, allowed. Only the third one works." },
  { t: "The helpers and the guards",
    scene: "Nobody visits a building to meet the lift operator, the guard or the notice board. Remove them for one day, and see how long the building works.",
    pic: { h: 215, n: { o: [55, 60, "Partner app"], e: [170, 60, "NEF", "h"], v: [62, 155, "Other operator"], s: [170, 155, "SEPP", "h"], c: [285, 105, "Core"] }, l: [["o", "e", "N33"], ["e", "c"], ["v", "s", "N32"], ["s", "c"]] },
    body: "<table><tr><th>Node</th><th>Job in one line</th></tr><tr><td><b>NRF</b></td><td>Register of all functions, and issuer of passes</td></tr><tr><td><b>SCP</b></td><td>Routes requests between functions, as a DRA did</td></tr><tr><td><b>NEF</b></td><td>Safe door for outside applications</td></tr><tr><td><b>SEPP</b></td><td>Safe door for other operators</td></tr><tr><td><b>AF</b></td><td>Any application that asks the core for something, such as IMS</td></tr><tr><td><b>NWDAF</b></td><td>Collects data and gives analytics</td></tr><tr><td><b>SMSF</b></td><td>Text messages over NAS</td></tr><tr><td><b>LMF</b></td><td>Works out the phone's position</td></tr></table>",
    arch: "Not every network needs all of them on day one. For each box, ask which product needs it, and leave it out until you have an answer.",
    note: "NEF faces applications. SEPP faces operators." }
]},
{ ph: 2, t: "One phone, from power-on to web page", s: "The full story in 27 steps", flow: "e2e", parts: [
  { t: "The whole journey in six stops",
    scene: "A train journey is easy to explain by its big stations. Nobody starts with the signals. When something goes wrong, you first ask: after which station?",
    pic: { h: 295, n: { a: [90, 25, "1 Find a cell"], b: [250, 25, "2 Radio link"], c: [250, 110, "3 Prove who"], d: [90, 110, "4 Registered"], e: [90, 195, "5 Session"], f: [250, 195, "6 First packet", "h"], g: [250, 270, "Web page"] }, l: [["a", "b"], ["b", "c"], ["c", "d"], ["d", "e"], ["e", "f"], ["f", "g"]] },
    body: "<table><tr><th>Stop</th><th>Who works</th><th>You have now</th></tr><tr><td>1 Find a cell</td><td>Phone, gNB</td><td>A place to knock</td></tr><tr><td>2 Radio link</td><td>Phone, gNB</td><td>A line to the gNB</td></tr><tr><td>3 Prove who</td><td>AMF, AUSF, UDM</td><td>Trust and keys</td></tr><tr><td>4 Registered</td><td>AMF, UDM, PCF</td><td>Temporary name, slices</td></tr><tr><td>5 Session</td><td>SMF, PCF, CHF, UPF</td><td>IP address, rules</td></tr><tr><td>6 First packet</td><td>gNB, UPF</td><td>Internet</td></tr></table><p>For any complaint, find <b>the last stop that worked</b>. The fault is just after it.</p>",
    note: "Find, link, prove, register, session, packet." },
  { t: "Stops 1 and 2: before the core knows you",
    scene: "You arrive in a new city at night and listen for a language you know. You read the shop boards before you knock on a door. The people inside don't know yet that you exist.",
    pic: { h: 235, n: { p: [60, 115, "Phone"], g: [270, 45, "Cell: my operator", "h"], h: [270, 115, "Cell: other one"], i: [270, 185, "Cell: barred"] }, l: [["g", "p"], ["h", "p"], ["i", "p"]] },
    body: "<ol><li>The phone searches the frequencies it knows and locks on to a signal</li><li>It reads what the cell broadcasts: operator, area, and whether new phones may enter</li><li>It picks a suitable cell and knocks (<b>random access</b>)</li><li>The gNB opens a control link, called an <b>RRC connection</b></li></ol><p>The first core message, the Registration Request, travels inside this link. The gNB then chooses an AMF and passes it on.</p>",
    fail: "Nothing in the core logs at all? Then the phone never got past stop 2. Look at coverage, barring and the phone's bands, not at the AMF.",
    note: "No trace in the core means: look at the radio first." },
  { t: "Stops 3 and 4: proof, keys, welcome",
    scene: "At a company gate, the guard calls your head office to confirm you. Then you get a badge, a map of the floors you may enter, and a new visitor number.",
    pic: { h: 230, n: { p: [45, 115, "Phone"], a: [155, 115, "AMF", "h"], u: [280, 22, "AUSF, UDM"], c: [280, 115, "PCF"], n: [280, 205, "NSSF"] }, l: [["p", "a"], ["a", "u", "1 proof"], ["a", "c", "3 rules"], ["a", "n", "2 slices"]] },
    body: "<p>What the AMF gets done before it says Accept:</p><ol><li><b>Proof</b>: the challenge from the home network, answered by the SIM</li><li><b>Keys</b>: security on NAS starts</li><li><b>Profile</b>: the AMF signs in at the UDM and reads the subscription</li><li><b>Slices</b>: which ones are allowed here</li><li><b>Access rules</b>: from the PCF, if it is used</li></ol><p>The Accept brings the <b>5G-GUTI</b>, the allowed slices and the registration area. The phone is known, but it <b>can't open a web page yet</b>.</p>",
    arch: "A meter that reports once a day and a phone with video both pass these stops. Millions of quiet devices load the AMF and UDM, not the UPF.",
    note: "Registered means known. It doesn't mean connected." },
  { t: "Stop 5: what a session really contains",
    scene: "A hotel booking is more than a room number. It has the room type, the dates, breakfast or not, and the card that pays. Change one line, and it's a different stay.",
    pic: { h: 240, n: { s: [170, 118, "PDU session", "h"], a: [70, 35, "DNN: internet"], b: [265, 35, "Slice"], c: [55, 118, "IP address"], d: [290, 118, "SSC mode"], e: [80, 205, "QoS flows"], f: [260, 205, "Session limit"] }, l: [["s", "a"], ["s", "b"], ["s", "c"], ["s", "d"], ["s", "e"], ["s", "f"]] },
    body: "<ul><li><b>DNN and slice</b>: where to, and through which network part</li><li><b>Type</b>: IPv4, IPv6, both, Ethernet or unstructured</li><li><b>QoS flows</b>: always one default flow, more when needed</li><li><b>Session-AMBR</b>: the speed limit for ordinary traffic</li></ul><p><b>SSC mode</b> says what happens to the IP address when you move far away:</p><table><tr><th>Mode</th><th>Behaviour</th></tr><tr><td>1</td><td>Keep the same UPF anchor and address</td></tr><tr><td>2</td><td>Break, then make a new one</td></tr><tr><td>3</td><td>Make the new one, then break the old</td></tr></table>",
    arch: "Voice needs mode 1. An app at the edge may prefer mode 3: a nearer UPF, if the app can live with a new address.",
    note: "A session is an address plus promises." },
  { t: "Stop 6: inside your first packet",
    scene: "You put a letter in an envelope. The courier puts that envelope in his own bag with a route label. At the last office he removes the bag, and your envelope continues as it was.",
    pic: { h: 230, n: { p: [45, 40, "Phone"], g: [155, 40, "gNB"], u: [300, 40, "UPF", "h"], x: [205, 115, "GTP-U: TEID + QFI", "h"], y: [205, 155, "Your IP packet"], i: [295, 210, "Internet"] }, l: [["p", "g"], ["g", "u", "N3"], ["u", "i"]] },
    body: "<ol><li>The phone's app makes an IP packet. The phone picks the QoS flow with its <b>QoS rules</b></li><li>Over the air it travels in a radio lane, encrypted</li><li>The gNB wraps it: outer IP, UDP and <b>GTP-U</b>, with the <b>TEID</b> (whose tunnel) and the <b>QFI</b> (which flow)</li><li>The UPF finds the matching <b>PDR</b>, unwraps, counts, limits and sends it to N6</li></ol><p>The wrapping adds about <b>44 bytes</b> with IPv4. A full 1,500-byte packet needs 1,544 on N3.</p>",
    fail: "The transport network allows only 1,500 bytes: small pages open, large ones hang, ping works. An old problem that you may know from GTP in 4G.",
    note: "TEID says whose. QFI says how. The UPF unwraps both." },
  { t: "The first second of a web page",
    scene: "Before you visit a shop you look up its address, then you go, then you ask, then you pay. If the address book is slow, the shop looks slow.",
    pic: { h: 235, n: { p: [50, 115, "Phone"], u: [165, 115, "UPF", "h"], d: [285, 22, "DNS"], w: [285, 115, "Web server"], c: [165, 205, "SMF, CHF"] }, l: [["p", "u"], ["u", "d", "1 where?"], ["u", "w", "2 page"], ["u", "c", "3 usage"]] },
    body: "<ol><li><b>DNS</b>: the phone asks where the site is. This is usually the first real packet</li><li><b>TCP and TLS, or QUIC</b>: the connection is opened and secured</li><li><b>The page</b> arrives</li><li>In the background the UPF <b>counts</b>, and the SMF reports to the CHF when a limit is near</li></ol><p>The addresses of the DNS servers came with the session, from the SMF.</p>",
    fail: "Wrong DNS address in the SMF: the phone shows 5G and has an IP address, ping to a number works, and no site opens. The core counters look fine.",
    arch: "\"5G is slow\" is often DNS, the N6 firewall or the website. Measure each part before you add radio capacity.",
    note: "The first packet is usually a question: where is it?" }
]},
{ ph: 2, t: "Moving, sleeping and signing off", s: "Handover, paging, release", flow: "hand5", parts: [
  { t: "Two questions, four states",
    scene: "A hotel guest can be checked in or checked out. And a guest who is checked in can be awake or asleep. The front desk needs to know both.",
    pic: { h: 215, n: { o: [70, 105, "Not registered"], i: [255, 45, "Registered, idle"], c: [245, 165, "Registered, active", "h"] }, l: [["o", "c", "register"], ["c", "i", "quiet"], ["i", "c"]] },
    body: "<p>The AMF keeps two facts about each phone:</p><table><tr><th>Question</th><th>Answers</th></tr><tr><td>Is it registered?</td><td><b>RM</b>: registered or deregistered</td></tr><tr><td>Is there a live signalling link?</td><td><b>CM</b>: connected or idle</td></tr></table><p>When a phone is quiet, the gNB asks to release the link. The phone goes <b>idle</b> and saves battery. Its session and IP address <b>stay</b>. Only the N3 tunnel to the gNB is removed.</p>",
    note: "Idle phones keep their IP address and lose only their lane." },
  { t: "Waking a sleeping phone",
    scene: "A courier has a parcel, but the guest is asleep. Reception doesn't know which room, only which floor. So they call out on the whole floor.",
    pic: { h: 225, n: { s: [285, 45, "Message"], u: [195, 45, "UPF"], m: [195, 115, "SMF, AMF", "h"], g: [70, 60, "gNB 1"], h: [70, 125, "gNB 2"], i: [70, 190, "gNB 3"] }, l: [["s", "u"], ["u", "m", "data waiting"], ["m", "g"], ["m", "h"], ["m", "i"]] },
    body: "<p>You played this as the flow of lesson 19. The key points:</p><ul><li>The UPF (or the SMF) <b>holds</b> the first packets</li><li>The AMF knows only the <b>registration area</b>, so several gNBs call the phone. This is <b>paging</b></li><li>The phone answers with a <b>Service Request</b>, and the lane is built again</li></ul><p>If the phone itself has something to send, it simply starts with the Service Request. No paging is needed.</p>",
    arch: "Large area: fewer location reports, more paging. Small area: the opposite. Moving trains and quiet meters need different answers.",
    note: "Page the area, wake the phone, rebuild the lane." },
  { t: "Inactive: a light sleep",
    scene: "Deep sleep needs an alarm clock and tea. A nap on the sofa needs only: hey, wake up. You're back in the talk in a second.",
    pic: { h: 240, n: { a: [170, 28, "Connected"], b: [170, 118, "Inactive", "h"], c: [170, 208, "Idle"] }, l: [["a", "b", "nap"], ["b", "c", "deep sleep"]] },
    body: "<p>5G adds a third radio state, <b>RRC inactive</b>:</p><table><tr><th></th><th>Idle</th><th>Inactive</th></tr><tr><td>gNB remembers the phone</td><td>No</td><td>Yes</td></tr><tr><td>Core thinks</td><td>Idle</td><td>Still connected</td></tr><tr><td>Who starts paging</td><td>AMF</td><td>gNB</td></tr><tr><td>Return to data</td><td>Slower</td><td>Fast</td></tr></table><p>Phones wake up hundreds of times a day for tiny messages. Inactive saves most of those trips to the core.</p>",
    arch: "It takes load off the AMF and SMF. When you size a core, ask how much the radio supplier really uses it, then look at measured numbers.",
    note: "Inactive: the phone sleeps, and the core doesn't notice." },
  { t: "Handover: the call that doesn't drop",
    scene: "Two runners in a relay hold the stick together for a moment. The first lets go only when the second has it. The crowd sees one smooth run.",
    pic: { h: 240, n: { p: [50, 115, "Phone"], a: [165, 45, "Old gNB"], b: [165, 185, "New gNB", "h"], u: [290, 115, "UPF"] }, l: [["p", "a"], ["p", "b"], ["a", "b", "Xn"], ["a", "u"], ["b", "u"]] },
    body: "<p>Two ways to move an active phone:</p><table><tr><th></th><th>Xn handover</th><th>N2 handover</th></tr><tr><td>Who prepares it</td><td>The two gNBs directly</td><td>The AMF in the middle</td></tr><tr><td>Used when</td><td>A link between them exists</td><td>No such link, or a new AMF is needed</td></tr><tr><td>Speed</td><td>Quicker</td><td>More steps</td></tr></table><p>In both cases the <b>UPF anchor and the IP address stay</b>. The UPF only learns a new gNB tunnel.</p>",
    fail: "After every move, voice becomes one-way or data stops: suspect the path switch. The phone has moved, and the UPF still sends to the old gNB.",
    note: "The radio moves first. Then the UPF follows." },
  { t: "The proof of life",
    scene: "An old uncle who lives alone calls his niece every evening at eight. If the call doesn't come, she waits a few minutes, then she worries.",
    pic: { h: 190, n: { p: [60, 95, "Phone"], a: [275, 95, "AMF", "h"], t: [168, 165, "No call: mark as away"] }, l: [["p", "a", "still here"]] },
    body: "<p>An idle phone that doesn't move sends nothing. Is it there, or is it in the river? So it repeats its registration <b>periodically</b>. The standard default is <b>54 minutes</b>, and operators change it.</p><p>If the report doesn't come:</p><ol><li>The AMF waits a little longer than the timer</li><li>It marks the phone as not reachable and stops paging it</li><li>After more time, it removes the registration</li></ol>",
    arch: "10 lakh meters with a 54-minute timer make about 310 registrations a second, and carry no data. For quiet devices, make this timer long.",
    note: "Short timers: fresh facts, heavy load." },
  { t: "Switching off properly",
    scene: "When you leave a rented flat, you return the keys, stop the milk and settle the electricity. Forget one, and somebody keeps sending bills.",
    pic: { h: 240, n: { p: [45, 60, "Phone"], a: [145, 60, "AMF"], s: [245, 60, "SMF", "h"], u: [65, 145, "UPF: rules off"], c: [165, 215, "PCF: closed"], h: [272, 160, "CHF: last usage"] }, l: [["p", "a", "bye"], ["a", "s"], ["s", "u"], ["s", "c"], ["s", "h"]] },
    body: "<p>At switch-off the phone sends a <b>Deregistration Request</b> and doesn't wait. The core then cleans up:</p><ol><li>The AMF tells each SMF to release its session</li><li>The SMF removes the rules in the UPF and collects the <b>last usage</b></li><li>It closes the policy at the PCF and the charging at the CHF</li><li>The AMF closes its own policy link and the N2 link</li></ol><p>In 4G terms: CCR-T on Gx, and CCR-T on Gy.</p>",
    fail: "The CHF never hears the end: quota stays reserved, and the customer sees less balance than he has. Look for sessions that exist in only one of two systems.",
    note: "Every create needs a delete. Check that they match." }
]},
{ ph: 2, t: "When 5G says no, and when it travels", s: "Causes, faults, roaming", flow: "roam5", parts: [
  { t: "First question: which stop, which node?",
    scene: "A good doctor doesn't start with a brain scan. Where does it hurt, since when, and does it hurt others in the family too?",
    pic: { h: 280, n: { a: [170, 25, "In the core logs?"], b: [170, 95, "Registered?"], c: [170, 165, "Has a session?"], d: [170, 235, "Packets both ways?", "h"], w: [285, 25, "no: radio", "x"], x: [285, 95, "no: AMF side", "x"], y: [285, 165, "no: SMF side", "x"] }, l: [["a", "b"], ["b", "c"], ["c", "d"]] },
    body: "<p>Four questions, always in this order:</p><ol><li><b>Does the core see the phone?</b> No: radio, coverage, barring</li><li><b>Is it registered?</b> No: AMF, AUSF, UDM, slices</li><li><b>Does it have a session?</b> No: SMF, UDM, PCF, CHF, DNN</li><li><b>Do packets pass in both directions?</b> No: UPF, N3, N6, DNS</li></ol><p>Then ask about scope: one phone, one model, one area, one slice, or everyone? <b>Scope often names the node</b> before you open a trace.</p>",
    note: "Last stop that worked, then who else is hurt." },
  { t: "The AMF says no: registration causes",
    scene: "\"You can't enter\" can mean wrong ticket, wrong gate, or the hall is full. The guard usually says which. People just don't listen to the number.",
    pic: { h: 215, n: { p: [50, 105, "Phone"], a: [165, 105, "AMF", "h"], u: [285, 35, "UDM: may he?"], n: [285, 105, "Slices?"], l: [285, 175, "Load?"] }, l: [["a", "p", "reject"], ["a", "u"], ["a", "n"], ["a", "l"]] },
    body: "<p>A Registration Reject carries a cause number. Worth knowing:</p><table><tr><th>Cause</th><th>Meaning</th><th>Look at</th></tr><tr><td>3</td><td>Illegal UE</td><td>SIM, authentication</td></tr><tr><td>7</td><td>5GS services not allowed</td><td>5G in the profile</td></tr><tr><td>11</td><td>PLMN not allowed</td><td>Roaming agreement</td></tr><tr><td>15</td><td>No suitable cells in this area</td><td>Area restriction</td></tr><tr><td>22</td><td>Congestion</td><td>AMF load</td></tr><tr><td>62</td><td>No network slices available</td><td>Slice set-up, area</td></tr></table>",
    fail: "After some causes a phone doesn't try again until it is restarted or the SIM is changed. So you fix the profile, and the customer says: still not working.",
    note: "Read the cause number before you read the logs." },
  { t: "The SMF says no: session causes",
    scene: "You're inside the restaurant, but the kitchen says no. The dish isn't on the menu, your coupon doesn't cover it, or the kitchen is full. Three different fixes.",
    pic: { h: 215, n: { p: [50, 105, "Phone"], s: [165, 105, "SMF", "h"], u: [285, 35, "UDM: bought?"], c: [285, 105, "PCF, CHF"], f: [285, 175, "UPF: room?"] }, l: [["s", "p", "reject"], ["s", "u"], ["s", "c"], ["s", "f"]] },
    body: "<table><tr><th>Cause</th><th>Meaning</th><th>Look at</th></tr><tr><td>26</td><td>Insufficient resources</td><td>Capacity, address pool</td></tr><tr><td>27</td><td>Missing or unknown DNN</td><td>DNN name, on the phone and in the core</td></tr><tr><td>29</td><td>User authentication failed</td><td>The company's AAA server</td></tr><tr><td>33</td><td>Service option not subscribed</td><td>The profile in the UDM</td></tr><tr><td>69</td><td>Insufficient resources for this slice</td><td>Slice limits</td></tr></table><p>Cause 29 is your home ground: a company's own <b>RADIUS or Diameter AAA</b> can still check a user during session set-up.</p><p>Sometimes the AMF stops a wrong DNN before any SMF is asked. Then you see cause <b>91</b> from the AMF.</p>",
    arch: "Suppliers don't always use the same cause for the same fault. In acceptance tests, make each failure happen and write down what you see.",
    note: "Registered but no session: ask the SMF, not the AMF." },
  { t: "Between functions: HTTP tells you",
    scene: "A shop's shutter down, a shop that says \"we don't know you\", and a shop with a long queue. All three mean no tea, but only one gets better by waiting.",
    pic: { h: 190, n: { s: [55, 95, "SMF"], u: [285, 95, "UDM", "h"], x: [170, 160, "404 + cause: user not found"] }, l: [["s", "u", "GET profile"]] },
    body: "<p>In place of Diameter result codes you read an <b>HTTP status</b>, and a small JSON text with the <b>cause</b>:</p><table><tr><th>Status</th><th>Usually means</th></tr><tr><td>400</td><td>The request has a mistake</td></tr><tr><td>401, 403</td><td>No valid pass, or not allowed</td></tr><tr><td>404</td><td>This user or session isn't known here</td></tr><tr><td>429, 503</td><td>Too busy, try later or elsewhere</td></tr><tr><td>504</td><td>Somebody further on didn't answer</td></tr></table><p>So 5003 on Diameter feels like 403 here, and 3004 (too busy) feels like 503.</p>",
    arch: "Repeat after 503, with a pause. Never repeat after 400 or 404, because the answer won't change and you only add load.",
    note: "4xx: something is wrong with the request. 5xx: something is wrong with the server." },
  { t: "One failure, one signature",
    scene: "A mechanic hears the engine and says: fuel pump. He has no magic. He has heard each fault before, and he remembers the sound.",
    pic: { h: 215, n: { a: [90, 40, "Nobody can join"], b: [90, 110, "No new sessions"], c: [90, 180, "Data stops at once"], x: [270, 40, "AMF, AUSF, UDM"], y: [270, 110, "SMF, PCF, UDM"], z: [270, 180, "UPF, N3, N6", "h"] }, l: [["a", "x"], ["b", "y"], ["c", "z"]] },
    body: "<table><tr><th>What people see</th><th>First suspect</th></tr><tr><td>Everyone online is fine, nobody can join</td><td>AUSF or UDM</td></tr><tr><td>Messages arrive only when the screen is on</td><td>Paging, AMF</td></tr><tr><td>Registered, no IP address</td><td>SMF, or its neighbours</td></tr><tr><td>Data stopped for many at the same second</td><td>UPF</td></tr><tr><td>Data fine, voice calls fail</td><td>IMS, or PCF and BSF</td></tr><tr><td>Speed stays low after a recharge</td><td>CHF to PCF, N28</td></tr><tr><td>Only roamers are hurt</td><td>SEPP</td></tr></table>",
    note: "Learn the sound of each node." },
  { t: "5G abroad: two ways home",
    scene: "In another city you can eat local food, or your mother can send a tiffin from home. Local is quicker. From home, she knows exactly what you eat and what it costs.",
    pic: { h: 245, n: { p: [45, 60, "Phone"], v: [160, 60, "Visited UPF"], i: [285, 60, "Internet"], s: [160, 140, "Country border", "x"], h: [160, 215, "Home UPF"], j: [285, 215, "Internet"] }, l: [["p", "v"], ["v", "i"], ["v", "s"], ["s", "h"], ["h", "j"]] },
    body: "<table><tr><th></th><th>Home routed</th><th>Local breakout</th></tr><tr><td>IP address from</td><td>Home</td><td>Visited network</td></tr><tr><td>Delay</td><td>Longer</td><td>Shorter</td></tr><tr><td>Home controls policy and charging</td><td>Fully</td><td>Needs more agreement</td></tr></table><p>Home routed uses <b>two SMFs</b> (link N16) and <b>two UPFs</b> (link N9). Control messages between the operators pass a <b>SEPP</b> on each side (N32).</p><p>The data itself doesn't go through the SEPP. It crosses the border on N9.</p>",
    arch: "Most operators start with home routed, because control and billing stay simple. Price the delay honestly for customers who are far away.",
    note: "Home routed: two SMFs, two UPFs, one home address." }
]}
);

Object.assign(FLOWS, {
wake: { t: "Waking a sleeping phone", s: "Paging and service request", n: ["Server", "UPF", "SMF", "AMF", "gNB", "Phone"], st: [
  [0, 1, "Message", "N6", "A chat message arrives for a phone that is asleep. Its session and IP address still exist."],
  [1, 1, "Hold the packet", "inside UPF", "There is no tunnel to a gNB now, so the UPF keeps the packet. Some networks let the SMF keep it.", "Holding isn't set up: the first message is lost, and the sender must repeat it."],
  [1, 2, "Data is waiting", "N4", "The UPF tells the SMF that something has arrived for this session."],
  [2, 3, "Please reach it", "N11", "The SMF doesn't know where the phone is. The AMF does, roughly. The SMF often sends the UPF tunnel and the QoS along already."],
  [3, 4, "Paging", "N2", "The AMF asks the gNBs in the registration area to call the phone.", "The registration area is very large: every call goes to hundreds of cells, and paging fills up."],
  [4, 5, "Paging", "radio", "The gNBs call the phone by its temporary name."],
  [5, 3, "Service request", "NAS", "The phone wakes up, opens a radio link and answers the AMF through one gNB.", "Weak coverage or a phone in deep saving mode: no answer, and the message waits."],
  [3, 2, "Phone is awake", "N11", "The AMF asks the SMF to make the session active again. If the details it got earlier are still valid here, this step and the next are skipped."],
  [2, 3, "UPF tunnel", "N11", "The SMF gives the UPF's tunnel address and the QoS for the gNB."],
  [3, 4, "Set up session", "N2", "The gNB learns the QoS flows and where to send uplink data."],
  [4, 5, "Radio lane", "radio", "The gNB builds the radio lanes for this phone."],
  [4, 3, "gNB tunnel", "N2", "The gNB returns its own tunnel address."],
  [3, 2, "gNB tunnel", "N11", "The AMF passes it on."],
  [2, 1, "Send it there", "N4", "The UPF learns where the phone is now.", "This update is missing: the phone can send, but nothing comes down."],
  [1, 4, "Message", "N3", "The packet that waited goes to the gNB."],
  [4, 5, "Message", "radio", "The phone shows the chat message. All this took a fraction of a second."]
]},
boost: { t: "An app asks for better quality", s: "NEF, BSF and PCF at work", n: ["App", "NEF", "BSF", "PCF", "SMF", "gNB", "UPF"], st: [
  [0, 1, "Need quality", "N33", "A partner's game server asks for low delay for one player, identified by the IP address."],
  [1, 1, "Is it allowed?", "inside NEF", "The NEF checks who is asking, and what the contract permits.", "No limit per partner: one app may ask for the best quality for everybody."],
  [1, 2, "Which PCF?", "HTTP/2", "Several PCFs exist. Only one holds this player's session."],
  [2, 1, "This PCF", "HTTP/2", "The link was stored when the session was set up. In 4G the DRA remembered this for Rx.", "The link was never stored: the request can't find the right PCF, although data works."],
  [1, 3, "Need quality", "N30", "The NEF passes the request to the right PCF."],
  [3, 3, "Make a rule", "inside PCF", "The PCF checks the subscription and turns the request into a rule with a 5QI."],
  [3, 1, "Accepted", "N30", "The PCF says that the request is allowed. The lane isn't ready yet."],
  [1, 0, "Accepted", "N33", "The partner knows that the request was accepted."],
  [3, 4, "New rule", "N7", "The PCF sends the rule to the SMF. This is the old RAR."],
  [4, 6, "New lane", "N4", "The UPF learns which packets belong to the new QoS flow."],
  [4, 5, "New lane", "N2, via AMF", "The gNB is asked to reserve radio for it. The phone gets its own rule too."],
  [5, 4, "Lane is ready", "N2, via AMF", "The gNB accepts.", "The cell is full: the gNB refuses the new flow, and ordinary data continues."],
  [4, 3, "Lane is ready", "N7", "The SMF reports that the resources are in place."],
  [3, 1, "In place", "N30", "The PCF informs the NEF, if it asked to be told."],
  [1, 0, "In place", "N33", "Now the partner can tell the player: fast mode is on."]
]},
e2e: { t: "From power-on to a web page", s: "The whole 5G story in one flow", n: ["Phone", "gNB", "AMF", "UDM", "SMF", "PCF", "UPF"], st: [
  [1, 0, "Cell information", "radio", "The phone listens first. The cell broadcasts its operator, its area and whether phones may enter.", "The cell is barred or its band isn't supported: the core never hears of this phone."],
  [0, 1, "Radio link", "radio", "The phone knocks, and the gNB opens a control link, the RRC connection."],
  [0, 2, "Registration", "NAS", "Inside that link: I want to join, and here is my sealed identity. The gNB chooses the AMF."],
  [2, 3, "Who is this?", "N12 and N13", "The request goes to the AUSF, and from there to the UDM. In this picture the AUSF sits with the UDM."],
  [3, 2, "Challenge", "N13 and N12", "The home network opens the identity and makes a challenge from the SIM key.", "The SIM isn't in the UDM, or its key is wrong: joining stops here."],
  [2, 0, "RAND + AUTN", "NAS", "The SIM first checks that the network is genuine."],
  [0, 2, "RES*", "NAS", "The SIM answers, and the AMF checks a hash of it."],
  [2, 3, "Confirm RES*", "N12", "The AUSF checks the real answer. The home network has the last word."],
  [2, 0, "Security on", "NAS", "Encryption and protection of the NAS messages start."],
  [2, 3, "I serve this phone", "N8", "The AMF signs in at the UDM and reads the profile. It can also ask the PCF for access rules."],
  [2, 0, "Accept", "NAS", "Temporary name, allowed slices, registration area. Registered, but still no IP address.", "No slice is allowed in this area: the phone gets a reject with cause 62."],
  [0, 2, "Session request", "NAS", "Now the phone asks for data: this DNN, this slice."],
  [2, 4, "Create session", "N11", "The AMF chooses an SMF and passes the request on."],
  [4, 3, "Read the profile", "N10", "Has this customer bought this DNN on this slice?", "The DNN isn't in the profile: the phone is registered, but gets no session."],
  [4, 5, "Create policy", "N7", "How should this session be treated?"],
  [5, 4, "Rules + QoS", "N7", "Speed limit, 5QI, charging method."],
  [4, 4, "Quota from CHF", "N40", "The SMF asks the CHF for a first chunk, now or at the first traffic."],
  [4, 6, "Rules for packets", "N4", "PDR, FAR, QER and URR: find, send, limit, count. The UPF gives its tunnel address."],
  [4, 2, "Session details", "N11", "IP address and QoS for the phone, tunnel address for the gNB."],
  [2, 1, "Set up session", "N2", "The gNB learns the QoS flows and the UPF tunnel."],
  [1, 0, "Session ready", "radio", "Radio lanes are built, and the phone learns its IP address. It can send now."],
  [1, 2, "gNB tunnel", "N2", "Where should data for this phone go? The gNB answers."],
  [2, 4, "gNB tunnel", "N11", "The AMF passes it on without reading it."],
  [4, 6, "gNB tunnel", "N4", "The UPF can now send data down to the phone.", "The UPF never gets this address: packets go up, and nothing comes back."],
  [0, 6, "DNS question", "N3", "The first real packet: where is this website? The UPF unwraps it, counts it and sends it out."],
  [6, 0, "DNS answer", "N3", "The answer comes back through the UPF and the gNB."],
  [0, 6, "Open the page", "N3", "The phone connects to the website. From power-on to here usually takes a few seconds."]
]},
hand5: { t: "Handover between two gNBs", s: "Xn handover and path switch", n: ["Phone", "Old gNB", "New gNB", "AMF", "SMF", "UPF"], st: [
  [0, 1, "Measurements", "radio", "The phone reports that another cell is getting stronger."],
  [1, 2, "Can you take it?", "Xn", "The old gNB asks the new one directly, and sends the session details.", "The new cell is missing from the neighbour list: the phone stays too long, and the link breaks."],
  [2, 2, "Reserve room", "inside gNB", "The new gNB checks its load and keeps radio space free."],
  [2, 1, "Yes, come", "Xn", "It answers with everything the phone needs to enter."],
  [1, 0, "Go there", "radio", "The old gNB orders the phone to move."],
  [1, 2, "Forward data", "Xn", "Packets that still arrive at the old gNB are sent on, so nothing is lost."],
  [0, 2, "I have arrived", "radio", "The phone is now on the new cell. Uplink works at once."],
  [2, 3, "Switch the path", "N2", "The new gNB tells the AMF, with its own tunnel address. The core learns of the move only now."],
  [3, 4, "New gNB tunnel", "N11", "The AMF passes it to the SMF of each session."],
  [4, 5, "New gNB tunnel", "N4", "The UPF now sends downlink data to the new gNB. The IP address hasn't changed.", "The UPF isn't updated: downlink stops soon after each move."],
  [5, 1, "End marker", "N3", "The last packet on the old path. The new gNB then knows that it has everything in order."],
  [4, 3, "Done", "N11", "The SMF confirms."],
  [3, 2, "Path switched", "N2", "The AMF confirms to the new gNB."],
  [2, 1, "Forget this phone", "Xn", "The old gNB can free its radio space."]
]},
roam5: { t: "A 5G session abroad", s: "Home routed, with two SMFs", n: ["Phone", "AMF", "V-SMF", "V-UPF", "SEPPs", "H-SMF", "H-UPF"], st: [
  [0, 1, "Session request", "NAS", "Your customer is abroad and already registered. V means visited, H means home."],
  [1, 1, "Choose two SMFs", "with the NRF", "One SMF here, and one at home."],
  [1, 2, "Create session", "N11", "The visited AMF starts with its own SMF, and names the home SMF."],
  [2, 3, "Prepare tunnel", "N4", "The visited UPF gets ready and gives a tunnel address."],
  [2, 4, "Ask the home", "N16", "The request goes to the border. The two SEPPs protect it between the operators, on N32.", "A certificate at the border has expired: only roamers fail, and home customers notice nothing."],
  [4, 5, "Ask the home", "N16", "The home SMF receives it."],
  [5, 5, "Profile and policy", "home UDM, PCF", "The home network decides, as for a customer at home."],
  [5, 6, "Rules for packets", "N4", "The home UPF is programmed. The IP address belongs to the home network."],
  [5, 4, "Yes, like this", "N16", "The answer brings the IP address, the QoS and the home tunnel address."],
  [4, 2, "Yes, like this", "N16", "It passes the border back to the visited SMF."],
  [2, 3, "Home tunnel", "N4", "The visited UPF learns where the home UPF is.", "This tunnel can't pass a firewall between the operators: the session is up, but nothing loads."],
  [2, 1, "Session details", "N11", "Details for the visited gNB and the phone."],
  [1, 0, "Session ready", "N2 and radio", "Through the visited gNB, which isn't drawn. The phone has a home IP address."],
  [1, 2, "gNB tunnel", "N11", "The gNB's tunnel address comes back through the AMF."],
  [2, 3, "gNB tunnel", "N4", "The visited UPF can now send data down to the phone."],
  [0, 3, "Web request", "N3", "The packet enters the visited UPF."],
  [3, 6, "Web request", "N9", "It travels home and goes to the internet from there. That is why roaming can feel slow."]
]}});

BREAK.push(
["AMF", "5G", "c", "Open data sessions can carry on for a while. But sleeping phones can't be paged, so messages wait.", "Nobody can join, and new session requests have nowhere to go.", "AMFs in a set that share phone data, spare capacity, and a limit on how fast phones return."],
["UDM", "5G", "c", "People who are registered and have a session notice nothing at first.", "New registrations and new sessions fail, since the profile can't be read.", "Copies on two sites, with the UDR data copied between them. Test the loss of the UDR too."],
["gNB", "5G", "d", "Everyone in its cells loses the link. The session and IP address can survive if a neighbour cell takes over.", "Phones try the next cell, which may be weak or full.", "Overlap between cells, battery backup, two transport links, and an alarm on lost N2."],
["SEPP", "5G roaming", "c", "Roamers with an open session keep their data, because it doesn't pass through the SEPP.", "Roamers can't register or open new sessions. Home customers notice nothing.", "Two SEPPs, a watch on certificate dates, and a test SIM from a partner that tries every hour."]
);

QUIZ.push([
["Which nodes does a customer's data packet pass through?", "gNB and UPF", "gNB, AMF and SMF", "AMF, SMF and UPF", "SMF, PCF and UPF", "All the others only control how this path behaves."],
["Who gives the phone its IP address?", "SMF", "AMF", "UDM", "PCF", "The SMF owns the session, and the address belongs to the session."],
["A phone has three data sessions. How many AMFs serve it on 5G radio?", "One", "Three", "Two", "None", "One AMF per phone. Each session can have its own SMF."],
["Which N4 rule sets a speed limit?", "QER", "PDR", "FAR", "URR", "PDR finds, FAR sends, QER limits, URR counts."],
["The SMF fails. What happens first?", "Traffic flows, new sessions fail", "All traffic stops at once", "All phones are deregistered", "Nothing, it is never needed again", "The UPF still has its rules. But quota can't be renewed later."],
["You see UDP port 8805 in a capture. What is it?", "PFCP between SMF and UPF", "GTP-U between gNB and UPF", "NGAP between gNB and AMF", "RADIUS between AMF and AUSF", "GTP-U uses 2152. NGAP uses SCTP 38412."]
], [
["Where does the PCF read its policy data?", "UDR", "AUSF", "NSSF", "SEPP", "Over N36. It is the SPR of 4G in a shared home."],
["IMS wants quality for a customer. How does it find the right PCF?", "It asks the BSF", "It asks every PCF in turn", "It asks the CHF", "It asks the UPF for the address", "The BSF links the session to its PCF, as the DRA did for Rx."],
["Which key never leaves the SIM and the home network?", "K", "The NAS key", "The gNB key", "The AMF key", "All others are made from it, step by step."],
["A slice is in the profile, but the phone doesn't get it. What is a likely reason?", "It isn't set up in this area", "The slice was sold too cheaply", "The phone has a 4G SIM number", "The CHF has no invoice for it", "Subscribed isn't the same as allowed here and now."],
["Which node is the safe door for outside applications?", "NEF", "SEPP", "NRF", "SMSF", "The SEPP is the door for other operators."],
["Who tells the PCF that a spending limit is reached?", "CHF, over N28", "UPF, over N4", "UDM, over N10", "AMF, over N15", "This is your Sy from 4G."]
], [
["The core has no trace of the phone at all. Where do you look?", "Radio: coverage, barring, bands", "SMF: address pool and DNN", "CHF: balance and quota", "UPF: rules and tunnels", "It never got past the first two stops."],
["The phone is registered. What does it still not have?", "An IP address", "A temporary identity", "Its allowed slices", "Encryption of NAS", "The address comes with the data session."],
["What does the QFI in the GTP-U header say?", "Which QoS flow it is", "Which customer it is", "Which gNB sent it", "Which website it is for", "The TEID says whose tunnel, the QFI says which flow."],
["Ping works, small pages open, large ones hang. What do you suspect?", "Packets too large for N3", "A wrong SIM key", "A missing slice", "An empty balance", "GTP-U adds about 44 bytes. The transport must allow for it."],
["The phone has an IP address, ping to a number works, no website opens. First suspect?", "DNS", "Paging", "AUSF", "Handover", "The number works, so the path is fine. Finding the name isn't."],
["Which SSC mode keeps the same address wherever you go?", "Mode 1", "Mode 2", "Mode 3", "Mode 5", "Voice needs it. Modes 2 and 3 change the anchor."]
], [
["A phone goes idle. What happens to its IP address?", "It stays", "It is given to someone else", "It changes at each wake-up", "It moves to the gNB", "Only the N3 tunnel to the gNB is removed."],
["Where is a sleeping phone paged?", "In its registration area", "Only in its last cell", "In the whole country", "In the UPF's area", "The AMF knows the area, not the exact cell."],
["In RRC inactive, what does the core believe?", "The phone is connected", "The phone is switched off", "The phone is abroad", "The phone has no session", "The gNB remembers the phone and pages it by itself."],
["During an Xn handover, when does the core learn about it?", "After the phone has moved", "Before the phone measures", "When the phone is next idle", "It is never told about it", "The new gNB then asks the AMF to switch the path."],
["10 lakh meters repeat their registration every 54 minutes. About how many a second?", "310", "31", "3,100", "18,500", "1,000,000 / 3,240 seconds = 309."],
["Many sessions exist in the CHF but not in the SMF. What is the danger?", "Quota stays reserved", "The radio gets slower", "Phones can't be paged", "The SIM key is exposed", "The end was never reported, so the customer sees less balance."]
], [
["A phone is registered but gets no session. Which node do you check first?", "SMF", "gNB", "AUSF", "NSSF", "Then its neighbours: UDM, PCF, CHF and UPF."],
["Session reject with cause 27. What do you check?", "The DNN name", "The SIM key", "The paging area", "The roaming contract", "27 means missing or unknown DNN."],
["A function answers 503. What should the sender do?", "Wait a little, or try another", "Repeat at once, many times", "Delete the customer's profile", "Change the customer's DNN", "It is busy. Fast repeats make it worse."],
["Data stopped for thousands at the same second. First suspect?", "UPF", "UDM", "NSSF", "BSF", "Control nodes fail more quietly. The data path fails at once."],
["Only roamers can't register. Which node do you suspect?", "SEPP", "UPF", "NEF", "CHF", "It is the border for control messages between operators."],
["In home-routed roaming, where does the customer's IP address come from?", "The home network", "The visited network", "The SEPP", "The roaming hub's DNS", "The anchor UPF is at home, reached over N9."]
]);

WORDS.push(...`AF|Any application that asks the core for something, such as IMS.
BSF|Remembers which PCF holds a customer's session.
CM-IDLE / CM-CONNECTED|Whether the phone has a live signalling link to the core.
CU / DU|The two halves of a split gNB: central and near the antenna.
DRB|A radio lane between phone and gNB.
GTP-U|The wrapping that carries customer packets in tunnels.
Home routed|Roaming where the data goes back to the home network first.
LMF|Works out the position of a phone.
Local breakout|Data goes to the internet at once: in the visited network when roaming, or directly from the WiFi.
N1|Phone to AMF. Carries NAS.
N8|AMF to UDM.
N9|UPF to UPF.
N10|SMF to UDM.
N11|AMF to SMF.
N12|AMF to AUSF.
N15|AMF to PCF.
N16|SMF to SMF, between visited and home network.
N32|SEPP to SEPP, between two operators.
N33|Outside application to NEF.
NAS|Messages between the phone and the core.
NEF|Safe door for outside applications.
NGAP|Protocol on N2, between gNB and AMF.
NWDAF|Collects network data and gives analytics.
Paging|Calling a sleeping phone in its registration area.
PDR / FAR / QER / URR|The four N4 rules: find, send, limit, count.
PFCP|Protocol on N4, between SMF and UPF.
Registration area|The cells where a sleeping phone may be, and is paged.
RRC inactive|A light sleep: the gNB remembers the phone, the core thinks it's connected.
Service request|The phone's message to become active again.
SMSF|Carries text messages over NAS.
SSC mode|What happens to the IP address when the phone moves far away.
UDR|The store behind the UDM and the PCF.
Xn|Direct link between two gNBs.`.split("\n").map(x => x.split("|")));
WORDS.sort((a, b) => a[0].localeCompare(b[0], "en"));

// 5G deep dive: inside the messages, QoS and slicing, security, radio (lessons 24 to 27)
LESSONS.push(
{ ph: 2, g: "5G deep dive: look inside", t: "Inside the messages", s: "The fields that matter, from N1 to N40", flow: "fields", parts: [
  { t: "Four languages, one question", scene: "At an airport you hear four languages. You don't need to speak them all well. You need to find three things in each: who is it about, what do they want, and what was the answer?",
    pic: { h: 235, n: { p: [50, 45, "Phone"], g: [50, 180, "gNB"], a: [170, 45, "AMF"], s: [290, 45, "SMF", "h"], c: [290, 112, "PCF, CHF"], u: [290, 200, "UPF"] }, l: [["p", "a", "NAS"], ["g", "a", "NGAP"], ["a", "s", "JSON"], ["s", "c"], ["s", "u"]] },
    body: "<table><tr><th>Where</th><th>Language</th><th>Whose message is it?</th></tr><tr><td>N1</td><td>NAS, binary</td><td>5G-GUTI, PDU session ID</td></tr><tr><td>N2</td><td>NGAP</td><td>AMF and RAN UE NGAP ID</td></tr><tr><td>N4</td><td>PFCP</td><td>SEID, one per side</td></tr><tr><td>N7, N11, N40</td><td>HTTP + JSON</td><td>The address (URI) of the resource</td></tr></table><p>In Diameter, one Session-Id stays in all messages. In 5G each interface has its <b>own</b> number. To follow a customer, write down how one number leads to the next.</p>",
    fail: "You filter a capture by SUPI and see only two messages? That's normal. After the first message, most of them carry only the short local number.",
    note: "For each message ask: who, what, and which answer. Then find the number that ties it together." },
  { t: "N1: the letter and the envelope", scene: "You send a letter to an office. On the envelope: which department. Inside: the request itself. The reception reads only the envelope, and the department reads only the letter.",
    pic: { h: 170, n: { p: [45, 85, "Phone"], a: [165, 85, "AMF", "h"], s: [290, 85, "SMF"] }, l: [["p", "a", "envelope"], ["a", "s", "letter"]] },
    body: "<p>For a new data session the phone sends:</p><table><tr><th>Part</th><th>Fields</th><th>Read by</th></tr><tr><td>Envelope (UL NAS Transport)</td><td>PDU session ID, request type, <b>DNN</b>, <b>S-NSSAI</b></td><td>AMF</td></tr><tr><td>Letter (Establishment Request)</td><td>Session type, SSC mode, what the phone supports</td><td>SMF</td></tr></table><p>The DNN and the slice are on the <b>envelope</b>, because the AMF needs them to choose an SMF.</p><p>In the Registration Request look at: registration type, identity (SUCI or 5G-GUTI), requested slices, and security capabilities.</p>",
    fail: "Wrong DNN on the envelope: the AMF may refuse before any SMF hears of it. Then the SMF log is empty, and that is a clue. Or the PCF replaces the DNN, and the SMF sees another one.",
    note: "DNN and slice are on the envelope for the AMF. The session details are in the letter for the SMF." },
  { t: "N2: two tunnels, two answers", scene: "Two friends want to exchange parcels. Each must tell the other a house number. If only one of them does it, parcels go in one direction only.",
    pic: { h: 170, n: { g: [60, 85, "gNB"], a: [170, 35, "AMF, SMF"], u: [285, 85, "UPF"] }, l: [["g", "a", "N2"], ["a", "u", "N4"], ["g", "u", "N3"]] },
    body: "<ol><li><b>PDU Session Resource Setup Request</b>, to the gNB: session ID, slice, the UPF's address and TEID (uplink), and a list of QoS flows with QFI, 5QI and ARP</li><li><b>Setup Response</b>, from the gNB: its own address and TEID (downlink), and which flows were accepted</li></ol><p>The SMF writes the inner part, and the AMF only carries it. A flow can be in the <b>failed list</b>, although the whole message is a success. You know this from Gy: success outside, refusal inside.</p>",
    fail: "Packets go up, and nothing comes down: check if the gNB's address and TEID from the response arrived at the UPF.",
    note: "The request carries the uplink address, the response carries the downlink address. Read the failed list too." },
  { t: "N7: Gx in new clothes", scene: "Your old colleague comes to the office in a new suit. After one minute of talking you notice: the same person, the same stories.",
    pic: { h: 170, n: { s: [60, 85, "SMF"], p: [280, 45, "PCF", "h"], r: [265, 125, "Rules, QoS, price"] }, l: [["s", "p", "POST"], ["r", "s", "201"]] },
    body: "<table><tr><th>Gx</th><th>N7</th></tr><tr><td>CCR-I</td><td><code>POST …/sm-policies</code></td></tr><tr><td>Session-Id</td><td>The address in the <code>Location</code> header</td></tr><tr><td>Charging-Rule-Install</td><td><code>pccRules</code></td></tr><tr><td>QCI, ARP</td><td><code>qosDecs</code>: 5qi, arp</td></tr><tr><td>Rating-Group</td><td><code>chgDecs</code>: ratingGroup</td></tr><tr><td>Event-Trigger</td><td><code>policyCtrlReqTriggers</code></td></tr><tr><td>APN-AMBR</td><td><code>sessRules</code>: authSessAmbr</td></tr><tr><td>RAR</td><td><code>POST {notificationUri}/update</code></td></tr></table><p>One thing is really new: a rule doesn't contain its QoS. It <b>points</b> to it by name (<code>refQosData</code>), and the QoS stands in its own list. Two rules can share one entry.</p>",
    fail: "The rule points to a name that isn't in the list: the rule can't work, although the answer was 201.",
    note: "Rules point to QoS and charging by name. Check that each name exists." },
  { t: "N40: Gy in new clothes", scene: "At the petrol station you ask for ten litres, pay for them, and come back when the tank is nearly empty. The words on the receipt have changed. The litres haven't.",
    pic: { h: 170, n: { s: [60, 85, "SMF"], c: [280, 85, "CHF", "h"], u: [170, 145, "Used, wanted"] }, l: [["c", "s", "granted"], ["s", "u"], ["u", "c"]] },
    body: "<table><tr><th>Gy</th><th>N40</th></tr><tr><td>CCR-I</td><td><code>POST …/chargingdata</code></td></tr><tr><td>CC-Request-Number</td><td><code>invocationSequenceNumber</code></td></tr><tr><td>MSCC</td><td><code>multipleUnitUsage</code> in the request, <code>multipleUnitInformation</code> in the answer: one entry per rating group</td></tr><tr><td>Used-Service-Unit</td><td><code>usedUnitContainer</code></td></tr><tr><td>Granted-Service-Unit</td><td><code>grantedUnit</code></td></tr><tr><td>Volume-Quota-Threshold</td><td><code>volumeQuotaThreshold</code></td></tr><tr><td>Validity-Time</td><td><code>validityTime</code></td></tr><tr><td>Final-Unit-Indication</td><td><code>finalUnitIndication</code></td></tr></table><p>Each entry in the answer has its own <code>resultCode</code>. So one rating group can be refused while the HTTP code is 200.</p>",
    note: "200 says that the CHF has answered. The resultCode of each rating group says what it answered." },
  { t: "N4: the rule that meets the packet", scene: "At a sorting centre each parcel meets a small team: one finds it, one sends it on, one limits, one counts. They work from cards that somebody else wrote.",
    pic: { h: 235, n: { k: [55, 115, "Packet"], p: [150, 115, "PDR: find", "h"], f: [275, 40, "FAR: send"], q: [275, 115, "QER: limit"], u: [275, 190, "URR: count"] }, l: [["k", "p"], ["p", "f"], ["p", "q"], ["p", "u"]] },
    body: "<table><tr><th>Card</th><th>Fields to read</th></tr><tr><td>PDR</td><td>Precedence, from which side, TEID or phone's IP, filter</td></tr><tr><td>FAR</td><td>Apply Action (send, hold, drop), where to, new outer header</td></tr><tr><td>QER</td><td>Gate open or closed, speed limits, QFI</td></tr><tr><td>URR</td><td>What to measure, threshold, quota</td></tr></table><p>Read it from the packet's side: which PDR matches first? Then follow its numbers to FAR, QER and URR. Usually you need <b>two</b> PDRs for one flow, one for each direction.</p>",
    fail: "Speed is right upwards and wrong downwards: compare the two PDRs. Often they point to different QERs.",
    arch: "In a fault meeting, put the same flow on one line: PCC rule on N7, PDR on N4, QoS profile on N2, QoS rule on N1. The first difference is your suspect.",
    note: "Start at the packet: PDR first, then its FAR, QER and URR." }
] },
{ ph: 2, t: "QoS and slicing, step by step", s: "One packet, and everyone who decides about it", flow: "lane", parts: [
  { t: "Six decisions for one packet", scene: "You want to send a parcel quickly. Which company, which service, which box, which van, which road? If one person in this chain chooses wrongly, the express sticker doesn't help.",
    pic: { h: 235, n: { a: [50, 45, "App"], p: [170, 45, "Phone: session", "h"], q: [285, 112, "Phone: flow"], g: [170, 180, "gNB: lane, turn"], u: [50, 180, "UPF"] }, l: [["a", "p"], ["p", "q"], ["q", "g"], ["g", "u"]] },
    body: "<table><tr><th>Decision</th><th>Who</th><th>With what</th></tr><tr><td>Which session and slice?</td><td>Phone</td><td>URSP rules</td></tr><tr><td>Which flow, upwards?</td><td>Phone</td><td>QoS rules</td></tr><tr><td>Which flow, downwards?</td><td>UPF</td><td>PDR and QER</td></tr><tr><td>Which radio lane?</td><td>gNB</td><td>Its own settings</td></tr><tr><td>Who sends now?</td><td>gNB</td><td>5QI, load, signal</td></tr><tr><td>How fast at most?</td><td>UPF, gNB, phone</td><td>AMBR and flow limits</td></tr></table><p>The PCF wrote the plan for most of them, but it's never there when the packet passes.</p>",
    note: "For poor quality ask: which of the six decisions was wrong? Start at the app." },
  { t: "URSP: the phone's own map", scene: "A driver gets a list in the morning: medicine takes the motorway, letters take the normal road, and everything else also takes the normal road. The driver reads from the top and stops at the first line that fits.",
    pic: { h: 170, n: { c: [55, 85, "PCF"], a: [150, 85, "AMF"], p: [270, 45, "Phone: rules", "h"], x: [270, 125, "App: match"] }, l: [["c", "a", "N15"], ["a", "p", "NAS"], ["p", "x"]] },
    body: "<p>Each URSP rule has:</p><ul><li>A <b>precedence</b>: the lowest number is tried first</li><li>A <b>traffic descriptor</b>: which app, domain, address or DNN</li><li>One or more <b>routes</b>: slice, DNN, SSC mode, kind of access</li></ul><p>The last rule usually fits everything. The rules travel from the PCF through the AMF to the phone, and the AMF doesn't read them.</p><p>If no session fits the route, the phone opens a new one.</p>",
    fail: "The general rule stands before the special one: the paid slice exists, and no packet ever uses it.",
    arch: "Before you sell a slice for one app, test with the real phones. Not every phone and system version supports every kind of rule.",
    note: "A slice without a working URSP rule is an empty motorway." },
  { t: "5QI: one number, four promises", scene: "In a hospital, a colour on the wrist says a lot: how urgent, how long you may wait, and how careful we must be. Nobody has to read the whole file at the door.",
    pic: { h: 170, n: { q: [60, 85, "5QI", "h"], a: [220, 30, "Guaranteed or not"], b: [220, 80, "Priority"], c: [220, 130, "Delay, loss"] }, l: [["q", "a"], ["q", "b"], ["q", "c"]] },
    body: "<table><tr><th>5QI</th><th>Used for</th><th>Type</th><th>Priority</th><th>Delay</th></tr><tr><td>1</td><td>Voice</td><td>GBR</td><td>20</td><td>100 ms</td></tr><tr><td>2</td><td>Video call</td><td>GBR</td><td>40</td><td>150 ms</td></tr><tr><td>5</td><td>Voice signalling</td><td>Non-GBR</td><td>10</td><td>100 ms</td></tr><tr><td>9</td><td>Normal internet</td><td>Non-GBR</td><td>90</td><td>300 ms</td></tr><tr><td>82</td><td>Factory control</td><td>Delay-critical</td><td>19</td><td>10 ms</td></tr></table><p>A lower priority number is more important. The delay counts one way, between phone and UPF, not to the server on the internet. For voice, about 20 ms of it is meant for the path between gNB and UPF, so the radio has about 80.</p>",
    fail: "UPF 1,500 km from the cell: the fibre alone takes 7.5 ms one way. 5QI 82 allows 10 ms one way, and only 1 ms of it is meant for the path between gNB and UPF. No chance.",
    note: "5QI promises a treatment between phone and UPF. It promises nothing about the internet behind it." },
  { t: "Flows, lanes, and a clever shortcut", scene: "Many kinds of parcels can travel in one van. In the van each keeps its own sticker. The driver decides which parcels share a van.",
    pic: { h: 170, n: { a: [70, 35, "Flow 1: voice"], b: [70, 85, "Flow 2: web"], c: [70, 135, "Flow 3: mail"], d: [265, 35, "Lane A", "h"], e: [265, 110, "Lane B"] }, l: [["a", "d"], ["b", "e"], ["c", "e"]] },
    body: "<p>In 4G: one quality, one bearer, one tunnel. In 5G: one tunnel for the session, and up to 64 flow numbers (<b>QFI</b>) inside. The <b>gNB</b> decides which flows share a radio lane (<b>DRB</b>).</p><ul><li><b>Reflective QoS</b>: the UPF marks a downlink packet, and the phone copies it: answer in the same flow. No new rule by NAS is needed</li><li><b>Notification control</b>: the gNB tells the core when it can't keep a guaranteed rate, and also when it can again. The app can then choose a smaller picture</li></ul>",
    fail: "Flow accepted, but the gNB puts it into a lane with everything else: the core shows the right 5QI, and the customer feels nothing.",
    note: "The core names the flow. The gNB chooses the lane." },
  { t: "Five limits, and who watches each", scene: "Your card has a limit per payment, one per day and one per account. You pay less than each single limit allows, and the payment is still refused. Which limit was it?",
    pic: { h: 170, n: { f: [70, 85, "Flow limit"], s: [175, 35, "Session limit"], u: [285, 85, "Phone limit", "h"], x: [175, 140, "Slice limit"] }, l: [["f", "s"], ["s", "u"], ["f", "x"], ["x", "u"]] },
    body: "<table><tr><th>Limit</th><th>Counts</th><th>Watched by</th></tr><tr><td>Session-AMBR</td><td>Non-GBR flows of one session</td><td>UPF, and the phone upwards</td></tr><tr><td>UE-AMBR</td><td>Non-GBR flows of all sessions</td><td>gNB</td></tr><tr><td>GFBR and MFBR</td><td>One GBR flow: guaranteed and maximum</td><td>gNB, UPF</td></tr><tr><td>Rule limit</td><td>One service, such as video</td><td>UPF</td></tr><tr><td>UE-Slice-MBR</td><td>One phone on one slice</td><td>gNB, in newer releases</td></tr></table><p>Example: two sessions with 100 Mbps each, and a UE-AMBR of 150. Both together get at most <b>150</b>, not 200.</p>",
    fail: "Speed is lower than the plan: write down all limits that count for this flow. The smallest one wins.",
    note: "List the limits, take the smallest, and ask who enforces it." },
  { t: "From a slice number to a promise", scene: "A restaurant writes 'reserved' on a table. That works only if the waiter, the kitchen and the parking know about it too. A sign alone feeds nobody.",
    pic: { h: 235, n: { n: [60, 115, "Slice number"], r: [255, 35, "Radio share", "h"], t: [255, 90, "Transport"], c: [255, 145, "SMF, UPF"], m: [255, 200, "Measurement"] }, l: [["n", "r"], ["n", "t"], ["n", "c"], ["n", "m"]] },
    body: "<p>The slice number (<b>S-NSSAI</b>) has a type (<b>SST</b>: 1 broadband, 2 low delay, 3 many devices) and an optional detail (<b>SD</b>). It only selects. The promise is built in four places:</p><ul><li><b>Radio</b>: a minimum and a maximum share for the slice. 20% of a cell with 600 Mbps is 120 Mbps, for all its users together</li><li><b>Transport</b>: its own class or path</li><li><b>Core</b>: shared or own SMF and UPF</li><li><b>Measurement</b>: reports for each slice, or you can't prove anything</li></ul>",
    fail: "The contract says 200 Mbps everywhere. At the edge of the cell the same radio share gives perhaps 20. A share isn't a speed.",
    arch: "Sell what you can measure: places, busy hours, share of successful minutes. Write down where the promise doesn't count.",
    note: "The number selects. Radio share, path, core and measurement make the promise." }
] },
{ ph: 2, t: "Security: one secret, many keys", s: "What is protected, by which key, against whom", flow: "locks", parts: [
  { t: "The family tree of keys", scene: "A hotel has one master key in a safe. From it come floor keys, and from those come room keys. If a room key is lost, you change one door, not the hotel.",
    pic: { h: 295, n: { k: [170, 25, "K: SIM and UDM", "h"], a: [170, 80, "KAUSF: home"], s: [170, 135, "KSEAF"], m: [170, 190, "KAMF"], n: [75, 260, "NAS keys"], g: [265, 260, "KgNB: radio"] }, l: [["k", "a"], ["a", "s"], ["s", "m"], ["m", "n"], ["m", "g"]] },
    body: "<table><tr><th>Key</th><th>Lives in</th><th>Protects</th></tr><tr><td>K</td><td>SIM, UDM side</td><td>Everything below. It never travels</td></tr><tr><td>K<sub>AUSF</sub></td><td>Phone, home network</td><td>Messages from the home network to its phone, at home or roaming</td></tr><tr><td>K<sub>SEAF</sub>, K<sub>AMF</sub></td><td>Serving network</td><td>The next keys</td></tr><tr><td>NAS keys</td><td>Phone, AMF</td><td>Messages between phone and AMF</td></tr><tr><td>K<sub>gNB</sub></td><td>Phone, gNB</td><td>Radio control and customer data</td></tr></table><p>You can calculate downwards, never upwards. A stolen gNB key doesn't open the AMF. The phone calculates the same tree by itself, so no key goes over the air.</p>",
    note: "Keys go only down the tree. The phone and the network build the same tree separately." },
  { t: "Sealing the name: SUCI", scene: "You send a card to a doctor in a closed envelope. On the outside is only the hospital and the department. The postman can deliver it without knowing who is ill.",
    pic: { h: 170, n: { p: [50, 85, "Phone"], f: [170, 25, "Fake cell"], u: [290, 85, "UDM", "h"] }, l: [["p", "u", "sealed"], ["p", "f"]] },
    body: "<p>In 4G a fake cell could ask: who are you? And the phone gave its IMSI. In 5G the phone seals the personal part with the home network's <b>public key</b>. The result is the SUCI:</p><table><tr><th>Open</th><th>Sealed</th></tr><tr><td>Country and network, routing indicator, method, key number</td><td>The customer's own number</td></tr></table><p>The <b>routing indicator</b> helps to find the right UDM. The phone makes a new SUCI each time, so two of them can't be compared. Only the UDM side has the private key.</p>",
    fail: "The method can be the <b>null scheme</b>: a SUCI with nothing sealed. Check what your SIM cards really use.",
    arch: "SUCI helps only on 5G with a 5G core. If the phone moves to 4G, the old weakness is back. Say this openly when somebody sells it as complete protection.",
    note: "The network part stays open, the personal part is sealed. On 4G it isn't." },
  { t: "Switching the protection on", scene: "Two people agree on a secret language. First they repeat aloud which languages both can speak. So nobody in the middle can whisper: they know only the weakest one.",
    pic: { h: 170, n: { p: [50, 85, "Phone"], g: [180, 135, "gNB"], a: [290, 45, "AMF", "h"] }, l: [["p", "a", "1 NAS"], ["p", "g", "2 radio"]] },
    body: "<ol><li><b>NAS Security Mode</b>: the AMF chooses the methods and sends back the list that it got from the phone. The phone compares it with its own list</li><li><b>AS Security Mode</b>: the gNB chooses the methods for the radio. It doesn't send the list back</li></ol><table><tr><th>Number</th><th>Encryption</th><th>Method</th></tr><tr><td>0</td><td>NEA0</td><td>None</td></tr><tr><td>1</td><td>NEA1</td><td>SNOW 3G</td></tr><tr><td>2</td><td>NEA2</td><td>AES</td></tr><tr><td>3</td><td>NEA3</td><td>ZUC</td></tr></table><p>There are two kinds of protection: <b>encryption</b> (nobody can read) and <b>integrity</b> (nobody can change). For customer data, 5G can do both. The SMF says for each session: required, preferred or not needed.</p>",
    fail: "NEA0 at the top of the list in the AMF or gNB: everything works, and nothing is encrypted. No alarm will tell you.",
    note: "Encryption hides, integrity protects against changes. Check which methods are first in your lists." },
  { t: "New cell, new key", scene: "You move from one hotel to the next. You don't take the old room key with you. And the first hotel shouldn't be able to open your new room.",
    pic: { h: 170, n: { a: [170, 35, "AMF: fresh value", "h"], o: [65, 125, "Old gNB"], n: [275, 125, "New gNB"] }, l: [["a", "n"], ["o", "n", "Xn"]] },
    body: "<p>At a handover to another gNB the radio key changes. There are two ways to make it:</p><ul><li><b>From the old key</b> (horizontal): quick, but the old gNB can calculate the new key</li><li><b>From a fresh value</b> (vertical): the AMF gives a value called <b>NH</b>, which gNBs can't calculate</li></ul><p>In an Xn handover the old gNB makes the key for the new one. After it, the AMF gives the new gNB a fresh NH for the <b>next</b> move. So an old gNB loses the thread after two moves.</p><p>A counter (<b>NCC</b>) tells the phone which value to use.</p>",
    fail: "The counter differs between phone and gNB: the handover looks good on the radio, and then the first protected message is rubbish.",
    note: "Each gNB has its own key. A fresh value from the AMF shuts the old gNB out." },
  { t: "Guards inside the core", scene: "In an office building the front door is guarded. But a visitor who is already inside can walk everywhere, if no room asks: do you have an appointment here?",
    pic: { h: 170, n: { a: [60, 45, "SMF"], b: [280, 45, "PCF", "h"], n: [170, 130, "NRF: token"] }, l: [["a", "b", "TLS"], ["n", "a"], ["n", "b"]] },
    body: "<table><tr><th>Path</th><th>Protection</th></tr><tr><td>Between core functions</td><td>TLS with certificates on both sides</td></tr><tr><td>May this function ask?</td><td>Token from the NRF (OAuth 2.0)</td></tr><tr><td>N2, N3, F1 to the sites</td><td>Usually IPsec, through a security gateway</td></tr><tr><td>To partners</td><td>SEPP</td></tr></table><p>Inside the token: who asks (<code>sub</code>), whom (<code>aud</code>), for which service (<code>scope</code>), until when (<code>exp</code>). The receiver checks the NRF's signature, then <code>aud</code>, <code>scope</code> and <code>exp</code>. It can check <code>sub</code> only if the caller also sends a signed proof of who it is.</p>",
    fail: "N3 without IPsec on a rented line: the customer's data was encrypted on the radio, and now it travels openly. The radio key ends at the gNB.",
    arch: "Ask in each design: where does this protection end, and who sits there? The end of one tunnel is the best place for an attacker.",
    note: "TLS says who you are. The token says what you may do. The radio key ends at the gNB." },
  { t: "Which lock stops which thief?", scene: "A good door doesn't help if the window is open. A security plan starts with the question: who wants to come in, and how?",
    pic: { h: 170, n: { t: [170, 85, "Which attack?", "h"], a: [65, 30, "On the air"], b: [280, 30, "In the core"], c: [65, 140, "At the border"], d: [280, 140, "At the shop"] }, l: [["t", "a"], ["t", "b"], ["t", "c"], ["t", "d"]] },
    body: "<table><tr><th>Attack</th><th>What helps</th></tr><tr><td>Fake cell collects names</td><td>SUCI</td></tr><tr><td>Fake network answers</td><td>AUTN: the SIM checks the network</td></tr><tr><td>Partner claims a roamer who isn't there</td><td>The home AUSF sees the real answer (RES*)</td></tr><tr><td>Hacked function asks for everything</td><td>Tokens, narrow rights, logs</td></tr><tr><td>Message changed between operators</td><td>SEPP: TLS or PRINS</td></tr><tr><td>Phone pushed down to 2G</td><td>Not solved by 5G. Switch 2G off where you can</td></tr><tr><td>SIM swap in the shop</td><td>Not solved by 5G. A better process</td></tr></table>",
    arch: "The last two lines are the most expensive in real life. In a security chapter of a proposal, say what the standard doesn't solve.",
    note: "Name the attack first, then the lock. And name the attacks that 5G doesn't stop." }
] },
{ ph: 2, t: "5G radio for core people", s: "Bands, slots, beams and delay, without mathematics", flow: "air", parts: [
  { t: "Far, or fast?", scene: "A drum is heard in the next village. A whistle is clear, but only on this street. Radio is the same: deep tones go far, high tones carry more detail.",
    pic: { h: 235, n: { a: [70, 45, "700 MHz: far"], b: [170, 115, "3.5 GHz: balance", "h"], c: [262, 185, "26 GHz: fast"] }, l: [["a", "b"], ["b", "c"]] },
    body: "<table><tr><th>Band</th><th>Typical width</th><th>Good for</th></tr><tr><td>Low, 700 MHz (n28)</td><td>10 MHz</td><td>Villages, inside buildings</td></tr><tr><td>Middle, 3.5 GHz (n78)</td><td>100 MHz</td><td>Cities, most of the 5G speed</td></tr><tr><td>High, 26 GHz (n258)</td><td>400 to 800 MHz</td><td>Stadiums, FWA with a view to the site</td></tr></table><p>The width of the band is the main reason for speed. Ten times the width gives roughly ten times the capacity. High bands hardly go through walls or leaves.</p>",
    fail: "The map says 5G everywhere, but in the village it's 10 MHz at 700. The sign on the phone is the same, the speed isn't.",
    note: "Ask first: which band, and how wide? The 5G sign alone tells you nothing about speed." },
  { t: "Slots: the clock of the radio", scene: "Buses leave every 30 minutes, or every 5. The number of seats per hour can be the same. But with a bus every 5 minutes you wait less.",
    pic: { h: 170, n: { a: [55, 85, "Down"], b: [115, 85, "Down"], c: [175, 85, "Down"], d: [235, 85, "Switch"], e: [295, 85, "Up", "h"] }, l: [["a", "b"], ["b", "c"], ["c", "d"], ["d", "e"]] },
    body: "<table><tr><th>Spacing</th><th>One slot</th><th>Where</th></tr><tr><td>15 kHz</td><td>1 ms</td><td>Low bands, as in 4G</td></tr><tr><td>30 kHz</td><td>0.5 ms</td><td>3.5 GHz</td></tr><tr><td>120 kHz</td><td>0.125 ms</td><td>26 GHz</td></tr></table><p>In the middle and high bands, down and up share the same frequency and take turns (<b>TDD</b>). A usual pattern is three slots down, one to switch, one up: 2.5 ms at 30 kHz. So upload gets only a little more than a fifth of the time.</p><p>All operators in an area should use the same rhythm. Otherwise one shouts while the neighbour listens.</p>",
    fail: "A customer wants to upload from 50 cameras. The download number in the brochure doesn't help. Calculate the uplink.",
    note: "Short slots shorten the wait. With TDD, upload is the small part. Always ask for it separately." },
  { t: "From bars to megabits", scene: "At a party you hear a friend well, because the friend is close, or because the room is quiet. If everyone shouts, close isn't enough.",
    pic: { h: 170, n: { r: [65, 45, "RSRP: strong?"], s: [65, 125, "SINR: clean?"], m: [195, 85, "Bits per step", "h"], t: [297, 85, "Speed"] }, l: [["r", "m"], ["s", "m"], ["m", "t"]] },
    body: "<ul><li><b>RSRP</b>: how strong. The bars show mostly this</li><li><b>SINR</b>: how clean, compared with noise and neighbours. The speed follows this</li></ul><p>The phone reports the quality, and the gNB chooses how many bits it dares to send, and on how many <b>layers</b> at the same time.</p><p>The best case for 100 MHz at 3.5 GHz: 273 blocks, 4 layers, 256QAM and about three quarters of the time down give about <b>1.7 Gbps for one phone alone in the cell</b>. With many antennas a cell can serve several phones at once and reach more in total. Real cells with normal users often stay far below the best case, and all users share it.</p>",
    fail: "Full bars and slow: many users, or a dirty signal. Ask for SINR and for the use of the cell in that hour.",
    arch: "Never plan with the best case. Ask the radio team for the average of a busy cell, and use it in your sums.",
    note: "RSRP is strength, SINR is quality. Speed follows quality, and the cell is shared." },
  { t: "Beams: a torch, not a lamp", scene: "A lamp lights the whole room a little. A torch lights one person well. If you move, somebody has to turn the torch after you.",
    pic: { h: 235, n: { g: [170, 40, "Antenna", "h"], a: [60, 170, "Phone 1"], b: [170, 195, "Phone 2"], c: [280, 170, "Home router"] }, l: [["g", "a", "beam"], ["g", "b"], ["g", "c", "beam"]] },
    body: "<p>With many small antennas (<b>massive MIMO</b>, for example 64) the gNB sends the energy where the phone is. This gives:</p><ul><li>Better signal at the edge of the cell</li><li>Several phones at the <b>same time on the same frequency</b>, if they are in different directions</li></ul><p>The cell sends its hello signal (<b>SSB</b>) in several directions, one after the other. The phone answers in the direction that it heard best. While you move, the gNB changes the beam. The core doesn't notice.</p>",
    fail: "All users in one tower block, one above the other, seen from afar: one direction, few beams, little gain.",
    arch: "FWA fits well: the home router doesn't move and has a better antenna. But it also uses the cell for hours. Limit the number of homes per cell.",
    note: "Beams bring energy to one place and use the frequency twice. The core never sees them." },
  { t: "Where the milliseconds go", scene: "In a meeting you may speak only when the leader calls you. First you raise your hand, then you wait, then you speak. The speaking itself is the shortest part.",
    pic: { h: 235, n: { a: [70, 40, "Raise hand"], b: [255, 40, "Get a turn"], c: [255, 115, "Send", "h"], d: [255, 190, "Repeat if lost"], e: [70, 190, "Core and server"] }, l: [["a", "b"], ["b", "c"], ["c", "d"], ["d", "e"]] },
    body: "<p>For one uplink packet at 3.5 GHz, roughly:</p><table><tr><th>Step</th><th>Time</th></tr><tr><td>Wait to raise the hand</td><td>1 to 5 ms</td></tr><tr><td>Get a turn and wait for the slot</td><td>2 to 5 ms</td></tr><tr><td>Send</td><td>0.5 ms</td></tr><tr><td>Repeat, if it was lost</td><td>+2 to 5 ms</td></tr><tr><td>1,000 km of fibre, there and back</td><td>10 ms</td></tr></table><p>To save battery, the phone also sleeps between packets (<b>DRX</b>). That can add tens of milliseconds to the first packet down.</p>",
    fail: "Average 12 ms, but every hundredth packet 40: that is repeats and sleep, not the core.",
    arch: "For low delay, combine: a turn reserved in advance, no sleep, a near UPF. Each costs something: capacity, battery or sites.",
    note: "Most of the radio delay is waiting, not sending. Ask for the slowest 1%, not for the average." },
  { t: "Cut into pieces, and shared", scene: "Four families build one house. They must decide: do we share only the walls, or also the kitchen? Both work, but the agreement is different.",
    pic: { h: 170, n: { r: [40, 60, "RU"], d: [130, 60, "DU"], c: [220, 60, "CU"], k: [305, 60, "Core", "h"], x: [130, 135, "RU to DU: about 20 km at most"] }, l: [["r", "d"], ["d", "c", "F1"], ["c", "k", "N2, N3"]] },
    body: "<ul><li><b>RU</b>: antenna and radio. <b>DU</b>: the fast work. <b>CU</b>: the slower work, for many sites</li><li><b>Open RAN</b>: the pieces can come from different suppliers. More choice, and more testing</li></ul><table><tr><th>Sharing</th><th>What is shared</th></tr><tr><td>Passive</td><td>Tower, power</td></tr><tr><td>MORAN</td><td>Radio equipment. Each operator uses its own frequency</td></tr><tr><td>MOCN</td><td>Radio and frequency. Each has its own core</td></tr></table><p>With MOCN the cell broadcasts several operators, and the gNB sends each phone to the right core.</p>",
    arch: "Five questions for the radio team: Which band and width? What is the average in a busy cell? What is the upload? What is the slowest 1% of delay? What happens to our slice when the cell is full?",
    note: "RU, DU, CU: the closer to the antenna, the less delay is allowed. In MOCN the radio is shared, the core isn't." }
] });
Object.assign(FLOWS, {
fields: { t: "One session, field by field", s: "What to read in each message, from start to end", n: ["AMF", "SMF", "PCF", "CHF", "UPF"], st: [
  [0, 1, "Create SM context", "N11", "Read: supi, dnn, sNssai, pduSessionId. The phone's own letter to the SMF is attached.", "The slice has an SD on one side and none on the other: the SMF refuses."],
  [1, 0, "201 Created", "N11", "Read the Location header: the address of this session in the SMF. Later messages carry only this."],
  [1, 2, "POST sm-policies", "N7", "Read: supi, dnn, ratType, subsSessAmbr, and notificationUri: where the PCF may call back.", "The notificationUri can't be reached: later changes never arrive."],
  [2, 1, "201 + decision", "N7", "Read: sessRules, pccRules, qosDecs, chgDecs, policyCtrlReqTriggers. Check that each name in a rule exists.", "A rule points to QoS data that isn't in the answer."],
  [1, 3, "POST chargingdata", "N40", "Read: multipleUnitUsage with ratingGroup and requestedUnit. The sequence number starts here."],
  [3, 1, "201 + grantedUnit", "N40", "Read multipleUnitInformation, for each rating group: resultCode, grantedUnit, volumeQuotaThreshold, validityTime.", "One rating group is refused, although HTTP says success."],
  [1, 4, "PFCP Establish", "N4", "Read: PDR with precedence, FAR, QER, URR with threshold and quota."],
  [4, 1, "PFCP Accepted", "N4", "Read: cause, and the UPF's TEID and address for the uplink."],
  [1, 0, "N1 N2 transfer", "N11", "Two parcels: for the phone the IP address and QoS rules, for the gNB the tunnel and QoS profile. The gNB's own tunnel address comes back through the AMF, and the SMF gives it to the UPF."],
  [4, 1, "PFCP Report", "N4", "Read: which URR, how much volume, and why it reports: threshold reached."],
  [1, 3, "POST …/update", "N40", "Read: usedUnitContainer, the new request, and a sequence number that is one higher.", "The same number twice must not be charged twice."],
  [3, 1, "200 + new grant", "N40", "New units. If finalUnitIndication is there, these are the last ones."],
  [1, 4, "PFCP Modify", "N4", "The new quota goes into the same URR."],
  [2, 1, "POST …/update", "N7", "The PCF calls the notificationUri with changed rules. This was the RAR in Gx."],
  [1, 2, "200 or 204", "N7", "204: the SMF accepts. With 200, read the body: it can report that a rule failed. Neither means that the gNB and the phone have the change already."],
  [1, 2, "POST …/delete", "N7", "The session has ended. Usage can be reported one last time."],
  [1, 3, "POST …/release", "N40", "The last used units. The CHF gives back what was reserved.", "This message is lost: money stays reserved."] ] },
lane: { t: "An app gets its own lane", s: "From a URSP rule to a packet with a QFI", n: ["App", "Phone", "gNB", "AMF", "SMF", "PCF", "UPF"], st: [
  [5, 3, "URSP rules", "N15", "The PCF writes the map: this app, this slice, this DNN."],
  [3, 1, "URSP rules", "NAS", "The AMF carries them to the phone without reading them."],
  [1, 3, "Rules stored", "NAS", "The phone confirms.", "The phone doesn't support this kind of rule and ignores it."],
  [3, 5, "Rules stored", "N15", "Now the PCF knows that the phone has them."],
  [0, 1, "Open connection", "in the phone", "The user starts the app. It asks for a connection, and knows nothing about slices."],
  [1, 1, "Match a rule", "in the phone", "Lowest precedence first. The rule names a slice and a DNN, and no open session fits.", "A general rule with a lower number wins: the app lands on the normal internet."],
  [1, 3, "Session request", "NAS", "With the DNN and slice from the rule."],
  [3, 4, "Create session", "N11", "The AMF chooses an SMF for this slice."],
  [4, 5, "Create policy", "N7", "Which quality for this session?"],
  [5, 4, "PCC rules + QoS", "N7", "5QI, ARP, limits and price."],
  [4, 6, "PDR + QER", "N4", "The UPF learns to sort and limit the downlink."],
  [4, 2, "QoS profile", "N2", "Through the AMF: QFI, 5QI and ARP for the gNB, with the UPF tunnel."],
  [2, 1, "DRB + QoS rule", "radio", "The gNB builds a lane. In the same message the phone gets its QoS rules from the SMF.", "The gNB puts the flow into the common lane: right number, no effect."],
  [2, 4, "gNB tunnel", "N2 and N11", "Accepted flows, and the address for the downlink."],
  [4, 6, "gNB tunnel", "N4", "Now the UPF can send down."],
  [1, 1, "Packet gets a QFI", "in the phone", "The QoS rule sorts the app's packet into its flow."],
  [1, 2, "Uplink on the DRB", "radio", "The gNB gives this lane its turns, as the 5QI asks."],
  [2, 6, "QFI in GTP-U", "N3", "The flow number travels in the header, so the UPF can check it."] ] },
locks: { t: "From a sealed name to encrypted data", s: "Each key and each check, in order", n: ["Phone", "gNB", "AMF", "AUSF", "UDM", "SMF"], st: [
  [0, 2, "SUCI", "NAS", "The name is sealed with the home network's public key.", "The key number on the SIM isn't known at home: nobody can open it."],
  [2, 3, "SUCI + network", "N12", "The AMF adds the name of the serving network. It will be mixed into the keys."],
  [3, 4, "Make a challenge", "N13", "The AUSF checks that this AMF may use this network name, and asks for a challenge."],
  [4, 4, "Open, then make", "in the UDM", "Open the SUCI, find the customer, choose the method, and make the challenge from K."],
  [4, 3, "Vector + SUPI", "N13", "RAND, AUTN, the expected answer and KAUSF. K itself stays."],
  [3, 2, "RAND, AUTN, HXRES*", "N12", "The AMF gets only a hash of the expected answer, not the answer."],
  [2, 0, "RAND + AUTN", "NAS", "The challenge for the SIM, and the proof of the network."],
  [0, 0, "Check the network", "in the SIM", "AUTN right and the counter fresh? Only then does the SIM answer.", "The counter is too old: the SIM asks for a resync."],
  [0, 2, "RES*", "NAS", "The phone's answer. The AMF hashes it and compares."],
  [2, 3, "RES*", "N12", "The home network checks the answer itself. A partner can't pretend."],
  [3, 2, "SUPI + KSEAF", "N12", "Only now does the serving network learn the real name, and get a key."],
  [2, 2, "Make KAMF", "in the AMF", "From KSEAF and the SUPI. If phone and AMF had different names, the keys would differ."],
  [2, 0, "NAS Security Mode", "NAS", "Chosen methods, and the phone's own list repeated.", "The list was changed on the way: the phone refuses."],
  [0, 2, "NAS Mode Complete", "NAS", "The first encrypted message. It carries the full registration request again."],
  [2, 1, "KgNB", "N2", "The gNB gets the radio key for this phone."],
  [1, 0, "AS Security Mode", "radio", "The gNB chooses the methods for the radio."],
  [0, 1, "AS Mode Complete", "radio", "From now on the radio control messages are protected."],
  [5, 1, "Data protection?", "N2", "Through the AMF: encryption and integrity for this session: required, preferred or not needed.", "Integrity is required, but the gNB can't do it: no session."],
  [1, 0, "Safe data lane", "radio", "The customer's data now travels encrypted, up to the gNB."] ] },
air: { t: "The first contact on the air", s: "From silence to the first packet, seen by the radio", n: ["Phone", "DU", "CU", "AMF"], st: [
  [1, 0, "SSB: hello", "radio", "In several directions, one after the other. The phone notes the best one."],
  [1, 0, "SIB1: house rules", "radio", "Operator, area, and how to knock."],
  [0, 1, "Preamble: knock", "radio", "A short signal without a name. Two phones can choose the same one by chance.", "The phone is farther away than the cell was planned for: nobody hears the knock."],
  [1, 0, "Come in", "radio", "The DU says how early the phone must send (timing) and gives it a first turn."],
  [0, 1, "RRC Setup Request", "radio", "I want to connect, and why: data, call or emergency."],
  [1, 2, "Request to the CU", "F1", "The DU passes it on. The CU decides about control links."],
  [2, 1, "Setup to the DU", "F1", "The CU accepts and sends the setup message."],
  [1, 0, "RRC Setup", "radio", "If two phones knocked together, this message says who has won."],
  [0, 2, "Setup Complete", "RRC", "It already carries the first message for the core."],
  [2, 3, "Initial UE Message", "N2", "Now the core hears of the phone for the first time."],
  [3, 2, "Context + session", "N2", "After login: keys, QoS flows and the UPF tunnel.", "The cell is full: a guaranteed flow is refused here."],
  [2, 1, "Build the lanes", "F1", "The CU asks the DU for radio lanes (DRB)."],
  [2, 0, "RRC Reconfig", "RRC", "The phone learns its lanes and measurement rules."],
  [0, 1, "Raise the hand", "radio", "A scheduling request: I have something to send."],
  [1, 0, "Your turn", "radio", "A grant: these blocks, this slot, this many bits."],
  [0, 1, "Data", "radio", "The phone sends in exactly this slot."],
  [1, 0, "Once more, please", "radio", "The DU couldn't read it. This happens often and is planned."],
  [0, 1, "Same data again", "radio", "The DU adds both tries together, and now it can read it."],
  [1, 2, "Data to the CU", "F1", "The CU puts it in order, decrypts it, and sends it to the UPF."] ] }
});
QUIZ.push([
  ["In Diameter you follow the Session-Id. What do you follow on N7?", "The resource address", "The TEID of the uplink tunnel", "The NGAP ID of the phone", "The SEID of the SMF", "The PCF creates the resource and gives its address. Later messages use it."],
  ["Who reads the DNN in a new session request first?", "The AMF", "The gNB", "The UPF", "The CHF", "It stands on the envelope, because the AMF needs it to choose an SMF."],
  ["Which message brings the gNB's downlink address?", "The setup response on N2", "The setup request on N2", "The policy decision on N7", "The registration on N8", "The request carries the UPF's address, the response the gNB's."],
  ["A PCC rule on N7 has no 5QI in it. Is that an error?", "No, it points to a QoS entry by name", "Yes, the SMF must refuse the session", "No, the UPF chooses the 5QI by itself", "Yes, the 5QI must be sent on N40", "refQosData names an entry in qosDecs. Check that it exists."],
  ["HTTP 200 on N40, but one service stops. Where do you look?", "resultCode of that rating group", "Location header of the answer", "Certificate of the CHF", "Session-AMBR on N7", "Each rating group has its own result inside the answer."],
  ["In which order do you read the rules on N4?", "PDR, then its FAR, QER, URR", "URR, then QER, FAR, PDR", "FAR, then the PDR behind it", "Any order gives the same result", "The PDR finds the packet and points to the others."]
], [
  ["Who decides which slice an app uses?", "The phone, with URSP rules", "The gNB, with the 5QI", "The UPF, with a PDR", "The app, with its own setting", "The PCF writes the rules, the phone applies them."],
  ["Between which points does the delay of a 5QI count?", "Phone and UPF", "Phone and gNB", "gNB and UPF", "Phone and web server", "Nobody promises anything about the internet behind the UPF."],
  ["Who decides which flows share a radio lane?", "The gNB", "The PCF", "The SMF", "The phone", "The core names the flow, the gNB maps it to a DRB."],
  ["Two sessions with 100 Mbps each, UE-AMBR 150. What is possible together?", "150 Mbps", "200 Mbps", "100 Mbps", "350 Mbps", "UE-AMBR counts the non-GBR flows of all sessions."],
  ["What does reflective QoS save?", "NAS messages with rules", "Radio lanes for voice calls", "Charging requests to the CHF", "Slices in the subscription", "The phone copies the flow of the downlink packet."],
  ["A slice gets 20% of a cell. What can you promise from that alone?", "A share, not a fixed speed", "120 Mbps for each phone", "A delay below 10 ms", "The same speed everywhere", "The speed depends on signal quality and on the users of the slice."]
], [
  ["Which key never leaves the SIM and the home network's vault?", "K", "KAMF", "KgNB", "KSEAF", "All others are calculated from it, step by step."],
  ["Which part of the SUCI can everybody read?", "Country and network", "The customer's number", "The phone's model", "The name of the plan", "The network part must be open, or nobody could deliver it."],
  ["Why does the AMF send the phone's own security list back?", "To show if it was changed", "To save space on the radio", "To choose a UPF by it", "To count the phone's sessions", "An attacker could have removed the strong methods."],
  ["Where does the encryption of the radio end?", "At the gNB", "At the AMF", "At the UPF", "At the web server", "Behind it, N3 needs its own protection, usually IPsec."],
  ["What does an OAuth token say in the core?", "Who may use which service", "Which key the radio should use now", "How much quota is left", "Where the phone is", "TLS proves who you are. The token says what you may do."],
  ["Which attack is NOT solved by 5G security?", "A SIM swap with a false ID in a shop", "Collecting IMSIs with a fake cell on 5G", "A partner who invents a roamer's login", "Changing a message between two operators", "That is a process problem. No key helps."]
], [
  ["What is the main reason for high speed in the middle band?", "Its width, for example 100 MHz", "Its better way through walls", "Its shorter way to the core", "Its smaller number of users", "More width means more room for data."],
  ["The phone shows full bars and is slow. Which value do you ask for?", "SINR and cell load", "The IMSI and the TAC", "The TEID and the QFI", "The slice number", "Bars show strength. Speed follows quality and load."],
  ["Why is upload slower on 3.5 GHz?", "It gets fewer slots", "It travels over a longer fibre", "It has no encryption keys", "It isn't allowed on a slice", "With TDD both directions take turns, and download gets most of them."],
  ["What does the core notice when the gNB changes the beam?", "Nothing", "A new TEID", "A handover", "A new session", "Beams are the gNB's own business."],
  ["Where does most of the radio delay come from?", "Waiting for a turn", "Speed of the radio wave", "Encryption in the gNB", "Length of the antenna cable", "Asking, waiting and repeating take longer than sending."],
  ["Two operators share radio and frequency, but not the core. What is it called?", "MOCN", "MORAN", "MIMO", "Roaming", "In MORAN each operator keeps its own frequency."]
]);
WORDS.push(...`NEA / NIA|5G methods for encryption (NEA) and integrity (NIA). Number 0 means none.
KgNB|Radio key of one phone in one gNB. Changes when the phone moves to another gNB.
Routing indicator|Open part of the SUCI. Helps to find the right UDM.
Null scheme|A SUCI method that seals nothing.
SST / SD|The two parts of a slice number: type and optional detail.
GFBR / MFBR|Guaranteed and maximum bit rate of one GBR flow.
UE-AMBR|Limit for all non-GBR flows of one phone. The gNB watches it.
Reflective QoS|The phone answers in the same flow in which the packet came.
RSRP|Strength of the cell's signal. The bars show mostly this.
SINR|How clean the signal is. Speed follows it.
TDD|Down and up share one frequency and take turns.
SSB|The cell's hello signal, sent in several directions.
Massive MIMO|Many small antennas that form beams for single phones.
HARQ|Quick repeat on the radio. Both tries are added together.
DRX|The phone sleeps between packets to save battery.
MOCN / MORAN|Radio sharing with a common frequency (MOCN) or separate ones (MORAN).
RU|Radio unit: the part at the antenna.`.split("\n").map(l => l.split("|")));

// 4G deep dive (lessons 28 to 31, shown after lesson 4)
LESSONS.push(
{ ph: 1, g: "4G deep dive: for experts", t: "Inside the 4G messages", s: "The fields that matter, from S1 to Gy", flow: "field4", parts: [
  { t: "One customer, many numbers", scene: "In a hospital you have a name at the entrance, a number in the laboratory and a bed number on the ward. Nobody uses all three. If you want to follow one patient, you need to know where one number changes into the next.",
    pic: { h: 170, n: { a: [50, 85, "IMSI"], b: [140, 35, "S1AP ID"], c: [140, 135, "TEID"], d: [270, 85, "Session-Id", "h"] }, l: [["a", "b"], ["a", "c"], ["c", "d"]] },
    body: "<table><tr><th>Interface</th><th>Number to follow</th></tr><tr><td>S1-MME</td><td>MME UE S1AP ID, eNB UE S1AP ID</td></tr><tr><td>S6a</td><td>Session-Id for one question, IMSI in User-Name</td></tr><tr><td>S11, S5</td><td>TEID, one for each direction</td></tr><tr><td>Gx, Gy</td><td>Session-Id, one for each interface</td></tr><tr><td>SGi</td><td>IP address</td></tr></table><p>Two messages join them: <b>Create Session Request</b> (IMSI and TEID together) and <b>CCR-I</b> (IMSI, APN, IP address and Session-Id together). Find these two first.</p>",
    fail: "You filter by IMSI and miss half of the story. Most messages after the start don't contain it.",
    note: "Look for the messages in which two numbers meet. From there you can follow the customer everywhere." },
  { t: "S1: a letter inside an envelope", scene: "The postman reads the address and nothing else. The letter is for someone further on. If the postman complains, it's about the address. If the reader complains, it's about the letter.",
    pic: { h: 170, n: { p: [45, 85, "Phone"], e: [145, 85, "eNB"], m: [280, 85, "MME", "h"], x: [180, 145, "NAS goes through unread"] }, l: [["p", "e"], ["e", "m", "S1AP"]] },
    body: "<p>The first S1AP message, <b>Initial UE Message</b>, carries:</p><table><tr><th>Envelope (S1AP)</th><th>Letter (NAS)</th></tr><tr><td>TAI and cell, reason for the contact</td><td>Attach Request: IMSI or GUTI, what the phone can do</td></tr><tr><td>eNB UE S1AP ID</td><td>Inside it, a second letter: PDN Connectivity Request</td></tr></table><p>So 4G does two jobs in one message: join the network and ask for a session. In 5G these are two separate steps.</p><p>That is why 4G has two kinds of NAS causes: <b>EMM</b> for joining, <b>ESM</b> for sessions. EMM cause 19, ESM failure, means: look into the letter inside the letter.</p>",
    fail: "You see EMM cause 19 and search in the HSS. But the session part failed: read the ESM cause next to it, often APN or gateway.",
    note: "Envelope, letter, and a letter inside the letter. Ask which one was refused." },
  { t: "S6a: the profile, field by field", scene: "A new employee brings a file from the head office: which rooms, which car, which salary. The local office can't change it. It can only follow it, or say that it doesn't understand.",
    pic: { h: 235, n: { u: [60, 115, "ULA"], a: [240, 35, "Phone limit"], b: [240, 90, "Default APN", "h"], c: [240, 145, "APN: QoS, limit"], d: [240, 200, "Not allowed: ..."] }, l: [["u", "a"], ["u", "b"], ["u", "c"], ["u", "d"]] },
    body: "<table><tr><th>Field in Subscription-Data</th><th>What it decides</th></tr><tr><td>Access-Restriction-Data</td><td>Which radio types are forbidden</td></tr><tr><td>AMBR (top level)</td><td>UE-AMBR: all APNs together</td></tr><tr><td>APN-Configuration-Profile, Context-Identifier</td><td>Which APN is the <b>default</b></td></tr><tr><td>APN-Configuration</td><td>Name, QCI, ARP, APN-AMBR, allowed in a visited network or not</td></tr></table><p>Errors come in two places. General ones are in <b>Result-Code</b> (3002: can't deliver). The ones of S6a are in <b>Experimental-Result</b> (5001: user unknown). If your report reads only the first field, half of the errors are missing.</p>",
    fail: "The Context-Identifier points to the voice APN. The phone attaches without an APN name, gets voice as its default, and has no internet.",
    note: "Read the default APN before the list of APNs. And count errors in both fields." },
  { t: "GTPv2: who gives whom an address?", scene: "Two companies start to work together. Each says: when you write to me, put this number on the letter. In the very first letter there's no number yet, so it carries a zero.",
    pic: { h: 170, n: { m: [45, 85, "MME"], s: [170, 85, "SGW", "h"], p: [295, 85, "PGW"] }, l: [["m", "s", "S11"], ["s", "p", "S5"]] },
    body: "<p>In <b>Create Session Request</b> read:</p><ul><li><b>TEID in the header: 0</b> for the first contact with this gateway</li><li><b>F-TEID</b>: write to me here. One for control, others for data</li><li>IMSI, APN, RAT Type, serving network, AMBR</li><li><b>Bearer Context</b>: EBI (normally 5 to 15), QCI, ARP</li></ul><table><tr><th>Cause</th><th>Meaning</th></tr><tr><td>16</td><td>Accepted</td></tr><tr><td>17</td><td>Accepted partially: read each bearer</td></tr><tr><td>18, 19</td><td>Accepted, but with another type of IP address</td></tr><tr><td>64 and higher</td><td>Refused. 64: I don't know this session</td></tr></table>",
    fail: "Cause 64, context not found, after a gateway restart: one side still believes in a session that the other has lost.",
    note: "The header has the receiver's number. The F-TEID inside gives the sender's number for the answer." },
  { t: "Gx: the anatomy of a rule", scene: "A recipe has a name, a list of what goes in, the heat, the time and the price. If one line is missing, the cook doesn't guess. The cook sends it back, sometimes only after dinner has started.",
    pic: { h: 235, n: { r: [60, 115, "Rule", "h"], a: [230, 30, "Which packets"], b: [230, 85, "QCI, ARP, speed"], c: [230, 140, "Rating group"], d: [230, 195, "Order, counting"] }, l: [["r", "a"], ["r", "b"], ["r", "c"], ["r", "d"]] },
    body: "<table><tr><th>In Charging-Rule-Definition</th><th>Question</th></tr><tr><td>Charging-Rule-Name</td><td>What do we call it later, to change or remove it?</td></tr><tr><td>Flow-Information</td><td>Which packets?</td></tr><tr><td>Precedence</td><td>Which rule is tried first? The <b>lowest</b> number</td></tr><tr><td>QoS-Information</td><td>Which bearer, which speed?</td></tr><tr><td>Rating-Group, Online, Offline</td><td>Who counts the money?</td></tr><tr><td>Monitoring-Key</td><td>Which usage counter?</td></tr></table><p>If a rule fails, <b>Charging-Rule-Report</b> says so: the rule name, INACTIVE and a <b>Rule-Failure-Code</b>. If the PGW refuses the rule at once, the RAA has Experimental-Result <b>5142</b> and the report. If the radio fails later, 2001 has already gone, and the report comes in a <b>CCR-U</b>.</p>",
    fail: "Same rule name, new content: the PGW changes the old rule. Two teams use the same name, and one plan silently breaks the other.",
    note: "2001 isn't the last word. Wait for the CCR-U, and read its Charging-Rule-Report." },
  { t: "Gy: five numbers in one shelf", scene: "You give a child 100 rupees for the market and say: call me when 20 are left, come back at six at the latest, and if you buy nothing for an hour, bring the money home.",
    pic: { h: 170, n: { o: [55, 85, "OCS", "h"], a: [225, 30, "Granted: 100 MB"], b: [225, 85, "Ask again: 20 left"], c: [225, 140, "Time limits"] }, l: [["o", "a"], ["o", "b"], ["o", "c"]] },
    body: "<table><tr><th>In one MSCC</th><th>Meaning</th></tr><tr><td>Granted-Service-Unit</td><td>You may use this much</td></tr><tr><td>Volume-Quota-Threshold</td><td>Ask again when only this much is left</td></tr><tr><td>Validity-Time</td><td>Come back after this time, used or not</td></tr><tr><td>Quota-Holding-Time</td><td>Nothing used for so long? Give it back</td></tr><tr><td>Final-Unit-Indication</td><td>The last piece, and what to do at its end</td></tr></table><p><b>CC-Request-Number</b> counts up in each session. If a message is sent again after a failure, it has the same number, and often the <b>T flag</b>: maybe you know this already. The OCS must not charge it twice.</p>",
    fail: "Validity-Time of 10 minutes for 20 lakh phones: more than 3,000 requests a second, also from phones that do nothing.",
    arch: "When an OCS is overloaded, first look at the time limits, then at the chunk size. Time limits produce load without any traffic.",
    note: "Amount, threshold, validity, holding time, final piece. Each of them can create a message." }
] },
{ ph: 1, t: "Policy and bearers in depth", s: "Filters, fights for space, timers, failed rules", flow: "rule4", parts: [
  { t: "Which rule wins?", scene: "At the airport there's a crew line, a business line and a line for everyone. The guard checks from the top. If the line for everyone came first, nobody would ever reach the crew line.",
    pic: { h: 235, n: { p: [55, 115, "Packet"], a: [220, 35, "10: voice"], b: [220, 90, "50: video", "h"], c: [220, 145, "100: own app"], d: [220, 200, "1000: all the rest"] }, l: [["p", "a"], ["p", "b"], ["p", "c"], ["p", "d"]] },
    body: "<p>The PGW tries the rules in the order of <b>Precedence</b>: the lowest number first. The first match wins, and nothing after it is looked at.</p><ul><li>Downlink: the <b>PGW</b> chooses the rule, then the bearer</li><li>Uplink: the <b>phone</b> chooses the bearer with its filters, and the PGW checks again</li><li>The rule for everything needs the <b>highest</b> number</li></ul><p>One packet belongs to one rule, so to one price and one speed limit. If a customer says that free music was charged, find out which rule really matched.</p>",
    fail: "A new offer with precedence 200 stands behind a general rule with 100. It's installed, it's active, and it never counts a single byte.",
    arch: "Fix number ranges for the whole company: network services, voice, special offers, general. Without them, every new plan is a lottery.",
    note: "Lowest number first, first match wins, everything-rule last." },
  { t: "TFT: the phone's own filter", scene: "Two lifts, one for the kitchen and one for the guests. The lift in the ground floor has a sign. But the people on the tenth floor also need one, or they'll take the wrong lift down.",
    pic: { h: 170, n: { a: [55, 85, "Phone: TFT", "h"], b: [230, 40, "Bearer 5: default"], c: [230, 130, "Bearer 7: voice"] }, l: [["a", "b"], ["a", "c"]] },
    body: "<p>The <b>TFT</b> (traffic flow template) is a list of filters: addresses, ports, protocol. The PGW builds it from the rules and sends it to the phone with the bearer.</p><ul><li>Each <b>dedicated</b> bearer needs a TFT. The default one takes the rest</li><li>One message can carry up to <b>15</b> filters, fewer if they are long</li><li>Bearers are normally numbered from <b>5 to 15</b>. Most phones and networks allow 8. Newer ones can allow 15, and then use 1 to 4 too</li></ul>",
    fail: "Sound in one direction only: the downlink filter is right, the uplink filter is wrong. The phone sends its voice over the default bearer. No rule there fits, so the PGW drops it.",
    note: "PGW and phone each filter one direction. Check both when only one side can hear." },
  { t: "ARP: who may push whom?", scene: "The bus is full. A person with a red card may ask someone to stand up, but only someone with a green card. Two passengers with red cards can't push each other.",
    pic: { h: 170, n: { n: [60, 85, "New bearer", "h"], c: [170, 85, "Full cell"], a: [285, 35, "Can be pushed"], b: [285, 135, "Protected"] }, l: [["n", "c"], ["c", "a"], ["c", "b"]] },
    body: "<table><tr><th>Field</th><th>Question</th><th>If it's missing</th></tr><tr><td>Priority-Level</td><td>How important? 1 is highest</td><td>Must be there</td></tr><tr><td>Pre-emption-Capability</td><td>May it push others out?</td><td>No</td></tr><tr><td>Pre-emption-Vulnerability</td><td>May it be pushed out?</td><td>Yes</td></tr></table><p>Read the values carefully: in both fields <b>0 means enabled</b>, and 1 means disabled.</p><p>To push out another bearer, the new one needs three things: the right to push, a better priority, and a victim that may be pushed.</p>",
    fail: "Everything is important: all plans have priority 1, and nobody may be pushed. In the full cell the emergency call has the same chance as a film.",
    arch: "Draw one table for the whole network: emergency, voice, public safety, business, normal. Each new plan must take a line in it.",
    note: "0 is yes, 1 is no. If capability is missing, the bearer can't push anyone." },
  { t: "Rules that know the time", scene: "The street lamp doesn't call the town hall every evening. It has its own clock. But if all lamps of the country switched on in the same second, the power station would notice.",
    pic: { h: 170, n: { p: [55, 85, "PCRF", "h"], a: [230, 35, "Start and stop time"], b: [230, 85, "Ask me again at"], c: [230, 135, "After this volume"] }, l: [["p", "a"], ["p", "b"], ["p", "c"]] },
    body: "<ul><li><b>Rule-Activation-Time</b> and <b>Rule-Deactivation-Time</b>: the PGW switches the rule by its own clock. No message at that moment. Only for rules on a bearer without a TFT, normally the default one</li><li><b>Revalidation-Time</b>: ask me again before this time. Good for the end of the month</li><li><b>Usage monitoring</b>: a volume for a Monitoring-Key. At the end the PGW reports with CCR-U. If the answer has no new volume, the counting for this key <b>stops</b></li></ul><p>A key can count one rule, a group of rules or the whole session.</p>",
    fail: "Revalidation-Time is midnight for 30 lakh sessions. At 0:00 the PCRF gets 30 lakh questions. Spread the time over an hour or two.",
    arch: "For night offers, let the PGW do the work with activation times. For fair use, give each customer their own bill day.",
    note: "The PGW's clock is free. A question at the same second from everyone is not." },
  { t: "When a rule fails", scene: "The waiter says yes to your order. Ten minutes later the kitchen says that the fish is finished. A good waiter comes back to you. A bad one hopes that you forget.",
    pic: { h: 170, n: { g: [45, 85, "PGW"], p: [165, 85, "PCRF", "h"], c: [285, 85, "P-CSCF"] }, l: [["g", "p", "CCR-U"], ["p", "c", "RAR"]] },
    body: "<p>A rule can fail late, when the radio says no. Then the chain must work in reverse:</p><ol><li>eNB to MME, SGW, PGW: bearer refused</li><li>PGW to PCRF, <b>CCR-U</b>: Charging-Rule-Report with INACTIVE and a Rule-Failure-Code, for example RESOURCE_ALLOCATION_FAILURE</li><li>PCRF to P-CSCF, <b>RAR</b> on Rx: Specific-Action says that the resources failed</li><li>The call ends properly, or goes on without a guarantee</li></ol><p>The application gets this news only if it asked for it in its <b>first</b> AAR. Both sides must agree on it before the first call.</p>",
    fail: "The PCRF gets the failure and tells nobody. The call stays up, both people hear nothing, and each side's report says success.",
    note: "Follow the failure back to the application. If one link is silent, the customer hears silence." },
  { t: "What the PGW can still see", scene: "The postman knows from the envelope who writes to whom. The letter is closed. More and more envelopes now show only the name of the city.",
    pic: { h: 170, n: { a: [70, 35, "Address, port"], b: [70, 85, "Server name"], c: [70, 135, "Pattern in time"], d: [250, 85, "Which app?", "h"] }, l: [["a", "d"], ["b", "d"], ["c", "d"]] },
    body: "<p>To give an app its own price or speed, the PGW must recognise it. It can use:</p><ul><li><b>Address and port</b>: simple, but cloud addresses change and are shared</li><li><b>Server name (SNI)</b> at the start of an encrypted connection. New methods hide this too</li><li><b>Pattern</b> of the traffic: a good guess, never proof</li></ul><p>On Gx, the PCRF can ask for an app by name, with <b>TDF-Application-Identifier</b>. How the PGW recognises it stays inside the PGW, usually in a ready-made filter that the supplier updates.</p>",
    fail: "The app moves to new servers on a Sunday. On Monday the free app costs money. The rule is right, its address list is old.",
    arch: "Never promise an exact split by app in a contract. Say how it's recognised, how often it's updated, and what happens with unknown traffic. And check local rules on net neutrality first.",
    note: "The rule names the app. The PGW must recognise it, and that gets harder each year." }
] },
{ ph: 1, t: "Security in 4G, and its gaps", s: "Keys, counters, fake cells, false partners", flow: "locks4", parts: [
  { t: "The key tree, one floor shorter", scene: "A bank has one big key in the vault. The branch gets a smaller key that works only in this branch. The cashier gets one for a single drawer.",
    pic: { h: 235, n: { k: [170, 25, "K: SIM and HSS", "h"], a: [170, 85, "KASME: this network"], n: [75, 150, "NAS keys"], e: [265, 150, "KeNB"], r: [265, 210, "Radio keys"] }, l: [["k", "a"], ["a", "n"], ["a", "e"], ["e", "r"]] },
    body: "<table><tr><th>Key</th><th>Lives in</th><th>Protects</th></tr><tr><td>K</td><td>SIM, HSS</td><td>All the others</td></tr><tr><td>K<sub>ASME</sub></td><td>Phone, MME</td><td>Made for one network: its country and network code is mixed in</td></tr><tr><td>NAS keys</td><td>Phone, MME</td><td>Messages between them</td></tr><tr><td>K<sub>eNB</sub></td><td>Phone, eNB</td><td>Radio control and customer data</td></tr></table><p>The big difference to 5G is on top. In 4G the <b>visited</b> network checks the answer of the SIM by itself, and the home network just believes it. In 5G the home network checks too.</p>",
    fail: "Customer data is encrypted on the 4G radio, but normally not protected against <b>changes</b>. Someone in the middle can alter bits, for example the address of a DNS question.",
    note: "One tree, like in 5G. But 4G trusts the visited network, and doesn't protect data against changes." },
  { t: "The counter that nobody thinks of", scene: "Two friends write numbers on their letters: 41, 42, 43. When a letter with number 12 arrives, something is wrong. It's an old one, or someone copied it.",
    pic: { h: 170, n: { s: [60, 85, "SIM: 1200"], h: [275, 85, "HSS: 900", "h"], x: [168, 145, "Too old: refused"] }, l: [["h", "s", "AUTN"], ["s", "x"]] },
    body: "<p>AUTN contains a counter, <b>SQN</b>. The SIM accepts only a number that is fresh. The two answers that you will see most:</p><table><tr><th>Phone says</th><th>Meaning</th><th>What happens</th></tr><tr><td>MAC failure</td><td>The proof is wrong: other key or fake network</td><td>Normally no service</td></tr><tr><td>Sync failure + <b>AUTS</b></td><td>The proof is right, but the counter is old</td><td>The MME sends AUTS to the HSS, the HSS corrects its counter</td></tr></table><p>AUTS travels in the AIR, in <b>Re-Synchronization-Info</b>. The repair takes one extra round, and the customer notices nothing.</p>",
    fail: "Two HSS sites with counters that aren't copied: each change of site gives a wave of sync failures, and double load on S6a.",
    arch: "In each HSS migration, ask how the counters are moved. If they start at zero, every SIM needs one extra round on day one.",
    note: "MAC failure: wrong key. Sync failure: right key, old counter. Only the second one repairs itself." },
  { t: "What a fake cell can still do", scene: "Someone in a uniform stands at the gate and asks for your name. You answer, because the gate looks real. The uniform was never checked.",
    pic: { h: 170, n: { p: [60, 85, "Phone"], f: [175, 35, "Fake cell", "h"], r: [285, 85, "Real cell"] }, l: [["p", "f", "IMSI"], ["p", "r"]] },
    body: "<p>Before security is switched on, the phone has to believe some messages. A fake 4G cell can use this:</p><ul><li><b>Identity Request</b>: the phone answers with its IMSI, unprotected</li><li><b>Reject</b> with a hard cause: the phone stops trying, sometimes until it's restarted</li><li><b>Push to 2G</b>: there the phone doesn't check the network at all</li></ul><p>It can't read data that is encrypted with the real network, and it can't make a valid login by itself, because it doesn't have K. But it can pass the real login on, and stand in the middle.</p>",
    fail: "Many phones in one street lose service at the same time, and all your cells are green. Think of a jammer or a fake cell too.",
    arch: "Newer phones keep trying after an unprotected reject. In a tender for police or a bank, ask how the phones behave, not only the network.",
    note: "Everything before security mode can be faked. 5G hides the name, but not all of the rest." },
  { t: "Choosing the locks", scene: "At a meeting, both sides say which languages they speak. If someone at the door whispers, he speaks only a simple one, the whole meeting becomes easy to follow.",
    pic: { h: 170, n: { p: [50, 85, "Phone"], e: [180, 135, "eNB"], m: [290, 45, "MME", "h"] }, l: [["p", "m", "1 NAS"], ["p", "e", "2 radio"]] },
    body: "<table><tr><th>Number</th><th>Encryption</th><th>Integrity</th></tr><tr><td>0</td><td>EEA0: none</td><td>EIA0: only for emergency calls without a login</td></tr><tr><td>1</td><td colspan=\"2\">SNOW 3G</td></tr><tr><td>2</td><td colspan=\"2\">AES</td></tr><tr><td>3</td><td colspan=\"2\">ZUC</td></tr></table><p>The MME chooses for NAS, the eNB for the radio, each from its own list. In the NAS Security Mode Command the MME repeats what the phone said about itself. If someone changed it on the way, the phone notices and refuses.</p>",
    fail: "EEA0 was switched on for a test and stayed at the top of the list. No customer complains, no alarm comes. Only a radio trace shows it.",
    note: "Look at the lists in MME and eNB. The first common method wins." },
  { t: "The partner who isn't one", scene: "A letter with the stamp of a branch office in another city says: this customer has moved to us, close the account. Do you check if the customer was ever there?",
    pic: { h: 170, n: { x: [60, 85, "Some partner"], e: [180, 85, "Edge: DRA", "h"], m: [290, 35, "MME"], h: [290, 135, "HSS"] }, l: [["x", "e"], ["e", "m"], ["e", "h"]] },
    body: "<p>Roaming uses S6a between operators, over the IPX. Diameter protects only from one neighbour to the next. So the edge has to ask questions:</p><table><tr><th>Check</th><th>Example</th></tr><tr><td>May this message come from outside at all?</td><td>Sh or Gx from another country: never</td></tr><tr><td>If it comes from an HSS: is it about a customer of that HSS?</td><td>A foreign HSS cancels <b>our</b> customer: stop it</td></tr><tr><td>Is it possible?</td><td>Update from Brazil, five minutes after Mumbai: stop it</td></tr></table><p>A false <b>Update Location</b> can cut the customer off, and in some networks move SMS codes. A false <b>Cancel Location</b> cuts the customer off. The GSMA describes these filters for its members.</p>",
    fail: "The DRA only routes. It delivers the false message quickly and reliably.",
    arch: "In a roaming design, draw a box called filter next to the DRA. Who updates its rules, and who is called at night? In 5G the SEPP has this place.",
    note: "Allowed from outside? From an HSS: its own customer? From an MME: possible in this place and time?" },
  { t: "4G and 5G on one page", scene: "A new house has better locks. But the old house next to it is still open, and there's a door between the two.",
    pic: { h: 170, n: { a: [90, 85, "4G: open points"], b: [265, 85, "5G", "h"], c: [180, 145, "One phone uses both"] }, l: [["a", "b"]] },
    body: "<table><tr><th>Topic</th><th>4G</th><th>5G SA</th></tr><tr><td>Name on the air</td><td>IMSI can be asked for</td><td>Sealed (SUCI)</td></tr><tr><td>Who checks the SIM's answer</td><td>Visited network</td><td>Visited and home</td></tr><tr><td>Data protected against changes</td><td>Normally no</td><td>Possible, for each session</td></tr><tr><td>Between operators</td><td>Diameter, filter is your job</td><td>SEPP is part of the standard</td></tr><tr><td>From site to core</td><td colspan=\"2\">IPsec is your decision in both</td></tr></table><p>With <b>5G NSA</b> the login is still the 4G one. The phone shows 5G, and the first four lines are those of 4G.</p>",
    arch: "A bank asks if 5G is safe. Ask back: NSA or SA, and may the phone fall back to 4G or 2G? The answer depends on the weakest network that is allowed.",
    note: "Security is as good as the oldest network that the phone may use." }
] },
{ ph: 1, t: "4G radio, and life on the move", s: "Blocks, handover, voice, NSA, small devices", flow: "move4", parts: [
  { t: "Blocks: where the speed comes from", scene: "A lorry has 100 places for boxes. A van has 25. If the road is good, you can pack each box fuller. If the road is bad, you pack less, or everything breaks.",
    pic: { h: 170, n: { a: [70, 85, "20 MHz: 100"], b: [195, 85, "Bits per block"], c: [297, 85, "Speed", "h"] }, l: [["a", "b"], ["b", "c"]] },
    body: "<table><tr><th>Width</th><th>Blocks (PRB)</th></tr><tr><td>5 MHz</td><td>25</td></tr><tr><td>10 MHz</td><td>50</td></tr><tr><td>20 MHz</td><td>100</td></tr></table><p>The scheduler gives the blocks to phones, new each <b>millisecond</b>. The best case for 20 MHz with two antennas and 64QAM is about <b>150 Mbps</b>, for everyone in the cell together.</p><p><b>Carrier aggregation</b> joins several bands for one phone: 20 + 10 MHz, for example band 3 with band 5. The core sees nothing of it. It's still one session and one bearer.</p>",
    fail: "The plan promises 300 Mbps, the cell has 10 MHz. No policy in the world can fix this. Look at the width of the band before you look at Gx.",
    arch: "Average in a busy hour: count about 1.5 to 2 bits for each Hz. 20 MHz then give 30 to 40 Mbps for the whole cell, not 150.",
    note: "Width gives blocks, signal quality fills them, and all users share them." },
  { t: "Idle: where is this phone?", scene: "You tell your family which part of the city you're in, not each street. If they need you, they call in the whole area. If you go to another part, you tell them.",
    pic: { h: 170, n: { p: [60, 85, "Phone"], a: [180, 40, "Area list", "h"], b: [180, 130, "New area: TAU"], m: [297, 85, "MME"] }, l: [["p", "a"], ["p", "b"], ["b", "m"]] },
    body: "<p>An idle phone moves without telling anyone, as long as it stays in its <b>list of tracking areas</b>. It sends a <b>TAU</b> (tracking area update) when it leaves the list, or when its timer ends.</p><table><tr><th></th><th>Small list</th><th>Large list</th></tr><tr><td>Paging</td><td>Few cells</td><td>Many cells</td></tr><tr><td>Updates</td><td>Many</td><td>Few</td></tr></table><p>A TAU can bring a new MME and a new SGW. The old MME then hands over what it knows (S10), and the HSS gets a new address.</p>",
    fail: "A railway line crosses the border between two areas. Each train brings 1,000 updates within a minute, all day long.",
    arch: "Give the phones on the line a list that contains both areas. That's a setting in the MME, not a new site.",
    note: "Small lists: many updates. Large lists: much paging. Look at where people really move." },
  { t: "Handover: X2 or S1?", scene: "Two neighbours can pass a child over the fence. If there's no gate between the gardens, they have to go through the front doors and ask at both houses.",
    pic: { h: 170, n: { a: [60, 125, "Old eNB"], b: [280, 125, "New eNB"], m: [170, 35, "MME", "h"] }, l: [["a", "b", "X2"], ["a", "m", "S1"], ["m", "b", "S1"]] },
    body: "<p>The phone measures and reports. The <b>eNB</b> decides, not the phone and not the core.</p><table><tr><th></th><th>X2</th><th>S1</th></tr><tr><td>Who talks</td><td>The two eNBs</td><td>Everything through the MME</td></tr><tr><td>When</td><td>Neighbours, same MME</td><td>No X2, or a new MME</td></tr><tr><td>The core notices</td><td>Only at the end: Path Switch</td><td>From the start</td></tr></table><p>In both, the packets that arrive during the change can be passed on from the old eNB to the new one. The IP address and the PGW stay.</p>",
    fail: "Calls drop at one place, in one direction only. One cell doesn't have the other in its list of neighbours, or the list has an old number.",
    note: "X2 is the short way, S1 the long one. The anchor in the PGW never moves." },
  { t: "Voice, when 4G has no answer", scene: "Some guests at the party don't speak the new language. For them there's a second room, where the old one is spoken. The way to that room takes a few seconds.",
    pic: { h: 170, n: { a: [70, 35, "VoLTE", "h"], b: [70, 135, "No VoLTE"], c: [255, 35, "SRVCC: during a call"], d: [255, 135, "CSFB: before a call"] }, l: [["a", "c"], ["b", "d"]] },
    body: "<table><tr><th></th><th>CSFB</th><th>SRVCC</th></tr><tr><td>When</td><td>Before the call starts</td><td>During a VoLTE call</td></tr><tr><td>Why</td><td>Phone or network has no VoLTE</td><td>The phone leaves the 4G area</td></tr><tr><td>Interface</td><td>SGs: MME to MSC</td><td>Sv: MME to MSC</td></tr><tr><td>Customer notices</td><td>Longer wait for the ring</td><td>A very short gap</td></tr></table><p>Both need a living 2G or 3G network. When it's switched off, only VoLTE, VoWiFi and VoNR remain, also for <b>emergency calls</b>.</p>",
    fail: "2G and 3G are switched off. Imported phones without VoLTE for this operator have data, but can't make a call. Not even to 112.",
    arch: "Before you switch off an old network, count: phones without VoLTE, machines with 2G SIM cards, roamers. The machines are usually forgotten: lifts, meters, card terminals.",
    note: "CSFB before the call, SRVCC in the call. Without 2G and 3G neither one works." },
  { t: "NSA: a 5G sign on a 4G core", scene: "You add a second engine to an old car. It's much faster now. But the steering, the papers and the number plate are the same.",
    pic: { h: 170, n: { p: [45, 85, "Phone"], e: [150, 35, "eNB: control"], g: [150, 135, "gNB: speed", "h"], c: [285, 85, "MME, S/PGW"] }, l: [["p", "e"], ["p", "g"], ["e", "c", "S1"], ["g", "c", "S1-U"]] },
    body: "<p>In <b>NSA</b> (EN-DC) the phone attaches in 4G. The eNB then adds a gNB as a second radio. For the core:</p><ul><li>Same MME, HSS, SGW, PGW, PCRF. Same QCI, same bearers</li><li>The HSS can forbid 5G as a second radio in Access-Restriction-Data</li><li>The AMBR needs new fields for speeds above about 4.3 Gbps</li><li>The <b>RAT-Type</b> on Gx still says EUTRAN, because the phone is on LTE for the core</li></ul><p>How much went over 5G can be reported by the eNB, for the records. It isn't known when the session starts.</p>",
    fail: "A plan says: more speed if RAT-Type is 5G. In NSA this never happens, and all customers with the new plan stay slow.",
    arch: "Sell the speed with the plan, not with the sign on the phone. The sign can appear even when no 5G is used at the moment.",
    note: "NSA is a 4G session with a second radio. Policy sees LTE." },
  { t: "Devices that sleep for days", scene: "A night watchman who looks at his phone once an hour can be reached within an hour. One who switches it off until morning saves the battery, but you can't call him.",
    pic: { h: 170, n: { a: [70, 40, "Normal: seconds"], b: [70, 130, "eDRX: minutes"], c: [250, 85, "PSM: hours, days", "h"] }, l: [["a", "c"], ["b", "c"]] },
    body: "<table><tr><th></th><th>Reachable</th><th>Good for</th></tr><tr><td><b>eDRX</b></td><td>At fixed moments, seconds to hours apart</td><td>Trackers, alarms</td></tr><tr><td><b>PSM</b></td><td>Only after it has spoken itself</td><td>Meters, sensors</td></tr></table><p><b>LTE-M</b> can move and can carry voice. <b>NB-IoT</b> needs only 180 kHz, reaches deep cellars, and is slow. Both use the 4G core.</p><p>For the core this means: few packets, but many sessions, and all devices wake up when a clock says so.</p>",
    fail: "10 lakh meters report at midnight. Each needs only 100 bytes, but the MME sees 10 lakh service requests within a minute.",
    arch: "In an IoT contract, fix the reporting times: a random minute for each device, and longer pauses after a failure. It costs nothing on day one, and can't be changed in ten years.",
    note: "Asleep means unreachable. And what sleeps by the clock also wakes up by the clock." }
] });
Object.assign(FLOWS, {
field4: { t: "One 4G session, field by field", s: "What to read in each message. The login is already done", n: ["eNB", "MME", "HSS", "SGW", "PGW", "PCRF", "OCS"], st: [
  [0, 1, "Initial UE Message", "S1", "Read: TAI, cell, eNB UE S1AP ID. Inside is the phone's letter: Attach Request with the wish for a session."],
  [1, 2, "ULR", "S6a", "Read: User-Name (IMSI), Visited-PLMN-Id, RAT-Type, ULR-Flags."],
  [2, 1, "ULA + profile", "S6a", "Read: default Context-Identifier, then the APNs with QCI, ARP and AMBR.", "The default points to the wrong APN: the phone attaches, but has no internet."],
  [1, 3, "Create Session", "S11", "Read: header TEID 0, IMSI, APN, RAT Type, F-TEID of the MME, and the PGW to use."],
  [3, 4, "Create Session", "S5", "The SGW puts in its own F-TEIDs, for control and for data."],
  [4, 5, "CCR-I (Gx)", "Gx", "Read: IMSI, Called-Station-Id (APN), Framed-IP-Address, RAT-Type, the subscribed QoS. Here all numbers meet.", "The APN is unknown in the PCRF: the session is refused or gets a default policy."],
  [5, 4, "CCA-I + rules", "Gx", "Read: Charging-Rule-Install, QoS-Information, Event-Trigger. Who counts: Online, Offline."],
  [4, 6, "CCR-I (Gy)", "Gy", "Read: one MSCC for each rating group, with Requested-Service-Unit."],
  [6, 4, "CCA-I + quota", "Gy", "Read for each MSCC: Result-Code, Granted-Service-Unit, threshold, Validity-Time.", "The message says 2001, one MSCC says 4012: this service is refused."],
  [4, 3, "Session accepted", "S5", "Read: cause 16, 17 or 18, IP address (PAA), APN-AMBR, F-TEIDs of the PGW."],
  [3, 1, "Session accepted", "S11", "The SGW adds its S1-U address for the uplink."],
  [1, 0, "Context Setup", "S1", "Read: UE-AMBR, E-RAB with QCI and ARP, SGW address and TEID, security key."],
  [0, 1, "Context Setup done", "S1", "Read: the eNB's address and TEID, and the list of failed E-RABs.", "With several bearers: success for the message, but one of them is in the failed list."],
  [1, 3, "Modify Bearer", "S11", "The eNB's F-TEID reaches the SGW. Now data can come down."],
  [4, 6, "CCR-U (Gy)", "Gy", "Read: Used-Service-Unit, Reporting-Reason, and CC-Request-Number, one higher."],
  [6, 4, "CCA-U + new quota", "Gy", "New units, or the final piece with its action."],
  [5, 4, "RAR", "Gx", "A change from the PCRF: read which rules come, which go, and the new QoS."],
  [4, 5, "RAA", "Gx", "Read Result-Code or Experimental-Result, and look for a Charging-Rule-Report.", "Experimental-Result 5142 with a rule report: the PGW refused the rule. After 2001, a failure can still come later in a CCR-U."] ] },
rule4: { t: "Video joins a call in a full cell", s: "From Rx to the radio, and the answer all the way back", n: ["Phone", "eNB", "MME", "SGW", "PGW", "PCRF", "P-CSCF"], st: [
  [6, 5, "AAR: add video", "Rx", "Media, speed and ports of the video. Which events the P-CSCF wants to hear about, it said in the first AAR of the call.", "The first AAR didn't ask for news of failures: now it's too late, and the P-CSCF will never learn of them."],
  [5, 5, "Make a rule", "in the PCRF", "QCI 2, ARP, speed and filters for the video stream."],
  [5, 6, "AA-Answer", "Rx", "Accepted. It doesn't mean that the radio has room."],
  [5, 4, "RAR + rule", "Gx", "Charging-Rule-Install for the video."],
  [4, 5, "RAA", "Gx", "The PGW has understood the rule. The bearer isn't there yet."],
  [4, 4, "Search a bearer", "in the PGW", "Is there one with exactly this QCI and ARP? No. So a new one is needed."],
  [4, 3, "Create Bearer", "S5", "With QCI 2, the guaranteed speed and the TFT for the phone."],
  [3, 2, "Create Bearer", "S11", "The SGW passes it on to the MME."],
  [2, 1, "E-RAB Setup", "S1", "To the radio: QCI, ARP, guaranteed speed. Inside is the letter with the TFT."],
  [1, 1, "Is there room?", "in the eNB", "The cell is full. The new bearer may push, so a weaker one has to go.", "The right to push is missing in the ARP: the bearer is refused."],
  [1, 0, "Lane + filters", "radio", "The phone gets the radio bearer and its uplink filters."],
  [0, 1, "Lane ready", "radio", "The phone confirms."],
  [1, 2, "E-RAB ready", "S1", "With the tunnel address of the eNB for this bearer."],
  [2, 3, "Bearer ready", "S11", "The MME also waits for the phone's own confirmation (NAS)."],
  [3, 4, "Bearer ready", "S5", "Now the bearer works from end to end."],
  [4, 5, "CCR-U: it works", "Gx", "The PCRF had asked to be told when the resources are ready."],
  [5, 4, "CCA-U", "Gx", "Received."],
  [5, 6, "RAR: go", "Rx", "Specific-Action: the resources are there. Now the video may start.", "This message is missing: the P-CSCF waits, and the video stays black."],
  [6, 5, "RAA (Rx)", "Rx", "Received. The chain is closed."] ] },
locks4: { t: "A login with an old counter", s: "The 4G login, with a repair in the middle", n: ["Phone", "eNB", "MME", "HSS"], st: [
  [0, 2, "Attach: IMSI", "NAS", "The name travels openly, if the phone has no temporary one."],
  [2, 3, "AIR", "S6a", "Give me a challenge for this SIM, made for my network."],
  [3, 3, "Make a vector", "in the HSS", "From K and the counter: RAND, AUTN, the expected answer and KASME."],
  [3, 2, "AIA", "S6a", "The vector. K stays in the HSS."],
  [2, 0, "RAND + AUTN", "NAS", "The challenge, and the proof of the network."],
  [0, 0, "Check the counter", "in the SIM", "The proof is right, but the counter is too old.", "The proof itself is wrong: MAC failure. Then the keys don't match."],
  [0, 2, "Sync failure, AUTS", "NAS", "The SIM sends its own counter, protected."],
  [2, 3, "AIR + AUTS", "S6a", "In Re-Synchronization-Info: RAND and AUTS.", "A DRA or old MME drops this field: the login goes round in circles."],
  [3, 3, "Fix the counter", "in the HSS", "The HSS checks AUTS and jumps to the SIM's counter."],
  [3, 2, "AIA: fresh vector", "S6a", "Made with the new counter."],
  [2, 0, "New challenge", "NAS", "This time the SIM accepts it."],
  [0, 2, "RES", "NAS", "The SIM's answer."],
  [2, 2, "Compare", "in the MME", "RES equals XRES? In 4G only the serving network checks this."],
  [2, 0, "NAS Security Mode", "NAS", "Chosen methods, and what the phone said about itself, repeated."],
  [0, 2, "NAS Mode Complete", "NAS", "The first encrypted message. The profile and the session follow. They're left out here."],
  [2, 1, "KeNB", "S1", "In the Context Setup. The eNB gets the key for this phone.", "No common method in the list of the eNB: it refuses with Initial Context Setup Failure."],
  [1, 0, "AS Security Mode", "radio", "The eNB chooses the methods for the radio.", "The phone finds that the check code is wrong: it answers Security Mode Failure."],
  [0, 1, "AS Mode Complete", "radio", "Radio control is protected now, and customer data is encrypted."] ] },
move4: { t: "Handover to a new MME", s: "On the train, during a download. The IP address stays", n: ["Phone", "Old eNB", "New eNB", "Old MME", "New MME", "SGW", "HSS"], st: [
  [0, 1, "Better neighbour", "radio", "The phone reports what it measures. The eNB decides."],
  [1, 3, "Handover Required", "S1", "There's no X2 to the new eNB, and it belongs to another MME. So the way goes through the core.", "The new cell is missing in the list of neighbours: the phone stays until the link breaks."],
  [3, 4, "Take this phone", "S10", "Forward Relocation Request: identity, keys, bearers, SGW address."],
  [4, 2, "Handover Request", "S1", "Can you take these bearers?"],
  [2, 4, "Yes + tunnel", "S1", "The new eNB reserves room and gives its address.", "The new cell is full: a bearer is refused, or the whole handover."],
  [4, 3, "Ready", "S10", "Forward Relocation Response. The new side is prepared."],
  [3, 1, "Handover Command", "S1", "Now send the phone over."],
  [1, 0, "Go to the new cell", "radio", "With all details for the new cell. The gap in the data begins."],
  [0, 2, "I'm here", "radio", "The phone has found the new cell."],
  [2, 4, "Handover Notify", "S1", "The phone has arrived."],
  [4, 3, "It has arrived", "S10", "The old MME starts a timer, then it will clean up."],
  [4, 5, "Modify Bearer", "S11", "New address for the downlink, and new MME."],
  [5, 4, "Path is changed", "S11", "Data now flows through the new eNB. The PGW is told only if something for it has changed."],
  [0, 4, "TAU Request", "NAS", "The phone sees that this area isn't in its list."],
  [4, 6, "ULR", "S6a", "I serve this phone now."],
  [6, 3, "CLR: forget it", "S6a", "Cancel Location to the old MME."],
  [6, 4, "ULA", "S6a", "The profile for the new MME."],
  [4, 0, "TAU Accept", "NAS", "New temporary name and new list of areas."] ] }
});
QUIZ.push([
  ["In which message do IMSI, APN, IP address and Session-Id meet?", "CCR-I on Gx", "AIA on S6a", "RAA on Gx", "Path Switch on S1", "It's the best place to start when you follow one customer."],
  ["A phone gets EMM cause 19. Where do you look first?", "At the ESM cause next to it", "At the SIM key in the HSS", "At the list of roaming partners", "At the frequency band of the cell", "19 means that the session part failed. The real reason is in the inner letter."],
  ["Which TEID is in the header of the very first Create Session Request?", "0", "The TEID of the MME", "The EBI of the bearer", "The TEID of the PGW", "The receiver hasn't given a number yet."],
  ["RAA has 2001. Is the rule active?", "Not sure: a CCR-U can still say INACTIVE", "Yes, 2001 confirms each rule in it", "No, rules become active after a CCA-U", "Yes, if the PCRF had sent it by name", "The PGW has accepted the rule, but the radio can still refuse the bearer later."],
  ["Phones do nothing, but Gy load is high. Which field do you check?", "Validity-Time", "Rating-Group", "Called-Station-Id", "Service-Context-Id", "It forces the PGW to come back, used or not."],
  ["Where do you find 5001, user unknown, on S6a?", "In Experimental-Result", "In Result-Code", "In Error-Message only", "In ULR-Flags", "Errors that belong to one interface have their own field. In Result-Code, 5001 means something else: AVP not supported."]
], [
  ["Two rules match a packet, with precedence 50 and 100. Which one is used?", "The one with 50", "The one with 100", "Both, one after the other", "The one that was installed last", "The lowest number is tried first, and the first match wins."],
  ["The voice bearer is up, but the phone sends its voice over the default bearer. What do you check?", "The uplink filters in the TFT", "The APN in the profile", "The balance in the OCS", "The route on SGi", "The phone chooses the uplink bearer with its own filters."],
  ["Pre-emption-Capability is missing in the ARP. What does the network assume?", "It may not push others out", "It may push out all others", "It copies the value of the default bearer", "It refuses the whole rule", "The default is disabled. Send it when a service must win."],
  ["What does the value 0 mean in Pre-emption-Vulnerability?", "It can be pushed out", "It's fully protected", "The field isn't used", "It has the lowest priority", "0 is enabled, in both fields. Many mistakes start here."],
  ["The PGW reports usage, and the answer has no new volume. What happens?", "Counting for this key stops", "The session is closed", "The old volume starts again", "The rule is removed", "If you want to go on counting, you must grant a new volume."],
  ["The voice bearer fails in the radio. Who must tell the P-CSCF?", "The PCRF, on Rx", "The PGW, on Gy", "The HSS, on Cx", "The MME, on SGs", "The PGW tells the PCRF, and the PCRF tells the application, if it asked for it."]
], [
  ["In 4G roaming, who checks the answer of the SIM?", "Only the visited network", "Only the home network", "Both networks, one after the other", "The IPX between them", "The home network has to believe it. 5G changed this."],
  ["The phone answers with sync failure. What is wrong?", "The counter is too old", "The key K is different", "The network is a fake", "The SIM is blocked", "The proof was right. AUTS brings the HSS up to date."],
  ["What can a fake 4G cell get from a phone?", "Its IMSI", "Its key K", "Its web traffic in plain text", "Its KASME", "The phone answers an Identity Request before security is on."],
  ["A foreign network cancels the location of your customer, who is at home. What should the edge do?", "Block it, and raise an alarm", "Forward it to the MME quickly", "Answer it with 2001 and wait", "Ask the PCRF for a new rule", "Only your own HSS may do this for your own customer at home."],
  ["What does 4G normally NOT protect on the radio?", "Customer data against changes", "Customer data against reading", "Radio control against changes", "NAS messages against changes", "Data is encrypted, but normally without an integrity check."],
  ["A phone shows 5G on an NSA network. Which login does it use?", "The 4G login", "The 5G login with SUCI", "Both, for safety", "None, the gNB trusts the eNB", "NSA uses MME and HSS. The name isn't sealed."]
], [
  ["How many resource blocks does a 10 MHz carrier have?", "50", "100", "10", "25", "5 MHz has 25, 10 MHz 50, 20 MHz 100."],
  ["Who decides about a handover?", "The eNB", "The phone", "The MME", "The PGW", "The phone only measures and reports."],
  ["When does a handover have to go over S1?", "When there's no X2 between the sites", "When the phone uses VoLTE at the moment", "When the PGW is in another city", "When the customer has used the quota", "Also when the MME changes."],
  ["A phone leaves 4G coverage during a VoLTE call. What keeps the call?", "SRVCC", "CSFB", "PSM", "TAU", "It moves the running call to 2G or 3G. CSFB works only before a call."],
  ["Which RAT-Type does the PCRF see in NSA?", "EUTRAN", "NR", "WLAN", "Both, in two fields", "For the core, the phone is on LTE."],
  ["A meter uses PSM. When can you reach it?", "After it has spoken itself", "At any time by paging", "Each second", "Only over 2G", "It listens for a short time after its own contact, then it sleeps."]
]);
WORDS.push(...`S1AP|Language between eNB and MME. It carries the phone's NAS messages inside.
EMM / ESM|Two parts of 4G NAS: EMM for joining and moving, ESM for sessions.
EBI|Number of a 4G bearer, normally from 5 to 15.
F-TEID|Address and tunnel number that a node gives for the answer.
MSCC|One shelf in a Gy message: quota, result and limits for one rating group.
T flag|Mark in a Diameter header: this may be a repeat. Don't charge it twice.
TFT|List of packet filters for one bearer, used by the phone for the uplink.
Pre-emption|Pushing a weaker bearer out of a full cell. Part of the ARP.
KASME|4G main key for one phone in one network. Lives in phone and MME.
SQN / AUTS|Counter in the SIM login, and the SIM's message when the counter is too old.
IPX|Private network between operators for roaming.
PRB|Resource block, the smallest piece of radio that is given to a phone.
Carrier aggregation|Several frequency bands together for one phone.
TAU|Tracking area update: the phone tells the network that it has left its area list, or that it's still there.
CSFB|The phone goes to 2G or 3G before a call, because it has no VoLTE there.
SRVCC|A running VoLTE call moves to 2G or 3G.
EN-DC|5G NSA: LTE and 5G radio together on a 4G core.
eDRX / PSM|Two ways for small devices to sleep longer.`.split("\n").map(l => l.split("|")));

// Build the flow: why each message can't come earlier, one line per step of the same flow in FLOWS.
const NEED = Object.fromEntries(Object.entries({
attach: `This is the first message.
The eNB can't forward a request it hasn't received.
The MME can't ask for a challenge until it knows which phone wants to join.
The HSS answers only after the MME asks.
The MME has no challenge to send until the HSS supplies one.
The SIM can't answer before it receives the challenge.
The MME registers in the HSS only after the SIM is proved genuine.
The profile comes only in reply to ULR.
The MME needs the profile first, to know which APN is allowed.
The SGW can't pass on a request that the MME hasn't sent yet.
The PGW picks an address only when a session request reaches it.
The PGW can't ask for policy before a session request reaches it.
The PCRF answers only after the PGW sends CCR-I.
The PGW replies only when it has an address and a policy.
The SGW must first hear back from the PGW.
The MME needs the IP address and tunnel details before it sets up the radio side.
The eNB has nothing to deliver until the MME sends the Attach Accept.
The phone can't confirm before it receives the Attach Accept.
The MME waits for two things: the eNB's tunnel address and the phone's Attach Complete.`,
volte: `This is the first message.
The P-CSCF has nothing to describe until a call has started and the media is agreed.
The PCRF builds this rule only when the P-CSCF asks.
The PCRF can't answer a request it hasn't received.
The PCRF can't push a rule before it has made one.
The PGW confirms only after it receives the rule.
The PGW doesn't ask for a voice bearer until it has the rule.
The SGW can't pass on a request that the PGW hasn't sent yet.
The MME acts only when the bearer request reaches it.
The eNB opens the voice lane only when the MME asks.`,
fupa: `This is the first message.
The PGW needs the threshold before it knows what to count against.
The PGW reports only when the threshold is reached.
The PCRF doesn't know the limit is reached until the PGW reports it.
The PGW has no new limit to apply yet.
The PGW has no change to pass on until the PCRF sends the new limit.
The SGW must first receive the update from the PGW.
The MME must first receive the update from the SGW.
The eNB must first receive the new limit from the MME.`,
fupb: `This is the first message.
The PCRF looks up the counters only when a session starts.
The OCS answers only after the PCRF asks.
The PCRF needs the counter status before it chooses the speed.
The PGW asks for quota once it has rules that say what to charge.
The OCS grants a chunk only when the PGW asks.
Usage can't reach the limit before any quota has been granted and used.
The OCS has nothing to report until the limit is crossed.
The PCRF doesn't know about the limit until the OCS tells it.
The PGW has no lower limit to apply yet.
The PGW has no change to pass on until the PCRF pushes it.
The new speed reaches the phone only after the update has passed through the network.`,
wifi: `This is the first message.
The phone gives its identity only after the secure login has started.
The access point has no identity to carry until the phone gives one.
The AAA can't look up a SIM before it has an identity.
The HSS answers only after the AAA asks.
The AAA has no challenge to send until the HSS supplies the data.
The access point must first receive the challenge from the AAA.
The SIM can't answer before it receives the challenge.
The access point has no answer to carry yet.
The AAA accepts only after it has checked the SIM's answer.
There is no key for the radio link until the AAA accepts.`,
ftth: `This is the first message.
The OLT ranges an ONT only after it has reported its serial number.
The OLT sets up services only after the ONT is accepted and ranged.
The router's request can't get through until the ONT has its VLAN.
The BNG has nobody to ask about until the router's request arrives.
The AAA answers only after the BNG asks.
The BNG gives an address only after the AAA accepts the customer.
There is no session to record until the customer is accepted.
A CoA changes a live session, so a session must exist first.`,
disc: `This is the first message.
Another message has to come before this one.
Only a function that has registered sends heartbeats.
The SMF can find a PCF only after one has registered.
The NRF answers only after the SMF asks.
The SMF asks for permission once it knows which service it wants to use.
The NRF issues a token only when asked.
The SMF needs both the PCF's address and a token first.
The PCF answers only after the SMF's request.`,
reg5: `This is the first message.
The gNB can't forward a request it hasn't received.
The AMF has nobody to authenticate until the request reaches it.
The AUSF asks the UDM only after the AMF asks the AUSF.
The UDM can't open the SUCI until the AUSF sends it.
The UDM must identify the customer before it can build a challenge.
The AUSF has no challenge to pass on until the UDM supplies one.
The AMF has no challenge to send yet.
The SIM can't answer before it receives the challenge.
The AMF has nothing to confirm until the phone answers.
Keys are used only after the SIM's answer has been accepted.
The AMF turns on security with the phone before it registers itself.
The AMF turns on security with the phone before it asks for access rules.
The phone is accepted only after authentication, security, profile and any access rules are done.`,
pdu5: `This is the first message.
The AMF can't choose an SMF before the phone asks for a session.
The SMF checks the profile only when a session request reaches it.
The SMF first checks that the customer may have this session.
The PCF answers only after the SMF asks.
The SMF needs the policy first, because it says what to charge.
The CHF grants quota only when the SMF asks.
The SMF needs the policy before it can tell the UPF what to do.
The UPF confirms only after the SMF programs it.
The SMF has no tunnel details to send until the UPF is ready.
The AMF has nothing for the gNB until the SMF sends the session details.
The gNB must first receive the session set-up from the AMF.
The gNB gives its tunnel address only after it has set up the radio.
The AMF must first receive the address from the gNB.
The SMF doesn't know the gNB's tunnel address yet.`,
fallback: `This is the first message.
IMS asks for quality only after a call has started.
The network adds a voice flow only when IMS has asked for quality.
The AMF must first receive this request from the SMF.
The gNB can't refuse a voice flow that nobody has asked for yet.
The gNB moves the phone only after a voice flow is requested.
The phone contacts the MME only after it has moved to 4G.
The MME doesn't know about this phone until it arrives on 4G.
The AMF hands over the details only when the MME asks.
The MME needs the phone's details before it can move the session.
The voice bearer is requested on 4G only after the session has moved.
The MME must first receive the voice bearer request.`,
recharge: `This is the first message.
The recharge system takes a payment only after the customer buys something.
The pack is added only after the payment is taken.
The limit clears only when the new pack is in the balance.
The CHF has no change to report until the limit is cleared.
The PCF changes its decision only after the CHF tells it about the new status.
The PCF has nothing new to send until it has made a new decision.
The SMF raises the speed only after it receives the new policy.
Packets speed up only after the UPF has the new limit.`,
bill: `This is the first message.
The CHF can't price usage that nobody has reported.
A file can be sent only after the CHF has written the records.
Mediation can't clean files it hasn't received.
Billing gets usage only after mediation has cleaned it.
The period closes at the end of the cycle, once the month's usage has been fed in.
Rent and tax are added in the bill run, after the period is closed.
There is no bill to check until everything has been added up.
Bills are sent only after the samples have been checked.
The customer pays after receiving the bill.
The bank can't report a payment that hasn't been made.`,
order: `This is the first message.
The address is checked only after a customer asks.
The service side answers only after it is asked to check.
An offer is shown only after the address has been found possible.
The customer orders after seeing an offer.
An account is created only for a real order.
There is nothing to deliver until the customer has placed an order.
The network is configured only when a service order arrives.
There is no line to test until the network has been configured.
The service counts as active only after the test has passed.
The bill starts only after order management hears that the service is active.
The order is complete only after order management hears that the service is active.`,
unpaid: `This is the first message.
Billing first sends a reminder and gives the customer time to pay.
Nobody is suspended before billing has checked for payments and disputes.
Order management acts only after billing asks for a suspension.
The service side writes the bar only after it receives the order.
The UDM has no change to report until the bar is written in the record.
The network can't apply a bar that the AMF hasn't heard about.
In this flow the customer pays only after the service is limited.
There is nothing to restore until the customer has been suspended and has paid.
The bar is lifted only after a restore order arrives.
The record is cleared only after the service side is told to lift the bar.
The UDM reports the change only after the record is cleared.
Service returns only after the AMF knows that the bar is gone.`,
plug: `This is the first message.
The scan links a box to an order, so the order must be prepared first.
The OSS can't name the ONT until its serial has been scanned.
The home is connected only after a port has been reserved for it.
The ONT can't show itself until it is connected and has power.
The OLT configures an ONT only after it has appeared.
The OLT can't report the ONT before it has appeared.
The router can't log in until the ONT has its service profile.
The AAA answers only after a login request.
The router needs an IP address before it can reach the ACS.
The ACS can send settings only after the router has made contact.
The order is finished only when everything is set up and tested.`,
fault: `This is the first message.
There is nothing to group until the alarms arrive.
Monitoring first groups the alarms, so that it asks about one place.
The inventory answers only when it is asked.
The ticket is opened once the affected place and customers are known.
Customers are told once there is a ticket with an owner.
A team is sent only when there is a ticket.
Nobody can repair the fibre until a team has been sent.
The signal returns only after the repair.
Monitoring can't confirm the homes until the signal is back.
Customers are told only after the service has been confirmed.
The ticket is closed only after the service has been confirmed.`,
remote: `This is the first message.
The agent starts a check only after the customer reports a problem.
The ACS contacts the router only when a check is started.
The router opens this session only after the ACS asks for it.
The ACS can read values only inside a session that the router has opened.
The router sends values only when the ACS asks for them.
There is no result until the router has sent its values.
The agent needs to see the result before suggesting a change.
The customer can't agree before being asked.
The agent waits for the customer's agreement.
The ACS writes the channel only after the agent orders it.
The router confirms only after it receives the new setting.
There is nothing to compare until the change is done.`,
shared: `This is the first message.
This is the BNG's own report, and something else comes before it here.
The AAA can pass on fibre usage only after the BNG has reported it.
In this flow, the fibre usage is what finishes the balance, so it must reach the CHF first.
The CHF has no news for the PCF until the limit is reached.
The PCF sends the slow rule only after it hears about the limit.
The SMF slows the phones only after it receives the rule.
The CHF has no news for the fibre side until the limit is reached.
The AAA changes the speed only after it hears about the limit.
The BNG confirms only after it receives the CoA.
The family is told only when the limit is really reached.`,
failover: `This is the first message.
The DRA can't forward a request it hasn't received.
Nobody waits for an answer until the request has been forwarded.
In this flow, the missing answer comes first and makes the DRA suspicious.
The DRA marks A as down only after the watchdog also gets no answer.
The request goes to B only after A has failed to answer in time.
B answers only after it receives the request.
The PGW gets its answer only after B has replied.
There is no alarm until the DRA knows that A is down.
A can't come back before it has been lost.
A gets traffic again only after its connection is restored.
A gets its normal share only after it has handled a small one.`,
cutover: `This is the first message.
The new system can't make bills until it has the data.
The comparison starts only once there is a group to compare.
The new bills must be calculated before they can be sent for comparison.
Both sets of bills are needed before you can compare them.
Differences are known only after the comparison.
You can't fix a rule before you know what differs.
The test bills are made again only after the rule is fixed.
The result is clean only after the second calculation.
In this flow, families are told only when the numbers are proved.
Ownership moves only after the families have been told.
The new system sends a real bill only after it owns the group.
You judge the first group only after its first real bill.`,
wake: `Something must arrive before anyone wakes the phone.
A packet has to arrive before it can be held.
The UPF reports only when data has arrived and there is no tunnel to a gNB.
The SMF asks for the phone only after the UPF has told it about the data.
The AMF calls the phone only when the SMF asks for it.
The gNBs call only after the AMF has told them to.
The sleeping phone doesn't know about the message until it is called.
The AMF can say this only after the phone has answered.
The SMF sends the details here only when the AMF asks for the session again.
The AMF needs the details from the SMF first.
The gNB builds the lanes only when it has the QoS from the core.
The gNB answers only after it was asked and has set up the radio lanes.
The AMF can pass on only what the gNB has sent.
The SMF needs the gNB's tunnel address first.
The UPF doesn't know which gNB to use yet.
The gNB doesn't have the packet yet.`,
boost: `The partner has to ask first.
There is no request to check yet.
The NEF looks for the PCF only for a request that is allowed.
The BSF answers only when it is asked.
The NEF doesn't know yet which PCF is the right one.
The PCF hasn't received the request yet.
The PCF can accept only after it has checked the request.
The NEF needs the answer from the PCF first.
There is no new rule before the PCF has made it.
The SMF needs the new rule from the PCF first.
The SMF needs the new rule before it can ask for radio.
The gNB can't confirm a lane that it wasn't asked for.
The SMF can report this only after the gNB has accepted.
The PCF hears about it from the SMF, and that hasn't happened yet.
The NEF hears about it from the PCF, and that hasn't happened yet.`,
e2e: `The phone must first find a cell that it may use.
The phone needs a suitable cell before it can knock.
The first message to the core needs a radio link to travel in.
The AMF hasn't heard of this phone yet.
The home network makes a challenge only when it is asked for one.
The AMF doesn't have the challenge yet.
The SIM has no challenge to answer yet.
The AMF needs the phone's answer first.
The keys can be used only after the home network has confirmed the answer.
The AMF signs in only after the phone has proved who it is and NAS security is on.
The AMF accepts only after proof, keys and profile.
The phone must be registered before its session is set up.
The AMF hasn't received a session request yet.
The SMF doesn't know about this session yet.
The SMF first checks whether the customer may have this session.
The PCF answers only when it is asked.
Quota is asked for only when the charging method is known.
The SMF needs the rules from the PCF before it can program the UPF.
The SMF has no UPF tunnel address to give yet.
The AMF needs the details from the SMF first.
The gNB hasn't been told about the session yet.
The gNB answers only after it was asked and has set up the radio lanes.
The AMF can pass on only what the gNB has sent.
The SMF needs the gNB's tunnel address first.
Without a session and an IP address, the phone can't send any data.
The question hasn't reached the DNS server yet.
The phone doesn't know the website's address yet.`,
hand5: `The old gNB needs a reason to move the phone.
The old gNB asks only when the phone reports a better cell.
The new gNB doesn't know about this phone yet.
The new gNB must check for room before it says yes.
The old gNB sends the phone away only after the new gNB has said yes.
There is nowhere to forward to until the new gNB has agreed.
The phone moves only when it is ordered to.
The new gNB asks for the switch only when the phone has arrived.
The core hasn't been told about the move yet.
The SMF doesn't have the new tunnel address yet.
The old path ends only when the UPF has switched to the new one.
The SMF confirms only after it has switched the UPF to the new gNB.
The AMF waits for the SMF before it confirms.
The old gNB is kept until the new path is confirmed.`,
roam5: `The phone has to ask for a session first.
The AMF chooses only when there is a request.
The AMF first decides which two SMFs to use.
The visited SMF doesn't know about the session yet.
The visited SMF first prepares its own side, because the home needs that tunnel address.
Nothing has reached the border yet.
The home network hasn't been asked yet.
The home SMF needs profile and policy before it programs its UPF.
The home side isn't ready to answer yet.
The answer hasn't left the home network yet.
The visited SMF doesn't have the home tunnel address yet.
The visited SMF needs the answer from home first.
The AMF doesn't have the session details yet.
The visited gNB hasn't been asked to set up the session yet.
The visited SMF doesn't know the gNB's tunnel address yet.
The phone has no session to send data on yet.
The visited UPF hasn't received this packet yet.`
}).map(([k, t]) => [k, t.split("\n")]));
Object.assign(NEED, {
 "fields": [
  "The SMF doesn't know this session before the AMF tells it.",
  "The SMF answers only when it was asked to create something.",
  "The SMF needs the session's data before it can ask for a policy.",
  "The PCF decides only when it is asked.",
  "The rating group comes from the PCF's decision.",
  "The CHF grants units only when they are requested.",
  "The SMF needs the rules and the quota before it can program the UPF.",
  "The UPF confirms only what it has received.",
  "The SMF needs the UPF's tunnel address to put into the parcel for the gNB.",
  "The UPF can count only when packets flow.",
  "The SMF learns about the used volume from the UPF.",
  "New units come only after a new request.",
  "The SMF has no new quota to pass on yet.",
  "The PCF changes rules only for a session that it has already decided about.",
  "The SMF hasn't received the change yet.",
  "The policy ends only when the session ends.",
  "The last usage is known only at the end."
 ],
 "lane": [
  "This is the start: the PCF writes the rules.",
  "The AMF can carry only what it got from the PCF.",
  "The phone confirms only what it has received.",
  "The AMF passes the phone's confirmation on.",
  "The app needs nothing from the network first. In this story the rules are already stored.",
  "The phone looks for a rule only when an app wants a connection.",
  "The rule must first name the slice and the DNN.",
  "The AMF hasn't received a session request yet.",
  "The SMF doesn't know this session yet.",
  "The PCF answers only when it is asked.",
  "The SMF needs the rules before it can program the UPF.",
  "The gNB needs the QoS and the UPF tunnel, which the SMF has only now.",
  "The gNB must know the flows before it can build a lane.",
  "The gNB answers after it has set up the lane.",
  "The SMF needs the gNB's address first.",
  "The phone needs its QoS rules before it can sort packets.",
  "The packet needs its flow before it can go into a lane.",
  "The gNB can send on only what came over the radio."
 ],
 "locks": [
  "This is the start: the phone says who it is, in a sealed form.",
  "The AMF needs the SUCI first.",
  "The AUSF is asked by the AMF, not by the phone.",
  "The UDM hasn't received the sealed name yet.",
  "The challenge must be made before it can be sent.",
  "The AUSF needs the vector from the UDM.",
  "The AMF has no challenge yet.",
  "The SIM can check only what it has received.",
  "The SIM answers only after it trusts the network.",
  "The AMF needs the phone's answer first.",
  "The AUSF gives the name and the key only after a right answer.",
  "KAMF is made from KSEAF and the SUPI.",
  "NAS protection needs the keys from KAMF.",
  "The phone answers the command that it got.",
  "The AMF gives the radio key only after NAS security is on.",
  "The gNB needs KgNB first.",
  "The phone answers the gNB's command.",
  "Here the session comes later. It can also come together with KgNB. Only the data lane must wait for radio security.",
  "The gNB must first know which protection the session needs."
 ],
 "air": [
  "This is the start: the phone only listens.",
  "The phone must find the cell before it can read the details.",
  "The phone learns from SIB1 how to knock.",
  "The DU answers only when it has heard a knock.",
  "The phone needs its first turn and the timing.",
  "The DU has nothing to pass on yet.",
  "The CU hasn't heard of the request yet.",
  "The DU needs the CU's setup message.",
  "The phone needs the control link first.",
  "The first core message comes inside Setup Complete.",
  "The core answers only after it knows the phone.",
  "The CU doesn't know the flows yet.",
  "The lanes must be ready in the DU before the phone uses them.",
  "The phone needs a lane before it asks to send data.",
  "Here the DU gives a turn because it was asked. It can also reserve turns in advance.",
  "Without a grant the phone may not send.",
  "The DU asks for a repeat only after a bad try.",
  "The phone repeats only when it is asked to.",
  "The DU must first be able to read the data."
 ]
});

Object.assign(NEED, {
 "field4": [
  "This is the start: the first message from the radio site.",
  "The MME must know which phone it is before it asks for the profile.",
  "The HSS answers only when it is asked.",
  "The MME needs the profile to know the APN and the QoS.",
  "The SGW passes on only what it got from the MME.",
  "The PGW doesn't know the session yet.",
  "The PCRF decides only when it is asked.",
  "The rating groups come from the PCRF's rules.",
  "The OCS grants quota only when it is asked.",
  "The PGW needs the policy before it can accept the session.",
  "The SGW waits for the PGW's answer.",
  "The eNB needs the SGW address and the QoS, which the MME has only now.",
  "The eNB answers after it has set up the radio.",
  "The MME needs the eNB's tunnel address first.",
  "Usage can be reported only after traffic has flowed.",
  "The OCS gives new quota only after a request.",
  "The PCRF changes rules only for a session that already runs.",
  "The PGW hasn't received the change yet."
 ],
 "rule4": [
  "This is the start: the application asks for quality.",
  "The PCRF needs the media details before it can make a rule.",
  "The PCRF answers only after it has received the request.",
  "The rule must be made before it can be sent.",
  "The PGW answers only what it has received.",
  "The PGW needs the rule before it can look for a bearer.",
  "The PGW must first see that no bearer fits.",
  "The SGW passes on only what the PGW sent.",
  "The MME hasn't heard of the new bearer yet.",
  "The eNB can check for room only after the request.",
  "The phone gets the lane only after the eNB has made room.",
  "The phone confirms only what it has received.",
  "The eNB reports after the phone has confirmed.",
  "The MME waits for the eNB.",
  "The SGW waits for the MME.",
  "The PGW can report success only when the bearer works.",
  "The PCRF answers only after the report.",
  "The PCRF must first know that the resources are there.",
  "The P-CSCF answers only after it was told."
 ],
 "locks4": [
  "This is the start: the phone says who it is.",
  "The MME needs the IMSI first.",
  "The HSS makes a vector only when it is asked.",
  "The vector must be made first.",
  "The MME has no challenge yet.",
  "The SIM can check only what it has received.",
  "The SIM complains only after its check.",
  "The MME needs AUTS from the phone.",
  "The HSS must first receive AUTS.",
  "A fresh vector needs the corrected counter.",
  "The MME doesn't have the new vector yet.",
  "The SIM answers only a challenge that it accepts.",
  "The MME needs the answer before it can compare.",
  "NAS security starts only after the right answer.",
  "The phone answers the command that it got.",
  "The eNB gets its key only after NAS security is on.",
  "The eNB needs KeNB first.",
  "The phone answers the command of the eNB."
 ],
 "move4": [
  "This is the start: the phone measures.",
  "The eNB decides only after the report.",
  "The old MME acts only when the eNB asks.",
  "The new MME must first hear about the phone.",
  "The new eNB answers only when it is asked.",
  "The new MME needs the yes of the new eNB.",
  "The old MME waits until the new side is ready.",
  "The old eNB needs the command from the MME.",
  "The phone goes only when it is told to.",
  "The new eNB must see the phone first.",
  "The new MME needs the news from the new eNB.",
  "The path is switched only after the phone has arrived.",
  "The SGW answers only when it was asked.",
  "The phone reads the new area only in the new cell.",
  "The new MME signs in after the phone's update request.",
  "The HSS cancels only after it knows the new MME.",
  "The HSS answers only when it was asked.",
  "The new MME accepts after the HSS has answered."
 ]
});

// Steps that may happen in either order, or that repeat. They are never offered against each other.
const EITHER = { field4: [[7,9],[7,10],[7,11],[7,12],[7,13],[8,9],[8,10],[8,11],[8,12],[8,13],[14,16],[14,17],[15,16],[15,17]], rule4: [[2,3],[2,4],[2,5],[2,6],[2,7],[2,8],[4,5],[4,6],[4,7],[4,8],[4,9],[4,10],[16,17],[16,18]], move4: [[10,11],[10,12],[10,13],[10,14],[10,15],[10,16],[10,17],[11,13],[11,14],[11,15],[11,16],[11,17],[12,13],[12,14],[12,15],[12,16],[12,17],[15,16],[15,17]], locks: [[14, 17], [15, 17], [16, 17]], fields: [[1, 2], [1, 3], [9, 13], [9, 14], [10, 13], [11, 13], [12, 13], [10, 14], [11, 14], [12, 14], [15, 16]], lane: [[2, 4], [3, 4], [3, 5], [13, 15], [13, 16], [13, 17], [14, 15], [14, 16], [14, 17]], wake: [[1, 2], [7, 9], [8, 9]], boost: [[6, 8], [6, 9], [6, 10], [6, 11], [6, 12], [7, 8], [7, 9], [7, 10], [7, 11], [7, 12], [7, 13], [9, 10], [9, 11]], e2e: [[16, 17], [16, 18], [16, 19], [16, 20], [16, 21], [16, 22], [21, 24], [22, 24], [23, 24]], hand5: [[4, 5], [5, 6], [5, 7], [10, 11], [10, 12], [10, 13]], roam5: [[10, 11], [13, 15], [13, 16], [14, 15], [14, 16]], shared: [[0, 1], [0, 2], ...[4, 5, 6].flatMap(a => [7, 8, 9, 10].map(b => [a, b])), [7, 10], [8, 10], [9, 10]], failover: [[3, 5], [4, 5], [5, 8], [6, 8], [7, 8], [5, 9], [6, 9], [7, 9], [8, 9]], cutover: [[0, 2], [1, 2], [2, 3]], plug: [[1, 3], [2, 3], [5, 6], [6, 7], [6, 8], [6, 9], [6, 10]], fault: [[2, 4], [3, 4], [4, 5], [5, 6], [5, 7], [5, 8], [5, 9], [10, 11]], order: [[5, 6], [5, 7], [5, 8], [5, 9], [10, 11]], unpaid: [[0, 1], ...[1, 2, 3, 4, 5, 6].map(i => [i, 7])], attach: [[10, 11]], volte: [[2, 3], [3, 4, 5], [5, 6]], fupa: [[4, 5]], fupb: [[9, 10]], ftth: [[6, 7], [7, 8]], disc: [[0, 1], [1, 2, 3, 5], [4, 5]], reg5: [[11, 12]], pdu5: [[5, 6, 7, 8]], fallback: [[4, 5]] };
const REPEATS = { air: [0, 13, 14], wake: [0, 4, 5], hand5: [0], failover: [0, 1, 3], shared: [0, 1, 2], remote: [2, 3, 4, 5], fupb: [4, 5], disc: [2] };

// Design desk. d: decisions [question, [[choice, 2 strongest / 1 workable / 0 risky, what follows]...]].
// later: what happens afterwards, decided by the choice in decision `by`: [strongest, workable, risky]. ask: a hard question, a model answer and points to tick.
const DESK = [
{ t: "The family plan that never cuts off", who: "Meera, product head of a mobile operator", les: 3,
  brief: "We want one plan for a family of five: 200 GB shared. At the limit everyone slows to 2 Mbps, and any member can buy a 10 GB booster. Nobody should ever be disconnected.",
  facts: ["2 million families, 10 million SIMs", "The OCS already holds all balances", "The PCRF has never counted usage", "Launch in four months"],
  d: [
    ["Who counts the 200 GB?", [["The OCS, which tells the PCRF over Sy", 2, "The shared balance and boosters already live there. One counter, one owner."], ["The PCRF, using usage reports over Gx", 1, "This suits a simple single-user plan. Here you must build shared balances and boosters in the PCRF as well."], ["Both, so they can check each other", 0, "They drift apart. Customers see one number in the app and feel another in the speed."]]],
    ["How large is each quota chunk on Gy?", [["Large at first, smaller near the limit", 2, "Light load for most of the month and good accuracy when it matters."], ["A fixed 10 MB all the time", 1, "Accurate, but 200 GB means 20,000 requests per family. The OCS must be sized for that."], ["A fixed 5 GB, so that the OCS stays quiet", 0, "Five phones can hold 25 GB between them. The family looks finished while quota sits unused."]]],
    ["What does the OCS answer when 200 GB is used?", [["Keep granting, at zero price", 2, "The session lives on while the PCRF lowers the speed."], ["Redirect to a booster page", 1, "Good for selling, but normal browsing stops until they act. That isn't a slowdown."], ["Final unit, then terminate", 0, "Everyone is disconnected at the limit. The PCRF's 2 Mbps rule never gets a chance."]]],
    ["If the OCS can't be reached, what should the PGW do?", [["Try the second OCS, then allow briefly", 2, "Customers stay online and the lost revenue has a ceiling that the business has approved."], ["Always allow, so that nobody is disturbed", 1, "Customers are happy. But a long failure means free data with no ceiling."], ["Always block at once", 0, "One system failure disconnects 10 million SIMs."]]]
  ],
  later: { t: "Diwali night, 9 pm: the main OCS site fails for 40 minutes", by: 3, r: ["Traffic moves to the second OCS. A few sessions run on temporary permission. The news never hears about it.", "Nobody complains, but finance finds 40 minutes of uncounted data and asks who approved that.", "Millions lose data on the busiest night of the year. The regulator asks for a report."] },
  ask: ["The CFO asks: why should I pay for a second OCS site that does nothing on most days?", "Because the OCS decides whether 10 million SIMs can use data. Without a second site we have two bad choices: block everyone, or give data away without counting. The second site isn't idle: both can share daily traffic, as long as either one can carry the full load alone. Compare its yearly cost with the revenue and penalties of one bad evening.", ["I named the business effect, not only the technical one", "I said what happens without it", "I explained that both sites can share the work", "I offered a number to compare"]] },
{ t: "Home internet without digging", who: "Imran, regional manager in a small town", les: 4,
  brief: "Fibre here will take two years. I want to sell 4G home internet from next month. We have coverage everywhere, so let's sell to everyone who asks.",
  facts: ["Each cell carries about 300 Mbps in the busy hour", "Mobile users already need about 180 Mbps of it", "A home uses about 3 Mbps on average in the busy hour", "These are Imran's figures. A real design uses measured ones"],
  d: [
    ["How many homes per cell will you allow at launch?", [["About 30", 2, "300 minus 180 leaves 120 Mbps, which is 40 homes. Holding back a quarter leaves room for growth and bad days."], ["About 40, everything that is spare", 1, "The sum is right, but one popular cricket match uses up the margin you didn't keep."], ["No limit, since coverage is good", 0, "Coverage says a signal exists. It says nothing about spare capacity."]]],
    ["Where is that limit enforced?", [["In the order check, before the sale", 2, "The customer hears no before paying, and the count is right for each cell."], ["In a monthly report to the sales team", 1, "Better than nothing, but a cell can be oversold within a week."], ["In the PCRF, by slowing everyone down", 0, "The homes are already sold. Now you are managing complaints instead of capacity."]]],
    ["How do you separate home users from mobile users?", [["Their own APN, with lower priority when busy", 2, "Separate policy, addresses and reports. Mobile users stay protected in the busy hour."], ["The same APN, with a different speed plan for homes", 1, "It works at first. Reporting, priority and later changes become harder."], ["No separation, since a SIM is a SIM", 0, "One home can use what dozens of phones do. Mobile customers pay for it with slow evenings."]]],
    ["A customer takes the router to a wedding hall in another area. What should happen?", [["Policy checks the location and restricts use", 2, "The cell limit stays true, because homes stay where they were sold."], ["Allow it, and charge extra for use outside the area", 1, "It earns a little, but the crowded cell suffers tonight."], ["Nothing, because it still works", 0, "Your careful count per cell stops meaning anything."]]]
  ],
  later: { t: "Three months later, a cricket final fills every screen at 8 pm", by: 0, r: ["Homes stream, phones work, and Imran asks to open the next town.", "Most homes are fine, but a few cells crawl. You add a margin to the rule the next morning.", "Whole areas slow down, for mobile users too. Customers with years of loyalty start to leave."] },
  ask: ["Imran asks: my rival sells to everyone. Why are you stopping my sales?", "I'm not stopping sales, I'm choosing where they are safe. Each cell has about 120 Mbps spare, and a home needs about 3 Mbps in the busy hour. Beyond that, every new home slows down the ones already paying, and the mobile users too. The order check shows you exactly which cells are open today, and which need more capacity first. That gives you a list for the investment request.", ["I used the numbers for one cell", "I showed who suffers when we oversell", "I gave a way forward, not only a no", "I kept it free of technical terms"]] },
{ t: "Sixty thousand people, one stadium", who: "Farah, venue partnerships at an operator", les: 4,
  brief: "Our 4G struggles on match days. The stadium will let us install WiFi. I want our subscribers to move to it without doing anything.",
  facts: ["60,000 seats", "About 24,000 of our phones expected on WiFi", "Most people arrive within 20 minutes", "Fast upload matters: everyone shares videos"],
  d: [
    ["How do subscribers log in?", [["With the SIM, through Passpoint", 2, "Phones join by themselves and the link is encrypted. Exactly what Farah asked for."], ["A portal with a code by SMS", 1, "It works for visitors from other operators. But thousands of codes at once and extra steps mean few will bother."], ["One shared password on the big screen", 0, "No idea who is connected, and anyone can copy the network name."]]],
    ["Where should the internet traffic leave?", [["Locally, straight to the internet", 2, "Videos take the short way out, and the packet core is spared on its busiest day."], ["Through the ePDG and the packet core", 1, "You keep mobile policy and charging, but all that video now loads the core too."], ["Through the stadium's office connection", 0, "It was sized for tickets and office mail, and it isn't yours to manage."]]],
    ["What login rate do you size the AAA for?", [["Well above 20 a second, tested with a burst", 2, "24,000 phones in 20 minutes is 20 a second on average. Trains and gates create peaks, and each login takes several messages."], ["20 a second, the calculated average", 1, "The sum is right, but arrivals are never even. The first full train beats it."], ["The daily average of an office with as many people", 0, "A match day isn't a normal day. Logins fail exactly when people arrive."]]],
    ["What do you use as the customer's identity in reports?", [["The subscriber identity from the login", 2, "It is stable and ties to one customer. Protect it and keep it only as long as needed."], ["The seat number typed by the user", 1, "Interesting for the venue, but people skip it or type anything."], ["The phone's MAC address, since every phone has one", 0, "Phones use random MAC addresses, so one person can look like several."]]]
  ],
  later: { t: "Final match: three trains arrive within five minutes", by: 2, r: ["Logins climb, queues stay short, and 4G breathes again.", "Many phones wait or try twice. Retries make the peak worse, then it slowly recovers.", "The AAA is overwhelmed. Phones give up and return to a 4G network that was already full."] },
  ask: ["Farah asks: why not send WiFi traffic through our core, so that everything looks the same?", "We could, and we would gain the same policy and charging. But on match days most of this traffic is video, and the whole reason for WiFi is to relieve the network. Sending it all back through the core moves the problem instead of solving it. So internet traffic leaves locally, and only services that need the core, such as WiFi calling, go there. If charging by the core becomes a requirement later, we can add it for selected services.", ["I admitted what the other option does well", "I linked my choice to the original goal", "I separated internet traffic from operator services", "I left a path open for later"]] },
{ t: "Eight in a hundred fail", who: "Anita, head of fibre operations", les: 13,
  brief: "We activate 1,000 fibre homes a day, and 80 of them fail. The field team blames the network, the network team blames the orders. I just want it fixed.",
  facts: ["80 failures a day out of 1,000", "Each repeat visit costs about 1,000 rupees", "Order, inventory and network data are in three systems", "Nobody records why an activation failed"],
  d: [
    ["What do you do in the first week?", [["Sort one week of failures by the step where they stopped", 2, "560 real cases show the pattern. Now both teams look at the same facts."], ["Interview the most experienced engineers", 1, "Useful clues, but you mostly hear each team's opinion of the other."], ["Buy a new activation system that handles more orders a day", 0, "A faster system will repeat the same wrong data faster."]]],
    ["Most failures turn out to be a wrong ONT serial number. What is the best fix?", [["The installer scans it on site into the order", 2, "The true serial is captured where it is certain, at the moment it matters."], ["A daily report of mismatches to correct by hand", 1, "It finds the errors, but a day late. The customer has already waited."], ["Let the OLT accept any serial number", 0, "It hides the error and lets unknown devices onto the network."]]],
    ["Inventory says a splitter port is free, but it is in use. Which system should be believed?", [["The network, with differences checked regularly", 2, "Inventory is a picture of the network. Compare them often and correct the picture."], ["Inventory, since all planning and new orders depend on it", 1, "Planning needs it to be right, but trusting it without checks caused this problem."], ["Whichever team shouts first", 0, "That is today's process. It gives you 80 failures a day."]]],
    ["What should happen when an activation fails halfway?", [["Show the failed step and undo or resume safely", 2, "The next person knows where to start, and nothing half-built is left behind."], ["Restart the whole order from the beginning", 1, "Sometimes it works, but it can reserve a second port and leave the first one blocked."], ["Mark it complete and let support handle it", 0, "Billing starts for a service that doesn't work. Trust is gone on the first day."]]]
  ],
  later: { t: "Two months later Anita opens the failure report", by: 1, r: ["Serial number failures have almost disappeared. The report now shows the next problem, and both teams work on it together.", "Errors are found every day and corrected every day. The team is busy, but the number barely moves.", "Failures look low. Then security finds devices on the network that nobody ordered."] },
  ask: ["Anita's director asks: what does this cost us, and when will I see a result?", "Eighty failures a day at about 1,000 rupees each is around 80,000 rupees a day, before counting unhappy customers. The first result comes in one week: a list of where activations stop. The scan at installation targets the biggest cause first. I suggest one city as a trial, with one number to watch: the share of homes activated on the first visit. If it doesn't improve there, we stop before spending more.", ["I turned failures into money", "I named one number to watch", "I proposed a small trial first", "I said when we would stop"]] },
{ t: "The factory that wants its own 5G", who: "Mr Rao, plant director", les: 8,
  brief: "We are adding 200 moving robots. Everyone tells me I need a 5G slice. Safety stops must never wait, and our production data must not leave the site.",
  facts: ["Robots need an answer within about 20 ms", "The operator's central core is 1,000 km away", "The operator runs NSA today and plans SA", "Mr Rao wants a contract with penalties"],
  d: [
    ["Where should the UPF be?", [["At the factory, with the robot server on site", 2, "Data stays local, and distance adds almost nothing to the delay."], ["In the nearest big city, 200 km away", 1, "Fibre adds only about 2 ms. But the data leaves the site, so this works only if Mr Rao agrees to change that rule."], ["In the central core, 1,000 km away", 0, "Distance alone uses 10 of your 20 ms, before radio and routers. And the data leaves the site."]]],
    ["The operator offers a slice on today's NSA network. What do you say?", [["Plan it on SA, and prove the site first", 2, "5G slicing needs the 5G core. A trial shows real delay and coverage before any promise."], ["Start with a separate APN and QoS until SA is ready", 1, "An honest step to begin with, but be clear about what it can't guarantee."], ["Accept, since NSA already shows 5G", 0, "The core is still 4G. The word on the phone isn't a slice."]]],
    ["How do you handle the safety stop?", [["Keep it independent of the network", 2, "A robot must stop safely by itself when the signal is lost. The network improves work, it doesn't carry safety alone."], ["Two separate radio paths to every robot", 1, "It lowers the risk, but both can still fail together. Safety needs a local answer too."], ["Send it over the slice with top priority", 0, "Priority shortens the queue. It can't help when there is no signal at all."]]],
    ["What do you promise in the contract?", [["Measured delay and availability at agreed points", 2, "Both sides can see the same numbers, so a penalty is fair and provable."], ["Average speed over each month", 1, "Easy to measure, but a robot doesn't care about the monthly average."], ["The best possible service at all times", 0, "Nobody can measure it, so nobody can keep it or claim it."]]]
  ],
  later: { t: "A digger cuts the fibre between the factory and the city", by: 0, r: ["Running robots keep working on the local UPF and server. Check in advance what new connections need while the central core can't be reached.", "Robots stop safely and wait for three hours. Mr Rao asks why his factory depends on a road 50 km away.", "Everything stops. This was also true on every slow day before it, but now it is visible."] },
  ask: ["Mr Rao asks: my cousin has good WiFi in his factory. Why should I pay for 5G?", "WiFi may well be right for tablets and offices, and you should keep it there. Your robots move across the whole plant, and need a steady response while they move. Licensed 5G gives controlled radio, smooth handover and quality you can put in a contract. But I don't want you to decide on my word. Let us test both in one hall for a month, with your robots, and measure delay and lost connections. If WiFi passes, you save money.", ["I agreed where WiFi is good enough", "I linked 5G to what his robots need", "I proposed a test with his own robots", "I was ready to lose the sale honestly"]] },
{ t: "One customer, one bill", who: "Vikram, CEO of a growing operator", les: 16,
  brief: "We bought a fibre company. Now I have two brands, two apps and two bills for the same family. I want one customer, one bill and one shared data limit by next year.",
  facts: ["Mobile: PCRF, OCS, HSS", "Fibre: BNG, AAA with its own usage counters", "About 300,000 families have both", "Both billing systems are old but working"],
  d: [
    ["What do you unify first?", [["The customer record: who is the same person", 2, "Bill, app and limit all depend on it. Without it you may join the wrong families."], ["The app, so people see progress", 1, "A quick visible win, but behind it there are still two customers with two truths."], ["The core networks, for a clean start", 0, "The most expensive and risky part, and the customer sees nothing for years."]]],
    ["Who owns the shared data limit?", [["One charging system for both networks", 2, "One balance, one owner. The networks report use and receive decisions."], ["Each network keeps half of the limit", 1, "Simple to build. But a family with fibre left can be slowed on mobile, and that isn't one limit."], ["Both count, and compare every night", 0, "By morning a family can be far over the limit, and nobody knows whose number is right."]]],
    ["At the limit, how is the speed lowered on both?", [["Each network uses its own method, on one decision", 2, "The PCRF sends RAR to the PGW, the AAA sends CoA to the BNG. Two hands, one brain."], ["Only mobile is slowed for now", 1, "An honest first release, if the product terms say so clearly."], ["Replace the BNG, so that both use Gx", 0, "A large network project just to change one message."]]],
    ["How do you move 300,000 families to one bill?", [["In groups, comparing old and new bills first", 2, "Errors show up on paper, not in the customer's bank account."], ["New customers first, old ones later", 1, "Safe and quick to start, but the families Vikram cares about wait longest."], ["All in one night, to finish quickly", 0, "One wrong rule becomes 300,000 wrong bills in a single morning."]]]
  ],
  later: { t: "The first month of the shared limit", by: 1, r: ["A family streams on fibre and mobile, reaches the limit once, and both slow down together. The app shows the same number.", "Support explains all week why there is data left on one side and none on the other.", "The two numbers disagree for thousands of families. Refunds cost more than the project saved."] },
  ask: ["Vikram asks: why can't I have it all in six months?", "You can have something real in six months: one customer record, one app view and one bill for a first group of families. The shared limit follows, because it needs one owner for the balance and both networks connected to it. Moving everyone at once would put 300,000 bills at risk to save a few months. I suggest three releases, each useful by itself, and you decide after each one whether to continue.", ["I offered something real within his time", "I said what comes later, and why", "I named the risk in customer terms", "I gave him decision points"]] },
{ g: "5G customers", t: "Real 5G, without losing a call", who: "Sunita, CTO of a mobile operator", les: 8,
  brief: "Our 5G today is only a faster radio on the 4G core. I want a real 5G core this year. But if voice calls get worse, the board will stop the project.",
  facts: ["20 million customers, 3 million with a 5G phone", "5G covers 55% of the people, 4G covers 98%", "VoLTE works well today", "4,000 home internet customers use a 5G router that we chose and can update"],
  d: [
    ["Who moves to the 5G core first?", [["The 4,000 homes with our own router", 2, "One device model, under our control, standing still, and no voice calls. A small place to learn."], ["Staff with the newest phones, in one city", 1, "Useful feedback, but it brings many phone models and voice into the very first test."], ["All 3 million, during one weekend", 0, "Every unknown fault meets every customer at the same time."]]],
    ["How do phones on the 5G core make calls at launch?", [["They use 4G for calls (EPS fallback)", 2, "Set-up takes a little longer, but the call uses the VoLTE that already works."], ["On 5G (VoNR) in one well-covered city only", 1, "A good trial. But you're tuning radio for voice while the core itself is still new."], ["On 5G (VoNR) everywhere", 0, "With 55% coverage, many calls start at the edge of 5G. This is exactly what the board fears."]]],
    ["A customer drives out of 5G coverage during a download. What do you design?", [["SMF joined with PGW, plus N26", 2, "The IP address stays and the move is quick. The download continues."], ["SMF joined with PGW, but no N26", 1, "The address can stay, but each move takes longer. Fine for browsing, risky for calls."], ["Two separate cores, for a clean start", 0, "Each move makes a new session with a new address. Downloads break, and so do calls that fall back to 4G."]]],
    ["What is your way back if a group has trouble?", [["Switch 5G core access off in their profile", 2, "They return to 4G within minutes, group by group. Test this before you need it."], ["Switch off the 5G core for everybody", 1, "It works, but one bad phone model takes the service away from all the others."], ["Ask them to choose 4G in the phone settings", 0, "Most people never open that menu. They change operator instead."]]]
  ],
  later: { t: "Two months after phones are allowed in, call quality is shown to the board", by: 1, r: ["With the two cores joined, call set-up is about a second longer, and dropped calls haven't changed. The board approves the next region.", "The trial city shows more dropped calls, but only there. You tune the radio before going further.", "Complaints have doubled in the small towns. The project is stopped for review."] },
  ask: ["A board member asks: our phones already show 5G. What do we get for this money?", "Today 5G gives our customers more speed, but every session still runs through the 4G core. The new core lets us sell things we can't sell now: a separate slice for a factory, a short path for a port, home internet in its own slice. We start with 4,000 homes, where we control the router and no calls are at risk. We go on only if the numbers are good, and at each step we can move a group back.", ["I explained the difference without node names", "I named something new that we can sell", "I said how small the first step is", "I offered a way back"]] },
{ t: "The crane that can't wait", who: "Captain D'Souza, operations head of a port", les: 21,
  brief: "Our crane drivers will sit in an office and drive by camera. If the picture is late, someone gets hurt. And the camera video must never leave the port.",
  facts: ["The operator's core is 900 km away", "Camera to screen: the network may use 20 ms, there and back", "The radio part takes about 12 ms of that", "Fibre costs about 5 microseconds per km in each direction"],
  d: [
    ["Where do you put the UPF?", [["In the port, next to the crane servers", 2, "900 km costs 9 ms there and back. 12 + 9 = 21, which is over the limit before any router is counted. And the video stays inside."], ["In the port, but shared with office and visitors", 1, "The time fits and the video stays inside. But a fault or an update for the office can now stop the cranes."], ["In the central core, with top priority", 0, "Priority shortens the queue. It doesn't shorten 900 km."]]],
    ["The link to the core may be cut for an hour. What do you plan?", [["A small set of control functions in the port too", 2, "With the cranes' SIM data there as well, they can register and start sessions when the port is alone. It costs more, and here it's worth it."], ["Two links on different routes to the core", 1, "Much better than one. But one storm or one digger near the gate can still cut both."], ["Nothing, because the UPF is in the port", 0, "Open sessions may go on for a while. A crane that restarts can't join, and nobody can page or change anything."]]],
    ["How do you protect the crane traffic from the port's other users?", [["Its own slice, with reserved radio for the cranes", 2, "The office phones can fill their share, and the cranes never notice."], ["The same slice, with a higher priority", 1, "It helps in most hours. When the cell is full, you depend on settings that nobody tested."], ["A bigger speed limit on the crane SIMs", 0, "A limit is a ceiling, not a promise."]]],
    ["When do you say that it's ready?", [["When 999 of 1,000 packets arrive in time, in every minute of a day", 2, "The late packets hurt people, not the average ones. Test with rain, moving metal and busy phones."], ["When the average delay is below 20 ms", 1, "It's easy to measure, but an average hides the one second in which the picture freezes."], ["When the speed test shows 1 Gbps", 0, "Speed isn't delay. A wide road can still be a long one."]]]
  ],
  later: { t: "In the monsoon, a flooded road cuts the operator's links for 50 minutes", by: 1, r: ["The port works alone, and the cranes keep moving. The core gets its reports when the link returns.", "Both links ran under the same bridge. Most cranes go on, but one restarts and has to wait for the link. You order a radio link as a third way.", "Two cranes restart and can't join again. Ships wait, and the port asks who approved this."] },
  ask: ["The captain asks: will you promise me that it never fails?", "No, and please don't trust anyone who does. I can promise three things. The network in the port works even when the link to the city is cut. We measure the delay of every crane all day, and you see the same screen as we do. And if the picture is late, the crane stops by itself. That last part belongs to the crane system, and we'll test it together before the first ship.", ["I was honest about the limit", "I said what happens when it fails", "I offered numbers that the customer can see", "I named what belongs to somebody else"]] },
{ t: "Ten lakh meters, one second of work", who: "Kavita, project head at an electricity company", les: 22,
  brief: "We're installing ten lakh smart meters on 5G. Each one sends one small reading a day. It's almost no data, so I expect almost no cost and no trouble.",
  facts: ["1,000,000 meters, each with a 5G module and mains power", "One reading a day, about 1 KB", "The default timer makes a quiet device report every 54 minutes", "Power cuts of whole districts happen every summer"],
  d: [
    ["How often should a quiet meter tell the network that it's still there?", [["About once a day", 2, "About 12 registrations a second. The daily reading shows that it's alive anyway."], ["Every 6 hours", 1, "About 46 a second. It works, but three of the four reports tell you nothing new."], ["Every 54 minutes, the default", 0, "About 310 a second, day and night, for meters that send one reading."]]],
    ["When do the meters send their reading?", [["At a random time between 1 and 5 am", 2, "About 70 a second, in the quietest hours."], ["In groups, one district every 15 minutes", 1, "Better than all together, but each group still arrives in one wave."], ["At midnight exactly, so that the bills match", 0, "Even spread over one minute, it's about 17,000 a second. The meter can note the value at midnight and send it later."]]],
    ["What may a meter connect to?", [["Only the power company's server", 2, "A stolen SIM is useless in a phone, and a hacked meter can't attack others."], ["The internet, through a firewall", 1, "It works, but now you maintain a list of rules for a million devices."], ["The internet, like any other SIM", 0, "Someone takes the SIM out of a meter and watches films with it. It has happened."]]],
    ["Power returns to a district with 200,000 meters. What do you design?", [["Meters wait a random time, up to 30 minutes", 2, "About 110 a second in place of a wall. The network's own limits protect it as well."], ["The network's overload limits alone", 1, "The core survives, because refused meters are told to wait. But the first wave still fills the radio, and phone customers feel it."], ["Extra AMF capacity for this moment", 0, "You buy hardware for a few minutes a year. And if they all come in ten seconds, it's 20,000 a second."]]]
  ],
  later: { t: "In May, a storm switches off a whole district for two hours", by: 3, r: ["The lights come on, the meters return quietly within half an hour, and nobody calls.", "The core holds, but phones in the district are slow to connect for 20 minutes.", "The AMF is overloaded by the return, and phones in three districts lose service."] },
  ask: ["Kavita asks: the meters use almost no data. Why isn't the connection nearly free?", "You're right that the data is tiny. What costs us is the number of devices, not the bytes: each meter has to be known, reached and protected for ten years. We've made that small with one report a day, readings at night and a slow return after a power cut. So I suggest one low price per meter per year, with no price per megabyte. Then your cost is easy to plan, and so is ours.", ["I agreed with what was right", "I explained the cost without network words", "I showed what we did to keep it low", "I offered a simple price"]] },
{ t: "A fast lane for gamers", who: "Dev, partnerships head at an operator", les: 20,
  brief: "A game company wants a button in its app: tap it, and the delay goes down for the next two hours. They pay us for each tap. Can we launch before the big tournament?",
  facts: ["2 million players on our network", "Most of them play between 8 and 11 pm", "The 5G core has a PCF, a BSF and a new NEF", "Nobody has asked the legal team yet"],
  d: [
    ["What do you check first?", [["Whether the rules allow paid priority here", 2, "Many countries limit it, to keep the internet open. One question now can save the whole project."], ["Whether the radio can really deliver it", 1, "A very good second question. But it doesn't help if you may not sell it."], ["Nothing. The tournament is close", 0, "You may have to switch it off in public, with the players watching."]]],
    ["How does the game ask the network?", [["Through the NEF, with a contract limit per hour", 2, "One safe door. The partner is identified, and too many requests are refused."], ["Through a server that talks to the PCF directly", 1, "Quick for one trusted partner. The second partner makes it a security problem."], ["The app tells the phone to use a better 5QI", 0, "A phone can ask, but the network decides. Otherwise everyone would choose the best lane."]]],
    ["Fifty players in one crowded cell tap the button. What happens?", [["A fixed share of the cell, then a polite no", 2, "The first ones get what they paid for, and the others know at once."], ["Everyone gets in, with less improvement", 1, "Nobody is refused. But everybody paid, and soon nobody feels a difference."], ["Everyone gets in, ahead of all other users", 0, "Ordinary customers in that cell pay for the game with their evening."]]],
    ["When do you charge for a tap?", [["When the network confirms that the lane is ready", 2, "The PCF hears from the SMF that the resources are in place. Only then is there something to sell."], ["At the tap, with a refund if it fails", 1, "It can work, but each refund costs a care call and some trust."], ["At the tap. A request is a request", 0, "You sell something that you didn't deliver. The first screenshots appear the same evening."]]]
  ],
  later: { t: "On the final evening, 300,000 players are online", by: 2, r: ["Some players read: not possible in your area now. The others play well, and the partner asks for a second game.", "The button works, but players write that they feel no difference. The partner asks for a discount.", "In the crowded areas, video calls and payments fail for other customers. The newspapers write about the lane for the rich."] },
  ask: ["Dev asks: the technology is ready. Why are you slowing me down?", "I want this to survive its first evening. Three things decide that. First, we need a clear yes from legal, because paid priority isn't allowed everywhere. Second, we need a limit per cell, so that other customers don't suffer. Third, we charge only when the lane is really there. Give me two weeks and one city. Then you can show the partner measured numbers in place of a promise.", ["I named the risk to the business, not to the network", "I spoke for the other customers too", "I gave conditions, not a no", "I offered a small first step with a date"]] },
{ t: "5G for travellers", who: "Leila, head of roaming", les: 23,
  brief: "Our travellers want real 5G abroad. Twelve partners are ready. I'd like to open all of them together, before the holiday season.",
  facts: ["400,000 of our customers travel each month", "4G roaming works with all 12 partners", "The largest partner network is 2,500 km away", "Holiday season starts in ten weeks"],
  d: [
    ["Where does the traveller's data go to the internet?", [["At home, through our own UPF", 2, "Our policy, charging and services work as they do at home. 2,500 km adds about 25 ms, which most people don't notice."], ["Abroad, for a few apps that need short delay", 1, "Good for them, but each partner must then apply our rules and count for us. A later step."], ["Abroad, for everybody", 0, "We lose control of policy and spending limits before we've tested one partner."]]],
    ["How do you build the border?", [["Two SEPPs on two sites, both in use", 2, "One can fail or be updated while travellers stay connected."], ["One SEPP, with a spare that is switched on by hand", 1, "It saves money. But somebody has to notice at 2 am, and know the steps."], ["Open the firewall for each partner's address", 0, "No protection of the messages, and partners can reach functions that they should never see."]]],
    ["How do you open twelve partners?", [["One partner with test SIMs, then two or three at a time", 2, "The first one teaches you most. By the season, the partners with the most travellers are open."], ["The four largest on the same day", 1, "Possible, but when calls fail you're searching in four networks at once."], ["All twelve before the season", 0, "Twelve different suppliers, one team, and no time to test."]]],
    ["5G registration fails at a partner. What should the traveller see?", [["The phone uses 4G roaming, as today", 2, "A slower connection, but still a connection. Test this path with each partner before you open it."], ["A message that asks them to select another network", 1, "It helps those who read it, at an airport, with luggage."], ["No service, until the partner has repaired it", 0, "A new feature has taken away one that worked."]]]
  ],
  later: { t: "In the first week of the holidays, one partner's certificate expires at midnight", by: 3, r: ["The phones there move to 4G. Your monitoring calls you before any traveller does.", "Some travellers change the network by hand. The others call, at roaming prices.", "Thousands land and have no service at all. It's the first thing that they post."] },
  ask: ["Leila asks: if it's only 25 ms, why don't we sell the local exit as a premium?", "I like the idea, for the right customer. A gamer or a company with video meetings may pay for it, but most travellers won't feel 25 ms. With the local exit, the partner has to apply our policy and count the usage, so we must agree and test that with each partner. Let us first open the simple way with everybody. Then we take the partner with the most business travellers, and test the premium with a small group.", ["I took the idea seriously", "I said who would pay, and who wouldn't", "I named the extra work with partners", "I put it in an order"]] },
{ t: "Two data centres, one busy evening", who: "Arjun, head of core operations", les: 17,
  brief: "We run the 5G core on two sites, so we're safe. Management wants to cancel the third site. Tell me that two are enough.",
  facts: ["Both sites are active, and each reaches 70% in the busy hour", "8 million data sessions, 4 million on each site", "Each site has two large UPFs", "The two sites have never been switched off, not even as a test"],
  d: [
    ["One site fails in the busy hour. What do your numbers say?", [["The other would need 140%. We need more capacity", 2, "70 + 70 = 140. With a third equal site, each runs at about 47%, and at 70% when one is lost."], ["It's fine if we first switch off video for everyone", 1, "Good to have as an emergency plan. But it cuts traffic, not the number of sessions, and it's a bad day for everyone."], ["70% is below 100%, so we're safe", 0, "That is true for each site, until it carries the other one too."]]],
    ["Where do the SMFs keep their session data?", [["In a store copied across sites", 2, "Another SMF of the same set can continue the sessions, if their UPF is still alive. Ask how old the copy may be."], ["In a store on each site, not copied", 1, "It protects you when one SMF fails, but not when the whole site is lost."], ["In the memory of each SMF", 0, "When an SMF fails, its sessions are forgotten, and nobody else can control them."]]],
    ["One large UPF fails, and 2 million sessions drop. How do you make this smaller?", [["More UPFs, each with fewer sessions", 2, "With eight in place of two, a failure hits 500,000 sessions, and the others can take them."], ["A standby UPF, without a copy of the sessions", 1, "The capacity is there, but all 2 million still drop and return together."], ["A stronger server for the same UPF", 0, "It fails less often, perhaps. When it does, it hurts just as much."]]],
    ["How do you prove that the design works?", [["Move a site's traffic away on purpose, every half year", 2, "At a quiet hour, with people watching. You find the forgotten setting on your day, not on its own day."], ["Test it in the laboratory", 1, "Needed, but the laboratory doesn't have 8 million sessions and five years of settings."], ["Trust the supplier's document", 0, "It describes the product. It has never seen your network."]]]
  ],
  later: { t: "On a Friday at 9 pm, the cooling fails on one site", by: 0, r: ["The other two take over. Sessions on the lost site drop and come back within minutes.", "Video stops for everybody, but messages and calls work. The next day is full of explanations.", "The second site goes down twelve minutes after the first. The whole country is offline."] },
  ask: ["The finance director asks: two sites have worked for five years. Why pay for a third?", "Because for five years neither of them has failed at 9 pm. Today each one is 70% full, so if one stops, the other has to carry 140%, and then we lose both. We have two honest choices: a third site, or enough new capacity in the two that we have, so that each stays below 50%. I'll bring you the price of both, next to the cost of one evening without service for 8 million sessions.", ["I used one simple sum", "I said that both would fail, not only one", "I offered more than one option", "I compared it with the cost of doing nothing"]] }
];

// Trace detective. tr: [time, from, to, message, details, what this line means]. key = the line that gives it away. q: [right cause, wrong, wrong].
const TRACES = [
{ t: "A new SIM that nobody knows", les: 1, say: "A shop sold a new SIM this morning. The phone shows no service.", key: 2,
  tr: [["10:02:11.100", "Phone", "MME", "Attach Request", "IMSI 001010000000123", "The phone asks to join. Radio works, because the request arrived."],
    ["10:02:11.140", "MME", "HSS", "AIR", "User-Name 001010000000123", "The MME asks for an authentication challenge. This is normal."],
    ["10:02:11.170", "HSS", "MME", "AIA", "Experimental-Result 5001 USER_UNKNOWN", ""],
    ["10:02:11.200", "MME", "Phone", "Attach Reject", "The phone is turned away", "This is the result, not the cause. Look one step earlier."]],
  why: "The HSS answered, so the connection works. It simply has no record of this IMSI.",
  q: ["The SIM was never created in the HSS", "The secret key on the SIM is wrong", "The link from MME to HSS is down"],
  fix: "Check the activation order for this SIM. If several new SIMs fail, look for a stuck provisioning batch and not at each SIM.", code: "5001 on S6a: the HSS doesn't know this subscriber." },
{ t: "Fine at home, rejected abroad", les: 1, say: "A customer landed in another country. The phone finds a network, but it is always rejected.", key: 4,
  tr: [["18:40:02.010", "Phone", "MME", "Attach Request", "IMSI 001010000000456", "The phone found the visited network and asks to join."],
    ["18:40:02.050", "MME", "HSS", "AIR", "Visited-PLMN-Id 999-70", "The visited network asks the home HSS for a challenge."],
    ["18:40:02.290", "HSS", "MME", "AIA", "Result-Code 2001 SUCCESS", "The home network knows this SIM. The key is available."],
    ["18:40:02.700", "MME", "HSS", "ULR", "RAT-Type EUTRAN", "The SIM passed authentication, so the MME registers it and asks for the profile."],
    ["18:40:02.930", "HSS", "MME", "ULA", "Experimental-Result 5004 ROAMING_NOT_ALLOWED", ""],
    ["18:40:02.960", "MME", "Phone", "Attach Reject", "Roaming not allowed here", "The result of the line above."]],
  why: "Authentication succeeded. The rejection comes with the profile, in the second visit to the HSS.",
  q: ["Roaming isn't allowed for this customer or network", "The SIM failed its authentication check", "The visited operator has no 4G coverage in this place"],
  fix: "Check the customer's roaming setting, then the list of allowed partner networks. If everyone in that country fails, it's the partner list.", code: "5004 on S6a: known customer, but not allowed to roam here." },
{ t: "The answer came from someone else", les: 3, say: "Since last night's change, new sessions on one APN are refused. The PCRF team says their system is quiet and healthy.", key: 1,
  tr: [["09:15:30.000", "PGW", "DRA", "CCR-I (Gx)", "Destination-Realm pcrf-new.example, Called-Station-Id fwa", "The PGW asks for policy. Look carefully at the realm it is asking for."],
    ["09:15:30.004", "DRA", "PGW", "CCA-I (Gx)", "Result-Code 3002 UNABLE_TO_DELIVER, E-bit set, Origin-Host dra1.example", ""],
    ["09:15:30.020", "PGW", "SGW", "Create Session Response", "Rejected", "The PGW follows its failure rule and refuses the session."]],
  why: "The answer took 4 ms and its Origin-Host is the DRA. The request never reached a PCRF.",
  q: ["The DRA has no working path to the new realm", "The PCRF is overloaded in the evening", "The customer has no policy stored in the PCRF"],
  fix: "In the DRA, check two things: is there a route for the new realm, and is a PCRF for it connected? Also check the realm in the PGW. Always read Origin-Host before you blame a system.", code: "3002: a node on the way couldn't deliver it. 3003 REALM_NOT_SERVED means that the realm itself isn't recognised." },
{ t: "Success on the outside", les: 3, say: "The plan is sold as unlimited with lower speed after 50 GB. At 50 GB, browsing stops completely.", key: 3,
  tr: [["21:10:05.000", "PGW", "OCS", "CCR-U (Gy)", "Rating-Group 10, Used 500 MB", "The PGW reports usage and asks for more. Normal."],
    ["21:10:05.030", "OCS", "PGW", "CCA-U (Gy)", "Result-Code 2001, Rating-Group 10: 2001, Granted 200 MB", "Success at both levels, and new quota. Still fine."],
    ["21:14:41.000", "PGW", "OCS", "CCR-U (Gy)", "Rating-Group 10, Used 200 MB", "The last part of the 50 GB is reported."],
    ["21:14:41.030", "OCS", "PGW", "CCA-U (Gy)", "Result-Code 2001, Rating-Group 10: 4012 CREDIT_LIMIT_REACHED", ""],
    ["21:14:41.050", "OCS", "PCRF", "SNR (Sy)", "Policy counter: reached", "The PCRF learns about the limit, to lower the speed. This part works as designed."],
    ["21:14:41.090", "PCRF", "PGW", "RAR (Gx)", "Install rule: 2 Mbps", "The slow-speed rule arrives, but the traffic has no quota left to use it."]],
  why: "The message says 2001, but the result inside for Rating-Group 10 says 4012. That stops this traffic.",
  q: ["The OCS refuses quota after the limit", "The PCRF never sent the lower speed to the PGW", "The PGW sent its usage report too late"],
  fix: "Change the OCS plan: after 50 GB keep granting, at zero price. The slow speed is the PCRF's job, and it was already doing it.", code: "4012 inside Multiple-Services-Credit-Control: no credit for this rating group, even if the message itself says 2001." },
{ t: "Paid, but still slow", les: 3, say: "The customer bought more data and the app shows it. The speed stays low until the phone is restarted.", key: 4,
  tr: [["20:00:10.000", "OCS", "PCRF", "SNR (Sy)", "Policy counter: not reached", "The recharge worked, and the OCS tells the PCRF."],
    ["20:00:10.020", "PCRF", "OCS", "SNA (Sy)", "Result-Code 2001", "The PCRF confirms that it received the news."],
    ["20:00:10.030", "PCRF", "PCRF", "New decision", "Full-speed rule chosen", "The PCRF thinks correctly."],
    ["20:00:10.040", "PCRF", "PGW", "RAR (Gx)", "Session-Id pgw1;881;17, Install rule: full speed", "The new rule is sent to the session that the PCRF knows."],
    ["20:00:10.055", "PGW", "PCRF", "RAA (Gx)", "Result-Code 5002 UNKNOWN_SESSION_ID", ""]],
  why: "The PGW is alive and answers, but it doesn't have this session. The PCRF is talking to a session that no longer exists there.",
  q: ["The PCRF holds a session the PGW no longer has", "The recharge was not added to the customer's balance", "The PGW can't handle a full-speed rule"],
  fix: "Look for a PGW restart or failover that didn't clean up in the PCRF. Restarting the phone creates a new session, which is why it helps.", code: "5002: the receiver doesn't have this Diameter session." },
{ t: "The call connects, then nobody hears", les: 2, say: "In one crowded area, VoLTE calls ring, but voice is poor or the call fails.", key: 5,
  tr: [["19:30:00.000", "P-CSCF", "PCRF", "AAR (Rx)", "Audio, 2 directions", "The voice system describes the call. Normal."],
    ["19:30:00.015", "PCRF", "P-CSCF", "AAA (Rx)", "Result-Code 2001", "The PCRF accepts the request. Nothing is built yet."],
    ["19:30:00.020", "PCRF", "PGW", "RAR (Gx)", "Install rule: voice, QCI 1", "The PCRF asks for a voice lane."],
    ["19:30:00.035", "PGW", "PCRF", "RAA (Gx)", "Result-Code 2001", "The PGW has accepted the order. It doesn't mean that the lane exists."],
    ["19:30:00.040", "PGW", "SGW", "Create Bearer Request", "QCI 1", "The network now tries to build the lane towards the radio."],
    ["19:30:00.310", "PGW", "PCRF", "CCR-U (Gx)", "Charging-Rule-Report: voice INACTIVE, RESOURCE_ALLOCATION_FAILURE", ""]],
  why: "Two answers said 2001, but this later report says that the voice rule isn't active. The lane was never built.",
  q: ["The voice bearer couldn't be built in the radio", "The PCRF refused to allow voice for this customer", "The P-CSCF described the call in a wrong way"],
  fix: "Check admission and load for QCI 1 in the cells of that area. Also check that the PCRF tells the P-CSCF about the failure.", code: "PCC-Rule-Status INACTIVE: the rule is not in force. Rule-Failure-Code says why. A bad rule is reported in the RAA. A bearer that can't be built is reported later, in a CCR-U." },
{ t: "One street, all rejected", les: 4, say: "Eight new fibre homes in one street can't log in. The ONTs are online. Other streets log in normally. The order system says this home is on port 8.", key: 1,
  tr: [["11:20:00.000", "Router", "BNG", "PPPoE start", "ONT is online", "The line carries traffic, so light and ONT are fine."],
    ["11:20:00.100", "BNG", "AAA", "Access-Request", "NAS-Port-Id olt4/1/7:12, User-Name line-login", ""],
    ["11:20:00.110", "AAA", "BNG", "Access-Reject", "Reply-Message: line not found", "The AAA answers honestly: it doesn't know the line it was asked about."],
    ["11:20:00.120", "BNG", "Router", "Login failed", "", "The result for the customer."]],
  why: "The request says port 7. The order says port 8. The reject is correct for what it was asked.",
  q: ["The real port and the planned port differ", "The AAA server has lost its database", "The customers typed a wrong WiFi password"],
  fix: "Compare the real port with the plan for the whole street. Correct the inventory and the AAA together, or move the fibre. One street failing together points to one shared mistake.", code: "Access-Reject proves only that a request arrived. Read what was asked." },
{ t: "Silence from the AAA", les: 4, say: "A new BNG went live. None of its customers can log in. Other BNGs work well.", key: 2,
  tr: [["08:00:01.000", "BNG", "AAA", "Access-Request", "Id 41, Source 10.9.0.5", "The new BNG asks. Note its address."],
    ["08:00:04.000", "BNG", "AAA", "Access-Request (again)", "Id 41, Source 10.9.0.5", "No answer, so it repeats the same request. A symptom, not the cause."],
    ["08:00:04.001", "AAA", "AAA", "Log entry", "Ignoring request from unknown client 10.9.0.5", ""],
    ["08:00:07.000", "BNG", "BNG", "Server marked dead", "No answer from the AAA", "The BNG gives up. It thinks that the AAA is down, but it isn't."]],
  why: "The request arrived. The AAA ignores it on purpose, because it doesn't know this sender.",
  q: ["The AAA doesn't know this BNG as a client", "The AAA is down for all of the customers", "The customers have the wrong passwords"],
  fix: "Add the BNG's address and shared secret in the AAA. Put this on the checklist for every new BNG. In RADIUS, silence is often a decision.", code: "A RADIUS server silently drops requests from a client it has no shared secret for." },
{ t: "The upgrade that never arrived", les: 4, say: "A fibre customer upgraded from 100 to 300 Mbps. The order is complete, but the speed is still 100.", key: 4, also: 3,
  tr: [["14:00:00.000", "BNG", "AAA", "Accounting-Stop", "Acct-Session-Id A1", "The router restarted in the afternoon, so session A1 ended."],
    ["14:01:10.000", "BNG", "AAA", "Accounting-Start", "Acct-Session-Id B7", "The customer is back, with a new session: B7."],
    ["15:30:00.000", "Order", "AAA", "Change speed", "300 Mbps", "The upgrade reaches the AAA."],
    ["15:30:00.050", "AAA", "BNG", "CoA-Request", "Acct-Session-Id A1, 300 Mbps", "The AAA asks for the change. It names A1, but the live session is B7."],
    ["15:30:00.060", "BNG", "AAA", "CoA-NAK", "Error-Cause 503 Session-Context-Not-Found", ""]],
  why: "The BNG says clearly that it has no such session. The AAA asked for A1, which ended an hour and a half earlier.",
  q: ["The AAA used an old session ID", "The BNG can't deliver 300 Mbps", "The order was sent to a wrong customer"],
  fix: "Make the AAA update its session list from every accounting start and stop. And the order must not be marked complete after a NAK.", code: "Error-Cause 503: the BNG can't find the session named in the request." },
{ t: "The SIM that doesn't trust us", les: 4, say: "Phones with a new batch of SIMs can't join the operator's WiFi. Older SIMs work.", key: 4,
  tr: [["12:00:00.000", "WiFi", "AAA", "Access-Request", "EAP identity from the SIM", "The phone starts a SIM login over WiFi."],
    ["12:00:00.020", "AAA", "HSS", "MAR (SWx)", "Asks for a challenge", "The AAA asks the HSS, as the MME does on 4G."],
    ["12:00:00.050", "HSS", "AAA", "MAA (SWx)", "Result-Code 2001, 1 challenge", "The HSS knows this SIM and supplies a challenge."],
    ["12:00:00.060", "AAA", "WiFi", "Access-Challenge", "EAP-Request AKA-Challenge: RAND, AUTN", "The challenge goes to the phone, with proof that the network is genuine."],
    ["12:00:00.200", "WiFi", "AAA", "Access-Request", "EAP-Response AKA-Authentication-Reject", ""],
    ["12:00:00.210", "AAA", "WiFi", "Access-Reject", "EAP-Failure", "The AAA can only end the login now."]],
  why: "Here the phone rejects the network. The SIM checked AUTN and found it wrong.",
  q: ["The keys in the HSS don't match these SIMs", "The WiFi access point has a weak signal", "The customer's plan doesn't include WiFi"],
  fix: "Compare the key file from the SIM supplier with what was loaded in the HSS for this batch. The same SIMs should fail on 4G too: test one to confirm.", code: "AKA-Authentication-Reject: the SIM doesn't accept the network's proof." },
{ t: "200 OK, but nobody there", les: 5, say: "Phones register on the new 5G slice, but no data session starts.", key: 4,
  tr: [["16:00:00.000", "AMF", "SMF", "POST sm-contexts", "S-NSSAI 1-000002, DNN factory", "Registration worked. Now a data session is requested on the new slice."],
    ["16:00:00.020", "SMF", "UDM", "GET sm-data", "S-NSSAI 1-000002", "The SMF reads the subscription."],
    ["16:00:00.040", "UDM", "SMF", "200 OK", "DNN factory allowed", "The customer may use this slice and DNN."],
    ["16:00:00.050", "SMF", "NRF", "GET nf-instances", "target PCF, S-NSSAI 1-000002", "The SMF looks for a PCF that serves this slice."],
    ["16:00:00.060", "NRF", "SMF", "200 OK", "nfInstances: [ ]", ""],
    ["16:00:00.070", "SMF", "AMF", "Error", "Session can't be created", "Without a policy function, this SMF gives up."]],
  why: "The question was answered successfully, and the answer is an empty list.",
  q: ["No PCF is registered for the new slice", "The NRF is down and didn't answer", "The customer isn't allowed on the slice"],
  fix: "Look at the PCF's profile in the NRF. The slice was probably added to the AMF and SMF, but not to the PCF. When you add a slice, check every function that must know it.", code: "200 with an empty list is still a success in HTTP. Read the body." },
{ t: "Yesterday's entry pass", les: 5, say: "New 5G sessions fail for several minutes in every hour, then work again. No system is down.", key: 3, also: 2,
  tr: [["17:00:00.000", "SMF", "NRF", "POST token", "scope npcf-smpolicycontrol", "The SMF asks for permission to use the PCF."],
    ["17:00:00.010", "NRF", "SMF", "200 OK", "expires_in 3300", "The token is valid for 55 minutes. Remember this number."],
    ["17:58:00.000", "SMF", "PCF", "POST sm-policies", "Bearer token from 17:00", "The SMF uses its saved token, 58 minutes old. It was valid for 55."],
    ["17:58:00.008", "PCF", "SMF", "401 Unauthorized", "error=\"invalid_token\"", ""],
    ["18:00:00.000", "SMF", "NRF", "POST token", "scope npcf-smpolicycontrol", "The SMF finally asks for a new token, and sessions work again."]],
  why: "The PCF refuses the token. It was valid until 17:55, and it's now 17:58.",
  q: ["The SMF keeps using a token after it has expired", "The PCF is overloaded once in every hour", "The NRF gives tokens for the wrong service"],
  fix: "The SMF should renew the token before it expires, and also after a 401. Check that all clocks agree, because a wrong clock gives the same picture.", code: "401 invalid_token: expired or not valid. 403 would mean: I know you, but you may not do this." },
{ g: "5G faults", t: "The factory router that works only in the city", les: 20, say: "Factory routers use their own slice. In the city they work. In a new town, the same routers can't join 5G at all.", key: 4,
  tr: [["09:00:00.000", "Router", "AMF", "Registration Request", "Requested NSSAI 1-000003, area 000220", "The router asks for the factory slice. Note the area: it's the new town."],
    ["09:00:00.400", "AMF", "Router", "Security Mode Command", "Challenge passed", "The SIM is good, and the keys work."],
    ["09:00:00.450", "UDM", "AMF", "200 OK (nssai)", "Subscribed: 1-000003", "The customer has bought this slice. The profile is fine."],
    ["09:00:00.460", "AMF", "NSSF", "GET network-slice-information", "Slice 1-000003, area 000220", "The AMF asks: may this slice be used here?"],
    ["09:00:00.470", "NSSF", "AMF", "200 OK", "rejectedNssaiInTa: 1-000003", ""],
    ["09:00:00.480", "AMF", "Router", "Registration Reject", "5GMM cause 62", "No slice is left for this router, so it can't stay. The result, not the cause."]],
  why: "The slice is bought, but it's rejected in this area. TA means tracking area.",
  q: ["The slice isn't set up in this town", "The customer hasn't bought the factory slice", "The SIM card of the router is damaged"],
  fix: "Compare the slice's area list in the NSSF, the AMF and the gNBs of the new town. Before you sell a slice at a new site, check that area first.", code: "Cause 62: no network slices available. Bought, asked for and allowed are three different lists." },
{ t: "Sealed with the wrong lock", les: 21, say: "A new batch of 5G SIMs can't register anywhere. The same SIMs work on 4G. Older 5G SIMs work too.", key: 3,
  tr: [["10:15:00.000", "Phone", "AMF", "Registration Request", "SUCI: scheme 1, home key ID 7", "The phone sends its sealed identity. It also says which home key it used."],
    ["10:15:00.030", "AMF", "AUSF", "POST ue-authentications", "The same SUCI", "The AMF can't open it, and doesn't need to. It passes it on."],
    ["10:15:00.040", "AUSF", "UDM", "POST generate-auth-data", "The same SUCI", "The UDM must open the seal before it can look for the customer."],
    ["10:15:00.045", "UDM", "AUSF", "403 Forbidden", "cause: INVALID_HN_PUBLIC_KEY_IDENTIFIER", ""],
    ["10:15:00.055", "AUSF", "AMF", "403 Forbidden", "Authentication not possible", "The refusal travels back."],
    ["10:15:00.070", "AMF", "Phone", "Authentication Reject", "No cause number", "No challenge was ever sent, so the SIM was never tested. This message never carries a cause, so you must look in the core."]],
  why: "The UDM doesn't know key number 7, so it can't open the identity. It never got as far as looking for the customer.",
  q: ["The UDM doesn't have home key 7", "The customers aren't created in the network", "The phones are out of 5G coverage"],
  fix: "Load the private key that belongs to key ID 7 in the UDM. Put it on the checklist for each new SIM batch. 4G works because it doesn't use a sealed identity.", code: "HN means home network. 404 USER_NOT_FOUND would mean: I opened it, but I don't know this customer." },
{ t: "One letter missing", les: 23, say: "Fifty company routers are registered on 5G but have no internet. The order says: DNN business-net.", key: 0, also: 2,
  tr: [["11:30:00.000", "Router", "AMF", "PDU Session Request", "DNN busines-net, slice 1", ""],
    ["11:30:00.010", "UDM", "AMF", "200 OK (smf-select-data)", "Slice 1: DNN business-net", "What this customer may use. The AMF normally has this from registration. Compare the spelling."],
    ["11:30:00.020", "AMF", "Router", "Session request returned", "5GMM cause 91", "Cause 91: this DNN isn't supported or subscribed in the slice. A correct answer to a wrong question. No SMF was ever asked."]],
  why: "The routers ask for busines-net, with one s. The order and the profile say business-net. The AMF gives an honest answer.",
  q: ["The DNN is misspelled in the routers", "The SMF has no free IP addresses left", "The UDM has lost the company's profile"],
  fix: "Correct the DNN in the router template, not in fifty routers by hand. Then restart one router and look at its first line before you do the rest.", code: "Cause 91 comes from the AMF: DNN not supported or not subscribed in the slice. Cause 27 comes from the SMF: missing or unknown DNN. For both, compare the DNN letter by letter with the order." },
{ t: "After every move, silence", les: 22, say: "In one area, video stops each time a car passes from site 1 to site 2. The signal is strong. After a few seconds, the app reconnects.", key: 2,
  tr: [["18:05:10.000", "gNB 2", "AMF", "Path Switch Request", "Downlink address 10.20.2.9", "The phone has moved. gNB 2 says where its data should go now."],
    ["18:05:10.010", "AMF", "SMF", "POST modify", "Downlink address 10.20.2.9", "The AMF passes on the right address."],
    ["18:05:10.020", "SMF", "UPF", "PFCP Session Modification", "Update FAR: send to 10.20.1.7", ""],
    ["18:05:10.025", "UPF", "SMF", "Modification Response", "Request accepted", "The UPF did exactly what it was told. Success isn't proof that the order was right."],
    ["18:05:10.400", "gNB 1", "UPF", "GTP-U Error Indication", "Unknown tunnel", "gNB 1 receives packets for a phone that has left. This is strong evidence, but it's the result."]],
  why: "gNB 2 asked for 10.20.2.9. The SMF told the UPF to use 10.20.1.7, the address of gNB 1.",
  q: ["The SMF gave the UPF the old address", "The UPF refused to change the tunnel", "The radio signal of gNB 2 is too weak"],
  fix: "Collect both messages for a few handovers and send them to the SMF supplier. Check which software version is running, and whether only one SMF does this.", code: "Follow one value through every message. An Error Indication means: I don't have this tunnel." },
{ t: "Small pages yes, large pages no", les: 21, say: "At a new site, ping works and chat works. Photos and large pages hang for ever.", key: 3,
  tr: [["13:00:00.000", "Phone", "Website", "TCP SYN", "Largest segment 1460", "The phone says: you may send me full-size packets."],
    ["13:00:00.040", "Website", "Phone", "TCP SYN-ACK", "Largest segment 1460", "The connection opens. Small packets pass in both directions."],
    ["13:00:00.200", "UPF", "gNB", "GTP-U packet", "1,544 bytes, don't fragment", "A full page packet of 1,500 bytes, plus 44 bytes of wrapping."],
    ["13:00:00.201", "N3 router", "UPF", "ICMP", "Fragmentation needed, limit 1500", ""],
    ["13:00:01.200", "Website", "Phone", "TCP retransmission", "The same 1,500 bytes", "No confirmation came, so the website repeats it. It'll be too large again."]],
  why: "The router on the way to the gNB allows 1,500 bytes. The wrapped packet has 1,544, so it's thrown away.",
  q: ["The N3 path can't carry packets this large", "The website is too slow for mobile users", "The radio at the new site is overloaded"],
  fix: "Raise the limit (MTU) on the whole N3 path of this site. As a second protection, give phones a smaller MTU, for example 1,400. Test each new site with a large ping.", code: "Small works and large fails: think of MTU first. GTP-U adds about 44 bytes with IPv4." },
{ t: "Voice can't find its rules", les: 20, say: "A second PCF was added last night. Since then, some 5G customers can use data but can't make good calls.", key: 3, also: 1,
  tr: [["08:10:00.000", "SMF", "PCF 2", "POST sm-policies", "DNN ims, address 10.45.0.23", "The voice session starts, and the new PCF takes it."],
    ["08:10:00.015", "PCF 2", "SMF", "201 Created", "Rules for ims", "The session has its rules. Normally the PCF now also tells the BSF: this customer is mine. Do you see that message?"],
    ["08:25:30.000", "P-CSCF", "BSF", "GET pcfBindings", "ipv4Addr 10.45.0.23", "A call starts. The voice system asks which PCF holds this customer."],
    ["08:25:30.008", "BSF", "P-CSCF", "204 No Content", "", ""],
    ["08:25:30.020", "P-CSCF", "P-CSCF", "Log entry", "No PCF found, no voice quality", "Without a PCF, nobody can ask for a voice lane."]],
  why: "204 means: understood, and I have nothing. The BSF was never told about this session.",
  q: ["PCF 2 doesn't register its sessions in the BSF", "The BSF is down and doesn't answer to anybody", "The customer's plan doesn't include voice calls"],
  fix: "Turn on BSF registration in PCF 2, and check that it can reach the BSF. Sessions that already exist stay without a link until they're built again.", code: "204 No Content: a success with an empty hand. In 4G, this is Rx reaching a DRA that has no binding." },
{ t: "Messages only when the screen is on", les: 22, say: "After an SMF upgrade, chat messages arrive only when people pick up their phone. Then they all come together.", key: 1,
  tr: [["07:40:00.000", "AMF", "SMF", "POST modify", "Phone goes idle", "The phone is quiet, so its lane is removed. This is normal, hundreds of times a day."],
    ["07:40:00.010", "SMF", "UPF", "PFCP Session Modification", "Downlink FAR: Apply Action DROP", ""],
    ["07:40:00.015", "UPF", "SMF", "Modification Response", "Request accepted", "The UPF will do as it was told."],
    ["07:52:14.000", "Server", "UPF", "Downlink packet", "Chat message", "A message arrives for the sleeping phone. After this line you'd expect a report to the SMF, then paging. There is nothing."],
    ["08:20:31.000", "Phone", "AMF", "Service Request", "Screen on", "The phone wakes up by itself. The chat app then collects what it missed."]],
  why: "For a sleeping phone the order should be: hold the packet and tell me. Here it says: drop it.",
  q: ["The SMF tells the UPF to drop, not to hold", "The AMF pages the phones in a wrong area", "The chat server sends its messages too late"],
  fix: "Correct the SMF setting for idle phones: buffer, and notify the control plane. Add this to the test list for each SMF upgrade: phone asleep, send it a message, count the seconds.", code: "Apply Action: FORW sends, BUFF holds, NOCP tells the SMF, DROP throws away. When the UPF holds the packets, idle phones need BUFF and NOCP." },
{ t: "Midnight at the border", les: 23, say: "Since midnight on 1 April, visitors from one partner network can't register. Our own customers at home and visitors from other networks are fine.", key: 3, also: 2,
  tr: [["00:00:20.000", "AMF", "Our SEPP", "POST ue-authentications", "Home network 999-70", "A visitor arrives. The request must go to the home network, through the border."],
    ["00:00:20.010", "Our SEPP", "Partner SEPP", "TLS ClientHello", "N32", "Our border node opens a secure connection."],
    ["00:00:20.060", "Partner SEPP", "Our SEPP", "TLS Certificate", "Valid until 31 March, 23:59:59", "The partner shows its certificate. Compare the date with the clock."],
    ["00:00:20.062", "Our SEPP", "Partner SEPP", "TLS Alert", "certificate_expired", ""],
    ["00:00:20.070", "Our SEPP", "AMF", "504 Gateway Timeout", "Home network not reached", "The AMF hears only that the home network can't be reached."]],
  why: "Our SEPP refuses the connection, because the partner's certificate ended at midnight.",
  q: ["The partner's certificate has expired", "The visitors have no roaming contract", "Our AMF is overloaded after midnight"],
  fix: "Call the partner and ask for a new certificate. Don't switch the check off to make it work. Then put every partner's end date in the monitoring, with an alarm 30 days before.", code: "A fault that starts exactly at midnight: think of certificates, licences and scheduled jobs. An expired certificate can also show up later, at the next new connection." },
{ g: "Voice, WiFi and fibre faults", t: "She moved to us, and her friends can't call her", les: 3, say: "A customer brought her old number to us last week. She can call everyone. But when our own customers call her, they hear: this number doesn't exist.", key: 1, tr: [
  ["11:02:10.000", "Caller's phone", "S-CSCF", "INVITE", "To: +91 … 43210", "One of our customers calls her."],
  ["11:02:10.030", "Number database", "S-CSCF", "ENUM answer", "+91 … 43210 → sip: …@old-operator", ""],
  ["11:02:10.045", "S-CSCF", "Border to old operator", "INVITE", "sip: …@old-operator", "The voice system follows the answer that it got."],
  ["11:02:10.210", "Old operator", "S-CSCF", "404 Not Found", "", "The old operator is right: she isn't there any more."],
  ["11:02:10.230", "S-CSCF", "Caller's phone", "404 Not Found", "", "The caller hears that the number doesn't exist."]],
  why: "The number database still says that she belongs to the old operator. So the call leaves our network and is refused there.",
  q: ["The number database wasn't updated after the move", "Her phone isn't registered in our voice system", "The caller has a block on calls to other networks"],
  fix: "Correct the entry for this number. Then check all numbers that arrived in the same days, because one failed job rarely hits only one customer. Add a test call to the porting process.",
  code: "404 Not Found is an honest answer from the one who was asked. First check if the right one was asked." },
{ t: "New SIM, fast data, no voice", les: 3, say: "A customer got a replacement SIM. Data works at once, but the phone can't make VoLTE calls.", key: 2, tr: [
  ["09:15:01.000", "Phone", "P-CSCF", "REGISTER", "Private ID: new IMSI. Public ID from the SIM's voice part (ISIM): +91 … 77120", "The phone wants to join the voice system."],
  ["09:15:01.020", "I-CSCF", "HSS", "UAR (Cx)", "User-Name: new IMSI. Public-Identity: +91 … 77120", "May this user register with this number?"],
  ["09:15:01.032", "HSS", "I-CSCF", "UAA (Cx)", "Experimental-Result-Code 5002", ""],
  ["09:15:01.040", "I-CSCF", "P-CSCF", "403 Forbidden", "", "The voice system refuses, because of the answer before."],
  ["09:15:01.050", "P-CSCF", "Phone", "403 Forbidden", "", "The phone shows no VoLTE sign."]],
  why: "On Cx, 5002 means: this user and this number don't belong together. The voice part of the HSS still links the number to the old SIM.",
  q: ["The number is still linked to the old SIM for voice", "The voice system lost the session of this phone", "The new SIM has the wrong secret key"],
  fix: "Correct the link between number and SIM in the voice part of the HSS. Then look at the SIM swap process: it created the new SIM in the voice part, but didn't move the number to it.",
  code: "The same number can have two meanings. 5002 as Result-Code: unknown session. 5002 as Experimental-Result-Code on Cx: identities don't match. Always read which AVP carries it. 5001 on Cx: the user or number isn't known at all." },
{ t: "WiFi calling, but not on the new plan", les: 4, say: "Customers on a new plan can't use WiFi calling. With the old plan it works on the same phone and the same WiFi.", key: 3, tr: [
  ["20:10:00.000", "Phone", "ePDG", "IKE_SA_INIT", "UDP 500", "The phone finds the ePDG and opens the door. The WiFi lets it pass."],
  ["20:10:00.120", "Phone", "ePDG", "IKE_AUTH", "User: IMSI@…, APN ims", "The phone says who it is and what it wants."],
  ["20:10:00.140", "AAA", "HSS", "MAR (SWx)", "Vectors for this user, access: WLAN", "The AAA asks for a challenge."],
  ["20:10:00.155", "HSS", "AAA", "MAA (SWx)", "Experimental-Result-Code 5450", ""],
  ["20:10:00.165", "AAA", "ePDG", "DEA (SWm)", "Not allowed", "The AAA passes the refusal on."],
  ["20:10:00.180", "ePDG", "Phone", "IKE_AUTH", "Notify: access not allowed", "The phone gives up and stays on LTE."]],
  why: "5450 means that this user has no subscription for non-3GPP access. The new plan doesn't contain the WiFi permission.",
  q: ["The new plan has no permission for WiFi access", "The home router blocks the tunnel of the phone", "The certificate of the ePDG has expired"],
  fix: "Add the permission to the profile of the new plan, and correct the customers who already have it. Then add WiFi calling to the test list for each new plan.",
  code: "5450: no subscription for non-3GPP access. 5451: no subscription for this APN. The HSS sends 5450 before the login. The AAA sends 5451 after it." },
{ t: "The call that ends at the front door", les: 4, say: "People talk over home WiFi and walk out to the street. The phone changes to LTE, and the call ends each time.", key: 2, tr: [
  ["18:30:00.000", "ePDG", "PGW-A", "Create Session (S2b)", "APN ims. PGW-A answers with address 10.20.1.5", "The call starts over WiFi. The voice session is on PGW-A."],
  ["18:41:12.000", "Phone", "MME", "Attach Request", "Type: handover, APN ims", "The phone is on the street. It says: I already have this session, please move it."],
  ["18:41:12.040", "HSS", "MME", "ULA (S6a)", "APN ims: no PGW stored", ""],
  ["18:41:12.060", "MME", "Phone", "Attach Reject", "ESM cause 54: PDN connection does not exist", "The MME doesn't know where the session is, so it can't move it."],
  ["18:41:13.000", "Phone", "MME", "Attach Request", "Type: initial, APN ims", "The phone starts a new session, with a new address. The old call is lost."]],
  why: "The phone asked for a move, but the HSS doesn't know which PGW has the session. Somebody should have stored it when the WiFi session started.",
  q: ["The PGW of the WiFi session wasn't stored in the HSS", "LTE has no free capacity for a voice bearer", "The phone doesn't support a move to LTE"],
  fix: "Follow the way of this information: PGW to AAA over S6b, AAA to HSS over SWx. Find the step that is missing or refused. Then test the walk from WiFi to LTE after each change.",
  code: "Handover between WiFi and LTE needs a shared memory: the PGW identity in the HSS. Type handover means: don't make a new one, find mine. If the phone is already on LTE, the HSS sends the PGW to the MME in an IDR." },
{ t: "Green light, no internet", les: 4, say: "A new home is connected. The ONT shows a green light, but the router never gets online. The neighbour on the same splitter is fine.", key: 3, tr: [
  ["15:00:00.000", "ONT", "OLT", "State O5", "Received light −20 dBm", "The fibre is good, and the ONT is in operation."],
  ["15:00:20.000", "Neighbour's router", "BNG", "PADI, seen after the OLT", "VLAN 210", "The neighbour looks for a BNG. This is how it should look."],
  ["15:00:20.004", "BNG", "Neighbour's router", "PADO", "VLAN 210", "The BNG answers the neighbour."],
  ["15:00:31.000", "New router", "BNG", "PADI, seen after the OLT", "VLAN 120", ""],
  ["15:00:36.000", "New router", "BNG", "PADI again", "No answer", "The router repeats. The BNG never hears it."]],
  why: "The new home's packets leave the OLT with VLAN 120, but the internet service for this area uses 210. So they never reach the BNG.",
  q: ["The OLT puts the new home into the wrong VLAN", "The router has a wrong user name or password", "The fibre to the new home is too weak"],
  fix: "Correct the service profile of this ONT. Then compare the profile with the order: was it typed by hand, or is the template wrong? A wrong template will hit the next homes too.",
  code: "PADI without PADO: nobody heard the call, or the BNG heard it and can't serve it. Check the VLAN first, then the BNG's limits and service name. A wrong password can only show up later, when the BNG has answered." },
{ t: "Accepted, and thrown out again", les: 4, say: "Since 7 pm, homes that restart their router can't come back. Homes that stay connected have no problem. The AAA team says: we accept everybody.", key: 3, tr: [
  ["19:20:05.000", "BNG", "AAA", "Access-Request", "User home-5521", "The home wants to come back."],
  ["19:20:05.020", "AAA", "BNG", "Access-Accept", "Framed-Pool: homes-2, 200 Mbps", "The password is right. The AAA team isn't lying."],
  ["19:20:05.060", "Router", "BNG", "IPCP Configure-Request", "Address 0.0.0.0", "The router asks: please give me an address."],
  ["19:20:05.070", "BNG", "Router", "LCP Terminate-Request", "No free address in homes-2", ""],
  ["19:20:35.000", "BNG", "AAA", "Access-Request", "User home-5521", "The router tries again after 30 seconds, and so on."]],
  why: "The login is fine. The BNG ends the session because the address pool is empty.",
  q: ["The address pool on the BNG is used up", "The AAA sends a wrong speed profile", "The routers have an old password"],
  fix: "Add addresses to the pool now. Then find out why it filled up: growth, or old sessions that never ended? Put an alarm at 80% use, because an empty pool gives no warning.",
  code: "Access-Accept means: you may. It doesn't mean: you are online. Look for the address and the Accounting-Start." },
{ t: "The routers that nobody configures", les: 15, say: "Routers from the last delivery work, but the WiFi name on the sticker never becomes the name that the customer ordered. The care team doesn't see these routers.", key: 1, tr: [
  ["10:00:00.000", "Router", "BNG", "DHCP Discover", "New router, first start", "The router asks for an address, and for its management server."],
  ["10:00:00.030", "BNG", "Router", "DHCP Ack", "Address 100.64.8.20. Option 43: https://acs-test.example", ""],
  ["10:00:04.000", "Router", "acs-test.example", "Inform", "Event: 0 BOOTSTRAP", "The router reports for the first time. It's polite and correct."],
  ["10:00:04.200", "acs-test.example", "Router", "InformResponse", "", "The server says: thank you, I've heard you."],
  ["10:00:04.300", "Router", "acs-test.example", "Empty POST", "", "The router asks: do you have something for me?"],
  ["10:00:04.400", "acs-test.example", "Router", "204 No Content", "", "Nothing to do. The session ends without any setting."]],
  why: "The network sends the address of the test server. That server answers politely, but it has no orders for real customers.",
  q: ["The routers are sent to the test management server", "The routers have a fault in their WiFi software", "The customers typed the WiFi name wrongly"],
  fix: "Correct option 43. Then bring the lost routers back: let the test server send them the new address. A restart alone may not help, because the old address still answers. A factory reset does. Check after each delivery that the first ten routers appear.",
  code: "0 BOOTSTRAP: first contact with this server. An ACS that has nothing to say ends the session with 204." },
{ g: "Inside 5G", t: "201 Created, and still slow video", les: 24, say: "A new plan has a special video speed. The session starts well, but video gets the normal 20 Mbps, not the promised 100. The PCF team says: we sent the rule.", key: 1, tr: [
  ["12:00:00.000", "SMF", "PCF", "POST …/sm-policies", "dnn: internet, subsSessAmbr: 200 Mbps", "The SMF asks for the policy of a new session. Normal."],
  ["12:00:00.018", "PCF", "SMF", "201 Created", "pccRules: normal → q5, video → q7. qosDecs: q5, q8", ""],
  ["12:00:00.031", "SMF", "PCF", "POST …/update", "ruleReports: video, ruleStatus: INACTIVE", "The SMF reports that it can't use this rule. Good to know, but why?"],
  ["12:00:00.040", "SMF", "UPF", "PFCP Establish", "PDR for all traffic, QER 20 Mbps", "The SMF installs what it can: the normal rule only."]],
  why: "The video rule points to the QoS entry q7, but the answer contains only q5 and q8. So the rule can't be used.",
  q: ["The rule points to QoS data that wasn't sent", "The UPF doesn't support special video speeds", "The customer's session limit is set too low"],
  fix: "Correct the name in the PCF's configuration of the new plan. Then add an automatic check before each release: every name in a rule must exist in the lists. And watch the rule reports from the SMF.",
  code: "201 means: a policy was created. It doesn't mean that each rule works. Check refQosData, refChgData and refTcData against the lists." },
{ t: "The motorway that nobody uses", les: 25, say: "A company pays for its own slice for a drawing app. The slice is empty, and the engineers say that the app is as slow as before.", key: 1, tr: [
  ["08:30:00.000", "AMF", "Phone", "Registration Accept", "Allowed: slice 1, slice 1-0000A1", "The phone may use both slices, the normal one and the company's."],
  ["08:30:00.300", "PCF", "Phone", "URSP rules (via AMF)", "10: all traffic → slice 1. 20: drawing app → slice 1-0000A1", ""],
  ["08:30:00.420", "Phone", "PCF", "Rules stored (via AMF)", "", "The phone has understood and saved the rules."],
  ["08:41:10.000", "Phone", "AMF", "Session request", "DNN internet, slice 1", "The first app starts, and the phone opens the normal session."],
  ["08:45:02.000", "Phone", "UPF", "Drawing app data", "In the session on slice 1", "The app uses the normal session. The phone does what its rules say."]],
  why: "The rule for all traffic has number 10, so it's tried before number 20. It fits everything, and the special rule is never reached.",
  q: ["The general rule is tried before the special one", "The company's slice isn't allowed in this area", "The gNB has no radio share for this slice"],
  fix: "Give the special rule the lower number and the general rule the highest. Then test with one phone: open the app, and look at which session its traffic uses. Do it before the customer pays the first bill.",
  code: "URSP: the lowest precedence number is tried first. The rule that fits everything must be the last one." },
{ t: "Safer, and suddenly offline", les: 26, say: "A bank asked for more protection. Since the change, its tablets get no session at some older sites. At newer sites they work.", key: 2, tr: [
  ["09:10:00.000", "Tablet", "AMF", "Session request", "DNN bank", "The tablet asks for its session. It's registered already."],
  ["09:10:00.060", "SMF", "gNB", "Resource Setup Request (via AMF)", "Encryption: required. Integrity: required", "The new security policy for this customer."],
  ["09:10:00.095", "gNB", "SMF", "Resource Setup Response (via AMF)", "Failed: up-integrity-protection-not-possible", ""],
  ["09:10:00.120", "SMF", "UPF", "PFCP Delete", "", "The SMF cleans up, because there is no radio part."],
  ["09:10:00.130", "SMF", "Tablet", "Session refused (via AMF)", "", "The tablet learns only that it doesn't work."]],
  why: "The policy demands integrity protection for the data. The older gNBs can't do it, so they must refuse.",
  q: ["Older sites can't protect data against changes", "The tablets have SIM cards with a wrong key", "The bank's DNN is missing in the SMF"],
  fix: "Ask the radio team which sites and which speeds support it, and plan the update. Until then, agree with the bank: preferred in place of required, and protection inside the bank's own app. Write down who accepted this risk.",
  code: "Required means: no protection, no session. Preferred means: use it where possible. Know your sites before you write required." },
{ t: "Good signal, closed door", les: 27, say: "In a village 9 km from the site, phones show a usable signal but never connect. Three kilometres from the site, everything works.", key: 1, tr: [
  ["07:00:00.000", "gNB", "Phone", "SSB and SIB1", "RSRP −104 dBm, not barred", "The phone hears the cell and may enter. The signal is weak but usable."],
  ["07:00:00.000", "gNB", "gNB", "Cell settings", "Random access planned for up to 5 km", ""],
  ["07:00:00.200", "Phone", "gNB", "Preamble, try 1", "", "The phone knocks. Nobody answers."],
  ["07:00:00.240", "Phone", "gNB", "Preamble, try 2, more power", "", "It knocks louder. Still no answer. A weak uplink could look the same, so check the cell settings too."],
  ["07:00:00.900", "Phone", "Phone", "Random access failed", "", "The phone gives up and starts again later. The AMF has seen nothing."]],
  why: "The cell expects knocks only from phones up to 5 km away. From 9 km the knock arrives too late, and the gNB doesn't recognise it.",
  q: ["The village is outside the planned random access range", "The AMF refuses phones from this village's area", "The phones in the village don't support this band"],
  fix: "Ask the radio team to plan the random access for the real distance, or to serve the village from another site. Then compare the setting with the coverage map for all sites in the country.",
  code: "Hearing isn't being heard. A strong downlink says nothing about the uplink or about timing." },
{ g: "4G for experts", t: "Attached, but only half awake", les: 28, say: "A new batch of business SIM cards attaches everywhere. Phones that send no APN name show a data sign, but no page opens. If the APN is typed in by hand, everything works.", key: 2, tr: [
  ["10:05:00.000", "Phone", "MME", "Attach Request", "PDN Connectivity Request, no APN", "The phone names no APN. That's allowed: the network then takes the default."],
  ["10:05:00.310", "MME", "HSS", "ULR", "IMSI …4410, RAT-Type EUTRAN", "The MME asks for the profile. Normal."],
  ["10:05:00.352", "HSS", "MME", "ULA", "Default Context-Identifier: 2. APNs: 1 = internet, 2 = ims", ""],
  ["10:05:00.380", "MME", "SGW", "Create Session Request", "APN: ims", "The MME follows the profile. It asks for the APN that the HSS calls the default."],
  ["10:05:00.455", "SGW", "MME", "Create Session Response", "Cause 16, IPv6 address", "The session is accepted, but it's the one for voice. There's no way to the internet from here."]],
  why: "The profile says that number 2 is the default, and number 2 is the voice APN. So every phone without an APN name lands there.",
  q: ["The default APN in the profile is wrong", "The phones are sold without VoLTE", "The PGW has no free IP addresses"],
  fix: "Correct the template for this batch in the HSS, and update the profiles that already exist. Then let the phones attach again. Add a check to the ordering system: the default must be a data APN.",
  code: "In ULA, read the default Context-Identifier first. A list with the right APNs isn't enough." },
{ t: "The call that wasn't allowed to push", les: 29, say: "During a cricket match, VoLTE calls in the stadium fail or are silent. Films on other phones go on. At normal hours everything works.", key: 0, tr: [
  ["20:15:10.000", "PCRF", "PGW", "RAR", "Rule voice: QCI 1, Priority-Level 2. No Pre-emption-Capability", ""],
  ["20:15:10.012", "PGW", "PCRF", "RAA", "Result-Code 2001", "The PGW has understood the message. The bearer isn't ready yet."],
  ["20:15:10.060", "MME", "eNB", "E-RAB Setup Request", "QCI 1, ARP as in the rule", "The core passes on what it got. The reason came earlier."],
  ["20:15:10.085", "eNB", "MME", "E-RAB Setup Response", "Failed: radio resources not available", "The cell is full. This is what happened, and the reason came earlier."],
  ["20:15:10.120", "PGW", "PCRF", "CCR-U", "voice: INACTIVE, RESOURCE_ALLOCATION_FAILURE", "The failure is reported back properly."]],
  why: "The rule has a high priority, but the right to push others out is missing. Without the field, the network assumes: no. In a full cell, priority alone doesn't make room.",
  q: ["The voice rule may not push others out", "The voice rule has the wrong QCI in it", "The stadium has no VoLTE coverage"],
  fix: "Send Pre-emption-Capability with the value for enabled (0) in the voice rule, and make sure that normal data can be pushed out. Test it in a cell that is filled on purpose, before the next match.",
  code: "ARP has three parts. A missing Pre-emption-Capability means disabled. A missing Vulnerability means enabled." },
{ t: "Three times offline before lunch", les: 30, say: "A minister's phone loses the network three times in one morning. After a restart it works again for an hour. The minister hasn't left the city.", key: 2, tr: [
  ["09:02:11.000", "MME", "HSS", "ULR", "Origin-Realm: our network. IMSI …0017", "The phone signs in at home. Normal."],
  ["09:02:11.040", "HSS", "MME", "ULA", "Result-Code 2001", "The home HSS has stored the location. All is well."],
  ["09:58:40.000", "DRA", "MME", "CLR", "IMSI …0017, Subscription withdrawal. Origin-Realm: epc.mnc099.mcc999.3gppnetwork.org", ""],
  ["09:58:40.020", "MME", "Phone", "Detach Request", "", "The MME obeys, and the phone is thrown out."],
  ["10:03:25.000", "MME", "HSS", "ULR", "Origin-Realm: our network. IMSI …0017", "After the restart, the phone signs in again. Until the next time."]],
  why: "The Cancel Location comes from a foreign network. But this is our own customer, at home. Only our own HSS may cancel it.",
  q: ["A foreign network sends false cancel messages", "The phone's battery saving closes the session", "The home HSS has too many old locations"],
  fix: "Block such messages at the edge: a Cancel Location for our own customers may come only from our own HSS. Look for other customers with the same pattern, and tell the partner and the IPX provider. Inform the security team before you call the minister.",
  code: "For Cancel Location and other HSS messages from outside, check the sender's realm against the customer's home network. For Update Location, check place and time." },
{ t: "The 5G plan that stays at 40", les: 31, say: "The new 5G plan promises 300 Mbps. Phones show the 5G sign, but the speed is exactly 40 Mbps. The network is NSA. In the PCRF, the customer has the plan 5G-300.", key: 1, tr: [
  ["18:20:00.000", "MME", "SGW", "Create Session Request", "APN internet, RAT Type EUTRAN", "The phone attaches in 4G, as always in NSA."],
  ["18:20:00.035", "PGW", "PCRF", "CCR-I", "RAT-Type: EUTRAN (1004)", ""],
  ["18:20:00.050", "PCRF", "PGW", "CCA-I", "APN-AMBR 40 Mbps", "The PCRF gives the speed for customers who aren't on 5G. It works exactly as it was set."],
  ["18:20:01.200", "eNB", "MME", "E-RAB Modification Indication", "Data path moved to the gNB", "The 5G radio is added now, a second later. The PCRF isn't asked again."]],
  why: "The policy gives 300 Mbps only if the RAT-Type is 5G. In NSA the core always sees LTE, so the condition is never true.",
  q: ["The policy waits for a RAT-Type that never comes", "The gNB gives the phone too few radio blocks", "The HSS doesn't allow a second radio"],
  fix: "Give the speed by the plan, not by the radio type. If the product team wants to limit it to 5G, explain that the PCRF can't see this in NSA, and offer it for SA. Then test both cases with one phone.",
  code: "NSA is LTE for the core: RAT-Type EUTRAN (1004) on Gx. The 5G sign on the phone isn't visible in policy." }
];

// Node expert: one advanced page per node. k = saved progress key, never change it. keeps: what it remembers. talks: [interface, with, what for].
// deep: [title, text]. sets: [setting, what goes wrong]. ask: [question, model answer]; add new questions at the end.
const NODES = [
{ k: "gnb", g: "5G core and radio", t: "gNB", s: "The radio, and the only judge of who sends now", les: 19, old: "eNB",
  keeps: ["The radio context of each connected or inactive phone", "Which QoS flow goes into which radio lane (DRB)", "Its neighbour cells", "Its AMFs and UPF tunnels"],
  talks: [["N2", "AMF", "Set-up, paging, handover, session resources"], ["N3", "UPF", "Customer packets in GTP-U"], ["Xn", "Other gNBs", "Handover, forwarding data"], ["F1", "Between CU and DU", "When the gNB is split"]],
  deep: [["Five layers, and where the box is cut", "A packet passes <b>SDAP</b> (flow to lane), <b>PDCP</b> (encryption, order), <b>RLC</b> (cutting and repeating), <b>MAC</b> (who sends when) and <b>PHY</b> (the signal). The usual cut is between PDCP and RLC: PDCP and above in the CU, the fast layers in the DU. So the link between them must be quick, but not extremely quick."],
    ["The scheduler decides more than the PCF", "In every slot the scheduler shares the radio. It looks at signal quality, waiting data and the 5QI. The PCF can only ask. If the cell is full, a new guaranteed flow is refused. Or a low-priority one is removed to make room, if the <b>ARP</b> of both allows it: the new one may push, and the old one may be pushed."],
    ["When exactly does a phone move?", "Often by a rule called event <b>A3</b>: the neighbour is better than my cell by a margin, for a certain time. Margin too small: the phone jumps back and forth. Too large: it stays too long and the link breaks."]],
  size: "Busy-hour radio use, connected phones, and signal quality. The same cell can carry several times more data when its users are close to it.",
  watch: ["Radio resource use in the busy hour", "Dropped connections", "Handover success, for each pair of neighbours", "State of the N2 and N3 links"],
  sets: [["Area code (TAC)", "Not known in the AMF: the gNB can't connect, or phones there are refused."], ["Slice list per area", "Missing: the slice is refused at this site only."], ["Neighbour list", "Missing neighbour: calls drop at one particular corner."]],
  ask: [["A cell shows full signal, but speed is low at 9 pm. Name two reasons.", "The cell is busy, so each phone gets fewer turns. Or there is much interference, so the signal is strong but not clean. Signal strength alone doesn't show either of them."], ["The PCF grants a guaranteed flow. Why may the customer still not get it?", "The gNB has the last word on radio. It refuses the flow when it can't promise the rate, and the SMF reports the failure to the PCF."], ["Why can the CU sit 20 km away, but the lower layers can't easily?", "The upper layers can wait some milliseconds. The lower layers must react within a slot, so a long link would break their timing."]] },
{ k: "amf", t: "AMF", s: "Who you are, where you are, awake or asleep", les: 19, old: "MME, without its session work",
  keeps: ["SUPI and the temporary 5G-GUTI", "State: registered or not, connected or idle", "Registration area and allowed slices", "The NAS keys and message counters", "Which SMF holds each session"],
  talks: [["N1", "Phone", "NAS, encrypted"], ["N2", "gNB", "NGAP"], ["N8, N12", "UDM, AUSF", "Profile, authentication"], ["N11", "SMF", "Session messages, passed on"], ["N14", "Other AMFs", "Handing over a phone's context"], ["N15, N22", "PCF, NSSF", "Access rules, slices"]],
  deep: [["The phone carries its AMF's address", "The 5G-GUTI contains the <b>GUAMI</b>: region, set and pointer of the AMF that gave it. The phone shows a part of it to the gNB, which can then find the same AMF again. For a new phone, the gNB chooses by slice and by the <b>weight</b> of each AMF."],
    ["Taking an AMF out without anyone noticing", "AMFs in one <b>set</b> can share phone contexts, for example in a common store. Before an upgrade, the AMF tells the gNBs that it is leaving. They send the next message of each phone to another member of the set. So phones move over one by one, without registering again."],
    ["A back office for others", "Other functions can't reach the phone themselves. They ask the AMF: deliver this message, tell me when she is reachable, tell me when she changes area. So one badly set subscription in another system can load the AMF."]],
  size: "Registrations, service requests and pagings per second, and the number of registered phones. Gigabits don't matter here.",
  watch: ["Registration success, split by cause", "Paging success", "Connected gNBs", "Time from request to Accept"],
  sets: [["Periodic timer (T3512)", "Too short: constant load from quiet devices."], ["Order of encryption algorithms", "The empty algorithm (NEA0) listed first: messages travel without encryption."], ["Weight of each AMF", "A new AMF with full weight at once gets a wave of new phones."]],
  ask: [["Registered phones suddenly double, but data doesn't. Which nodes do you check?", "AMF, UDM and AUSF, not the UPF. Then find out who the new devices are: perhaps meters. If registration requests double but registered phones don't, think of phones that repeat because they're refused."], ["How do you upgrade an AMF at noon?", "Use a set. Reduce its weight, tell the gNBs that it is leaving, let the phones move at their next message, and watch the registration success. Keep the old version ready."], ["Why does the AMF pass on session messages without reading them?", "So that access and sessions can change separately. A new session feature needs a new SMF and phone, not a new AMF."]] },
{ k: "smf", t: "SMF", s: "Turns a policy into rules for three other nodes", les: 19, old: "Control half of the PGW and SGW, and the session part of the MME",
  keeps: ["One context for each session: DNN, slice, IP address", "Its UPF and the tunnel addresses", "The PCF and CHF used for this session", "The rules in force"],
  talks: [["N11", "AMF", "Session requests, radio set-up"], ["N7", "PCF", "Rules"], ["N40", "CHF", "Quota and usage"], ["N10", "UDM", "Session profile"], ["N4", "UPF", "PFCP: rules, reports"], ["N16", "Another SMF", "Roaming"]],
  deep: [["One PCC rule becomes three", "The PCF says: this traffic, this quality, this price. The SMF translates it. For the <b>UPF</b>: PDR, FAR, QER, URR. For the <b>gNB</b>: a QoS profile. For the <b>phone</b>: a QoS rule that sorts uplink packets. If one of the three is wrong, quality fails in one direction only, or in one place only."],
    ["How a UPF is chosen", "By DNN and slice first, then by the phone's location, load, and the session mode (SSC). For an application at the edge, the location matters most. A wrong area list sends a phone in Surat to a UPF in Chennai. Everything works, only slowly."],
    ["Asking for quota at the right moment", "The SMF gives the UPF a <b>threshold</b> below the quota, for example 80 of 100 MB. The UPF reports at 80, and the SMF asks for more while 20 MB are still left. Without this gap, the video stops for a moment at every refill."]],
  size: "Active sessions, new sessions per second, and N4 and N40 messages per second. Small quota chunks multiply the last one.",
  watch: ["Session success, split by cause", "Free addresses in each pool", "State of the N4 link to each UPF", "Answer times of PCF and CHF"],
  sets: [["Address pool", "Too small: cause 26 in the busy hour, and all is fine at night."], ["Action when the CHF doesn't answer", "Never decided: the supplier's default decides, on the worst evening."], ["Area served by each UPF", "Wrong: traffic travels across the country."]],
  ask: [["Uplink of a voice call has priority, downlink doesn't. Where do you look?", "The three translations. Uplink is sorted by the phone's QoS rule, downlink by the PDR in the UPF. So compare the PDR for downlink with the PCC rule."], ["Sessions fail from 8 to 10 pm with cause 26. What are your first two checks?", "Free addresses in the pool for that DNN, and the session licence or load of the SMF and UPF. Both reach their limit only in the busy hour."], ["Why is the SMF the hardest node to replace?", "It has the most neighbours: AMF, PCF, CHF, UDM, UPF. Each interface has options that the old one handled in its own way. Test pairs, not only the SMF."]] },
{ k: "upf", t: "UPF", s: "Millions of packets a second, by the list", les: 19, old: "Data half of the SGW and PGW",
  keeps: ["The N4 sessions, with their rules", "Tunnel numbers (TEID)", "Counters for each usage rule", "Packets held for sleeping phones"],
  talks: [["N4", "SMF", "Rules in, reports out"], ["N3", "gNB", "GTP-U"], ["N9", "Another UPF", "GTP-U"], ["N6", "Internet or company", "Plain IP"]],
  deep: [["Which rule wins?", "Several PDRs can match one packet. Each has a <b>precedence</b>, and the lowest number is tried first. A general rule with a low number hides all the special ones behind it. The free app is then charged, although its rule exists."],
    ["Splitting traffic on the way", "A session can pass two UPFs. The first one can be a <b>classifier</b>: packets for the factory server go out here, and everything else travels to the central anchor. The phone notices nothing and keeps one address."],
    ["Packets, not gigabits", "100 Gbps with packets of 500 bytes is 25 million packets a second. With 100-byte voice and game packets, it would be 125 million. Suppliers like to test with large packets, so ask for the number with yours."],
    ["Did you restart?", "SMF and UPF send each other <b>heartbeats</b> with the time of the last start. If that time changes, the SMF knows that the UPF has restarted and lost its sessions, and cleans up."]],
  size: "Packets per second with real packet sizes, throughput, sessions, and rules per session. Deep inspection of applications can cut capacity a lot.",
  watch: ["Dropped packets, with the reason", "Load of each processor core, not the average", "Active sessions compared with the SMF", "Use of the N3 and N6 links"],
  sets: [["MTU on N3 and N9", "Too small: large pages hang."], ["Precedence of the rules", "Wrong order: wrong price or wrong speed."], ["Heartbeat time", "Too long: a dead UPF keeps getting sessions."]],
  ask: [["The supplier promises 200 Gbps. What do you ask next?", "With which packet size, how many sessions and rules, with or without application detection, and what remains when one server fails."], ["The SMF counts 1,000,000 sessions, the UPF 950,000. What happened?", "Probably lost messages on N4, or one server inside the UPF failed. A full restart would bring the UPF close to zero. 50,000 customers may have a session with no data. Compare the lists, and release the sessions that exist on one side only."], ["Average processor load is 40%, and packets are dropped. How?", "One core is full while the others rest. One very large tunnel or flow can land on a single core. Look at each core."]] },
{ k: "udm", t: "UDM and UDR", s: "The one truth about the customer", les: 20, old: "HSS, and the SPR in the store",
  keeps: ["UDR: subscriptions, keys, policy data", "UDM: which AMF serves the phone now", "Which SMF holds each session", "Who wants to be told about changes"],
  talks: [["N8", "AMF", "Profile, sign-in"], ["N10", "SMF", "Session profile, sign-in"], ["N13", "AUSF", "Challenges"], ["N35", "UDM to UDR", "Read and write"], ["N36", "PCF to UDR", "Policy data"]],
  deep: [["Opening the sealed name", "The phone seals its number with the home network's <b>public key</b>. Only the UDM has the private one. Two standard methods exist, called profile A and B, and also a method that seals nothing. Many networks can run several key pairs, so the SUCI says which one was used."],
    ["Subscribe, then be told", "The AMF reads the profile once and <b>subscribes</b> to changes. When the shop adds a service, the UDM notifies the AMF. If that message is lost, the customer must restart the phone. In S6a you knew this as Insert Subscriber Data."],
    ["The counter that must never go back", "Each challenge contains a sequence number. The SIM refuses old numbers and asks for a <b>resync</b>. After restoring the database from yesterday's copy, many SIMs see old numbers at the same time, and a wave of resyncs follows. It repairs itself, but size for it."]],
  size: "Challenges, sign-ins and profile reads per second. The worst minute is after a large failure, when everyone registers again.",
  watch: ["Answers that say user not found", "Resync rate", "Delay of copies between sites", "Provisioning queue and its errors"],
  sets: [["Default slice in the profile", "None marked: phones that don't ask for a slice may be refused."], ["Private key for each key ID", "Missing: a whole SIM batch fails on 5G."], ["Notification address", "Unreachable: changes arrive only after a restart of the phone."]],
  ask: [["The shop activated 5G for a customer, and it works only after a restart. Why?", "The profile changed in the store, but the AMF wasn't told, or didn't act on it. Check the subscription and the notification from the UDM."], ["You must restore the UDR from last night's copy. What do you warn about?", "Changes made today are missing: new SIMs, new plans, blocked phones. And many SIMs will ask for a resync. Load today's orders again before you open the doors."], ["Why is it useful that UDM and UDR are separate?", "The logic can grow, fail and be updated without touching the data. And several functions share one store, so there are fewer copies that disagree."]] },
{ k: "ausf", t: "AUSF", s: "The judge in the home network", les: 20, old: "Part of the HSS. For WiFi, close to your AAA server",
  keeps: ["The expected answer, during one login", "A key (KAUSF) that may be kept after the login"],
  talks: [["N12", "AMF", "Authentication requests"], ["N13", "UDM", "Challenges, and the result"]],
  deep: [["Two ways to prove the same SIM", "In <b>5G-AKA</b> the AMF checks a hash first, then the AUSF checks the real answer. In <b>EAP-AKA'</b> the AMF only carries EAP messages, and the AUSF decides alone. The second one is what your AAA server does for WiFi. The UDM chooses the method."],
    ["A key that fits only one network", "The name of the serving network is mixed into the keys. So a key made for a visited network abroad is useless in any other network. In 4G the visited network's code was mixed in too. 5G adds the check by the home network."],
    ["The judge is still useful later", "The home network can send protected messages through the visited network, for example a new list of preferred partners. The key kept by the AUSF protects them, so the visited operator can read the list but can't change it unnoticed."]],
  size: "Full authentications per second. Not every registration needs one: how often is a setting in the AMF.",
  watch: ["Authentication success, by cause", "Failures from one SIM batch or one partner", "Time for one full check"],
  sets: [["How often the AMF asks for a new check", "Every time: heavy load for little gain. Almost never: old keys live too long."], ["Allowed serving networks", "A partner's name written wrongly: only its roamers fail."]],
  ask: [["Who decides that a login is good: AMF or AUSF?", "In 5G-AKA both check, and the home AUSF has the last word. With EAP-AKA' the AUSF decides and the AMF carries the messages."], ["Authentication fails only for customers in one partner network. What do you check?", "The serving network name in the request, the roaming permission, and the path through the SEPPs. The SIM is probably fine, because it works at home."], ["Where does your RADIUS experience help directly?", "EAP-AKA' is the same family as SIM login on WiFi. And a company's AAA server can check users for a data session or for a slice, over RADIUS or Diameter."]] },
{ k: "pcf", t: "PCF", s: "From a product idea to a rule in the network", les: 20, old: "PCRF",
  keeps: ["One link for each session (N7), phone (N15) and phone rules (URSP)", "The rules it has sent", "Which events it asked for", "Spending limit states from the CHF"],
  talks: [["N7", "SMF", "Session rules"], ["N15", "AMF", "Access rules, URSP for the phone"], ["N28", "CHF", "Spending limits"], ["N5, N30", "IMS or other AF, NEF", "Requests for quality"], ["N36", "UDR", "Customer's policy data"]],
  deep: [["Inside one PCC rule", "It holds: which packets (filters), <b>precedence</b>, 5QI and ARP, bit rates, the <b>rating group</b>, how to charge, and whether the gate is open. Beside it, a <b>session rule</b> holds the total speed (Session-AMBR) and the default quality. You know nearly all of these from Gx."],
    ["It hears only what it asked for", "The PCF gives the SMF a list of <b>triggers</b>: tell me when the access type, the area or the usage changes. Without the right trigger, nobody informs it. The home-zone plan then never notices that the customer has left home. The Gx name was Event-Trigger."],
    ["When two decisions disagree", "The family limit says slow, the paid booster says fast, the emergency call says always. Write the order down before you configure it. Most strange policy faults are two correct rules with no agreed winner."]],
  size: "Policy requests per second, and notifications per second when many customers reach a limit together, such as on the last evening of the month.",
  watch: ["N7 success and answer time", "Failed notifications to SMFs", "Sessions compared with the SMF", "Rule failures reported back"],
  sets: [["Triggers", "One missing: a plan that never reacts. Too many: constant chatter."], ["Default rule when the UDR doesn't answer", "None: everyone is refused."], ["BSF registration", "Off: voice requests can't find this PCF."]],
  ask: [["A plan should give double speed at night. Give two ways to build it.", "The session rule can carry the new total speed with a start time, so the SMF changes it by itself. Or the PCF sends new session rules at 10 pm. The first way saves messages on N7. But in both, the phone, the gNB and the UPF must learn the new speed, so spread the customers over some minutes."], ["A product manager wants 40 new plans. What do you ask for first?", "The few things that really differ: limit, speed, zone, time, price. Build those as parameters of one design, not as 40 separate rule sets."], ["Rule sent, SMF said OK, but the customer sees no change. What next?", "Check for a rule with a better precedence, then the rules in the UPF, then what the gNB and phone received. OK means that the order was accepted, not that you'll feel it."]] },
{ k: "chf", t: "CHF", s: "Grants, counts, and tells the policy", les: 20, old: "OCS and OFCS in one",
  keeps: ["Open charging sessions", "Reserved and used units", "Counters for spending limits", "Records for billing"],
  talks: [["N40", "SMF", "Create, update, release"], ["N28", "PCF", "Limit states"], ["To billing", "Mediation", "Charging records"]],
  deep: [["Four numbers inside each grant", "<b>Granted units</b>: how much. <b>Threshold</b>: when to ask for more. <b>Validity time</b>: how long the grant is good. <b>Holding time</b>: how long to keep it when no traffic flows. Together they decide the load, the accuracy and how much balance sits reserved."],
    ["One request, two worlds", "A single update can report usage that is only recorded and ask for quota that is reserved. One session can have a free rating group, a prepaid one and a postpaid one, side by side. In 4G you needed Gy and Gz for this."],
    ["The repeated message", "The SMF asks, the answer is lost, and it asks again. If the CHF counts both, the customer pays twice. Each request in a session has a <b>number</b>, so a repeat can be recognised. Test exactly this case, because it's rare and expensive."]],
  size: "Users × usage ÷ chunk. For example: 10 lakh users with 300 MB in the busy hour and 100 MB chunks make 30 lakh requests an hour, about 830 a second.",
  watch: ["Answer time, for the slowest 1% as well", "Sessions that never end", "Reserved units compared with balances", "Usage sent by the SMF compared with usage billed"],
  sets: [["Chunk size", "Too small: load. Too large: balance looks used up."], ["Validity time", "Too short: many requests, even when nobody uses data. Too long: money stays reserved after a session is lost."], ["Action when the balance is empty", "Stop, redirect or slow down. Must match what was sold."]],
  ask: [["You halve the chunk size. What changes?", "About twice as many requests from SMF to CHF, less money reserved, and a more exact stop at the limit. Check the CHF's spare capacity first."], ["The balance shows 0, but the customer used only 7 of 10 GB. Why?", "3 GB may be reserved in open sessions, or in sessions that ended without telling the CHF. Look for old open sessions, and at the validity time."], ["The CHF is slow, not down. Why is that dangerous?", "Each session waits, the SMF repeats, and the load grows. Customers see a stop in the video. A quick refusal with a clear failure rule can be better than a slow yes."]] },
{ k: "nrf", t: "NRF and SCP", s: "Who is there, and which way to them", les: 5, old: "DNS and the DRA's routing tables",
  keeps: ["NRF: a profile of every function", "Their state, priority, capacity and load", "Who wants to be told about changes", "SCP: routes, and the health of its targets"],
  talks: [["HTTP/2", "All functions", "Register, heartbeat, discover, get a token"], ["N27", "NRF of a partner", "Finding functions for roamers"]],
  deep: [["What stands in a profile", "Type, addresses, <b>slices</b>, DNNs, area, <b>priority</b>, <b>capacity</b> and current load. The one that asks filters by these and then chooses. A wrong slice in the profile makes a healthy function invisible."],
    ["Four ways to talk", "<b>A</b>: fixed addresses, no NRF. <b>B</b>: ask the NRF, then talk directly. <b>C</b>: ask the NRF, but send through the SCP. <b>D</b>: send to the SCP, which asks the NRF for you. D gives simple functions and one powerful middle. It also makes the SCP as critical as your DRA was."],
    ["Old answers", "A function remembers an answer for a limited time. In that time it may choose somebody who has just died. So besides the NRF, each function needs its own rule: no answer, then try the next one."]],
  size: "Discoveries, heartbeats and tokens per second. Short memory times make a quiet register busy. For the SCP: all messages that pass through it.",
  watch: ["Functions marked as suspended", "Empty discovery answers", "Token refusals", "SCP answer time, and load per target"],
  sets: [["Heartbeat time", "Too long: dead functions stay on the list. Too short: a small delay removes healthy ones."], ["Priority and capacity", "All equal for small and large functions: the small one is flooded."], ["Token life", "Longer than you want to trust. Or shorter than the clocks agree."]],
  ask: [["The NRF is down for ten minutes. What still works?", "Running sessions, and new ones as long as functions use remembered answers and valid tokens. What fails first: new functions, expired tokens, and answers that have run out."], ["When would you choose an SCP?", "With many functions from several suppliers, when you want one place for routing, limits and monitoring. For a small core from one supplier, direct is simpler."], ["A new PCF is registered, but gets no traffic. Name three checks.", "Its slices and DNNs in the profile, its priority and capacity, and whether the SMFs still use an old remembered list."]] },
{ k: "nssf", t: "NSSF", s: "Which slices, here, for this customer", les: 20, old: "Nothing. The nearest idea is a dedicated core (DECOR)",
  keeps: ["Which slices are available in which area", "Which AMFs can serve which slices", "How a partner's slices match ours"],
  talks: [["N22", "AMF", "Selection, and slices per area"], ["N31", "NSSF of a partner", "Roaming"]],
  deep: [["Bought, asked, allowed", "The answer is what remains after three filters: the subscription, what the phone asked for, and what works in this area. Refused slices come back <b>with a reason</b>: not in this area, or not in this network. The phone uses the reason to decide whether to ask again elsewhere."],
    ["Moving a phone to the right AMF", "The first AMF may not support the slices. The NSSF names a suitable <b>AMF set</b>. The first AMF then passes the registration on, directly or through the gNB. More messages, and one more place where faults hide."],
    ["Counting the guests", "A contract may say: at most 10,000 devices on this slice. In newer releases a separate function, the <b>NSACF</b>, counts phones and sessions for each slice. Without it, the limit exists only on paper."]],
  size: "Usually small. It's asked at some registrations and area changes, and AMFs can remember answers.",
  watch: ["Refused slices, by area", "Phones passed to another AMF", "Registrations with cause 62"],
  sets: [["Slice list per area", "Different in NSSF, AMF and gNB: works in one street, fails in the next."], ["Slice numbers", "SST without SD isn't the same as SST with SD. One side writes it, the other doesn't: no match."]],
  ask: [["Do you need an NSSF with two slices?", "Not always. The AMF can choose by its own settings when all AMFs serve both slices everywhere. It's worth it when areas and AMFs differ."], ["A customer pays for a slice and says it's no better than normal 5G. How do you check?", "First, is the phone on the slice at all: allowed list, and the slice of its session. Next, did the app use that session: URSP. Then measure the slice itself."], ["Why is a slice more than a number in the NSSF?", "The number only selects. The promise comes from the reserved radio, the UPF, the transport and somebody who watches it."]] },
{ k: "bsf", t: "BSF and NEF", s: "The finder and the front door", les: 20, old: "BSF: the DRA's session binding. NEF: the SCEF",
  keeps: ["BSF: address, DNN and slice, linked to a PCF", "NEF: partners, their rights and limits", "NEF: outside names linked to inside names"],
  talks: [["HTTP/2", "PCF to BSF", "Register and remove a link"], ["HTTP/2", "AF or NEF to BSF", "Who holds this session?"], ["N33", "Partner to NEF", "Requests from outside"], ["N30", "NEF to PCF", "Quality requests"]],
  deep: [["The same address twice", "Companies often use the same private addresses. Then 10.0.0.5 exists many times. So the BSF's link also contains the DNN, the slice and, when needed, an <b>address domain</b>. If the question carries only the IP address, the answer may be another customer."],
    ["Links that nobody removed", "The PCF removes the link when the session ends. If it crashes first, an old link stays. The address is then given to someone else, and a voice request goes to the wrong PCF. You may know this from the DRA."],
    ["What the NEF can sell", "Quality for a flow, events (is the device reachable, where is it), steering traffic to an edge site, and settings for a group of devices. It also <b>hides</b> the inside: the partner sees an outside identity, never the SUPI."]],
  size: "BSF: sessions, and one search for each voice call. NEF: requests per partner, each with its own limit.",
  watch: ["BSF searches with no result", "Links compared with PCF sessions", "NEF refusals per partner", "NEF answer time, because partners see it"],
  sets: [["Which DNNs are registered in the BSF", "ims missing: voice has no quality."], ["Limit for each partner", "None: one faulty app floods the core."], ["Consent of the customer", "Not checked for location: a legal problem, not a technical one."]],
  ask: [["Voice quality fails for 1 of 500 calls, at random. Where could the BSF be guilty?", "Old links that point to the wrong PCF, or a link that arrives later than the first call. Compare the failed calls with the age of their links."], ["A partner wants the live position of its trucks. What do you clear up first?", "Who owns the devices and gave consent, how exact and how often, what limit per hour, and what the partner may store. Then the NEF settings."], ["Why not let a trusted partner talk to the PCF directly?", "The standard allows it for a trusted AF, such as your own IMS. For an outside company you lose the check, the limit and the hiding of inside names."]] },
{ k: "sepp", t: "SEPP", s: "The border control between operators", les: 23, old: "DEA, the Diameter edge agent",
  keeps: ["The partners and their certificates", "The agreed protection for each partner", "Rules for what may pass"],
  talks: [["N32-c", "Partner's SEPP", "First talk: who are you, which protection"], ["N32-f", "Partner's SEPP", "The protected messages"], ["HTTP/2", "Our own functions", "Requests that go abroad"]],
  deep: [["Two connections, two jobs", "<b>N32-c</b> is the handshake: both sides show certificates and agree how to protect. <b>N32-f</b> carries the real messages. If the handshake fails, no message passes at all. So test N32-c first. After the handshake it may close, and that is normal."],
    ["With or without someone in the middle", "If two operators connect directly, <b>TLS</b> protects everything. If a roaming hub must read or change some fields, <b>PRINS</b> is the standard's answer: each message is protected, and each change by the hub is signed and visible. It's harder to run, so ask whether the hub really needs it."],
    ["More than a tunnel", "A good SEPP also checks the content. Does this partner ask only for its own roamers? Does the network in the token match the certificate? And it <b>hides</b> the names of our functions. In Diameter and SS7, missing checks at the border led to real attacks."]],
  size: "Signalling of roamers per second, in both directions. The peak comes when an aeroplane lands, or after a partner's failure.",
  watch: ["Days until each certificate ends", "Handshake state for each partner", "Messages refused by the rules", "Registration success of roamers, by partner"],
  sets: [["Certificate dates", "Forgotten: one partner fails at midnight."], ["List of networks for each partner", "A new network code is missing: some roamers of a known partner fail."], ["Filter rules", "Only logging, never blocking: a guard who writes reports."]],
  ask: [["Roamers of one partner fail, and others work. What is your order of checks?", "Certificate and N32-c handshake with that partner, then the N32-f connection, then the network codes in the list, then refused messages in the filter log, then the partner's own side."], ["Security asks: we have a firewall, so why a SEPP?", "A firewall sees addresses and ports. The SEPP understands the message: which operator asks for which customer, and whether it may. The standard also expects a SEPP at the border."], ["Does a SEPP failure stop a roamer's video?", "Not at once. The data goes over N9, outside the SEPP. But new sessions, changes and registrations stop."]] },
// 4G nodes: "now" (what it became in 5G) takes the place of "old".
{ k: "mme", g: "4G core", t: "MME", s: "Signs the phone in, finds it, and never sees its data", les: 1, now: "AMF, and its session work moved to the SMF",
  keeps: ["IMSI and the temporary name (GUTI)", "State: registered or not, connected or idle", "The list of tracking areas", "The NAS keys and message counters", "The SGW and PGW of each connection"],
  talks: [["S1-MME", "eNB", "S1AP over SCTP"], ["S6a", "HSS", "Challenges, profile, location"], ["S11", "SGW", "GTP-C: create, change, delete"], ["S10", "Other MMEs", "Handing over a phone's context"], ["SGs", "Old 3G/2G switch", "Calls by CS fallback, SMS"]],
  deep: [["The MME asks DNS for its gateways", "It builds a name from the <b>tracking area</b> to find an SGW, and a name from the <b>APN</b> to find a PGW. DNS answers with a list, order and weights. The HSS can also name a fixed PGW for one customer. So a forgotten DNS record looks like a radio fault in one new town."],
    ["When a phone goes silent", "The phone reports every T3412, 54 minutes by default. The MME waits a little longer, because the phone may be in a lift. Only then does it stop paging, and later it removes the phone. This is an <b>implicit detach</b>: the phone doesn't know. Its next request is refused, and it must attach again."],
    ["A pool shares the phones", "Many eNBs connect to all MMEs of a <b>pool</b>. The GUTI contains the number of the MME that gave it, so the eNB finds the right one. New phones are spread by <b>weight</b>. To empty an MME, it releases phones with a cause that tells them to register again, and the eNB sends them to another MME."]],
  size: "Attaches, service requests, area updates and pagings per second, and registered phones. Chatty apps wake a phone hundreds of times a day, so service requests are usually the largest number.",
  watch: ["Attach success, split by cause", "Paging success", "State of the S1 links", "Answer time of S6a and S11"],
  sets: [["DNS record for a new tracking area", "Missing: no SGW is found, and attaches fail in that area only."], ["Size of the tracking area list", "Large: each paging wakes many cells. Small: moving phones report all the time."], ["Time of the periodic update", "Too short: load without value. Too long: lost phones stay registered."]],
  ask: [["New sites go live in a town. Signal is good, but no phone can attach. The old sites nearby work. What do you check?", "The tracking area: is it known in the MME, and is there a DNS record for it, so that an SGW can be found? Also check the area in the eNB itself. The HSS is probably fine, because the same phones work nearby."], ["An MME restarts and loses its memory. What do customers notice?", "Idle phones show signal and know nothing. Without the optional restoration feature, data and VoLTE calls can't reach them until they send something. Then the MME refuses the unknown phone, and it attaches again within seconds. With the feature, the SGW keeps chosen bearers and the MME pages by IMSI, so that the phone attaches again. Ask whether your MME and SGW both support it. The danger is that thousands do this together, so watch the HSS."], ["What did 5G change by splitting the MME into AMF and SMF?", "The MME handles both the phone and its sessions, so a new session feature touches the node that everybody needs for signing in. In 5G the AMF only passes session messages on, and the SMF can grow and change alone."]] },
{ k: "sgw", t: "SGW", s: "The local anchor that holds your data while you move or sleep", les: 1, now: "Data work in the UPF, control work in the SMF",
  keeps: ["One context for each phone, with all its bearers", "Tunnel numbers towards the eNB and the PGW", "Whether the phone is idle", "Packets held for sleeping phones"],
  talks: [["S11", "MME", "GTP-C, control only"], ["S1-U", "eNB", "GTP-U, customer data"], ["S5 or S8", "PGW", "GTP-C and GTP-U. S8 when roaming"]],
  deep: [["Why have a node in the middle?", "When the phone changes cell, only the tunnel between eNB and SGW is switched. The PGW, often far away, normally hears nothing, unless it asked to be told about location changes. At the switch, the SGW sends an <b>end marker</b> into the old tunnel. The new eNB then knows that the last old packet has come, and keeps the order right."],
    ["The packet that wakes the phone", "The phone is idle, and a packet arrives. The SGW holds it and sends the MME a <b>Downlink Data Notification</b>. The MME pages. When the phone answers, the MME gives the SGW the new tunnel, and the packet goes out. This is how a VoLTE call reaches a sleeping phone."],
    ["One SGW, several PGWs", "A phone has only <b>one</b> SGW at a time, but it can have a PGW for the internet and another for voice. So an SGW failure takes all services of the phone, and a PGW failure takes only some."]],
  size: "Packets per second, bearers, and control messages. Each change between idle and connected costs a message on S11, so sleepy phones load the control part.",
  watch: ["Wake-up notifications per second, and how many fail", "Bearers compared with MME and PGW", "GTP echo answers from each neighbour", "Dropped packets"],
  sets: [["Service area in DNS", "Wrong: phones in one city use an SGW in another, and everything is slow."], ["Buffer for sleeping phones", "Too small: the first packets are lost."], ["Echo time and number of tries", "Too strict: a short cut in the transport is taken for a dead neighbour, and thousands of sessions are deleted."]],
  ask: [["Wake-up notifications triple, but traffic stays the same. What could it be?", "Many small packets to sleeping phones. Perhaps somebody on the internet scans your public addresses, or a new app sends short messages. Look at the source of the packets at the PGW, and stop unwanted ones there."], ["An SGW fails, the PGW is healthy. Must the customer lose the IP address?", "Not always. The address belongs to the PGW. If MME and PGW both support restoration, the MME chooses a new SGW and joins the session again. Without it, the sessions are deleted and the phone starts fresh. Ask the supplier, and test it."], ["Why does 5G have no SGW?", "The SMF can put one UPF or several in the path, as needed. One UPF can do both jobs, and an extra one is added only when the path needs it, for example when the phone moves out of the first UPF's area."]] },
{ k: "pgw", t: "PGW", s: "Your address, your rules and your meter", les: 1, now: "Control half in the SMF, data half in the UPF",
  keeps: ["The IP address of each connection", "Bearers with their filters (TFT)", "Open Gx and Gy sessions", "Rules in force, counters, remaining quota"],
  talks: [["S5 or S8", "SGW", "GTP-C and GTP-U"], ["Gx", "PCRF", "Rules"], ["Gy", "OCS", "Quota"], ["S6b", "AAA", "WiFi and other non-3GPP access"], ["S2b", "ePDG", "Sessions over home WiFi"], ["SGi", "Internet or company", "Plain IP"]],
  deep: [["From a rule to a bearer", "The PCRF never says: make a bearer. It sends a rule with a <b>QCI</b> and an <b>ARP</b>. The PGW looks: is there a bearer with exactly this pair? If yes, the rule joins it. If no, it creates one. So two rules with a different ARP need two bearers, and the number of bearers per phone is small."],
    ["Two kinds of rules", "A <b>dynamic</b> rule carries everything in the Gx message. A <b>predefined</b> rule already sits in the PGW, and the PCRF sends only its name. That is fast, and good for complex application filters. But one letter wrong in the name, and the rule isn't installed. The PGW reports it, if somebody reads the report."],
    ["What the speed limit counts", "The <b>APN-AMBR</b> limits all bearers without guaranteed rate of one APN together, and the PGW enforces it. A voice bearer with a guaranteed rate isn't counted. The limit for the whole phone, <b>UE-AMBR</b>, is the eNB's work."]],
  size: "Sessions, packets per second with real packet sizes, and Gx and Gy messages per second. Application detection can cut the capacity a lot.",
  watch: ["Session success, split by cause", "Free addresses in each pool", "Answer time of PCRF and OCS", "Sessions compared with PCRF, OCS and SGW"],
  sets: [["Action when the OCS doesn't answer", "Never decided: the default decides whether customers stop or surf free."], ["Names of predefined rules", "Different in PCRF and PGW: the plan is sold but doesn't work."], ["Address pool", "Too small: failures in the busy hour only."]],
  ask: [["A customer walks out of home WiFi during a call. How does the address stay the same?", "Both ways must end in the same PGW. When the phone was on WiFi, the PGW's identity was stored in the HSS, through the AAA. On LTE the phone says: this is a handover. The MME gets the stored PGW and goes there, not to a new one."], ["How do you take a PGW out for maintenance?", "First stop new sessions: take it out of the selection. Wait while customers leave by themselves. At night, release the rest in small groups. They come back on another PGW with a new address, because an address can't move between PGWs."], ["The speed test is slow for one plan only. Which three numbers do you compare?", "The APN-AMBR in the HSS profile, the one that the PCRF sent, and the one that the PGW applies. The PCRF can change the subscribed value, so the last one is the truth. Then check rules with their own limit."]] },
{ k: "hss", t: "HSS", s: "The secret keys, the profile and the last known place", les: 1, now: "UDM, UDR and AUSF",
  keeps: ["The secret key and the counter of each SIM", "The profile: APNs, speeds, roaming rights", "Which MME serves the phone", "Which PGW is used for each APN", "Voice (IMS) data"],
  talks: [["S6a", "MME", "Challenges, profile, location"], ["Cx", "IMS (CSCF)", "Voice registration"], ["Sh", "Voice application server", "Service data"], ["SWx", "AAA", "SIM login over WiFi"]],
  deep: [["What leaves the HSS, and what doesn't", "The secret key never leaves. The HSS sends a <b>vector</b>: a random number, a proof of the network, the expected answer, and a key called K<sub>ASME</sub>. That key is made for one network only, so a vector for a partner abroad doesn't work elsewhere."],
    ["One phone, one MME", "A new MME sends an <b>Update Location</b>. The HSS stores it, returns the profile, and sends the old MME a <b>Cancel Location</b>. When the shop changes a plan, the HSS pushes the change with <b>Insert Subscriber Data</b>. If that message fails, the old profile stays until the MME sends a new Update Location. Switching the phone off and on may not be enough, because the same MME can still hold the old profile."],
    ["After an HSS restart", "The HSS may have lost recent locations. It sends a <b>Reset</b> to its MMEs. Each MME marks the phones, and at the next contact of each phone it sends the location again. This is a wave, but a gentle one, because phones make contact at different times."]],
  size: "Challenges and location updates per second. A normal day is easy. The worst minute is when an MME or a region returns and everyone attaches.",
  watch: ["Errors, split by code", "Location updates per second", "Resync requests", "Delay between shop order and profile"],
  sets: [["Default APN", "Wrong or missing: the attach fails, or the phone lands in the wrong place."], ["Roaming and access rights", "One flag wrong: works at home, refused abroad. Or refused on LTE only."], ["Copy between sites", "Delayed: a customer is unknown on one site and fine on the other."]],
  ask: [["Error 5001 and error 5420 both mean no service. What is the difference?", "5001: this IMSI isn't known at all. Look at the SIM swap or a missing order. 5420: the IMSI is known, but it has no 4G subscription. Look at the plan or the profile. Two codes, two different teams."], ["A customer changed the SIM, and calls still go to the old one. Where do you look?", "Is the phone number linked to the new IMSI in the HSS, and was the old one removed? Then the voice registration in IMS, which may still show the old SIM. A SIM swap touches several systems, and one may have missed it."], ["Why did 5G cut the HSS into three?", "Data (UDR), logic (UDM) and the login check (AUSF) grow and fail differently. Many operators had already separated the data in 4G. The home network's own check in the AUSF also gives better protection when roaming."]] },
{ k: "pcrf", t: "PCRF", s: "Takes the plan, the place and the call, and sends one rule", les: 3, now: "PCF",
  keeps: ["Gx sessions: IP address, IMSI, APN, PGW", "Rx sessions, linked to a Gx session", "The rules it has sent", "Remaining volume, or counter states from the OCS"],
  talks: [["Gx", "PGW", "Rules, events, usage"], ["Rx", "P-CSCF", "Call starts, call ends"], ["Sy", "OCS", "Counter states"], ["Sp or Ud", "SPR or shared database", "Customer's policy data"], ["S9", "Partner's PCRF", "Roaming with local exit"]],
  deep: [["Finding the right session for a call", "Rx arrives with an <b>IP address</b>. The PCRF must find the Gx session with this address, and sometimes also needs the APN or the IMSI. If an old session with the same address was never closed, the voice rule can go to a stranger. That is why old sessions are more than untidy."],
    ["Two ways to count fair use", "With <b>usage monitoring</b> the PCRF gives the PGW a volume and a monitoring key on Gx, and the PGW reports. With <b>Sy</b> the OCS counts and says only: state changed. Use Sy when several devices share the volume, because the OCS sees them all. Never let both decide the same limit."],
    ["When two messages cross", "The PGW sends an update (CCR-U) at the moment when the PCRF sends a change (RAR). Each waits for the other. The standard has an answer for this: <b>pending transaction</b>, error 4144, which means finish the first one and try again. If a supplier doesn't support it, you see rare, strange rule faults under load."]],
  size: "Gx sessions, and messages per second: starts, updates, stops, and RARs. The peak is made by limits and resets, not by traffic.",
  watch: ["Sessions compared with the PGW", "RAR answers: failed, late, missing", "Rule failure reports", "Time for one decision"],
  sets: [["Event triggers", "RAT change not asked for: the PCRF still thinks that the phone is on 4G."], ["Cleaning of old sessions", "Too weak: wrong links and a full licence. Too strong: living sessions are deleted."], ["Default rule when the database is silent", "None: a database fault becomes a full outage."]],
  ask: [["20 lakh slowed customers get their speed back at midnight. What is your design?", "Not all in one minute. 20 lakh in 30 minutes is about 1,100 changes a second. Spread them, start with connected phones, and let sleeping ones change at their next update. Put into the plan text that the reset can take a short time."], ["The PCRF shows 12 lakh sessions, the PGW 10 lakh. Why does it matter?", "2 lakh were probably never closed, because the stop message was lost. They use licence, and their addresses now belong to other customers. Compare the lists, close the old ones in small groups, and then find out where the stop messages get lost."], ["Which of your PCRF skills carry over to the PCF, and which don't?", "The thinking carries over: rules, triggers, precedence, limits, failure rules. New are HTTP in place of Diameter, access policy to the AMF, rules for the phone's own choice (URSP), and finding the PCF through the BSF."]] },
{ k: "ocs", t: "OCS", s: "Knows the balance while the money is being spent", les: 3, now: "CHF, together with offline charging",
  keeps: ["Balances and their expiry dates", "Reserved and used units", "Counters for limits and offers", "Open Gy sessions"],
  talks: [["Gy", "PGW", "Data: reserve, report, refund"], ["Ro", "IMS", "Voice calls and messages"], ["Sy", "PCRF", "Counter states"], ["Own interface", "Recharge and shop systems", "Top-up, plans, balance"]],
  deep: [["One message, several shelves", "One request can hold several blocks (<b>MSCC</b>), one for each <b>rating group</b>. Each has its own quota, result code and end. So WhatsApp can continue while the general data stops. If you look only at the result code of the whole message, you miss the refusal inside."],
    ["The price changes at 11 pm", "The OCS sends the time of the change with the quota. The PGW then counts what was used <b>before</b> and <b>after</b> separately and reports both. Without it, a film from 10:50 to 11:10 is charged at one price only, and somebody complains."],
    ["The last piece", "When the balance is nearly empty, the OCS marks the grant as <b>final</b>, with an action: end, redirect or restrict. The PGW does it alone when the last unit is used. If the customer pays while redirected or restricted, the OCS should open the door at once with a <b>RAR</b>. Otherwise the customer waits until the PGW asks again. After the action end, the service must start again."]],
  size: "Active users × usage ÷ chunk. For example: 20 lakh users with 150 MB in the busy hour and 50 MB chunks make 60 lakh requests an hour, about 1,670 a second.",
  watch: ["Answer time, for the slowest 1% as well", "Refusals by code: 4012 no credit, 5031 can't rate", "Old open sessions with reserved units", "Usage on Gy compared with the charging records"],
  sets: [["Rating group without a price", "Code 5031: one service stops, although the balance is full."], ["Free access to the top-up page", "Forgotten: a customer with zero balance can't pay you."], ["Failure handling", "Default is to end the session. Is that what the business wants at 9 pm?"]],
  ask: [["Balance is zero, the customer is redirected, but the page doesn't open. Why?", "The page, its DNS and the bank's payment pages must be free and open. If one of them is missing, the phone waits. Also, a redirect works for plain web pages, not for encrypted ones. So send an SMS with the link as well."], ["A family has 100 MB left. The first phone works, the second is refused. Nobody used 100 MB. What happened?", "The first phone got the whole 100 MB as one chunk, so it's reserved. Make chunks smaller when the balance is low, and ask for unused quota back when another phone needs it."], ["The OCS will be away for 20 minutes. The board wants no angry customers and no lost money. What do you propose?", "Let sessions continue, with a limit of volume and time, and write down the usage in offline records. Afterwards charge it from these records. Say openly what can be lost: customers with zero balance use a little for free. Calculate that sum before the board decides."]] },
{ k: "aaa", t: "AAA", s: "Who are you, what may you do, and how long were you here", les: 4, now: "Still there for WiFi, fibre and company networks. The AUSF checks the SIM login",
  keeps: ["Access devices, with their shared secrets", "Users, or where to ask for them", "Open accounting sessions", "The state of each EAP login", "Its certificate"],
  talks: [["RADIUS", "WiFi controller, BNG", "Login (1812), accounting (1813)"], ["CoA", "The same devices", "Change or end a session (3799)"], ["SWx", "HSS", "Vectors and profile for SIM login"], ["SWm", "ePDG", "Calls over home WiFi"], ["S6b", "PGW", "Permission, and which PGW"]],
  deep: [["The access point understands nothing, and that's good", "With EAP the access point only carries messages between phone and AAA. At the end the AAA sends <b>Accept</b> with a fresh key. The phone and the access point make the radio keys from it. So a new login method needs a change in the phone and the AAA, not in 5,000 access points."],
    ["Silence is an answer too", "RADIUS usually runs over UDP. If the sender is unknown, the server throws the packet away <b>without an answer</b>. A wrong shared secret gives the same silence for EAP and accounting. With a simple password login, the server may see only a wrong password and send a Reject, but the client throws that answer away. For the client, all of this looks like a dead server. Also, one source port has only <b>256</b> numbers for open requests. A busy client needs several ports."],
    ["Ghost sessions", "The Stop message is lost, and the AAA believes that the user is still online. With a limit of one login, the real user is refused. The cure: <b>interim</b> messages. If two or three are missing, the session is closed. And when a device restarts, it should say so with <b>Accounting-On</b>."]],
  size: "Logins per second × messages per login, plus accounting: sessions ÷ interim time. For example: 3 lakh sessions and 10 minutes make 500 a second, day and night.",
  watch: ["Rejects by reason", "Requests without an answer", "Open sessions with no recent update", "Days until the certificate ends"],
  sets: [["Shared secret", "Different on both sides: the client sees a timeout. In the AAA log it can look like wrong passwords."], ["Server certificate", "Expired: from that minute, phones that check it refuse every new login. SIM logins still work."], ["Interim time", "Too short: accounting floods the database. Too long: ghosts live for hours."]],
  ask: [["The WiFi controller reports timeouts. The AAA log shows nothing at all. Your order of checks?", "Does the packet arrive: capture it on the AAA. If no: routing, firewall, port. If yes: is the sender's address known, and is the secret the same? Many servers drop such packets quietly, or write them to another log."], ["Power returns, and 50,000 home routers log in together. How do you survive?", "The BNG limits logins per second, and the AAA answers what it can and drops the rest early. The database is the weak point, so keep the profiles in memory. Test the recovery time: at 500 a second, 50,000 need 100 seconds, if nobody has to repeat."], ["You change a customer's speed with CoA. The device answers: session not found. What now?", "Your picture and the device's picture differ. The session has ended or has a new number. Don't repeat blindly. Mark the session as doubtful, wait for the next interim message or ask the device, and let the new login bring the new speed."]] },
{ k: "pcscf", g: "Voice nodes", t: "P-CSCF", s: "The first door of the voice system, and the one that asks for quality", les: 3, now: "The same node. It asks the PCF over N5, or still over Rx",
  keeps: ["Registered phones and their security associations", "The path to each phone's S-CSCF", "Calls in progress, with their Rx sessions"],
  talks: [["Gm", "Phone", "SIP, protected"], ["Mw", "I-CSCF, S-CSCF", "SIP inside the network"], ["Rx", "PCRF", "Quality for a call, news about lost bearers"]],
  deep: [["How the phone finds the door", "During the attach, the PGW gives the phone the P-CSCF address, together with the IP address. The phone then registers twice: the first try is answered with a challenge (<b>401</b>), the second carries the SIM's answer. From these keys, phone and P-CSCF build an <b>IPsec</b> protection for the SIP messages (transport mode, so normally no tunnel)."],
    ["Why the phone rings late", "With <b>preconditions</b>, the called phone rings only when both sides have their voice lane. So the order is: agree on the codec, ask for quality on Rx, build the bearer, and then ring. If the lane comes late, the caller hears silence. A slow PCRF is therefore heard by customers."],
    ["Listening for a lost lane", "The P-CSCF doesn't only ask. It also subscribes to news: tell me if the bearer is lost. If a phone loses radio in a tunnel, the PCRF reports it, and the P-CSCF ends the call. Without this, the other person talks to nobody, and the bill continues."]],
  size: "Registered phones, registration refreshes per second, and calls in the busy hour. In many networks it sits in one box with the border controller, which also carries the voice packets.",
  watch: ["Registration success, by SIP code", "Rx refusals and answer time", "Calls without a voice bearer", "Time from dialling to ringing"],
  sets: [["Address list in the PGW", "An old address remains: some phones have data but no voice."], ["Registration time", "Too long: a lost phone stays unreachable for hours. Too short: load."], ["Large SIP messages over UDP", "Cut into pieces and lost: calls fail for some phone models only."]],
  ask: [["Voice is fine at noon and broken at 8 pm, only in busy cells. Data is slow there too. Which question do you ask first?", "Do these calls have their own voice bearer (QCI 1)? If the Rx request or the bearer failed, the call may still run on the default bearer of the IMS APN (usually QCI 5), with no guaranteed rate for voice. Compare the number of calls with the number of QCI 1 bearers."], ["A P-CSCF fails. Phones show full signal. What happens?", "A phone that is asleep doesn't notice. It can't be called until it registers again, perhaps after an hour. An outgoing call fails first. Then the phone chooses another P-CSCF, registers there, and can call again. Calls in progress lose their signalling, and also their voice if the same box carries it. Ask the supplier for P-CSCF restoration, where the core tells the phones to register again."], ["We replace the PCRF with a PCF. What do you ask the voice team?", "Does the P-CSCF speak N5, or only Rx? If only Rx, does the PCF accept it? And how does the P-CSCF find the right PCF: through the BSF, or through the DRA? Test a call on 4G, one on 5G, and one that moves between them."]] },
{ k: "scscf", t: "S-CSCF and I-CSCF", s: "The home of your voice service, and the one who finds it", les: 3, now: "The same nodes. The voice system is shared by 4G and 5G",
  keeps: ["S-CSCF: who is registered, and through which P-CSCF", "S-CSCF: the service profile with its filters", "I-CSCF: nothing about the customer. It asks each time"],
  talks: [["Cx", "HSS", "Login data, profile, which S-CSCF"], ["Mw", "P-CSCF, other CSCFs", "SIP"], ["ISC", "Voice servers", "Services for a call"], ["ENUM", "Number database", "From a number to a network"]],
  deep: [["Finding the right S-CSCF", "At registration, the I-CSCF asks the HSS and chooses an S-CSCF. The HSS stores the name. When somebody calls you, an I-CSCF asks the HSS: who serves this number? So incoming calls depend on one more question than outgoing calls do."],
    ["Filters decide which service you get", "The profile contains <b>initial filter criteria</b>, in an order: if this is a new call, send it to the voice server. Each filter also says what to do if that server doesn't answer: <b>continue</b> without it, or <b>end</b> the call. That small field decides how a failure sounds."],
    ["Several names, one registration", "One SIM can have a phone number, a SIP address and a second number. They can form an <b>implicit registration set</b>: the phone registers one, and all are active. If a number is missing in the set, the customer can call with it on paper, but not in life."]],
  size: "Registrations and refreshes per second, calls in the busy hour, and the number of filters: each one can add a visit to a server.",
  watch: ["Registration success", "Incoming and outgoing call success, separately", "Cx answer time", "Calls that continued without their server"],
  sets: [["Action if the voice server is silent", "Continue: calls work without forwarding or prepaid control. End: no calls."], ["ENUM entry", "Missing or old: a moved number is searched in the wrong network."], ["Filter order", "Wrong: a service sees the call too late."]],
  ask: [["A customer can call, but can't be called. Where do you look?", "Outgoing works, so the registration is alive. Check the way in: does the HSS name the right S-CSCF, does the caller's network find this number (ENUM), does the voice server forward it away, and does the phone answer the paging?"], ["Since this morning, call forwarding is gone, but calls are fine. No alarm on the S-CSCF. Your idea?", "The voice server may be unreachable, and the filter says continue. So calls go on without services. Look at the link to the server and count such calls. Then ask if prepaid calls were also free of control."], ["A customer is abroad. Why does the S-CSCF stay at home?", "The home operator knows the services and the price. The visited network gives access and quality. Today the usual way is that the data session also goes home, so even the P-CSCF is at home."]] },
{ k: "tas", t: "Voice server (TAS)", s: "Everything around the call: forward, hold, conference, charge", les: 9, now: "The same server. It also handles calls that start on 5G",
  keeps: ["Each customer's service settings", "Calls in progress", "Open charging sessions for prepaid calls"],
  talks: [["ISC", "S-CSCF", "The call itself, in SIP"], ["Sh", "HSS", "Service data, where the phone is"], ["Ut", "Phone", "Changing settings such as forwarding"], ["Ro", "OCS", "Seconds: reserve and report"], ["Mr′, Cr", "Media server", "Announcements, mixing"]],
  deep: [["Two calls that look like one", "The server often stands in the middle: one call from A to the server, a second from the server to B. So it can put one side on hold, move it, play a message, or end the call when the money is gone. In SIP this is called a <b>back-to-back user agent</b>."],
    ["Where should it ring?", "The phone may be on 4G, on home WiFi, or on an old 2G network. For an incoming call, the server asks the HSS which mobile network saw the phone last, and if voice works there. WiFi it knows from the voice registration. A wrong answer means seconds of silence, and then a second try somewhere else."],
    ["Seconds in place of megabytes", "For prepaid voice the server asks the OCS for time, for example 60 seconds, and repeats while people talk. You know the pattern from Gy. The difference: a video can pause for a second, but a call can't. So the next reservation must start early."]],
  size: "Calls per second and calls at the same time. For example: 10 lakh users with 1.2 calls in the busy hour make 333 calls a second. With 90 seconds each, 30,000 run at once.",
  watch: ["Call success, by service", "Time until it rings", "Refusals on Ro", "Free places on the media server"],
  sets: [["Number formats", "09…, 0091… and +91… treated differently: some contacts can't be reached."], ["Wait time before voicemail", "Too long: callers hang up. Too short: the phone hadn't been paged yet."], ["Action when the OCS is silent", "Nobody decided: free calls or no calls."]],
  ask: [["Callers hear 12 seconds of silence before the voicemail starts. How do you find the cause?", "Draw the time line of one call: first try, waiting time, second try on another access, waiting time, voicemail. Usually two timers add up. Shorten the first, or ask better where the phone is."], ["A prepaid customer talks for 40 minutes with a balance of ten rupees. What went wrong?", "Perhaps the voice server wasn't in the call, because the S-CSCF continued without it. Or Ro failed, and the rule was to let calls go on. Or the price of this number is zero. The charging record tells you which."], ["Six people are in a conference. Which node mixes the voices?", "The media server mixes. The voice server only controls it with signalling. So conference capacity is counted there, in open places, and not in calls per second."]] },
{ k: "dra", t: "DRA", s: "The exchange that every Diameter message passes", les: 3, now: "SCP for routing, BSF for finding the session, SEPP at the border",
  keeps: ["Its neighbours and their state", "Routing tables: application, realm, number range", "The binding table: this customer is on that PCRF", "Requests that wait for an answer"],
  talks: [["Gx, Rx, Sy, Gy", "PGW, P-CSCF, PCRF, OCS", "Policy and money"], ["S6a", "MME, HSS", "Subscribers"], ["Supplier's own", "Second DRA", "Copying the binding table"], ["Diameter", "Edge agent (DEA)", "Partners abroad"]],
  deep: [["The binding is the real treasure", "The first Gx message (CCR-I) chooses a PCRF, and the DRA writes: this IMSI, APN and IP address are there. Later an Rx message comes with only an IP address, and it must reach the <b>same</b> PCRF. When the session ends, the line is removed. Old lines and missing lines both hurt voice."],
    ["Two numbers in each message", "The <b>Hop-by-Hop</b> number is changed at each DRA, to match an answer with its request. The <b>End-to-End</b> number stays the same, so that the target can recognise a repeat. In a trace through a DRA, compare the End-to-End number and the Session-Id, not the Hop-by-Hop number."],
    ["Repeats multiply", "The client tries 3 times. For each try, the DRA tries 3 servers. One customer action becomes 9 messages, at the moment when the servers are already weak. Decide on <b>one</b> place that repeats, and let the others give up early."]],
  size: "Messages per second. Be careful with the word: one request with its answer passes the DRA as four messages, two in and two out. Suppliers don't all count the same way.",
  watch: ["Answers 3002 and 3004", "Entries in the binding table compared with PCRF sessions", "Watchdog failures per neighbour", "Queue length and delay"],
  sets: [["Life of a binding entry", "Shorter than the session: the evening calls of long sessions have no quality."], ["Share per server", "Equal for unequal servers: the small one falls first."], ["Copy between the two DRAs", "Broken without alarm: all is fine until one fails."]],
  ask: [["The PGW shows error 3002 from the DRA. Is the DRA guilty?", "Not necessarily. 3002 means that the message couldn't be delivered. The DRA only tells the bad news: the server is down, or no route exists. Look at which host reports the error, then at the state of the target and the route."], ["1% of calls have no quality, spread over all cells and phones. Why do you look at the DRA?", "The random pattern doesn't fit a cell or a phone. Perhaps bindings are missing on one of two DRAs, and only calls that arrive there fail. Compare failed calls by DRA. If one has nearly all of them, check the copy between the two."], ["Your customer asks: we don't need a DRA, we have only four servers. Your answer?", "Without it, each client must know each server, and Rx must find the right PCRF in another way. Count the connections today and in three years. With one PCRF pair it can work. With several, the binding alone is a good reason."]] },
{ k: "olt", g: "Fibre and WiFi nodes", t: "OLT", s: "One light for many homes, and a strict order for speaking", les: 4, now: "Unchanged. The same fibre can also connect 5G sites",
  keeps: ["Each ONT: serial number, distance, profile", "Services per home: VLAN, speed class", "Who may send, and when"],
  talks: [["PON", "ONT", "Data, and OMCI for settings"], ["Ethernet", "BNG, through switches", "All traffic of its homes"], ["Management", "OSS", "Orders, alarms, measurements"]],
  deep: [["Down: everyone gets everything", "The splitter is only glass. It copies the light to all homes, so each ONT receives the packets of its neighbours too. It keeps its own and throws the rest away. That's why downstream data should be <b>encrypted</b> for each ONT. GPON can do it, but the operator must switch it on."],
    ["Up: only one may speak", "In the other direction all homes share one fibre, so the OLT gives each ONT small time slots. ONTs with more waiting data get more (<b>DBA</b>). To make the slots fit, the OLT first measures the distance of each home. This is <b>ranging</b>."],
    ["One bad ONT, 63 angry neighbours", "A faulty ONT that sends light at the wrong time disturbs the whole port. It's called a <b>rogue ONT</b>. All homes show errors, and the guilty one may look healthy. Good OLTs can switch ONTs off one by one to find it."]],
  size: "Homes per port and busy-hour use. GPON gives about 2.5 Gbps down for the whole port. With 64 homes that is 39 Mbps each if all use it at once, but the real average in the evening is often only a few Mbps.",
  watch: ["Received light of each ONT, and its change over weeks", "Bit errors", "Use of each PON port at 9 pm", "Alarms: lost light or lost power"],
  sets: [["VLAN of the service", "Wrong: the light is green, but the router gets no address."], ["Serial number", "Doesn't match the order: the new home stays dark."], ["Upstream class", "Too low: video calls break while downloads are fine."]],
  ask: [["40 homes go offline in the same minute. Fibre cut or power cut?", "Look at the last message. An ONT that loses power can send a last cry (dying gasp). If most sent it, it's the electricity. If the light just vanished without it, think of the fibre before the splitter, or the port."], ["One street is slow each evening, and the next street isn't. What do you check?", "The use of that PON port in the evening. If it's full, find out if a few homes use most of it. Then move homes to another port, change the split, or add XGS-PON on that port and give the heaviest users new ONTs."], ["A customer asks: can my neighbour read my data?", "The neighbour's box receives your downstream light. A normal box drops foreign packets, and with encryption on, even a changed box can't read them. So check that it's on. Your upstream light doesn't normally reach the neighbour. For real secrets, the website's own encryption still matters."]] },
{ k: "ont", t: "ONT", s: "The last box: light on one side, home on the other", les: 4, now: "Unchanged. In 5G home internet, the 5G router plays this part",
  keeps: ["Its serial number", "Settings from the OLT", "Its light levels", "Often also: router, WiFi and phone settings"],
  talks: [["PON", "OLT", "Light, and OMCI"], ["Ethernet, WiFi", "Router or devices", "The home"], ["TR-069", "ACS", "Router and WiFi part, if it has one"]],
  deep: [["One box, two bosses", "The OLT manages the fibre side with <b>OMCI</b>. The ACS manages the router and WiFi side with <b>TR-069</b>. They don't know each other. So if the WiFi name is wrong, the OLT team can't help, and if the VLAN that carries TR-069 is wrong, the ACS can't even reach the box."],
    ["Count the light", "The OLT sends about +3 dBm. A 1:64 splitter takes about 20 dB, 10 km of fibre about 3.5, and the connectors 1. So −21.5 dBm arrive. A GPON ONT can usually work down to about −27. At −26 it works today, and fails when somebody bends the cable."],
    ["Waking up in steps", "A new ONT listens, says its serial number, gets a number, is measured and starts working. Each step has a state, <b>O1 to O5</b>, and O5 means in operation. If it hangs in O1, think of light. If it hangs in O3, check the serial number in the OLT first, then the light. If it reaches O5 without internet, think of settings."]],
  size: "Per home: the number and speed of the ports, and the WiFi. A 1 Gbps plan behind a 100 Mbps port is a complaint that you bought yourself.",
  watch: ["Received light, compared with the day of installation", "Restarts per week", "Speed of the home port", "Firmware version"],
  sets: [["Router or bridge mode", "Two routers in a row: games and cameras fail."], ["Firmware", "Old version with one OLT type: random drops."], ["Settings lost after a reset", "The home calls care, if the ACS can't fill them again."]],
  ask: [["A home pays for 300 Mbps and measures exactly 94. What is your first idea?", "94 is what a 100 Mbps port really gives. Look at the cable, an old switch or the port of the TV box. A weak fibre doesn't stop at such a clean number. Measure with a good cable directly at the ONT."], ["The ONT is replaced. The light is green, but there's no internet. What was forgotten?", "Green means that the OLT accepted the box. So look one step later: is the service with its VLAN on the new box, and does it have the router settings, such as the PPPoE login? Then check the order, the OLT and the inventory. All three must show the new box."], ["Light was −20 last year and is −25 now. The customer has no complaint. Do you act?", "Yes, but calmly. Something changes: a dirty connector, a bend, water. Check the neighbours. If all fell, the fault is before the splitter. A planned visit now is cheaper than an urgent one in the rain."]] },
{ k: "bng", t: "BNG", s: "The PGW of the fixed network", les: 4, now: "Can stay as it is. In a joined core, W-AGF, SMF and UPF take over its work",
  keeps: ["A session for each home", "Address pools", "Speed and quality for each session", "Address translation tables, if it does NAT"],
  talks: [["Ethernet", "OLT, through switches", "PPPoE or DHCP"], ["RADIUS", "AAA", "Login, accounting"], ["CoA", "AAA", "Change of speed, end of session"], ["IP", "Internet", "Customer traffic"]],
  deep: [["Two ways to come in", "<b>PPPoE</b>: the router logs in with a name and password, and both sides ask regularly: are you still there? <b>IPoE</b>: the router only asks for an address, and the line itself is the identity (<b>option 82</b>, added by the OLT). IPoE is simpler for customers. But the BNG needs another way to notice that a home is gone."],
    ["The queue decides how it feels", "A <b>policer</b> throws away what is above the limit. A <b>shaper</b> lets it wait a moment. The speed test may show the same number, but with the policer a video call breaks sooner. A good BNG shapes in levels: service, home, PON port."],
    ["Sharing one public address", "With NAT for many homes, each gets a block of ports. A public address has about 64,500 usable ones. With blocks of 2,000, 32 homes share it. Too small a block, and some apps fail without a clear error. In many countries you must also store who used which block, and when."]],
  size: "Sessions, throughput in the evening, and logins per second after a failure. The last number is often forgotten in tenders.",
  watch: ["Sessions compared with the AAA", "Free addresses and NAT ports", "Dropped packets per queue", "Login failures by reason"],
  sets: [["Name of the speed profile", "Different in AAA and BNG: the login works, the speed is wrong."], ["Packet size with PPPoE", "8 bytes less (1,492): some websites hang if it isn't handled."], ["Time without an answer", "Too short: a small fault ends thousands of sessions."]],
  ask: [["With PPPoE, most sites work, but a few hang at loading. Why?", "Large packets don't fit into 1,492 bytes, and the message that says so is lost on the way. Small pages work. The usual cure is that the BNG or router reduces the TCP packet size (MSS) to 1,452."], ["A BNG with 40,000 homes fails. A second one is ready. What decides how long people wait?", "Does the second one hold copies of the sessions? If yes, seconds. If no, each router must notice the loss and log in again, and then the AAA's speed decides: at 400 a second, that's 100 seconds for the logins alone."], ["Mobile and fibre teams want one policy for both. What can you do without a new core?", "Let one system decide the plan and the balance, and let it speak Gx to the PGW and RADIUS CoA to the BNG. The customer sees one plan. A joined 5G core can come later, when the BNG must be replaced anyway."]] },
{ k: "wlc", t: "WiFi controller", s: "One mind for hundreds of access points", les: 4, now: "Unchanged. N3IWF or TNGF can join WiFi to the 5G core",
  keeps: ["Its access points, with channel and power", "Connected devices and their keys", "The networks (SSID) and their rules"],
  talks: [["CAPWAP", "Access points", "Control, and data if tunnelled"], ["RADIUS", "AAA", "Login, accounting, CoA"], ["Ethernet", "Local network", "Traffic of the guests"], ["Own link", "Second controller", "Takes over when one fails"]],
  deep: [["Where does the traffic go?", "<b>Tunnelled</b>: all data goes to the controller first. Rules are in one place, but so is the bottleneck. <b>Local</b>: the access point sends data directly into the local network, and the controller only controls. For 200 small shops choose local. For one stadium with strict rules, tunnelled can be right."],
    ["The phone decides when to move", "In LTE the network orders a handover. In WiFi the <b>phone</b> decides, and some hold on to a far access point for too long. The network can only help: a list of neighbours (802.11k), a suggestion (802.11v), and a fast login at the next one (802.11r). Without the last one, a full login can cut a voice call."],
    ["Air time is the currency", "All devices on a channel take turns. A slow, far device needs much longer for the same page, and everybody waits. So you switch off the slowest rates, use many cells with low power, and keep the number of SSIDs small, because each one announces itself all the time."]],
  size: "Devices at the same time, not access points. And logins when the crowd arrives: 40,000 people in 20 minutes are 33 a second, and each EAP login needs several messages.",
  watch: ["Use of each channel", "Devices with weak signal", "Login time and failures", "Access points that lost the controller"],
  sets: [["Power too high", "The phone hears the access point, but the access point doesn't hear the phone."], ["Lowest data rate", "Too low: one far phone slows the whole hall."], ["Remembering guests by MAC", "Phones use a different MAC for each network name, and some change it after a time (iPhones on open WiFi: two weeks). Those guests must log in again."]],
  ask: [["Full WiFi bars, but nothing loads in the crowded hall. Name three possible causes.", "The channel is full. Or the power is too high, so phones hear it but their answer is lost. Or the bottleneck is behind it: no free addresses, the login portal, or the internet line. Look at channel use first, then at addresses."], ["Voice calls break when staff walk through the hospital. Data is fine. What do you check?", "The time for moving between access points. Is fast login on, and do the phones support it? Then overlap: is there a good second signal before the first one fades? Data hides half a second of silence, and voice doesn't."], ["The controller fails. What should still work?", "It depends on your design. With local traffic, connected guests can go on, and perhaps new ones if the access point can log them in itself. With tunnelled traffic, everything stops until a second controller takes over. Ask this before you buy."]] },
{ k: "epdg", t: "ePDG", s: "The safe door for calls over anybody's WiFi", les: 4, now: "N3IWF",
  keeps: ["A secure tunnel for each phone", "The matching session to the PGW", "The phone's address on the internet"],
  talks: [["SWu", "Phone", "IKEv2 and IPsec over the internet"], ["SWm", "AAA", "SIM login, permission"], ["S2b", "PGW", "Session and data"]],
  deep: [["A name made from the SIM", "The phone builds a DNS name from the operator's country and network code and asks for the address. No setting is needed. So a DNS fault stops every new WiFi calling tunnel, although the ePDG is healthy."],
    ["Two checks in one login", "The ePDG shows a <b>certificate</b>, so the phone knows that it isn't a trap. The phone proves its <b>SIM</b> with EAP-AKA, carried inside IKEv2 and decided by the AAA with the HSS. So WiFi calling needs both worlds that you know: AAA and mobile core."],
    ["Through strange routers", "The tunnel uses UDP ports <b>500</b> and <b>4500</b>. Home routers mostly let it pass. Some hotels and offices don't. And a router forgets a quiet connection after a while, so the phone sends small signs of life. If they come too rarely, incoming calls don't arrive."]],
  size: "Tunnels at the same time, new tunnels per second, and packets per second with encryption. Voice packets are small, so gigabits tell you little.",
  watch: ["Tunnel success, by reason", "SIM login time over SWm", "Sessions compared with the PGW", "Days until the certificate ends"],
  sets: [["Permission in the profile", "WiFi access not allowed: 4G is perfect, WiFi calling never starts."], ["Signs of life", "Too rare: outgoing calls work, incoming ones don't."], ["Certificate", "Expired: phones refuse every new tunnel."]],
  ask: [["WiFi calling works at home, but not in one hotel. Which two things do you suspect?", "The hotel blocks UDP 500 or 4500, or the guest hasn't finished the hotel's login page yet. The phone is fine, because it works at home. Test with another phone and another WiFi network."], ["Incoming WiFi calls fail after ten quiet minutes. Outgoing calls are fine. Why?", "The home router has forgotten the quiet connection, so packets from outside find no way in. An outgoing call opens it again. Let the phone or the ePDG send signs of life more often than the router forgets."], ["Can you promise good voice quality on WiFi calling?", "Not in the home WiFi or on the internet line, because we don't control them. We can promise our part: enough ePDG capacity, a short path and priority inside our network. The phone can also move the call to LTE when the WiFi gets weak, if both sides support it. But the phone decides when. Say this openly to the customer."]] },
{ k: "acs", t: "ACS", s: "Changes a million home routers without a visit", les: 15, now: "Still used, also for 5G home routers. TR-369 is the newer way",
  keeps: ["Each router: model, firmware, last contact", "The settings that it should have", "Jobs that wait for a router"],
  talks: [["TR-069", "Home router", "Settings, firmware, measurements"], ["API", "Care, orders, OSS", "Change WiFi name, activate, check"], ["File server", "Router", "Firmware"]],
  deep: [["The router always calls first", "In TR-069 the router opens each session with a message called <b>Inform</b>. The ACS can't push. It can only knock (<b>connection request</b>), and then the router calls. If the router is behind the operator's NAT, the knock doesn't arrive. Then your change waits for the next regular call."],
    ["Ready out of the box", "A new or reset router says: this is my first contact (<b>bootstrap</b>). The ACS recognises the serial number and sends the settings. The customer plugs in, and it works. For this, the router must know the ACS address, from the factory or from DHCP."],
    ["The most dangerous button in the company", "New firmware for 10 lakh homes: if 1% don't come back, that's 10,000 visits. So send it to test homes, then 1%, then 10%, and stop by yourself when returns are missing. Go at night, but not everywhere in the same minute."]],
  size: "Regular calls per second. 10 lakh routers once a day make 12 a second. Every 5 minutes, they make 3,300. And after a power cut, they all call at once.",
  watch: ["Routers with no contact for two days", "Failed jobs, by model", "Knocks without an answer", "Firmware versions in use"],
  sets: [["Time between regular calls", "Too short: load. Too long: changes come tomorrow."], ["Old settings on the ACS", "They overwrite what the customer changed: angry calls."], ["Password for the ACS", "The same in all routers: one leak opens all."]],
  ask: [["Care changes a WiFi password, and the customer waits until the next day. Why, and what is the cure?", "The knock doesn't reach the router, probably because of NAT, so the change waits for the daily call. Cures: a shorter time between calls, a knock that works through NAT, or TR-369, which keeps a connection open. Until then, tell care the truth about the time."], ["You must close a security hole in 10 lakh routers quickly. How fast do you go?", "Fast, but in steps. A few hundred in the first hours, then 1%, then larger groups each night if they return healthy. Meanwhile, block the attack in the network if you can. A fast mistake is worse than two more days."], ["Which question about the ACS helps you most in a WiFi complaint?", "What does the router itself see: signal of each device, channel, restarts, firmware. Then you know if the problem is the fibre, the router or the place where it stands. Compare it with the light level from the OLT before you send anyone."]] }
];

// 4G to 5G match game. Each round: [title, hint, pairs]. Pair: [4G, nearest in 5G, why]. Add new rounds at the end: progress is saved by position.
const MATCH = [
["Main nodes", "The boxes everybody talks about", [
  ["MME", "AMF", "Both sign the phone in and find it. The session work went to the SMF."],
  ["PCRF", "PCF", "Same thinking, new language: rules by HTTP in place of Diameter."],
  ["OCS", "CHF", "The CHF also does the offline charging that was separate in 4G."],
  ["HSS", "UDM", "The UDM holds the logic. The data itself is in the UDR, and the AUSF checks the login."],
  ["eNB", "gNB", "The radio station, now with flows in place of bearers towards the core."],
  ["PGW, data part", "UPF", "The UPF moves the packets. The control part of the PGW went to the SMF."]]],
["Helpers and borders", "The quiet nodes that hold it together", [
  ["DRA, routing", "SCP", "Both stand in the middle and choose the way. The SCP is optional."],
  ["DRA, session binding", "BSF", "Both answer: which policy node has this customer's session?"],
  ["Diameter edge agent (DEA)", "SEPP", "Both guard the border to partners. The SEPP protects each message much better."],
  ["SCEF", "NEF", "The front door for partners and their applications."],
  ["SPR", "UDR", "The store for policy data. The UDR also holds the subscriptions."],
  ["DNS for finding nodes", "NRF", "The NRF also knows who is alive, and gives access tokens."]]],
["Interfaces, part 1", "You know the left side by heart", [
  ["Gx", "N7", "Policy node to session node: rules and events."],
  ["Gy", "N40", "Session node to charging: quota and usage."],
  ["Sy", "N28", "Policy to charging: has a limit changed its state?"],
  ["S1-MME", "N2", "Radio to the access node, control only."],
  ["S1-U", "N3", "Radio to the data node, in GTP-U on both sides."],
  ["S6a", "N8", "Access node to subscriber data. The login challenge itself goes over N12 and N13."]]],
["Interfaces, part 2", "A little harder", [
  ["Rx", "N5", "The voice system asks for quality. Many networks keep Rx for some time."],
  ["SGi", "N6", "The way out to the internet or a company."],
  ["S10", "N14", "One access node gives a phone's context to another."],
  ["S11", "N11", "The access node asks for a session. In 5G the SMF answers, in 4G the SGW."],
  ["S8, data part", "N9", "Data between two networks when roaming. N9 is also used between UPFs at home."],
  ["Sxb", "N4", "Control part to data part, with PFCP. Only in 4G networks with split gateways."]]],
["Names and ideas", "Same idea, new name", [
  ["IMSI", "SUPI", "The permanent name. In 5G it's sealed before it goes over the air (SUCI)."],
  ["GUTI", "5G-GUTI", "The temporary name, which also tells who gave it."],
  ["APN", "DNN", "Which network do you want to reach?"],
  ["Bearer", "QoS flow", "The lane. Many flows fit into one tunnel, so a new lane is cheaper."],
  ["QCI", "5QI", "One number for the kind of quality."],
  ["Uplink TFT", "QoS rule", "The phone's own list: which packet goes into which lane."]]],
["Messages", "For people who read traces", [
  ["Attach Request", "Registration Request", "Hello, let me in. In 5G the session is a separate request."],
  ["PDN Connectivity Request", "PDU Session Establishment Request", "Give me a connection to this network."],
  ["CCR-I on Gx", "SM policy: create", "The session starts. Which rules apply?"],
  ["RAR on Gx", "SM policy: update notify", "The policy node changes the rules by itself."],
  ["CCR-U on Gy", "Charging data: update", "This much was used, please give me more."],
  ["Cancel Location", "Deregistration notification", "The phone is somewhere else now. Forget it."]]]
];

// ---------- Presales ----------
// Discovery meetings. q: [question, what it uncovers (0 problem, 1 people, 2 price, 3 pressure, 4 proof, -1 weak question), the customer's answer, why it worked or not]. need: [right, wrong, wrong].
const FIVE = [["Problem", "what really hurts, behind the request"], ["People", "who decides, who pays, who can stop it"], ["Price", "what the problem costs today, and what money there is"], ["Pressure", "the date, the rule or the old system that limits you"], ["Proof", "how everyone will see that it worked"]];
const MEET = [
{ t: "Our WiFi is bad", who: "Rohan, IT head of a hotel group", says: "Our WiFi is bad. We want new access points in all 12 hotels. Send me a price.",
  q: [
  ["What does a guest see when it goes wrong?", 0, "They see full bars, but the login page doesn't open, or the code never comes. Once they're in, it's fine.", "You asked for a scene, not for an opinion. Now you know that weak signal probably isn't the problem."],
  ["Who else has to agree before you can sign?", 1, "Our finance head, for anything above 20 lakh. And the front office manager. She gets all the complaints.", "You found the person with the money, and an ally with the pain."],
  ["What does it cost you when guests complain?", 2, "Two companies moved their conferences to another hotel. That was about 40 lakh last year.", "Now your price will be compared with 40 lakh, not with zero."],
  ["Is there a date that you must meet?", 3, "Yes. The wedding season starts in November. After that nobody may touch the hotels.", "A date like this decides what goes into step one."],
  ["How will you know in six months that it was worth it?", 4, "Fewer than five login complaints a week in each hotel. Today it's about thirty.", "This is a number that you can put into the proposal and measure."],
  ["Do you want WiFi 6 or WiFi 7?", -1, "Whatever is newest. You're the expert. Just send me both prices.", "You talked about your product before you knew the problem."],
  ["Are you unhappy with your present supplier?", -1, "They're all right. I don't want to talk about them.", "It asks the customer to speak badly about someone. That closes the door."],
  ["May I show you our cloud platform? It takes 20 minutes.", -1, "Perhaps another time. I have a meeting soon.", "A demo before the need is a lecture. You used your time and learned nothing."],
  ["Is good WiFi important for your guests?", -1, "Of course it is.", "Everyone says yes. A question with only one possible answer teaches you nothing."]],
  need: ["Guests must get online at the first try, before November", "All rooms in all hotels need a much stronger WiFi signal", "The group needs the newest WiFi standard"],
  why: "Full bars and no login point to the portal, the SMS code or the login server. New access points alone would cost a lot, and the complaints would stay.",
  next: "Offer a check of the login path in one hotel: portal, SMS, RADIUS and address pool. Fix that first, and price access points only where a measurement shows that they are needed." },
{ t: "We need a 5G core by March", who: "Nisha, CEO of a small internet provider", says: "We need our own 5G core by March. Everyone has one. What does it cost?",
  q: [
  ["What will you do in April that you can't do today?", 0, "Win the port. Their tender asks for 5G inside the terminal, and we have nothing to show.", "The word April turned a wish into a real project: one customer, one site."],
  ["Who will run it after it goes live?", 1, "We have six engineers. They know fibre and routers. Nobody has run a mobile core.", "The people decide what kind of solution can survive. Six fibre engineers can't run a core alone."],
  ["What is the port project worth to you?", 2, "About 3 crore over three years. My investor will add 1 crore, but not more.", "You have the value and the limit. A core for lakhs of users doesn't fit into this."],
  ["What must be in place before the core can be used?", 3, "Hm. The spectrum. We've asked for it, but we have no answer yet.", "This is the biggest risk in the project, and it isn't technical."],
  ["What does the port want to see at the end of the test?", 4, "Ten cranes with video, for one full shift, without a stop.", "Now you know the test that decides everything."],
  ["How many lakh subscribers do you plan for?", -1, "I don't know. Ten? Put ten in the offer.", "You put a number into her mouth. The offer would now be far too large."],
  ["Would you like SA or NSA?", -1, "Which one is cheaper?", "Too early, and in your language. She can't answer it, so she asks for the price."],
  ["Did you know that our core has 40 references?", -1, "That's nice.", "That was an advertisement with a question mark."],
  ["You surely want voice as well, don't you?", -1, "If it's included, yes.", "A leading question adds things that nobody needs, and somebody will have to pay for them."]],
  need: ["A small private 5G network that wins one port", "A national 5G core for ten lakh customers", "A cheaper way to connect homes without fibre"],
  why: "Everything points to one site and one customer. A small private network, perhaps run by you as a service, fits the money and the team.",
  next: "Write to her today: spectrum first. Then offer a small core for the port with your operation included, and a ten-crane test as the first milestone." },
{ t: "Replace our PCRF", who: "Farhan, network head of a mobile operator", says: "Our PCRF is old and slow. I want to replace it this year.",
  q: [
  ["What happened the last time it was too slow?", 0, "Marketing wanted a weekend plan. We needed four months. They were furious.", "He said slow, and you thought of milliseconds. He meant months."],
  ["Who works on a new plan before it goes live?", 1, "Marketing, IT for the CRM, my team, then testing. IT has only two people for it.", "You found the whole chain, and the narrow place in it."],
  ["What did those four months cost?", 2, "The other operator launched first. Marketing says that we lost 60,000 customers.", "Now there's a business reason, and marketing may help to pay."],
  ["What can't be changed this year?", 3, "The CRM. It's being replaced next year, and it is frozen until then.", "You learned the wall before you ran into it."],
  ["What would be a good time for a new plan?", 4, "Two weeks, from the idea to the shop.", "Two weeks against four months: that is the headline of your proposal."],
  ["How many transactions per second does it handle?", -1, "Around 2,000. It can do 6,000.", "A fair question later. Today it only shows that the box itself isn't slow, and he didn't notice."],
  ["Have you thought about moving to a PCF?", -1, "Yes, all the suppliers tell me that.", "You sound like all the others."],
  ["Your PCRF is really out of date, isn't it?", -1, "It isn't that old.", "He may call it old himself. When you do it, you criticise something that he once chose."],
  ["Shall I send you our data sheet?", -1, "Send it.", "It sounds like progress. It's the polite end of a conversation."]],
  need: ["New plans must reach the shop in two weeks", "The policy server must answer twice as fast", "All old network parts must go this year"],
  why: "He never spoke of slow answers. The four months were lost between the teams: CRM changes, settings and tests. A new PCRF alone would still need nearly four months.",
  next: "Draw the way of the last plan with him, with days on each step. Then offer plan templates and automatic tests now, and the change to a PCF together with the new CRM." },
{ t: "The login server is too small", who: "Deepa, operations head of a fibre provider", says: "Our AAA is too small. Give me a price for double the size.",
  q: [
  ["When exactly is it too small?", 0, "After a power cut. A whole town comes back at once, and then nobody gets in for an hour.", "The word when is stronger than why. On normal days the server is fine."],
  ["Who notices first when it happens?", 1, "The call centre. Then the director calls me. He promised the state government 99.9%.", "A promise to the government: this has attention at the top."],
  ["What does one such hour cost you?", 2, "Around 8,000 calls, and a penalty of 5 lakh for each hour in the government offices.", "A penalty per hour is easy to compare with your price."],
  ["What have you tried already?", 3, "We bought a bigger server in May. It didn't help. The customer database is on an old machine that we may not touch until the audit in August.", "You won't offer what has already failed, and you know which part is locked."],
  ["How fast should a town be back online?", 4, "Everyone within ten minutes. Then I can sleep.", "Ten minutes and the size of a town: from this you can calculate logins per second."],
  ["How many cores does your server have?", -1, "I'd have to ask someone. 32, I think.", "You accepted her solution, a bigger box, and started to measure it."],
  ["Do you want our standard or our premium edition?", -1, "What's the difference?", "Now you explain your price list, and she still has her problem."],
  ["Isn't it time to move to the cloud?", -1, "Our auditor would never allow that.", "Your idea, not her need. And now there's a no in the room."],
  ["You have a backup server, of course?", -1, "Of course.", "She heard a criticism and defended herself. You still don't know if it was ever tested."]],
  need: ["A whole town must be back online in ten minutes", "The login server needs twice as many cores", "The customer data must move to the cloud by August"],
  why: "The load comes in one wave. When answers are late, the BNGs ask again, and the wave grows. A bigger login server doesn't help if the database behind it is the narrow place.",
  next: "Measure one wave: logins per second, answer time of the database, repeated requests. Then slow the wave at the BNG, keep a copy of the customer data close to the AAA, and test with a whole town." },
{ t: "Unlimited WiFi for students", who: "Professor Iyer, registrar of a university", says: "We want free, unlimited WiFi for all 15,000 students. The students' union promised it.",
  q: [
  ["Why is this on your table just now?", 0, "The police came. Someone sent threats from our network, and we couldn't say who. We all use one password.", "The union was the story for the outside. This is the reason that keeps him awake."],
  ["Who else will have an opinion about this?", 1, "The hostel wardens, the data protection officer and the union. The vice-chancellor signs.", "Four groups. If you leave out one, it will speak at the last meeting."],
  ["Is there money for it already?", 2, "60 lakh from a government grant. It covers equipment, but no yearly fees.", "This changes the shape of your offer. A service with a monthly fee wouldn't fit the grant."],
  ["What must you be able to answer when the police come again?", 4, "Who had this address at this time. In one day, not in three weeks.", "A test case in his own words. You can show it in a demo."],
  ["By when does it have to work?", 3, "Before the new students arrive in July. And during exams nobody may work in the hostels.", "Two dates: the end, and a time when you can't work."],
  ["How many Mbps should each student get?", -1, "Unlimited! That's what the union said.", "You asked for a technical number from a man who has a legal problem."],
  ["Do you have a firewall?", -1, "I believe so. Ask the computer centre.", "Right question, wrong person. Take it to the computer centre."],
  ["Would you like to be the first smart campus in the state?", -1, "Is there a brochure?", "Big words bring you away from the problem."],
  ["Unlimited is impossible. May I explain why?", -1, "Then perhaps we should ask someone else.", "You may be right, but you argued before you understood."]],
  need: ["The university must know who was online, and when", "Each student needs at least 50 Mbps in the hostel", "The university wants to be known as a smart campus"],
  why: "One shared password means that nobody can be identified. The union gave the topic its name, but the visit of the police gave it a date and a budget.",
  next: "Offer personal logins with 802.1X, logs that link person, device, address and time (with NAT, also the public address and port), and clear rules for how long they're kept. Set a fair-use speed, and let the union present it." },
{ t: "We want our own core", who: "Tara, founder of a virtual operator", says: "We rent everything from our host operator. We want our own core, like the big ones.",
  q: [
  ["What did you want to do last month, and couldn't?", 0, "A plan for delivery riders: 1 GB on each working day, and no charge on days off. The host said: maybe in autumn.", "One real example is worth more than ten wishes."],
  ["Who at the host operator has to agree?", 1, "Their wholesale head. He likes us, but his network team says no to everything.", "In this project your hardest customer sits at another company."],
  ["What does the present way cost you for each customer?", 2, "42 rupees a month, and I earn 9. I have 3 crore for this, not 30.", "Now you can calculate how many customers are needed before it pays."],
  ["What does your contract with the host allow?", 3, "Our own charging and our own SIM, yes. Our own radio, never. It ends in 18 months.", "The contract draws your architecture before you do."],
  ["If this works, what is different in a year?", 4, "I launch a plan in a week, and I see usage today, not in tomorrow's file.", "Two results that you can test, and neither one is called core."],
  ["Full MVNO or light MVNO?", -1, "Which one do the big ones have?", "Right topic, wrong moment. First what she needs, then what it's called."],
  ["Did you compare suppliers already?", -1, "Yes, we're talking to three.", "Good to know, but now you're thinking about them, not about her."],
  ["Would you rather have it in the cloud?", -1, "Probably. Is it cheaper?", "Any answer to this would be a guess."],
  ["Our core can do everything. Where shall we start?", -1, "With the price, please.", "Everything is the same as nothing. The only thing left to discuss is the price."]],
  need: ["Own plans in a week, and usage in real time", "A full core with its own radio network", "A cheaper contract with another host"],
  why: "Both results come from her own charging system and control over policy. She may also need her own gateway for it. The radio stays with the host.",
  next: "Start with charging and policy. Check that the contract also allows your own policy server or gateway, and ask the host how the traffic or the charging messages will reach them. Show the riders' plan in a test. Add more parts of the core only when the numbers pay for it." }
];

// RFP desk. facts: what the product team has confirmed. c: [clause, answer (0 comply, 1 partly, 2 don't comply, 3 ask first), why, how to write it].
const REPLY = ["Comply", "Partly comply", "Don't comply", "Ask first"];
const RFP = [
{ t: "Login server for a fibre provider", who: "300,000 homes, three cities", les: 4, facts: ["RADIUS login and accounting, for PPPoE and IPoE", "Tested up to 3,000 requests a second on one pair of servers", "Speed change during a session (CoA), tested with two BNG brands", "Accounting records for 12 months in the standard edition. More needs extra storage", "No TACACS+, and it isn't planned"],
  c: [
  ["The system shall support RADIUS authentication and accounting for PPPoE and IPoE.", 0, "It's confirmed, with nothing open. Then a short, clear yes is best.", "Comply. RADIUS authentication and accounting are supported for PPPoE and IPoE. See the product description, chapter 3."],
  ["The system shall change the speed of an active session on BNGs of any brand, now or in the future.", 1, "The words <b>any brand</b> are the trap. You've tested two brands. A plain yes would promise work with equipment that you've never seen.", "Partly comply. Speed change with CoA is supported and tested with brands A and B. Other brands will be tested in the project, once their models are named."],
  ["The system shall provide TACACS+ for logins to the provider's own routers.", 2, "It doesn't exist and isn't planned. A clear no with a way out costs you a few points. A false yes can cost you the contract.", "Don't comply. TACACS+ isn't part of this product. We suggest a separate tool for router logins and can name suitable ones."],
  ["The system shall handle all customers returning after a power failure.", 3, "In which time? 300,000 homes in 30 minutes is about 170 logins a second. In 2 minutes it's 2,500, and with accounting about 5,000 requests. That is above your tested limit.", "Question to the customer: within how many minutes must all customers be back online, and how many of them can lose power at the same time?"],
  ["The standard edition shall keep accounting records for 24 months, at no extra cost.", 1, "It's possible, but not in the standard edition and not for free. Say what is included and what costs extra, or you will pay for the disks.", "Partly comply. The standard edition keeps 12 months. 24 months is possible with extra storage, shown as a separate line in the price list."]] },
{ t: "Policy control for a mobile operator", who: "50 lakh customers, 4G and 5G", les: 7, facts: ["Gx, Rx and Sy for 4G, N7 and N28 for 5G, in the release now on sale", "Lower speed after a volume limit, up to five steps", "Fixes and small updates are in the support contract. New main releases have a price", "Two sites. After the loss of a site, changes of the last minute can be missing", "Answer time in the lab: 95% within 20 ms at 5,000 requests a second"],
  c: [
  ["The system shall support the Gx interface as in 3GPP TS 29.212.", 0, "Confirmed. Name the 3GPP release, because the standard has many versions.", "Comply. Gx is supported as in TS 29.212. The release and the list of supported AVPs are in the attached interface document."],
  ["Updates and all future 3GPP releases shall be included at no extra cost.", 1, "Nobody knows what future releases contain. But the contract does include something, so say exactly what.", "Partly comply. Fixes and updates of the offered release are included in support. New main releases are offered at the price in the attached list."],
  ["No session information shall be lost when a whole site fails.", 2, "The word <b>no</b> makes it absolute, and your own fact says that a minute can be missing. Offer a number that you can prove.", "Don't comply as written. After the loss of a whole site, changes of up to the last 60 seconds can be missing. Sessions opened or changed in that minute may have to be set up again. We will show this in the acceptance test."],
  ["The system shall respond quickly, also under high load.", 3, "Quickly and high can't be tested. If you don't ask for numbers now, someone will choose them on the day of the test.", "Question to the customer: which answer time, for what share of requests, at how many requests a second, and measured at which point?"],
  ["The system shall reduce the speed after a customer has used the agreed volume.", 0, "Confirmed, up to five steps. Add who counts the volume, because that is where projects argue later.", "Comply. Up to five steps are supported. Volume is counted by the gateway or by the charging system. The choice is made in the design phase."]] },
{ t: "Private 5G for a car plant", who: "One plant, 2,000 devices at the start", les: 8, facts: ["Complete SA core with a local UPF, on three servers in the plant", "All functions run in the plant and need no outside link", "Tested up to 5,000 devices", "No voice service in the product, and no partner for it yet", "You offer only the core. The tender doesn't say who delivers the radio"],
  c: [
  ["The solution shall include a standalone 5G core with a local UPF in the plant.", 0, "This is exactly your product. Keep the answer short.", "Comply. The core and the UPF run on three servers in the plant. Production data doesn't leave the site."],
  ["Radio coverage in the plant shall be 100%.", 3, "You don't offer the radio, and the tender doesn't say who does. And 100% of what: floor, height, cars, lifts? First find out who is responsible.", "Question to the customer: is radio planning part of this lot? If so, which areas, at which height and with which signal level will be measured?"],
  ["The solution shall allow voice calls to the public phone network.", 2, "Not in the product, and no partner. Don't hope to find one after you've signed.", "Don't comply. Voice isn't part of this offer. The data network can carry the plant's existing internet phone system, if there is one."],
  ["The solution shall support 2,000 devices, growing to 8,000 in three years.", 1, "Today's number is no problem. 8,000 is above what was tested. Say both.", "Partly comply. 2,000 devices are supported now, and up to 5,000 have been tested. For 8,000 we plan an extension in year two, with a load test before it goes live."],
  ["Production shall continue when the plant's internet line is cut.", 0, "All functions are local. This is your strongest point, so give the proof as well.", "Comply. All core functions run in the plant. In the acceptance test we unplug the internet line while the devices work. Services outside the plant can't be reached during that time."]] },
{ t: "Guest WiFi for a group of malls", who: "Eight malls, 200,000 visitors a day", les: 4, facts: ["Login page with phone number and one-time code, in Hindi, English and two more languages", "Logs show which device had which address at what time, for 12 months", "Visited websites aren't recorded", "Works with controllers from three named brands", "Your promise is 99.9% for your own platform, not for lines from others"],
  c: [
  ["Visitors shall log in with a phone number and a one-time code.", 0, "Confirmed. Mention who pays for the SMS. With 200,000 visitors a day this is real money.", "Comply. The code is sent by SMS. The SMS contract and its cost are with the customer, as shown in the price list."],
  ["The system shall record all websites visited by each guest, for five years.", 2, "The product doesn't do it. And it touches privacy law, so the customer should ask for legal advice before anyone builds it.", "Don't comply. The platform records login, device, address and time for 12 months, but no websites. We suggest that the customer's legal team checks what must be kept and what may be kept."],
  ["The platform and the internet line shall each be available 99.9% of the time.", 1, "You can promise only what you control. The line belongs to someone else.", "Partly comply. 99.9% a month applies to our platform. The internet line is under the contract with its provider. We suggest two lines from two providers, and we report the availability of both."],
  ["The solution shall work with the access points that are already installed.", 3, "The tender doesn't name them. Three brands work, and the others are a risk.", "Question to the customer: please name brand, model, software version and number of access points and controllers for each mall."],
  ["The login page shall be available in Hindi and English.", 0, "Confirmed. A simple yes is allowed too. Not every line hides a trap.", "Comply. Hindi and English are included, and two more languages can be switched on."]] },
{ t: "Charging and billing for a virtual operator", who: "8 lakh customers, prepaid and postpaid", les: 12, facts: ["Online charging for data, voice and SMS", "Bill run tested: 10 lakh customers in 6 hours", "TM Forum APIs for the catalog (TMF620) and orders (TMF622). Not certified", "Moving old data is a separate project, priced after a look at the data", "Your company signs contracts only with a limit on liability"],
  c: [
  ["The system shall charge prepaid data, voice and SMS in real time.", 0, "This is the heart of your product. Say yes, and name the interfaces.", "Comply. Data, voice and SMS are charged online. The supported interfaces to the network are listed in the attached table."],
  ["The system shall be fully compliant with TM Forum Open APIs.", 1, "There are dozens of them. <b>Fully</b> would mean all. You have two, and no certificate.", "Partly comply. TMF620 and TMF622 are supported, in the versions listed in the attachment. They aren't certified. Other APIs can be added after we agree on the use case."],
  ["The bidder shall move all data from the old system at a fixed price.", 3, "How much data, how clean, how many years? A fixed price without a look at the data is a bet.", "Question to the customer: how many customers, products and years of history, in which format? May we see a sample with personal data removed? We then give a fixed price."],
  ["The bidder accepts unlimited liability for lost revenue.", 2, "This is not for you to decide. One night without charging could cost more than the whole contract. Take it to your legal team at once.", "Don't comply. Our offer contains a limit on liability, as in the attached terms. We're ready to discuss the amount."],
  ["The bill run for 8 lakh customers shall finish within 8 hours.", 0, "The test was larger and faster. Give the test as proof, with its conditions.", "Comply. In our test, 10 lakh bills took 6 hours on the offered hardware, with an average of one page for each bill. The test report is attached."]] }
];

// Sizing calculator. in: [id, label, start value, unit, hint, max (optional)]. out(v) returns [label, value, unit, formula in words, h = the number to quote (optional)].
const pc = x => x / 100, SIZE = [
{ k: "aaa", t: "Login server for homes", s: "RADIUS requests, reconnect wave, storage", in: [
  ["homes", "Homes", 300000, "", "All active customers"],
  ["on", "Online in the busy hour", 80, "%", "Always-on routers: 80 to 95", 100],
  ["int", "Usage report every", 15, "minutes", "The interim accounting interval in the BNG"],
  ["len", "Average session length", 24, "hours", "Some providers cut sessions once a day"],
  ["cut", "Homes hit by one outage", 30, "%", "The largest BNG or town", 100],
  ["back", "They must be back within", 5, "minutes", "Ask the customer. This number decides most"],
  ["mb", "Busy-hour traffic per online home", 2.5, "Mbps", "An average, not the speed of the plan"],
  ["rec", "Size of one accounting record", 500, "bytes", "Measure it when you can"],
  ["mon", "Keep records for", 12, "months", "Check the law and the contract"],
  ["head", "Headroom", 30, "%", "For growth and surprises"]],
  out: v => { const s = v.homes * pc(v.on), i = s / (v.int * 60), l = s / (v.len * 3600), c = s * pc(v.cut) / (v.back * 60), storm = c * 2 + i * (1 - pc(v.cut)), n = i + l * 3, top = Math.max(n, storm); return [
    ["Sessions online", s, "", "homes × share online"],
    ["Usage reports", i, "a second", "sessions ÷ interval in seconds"],
    ["Normal load", n, "requests a second", "usage reports + 3 for each new session (login, start, stop)"],
    ["Logins after an outage", c, "a second", "sessions × share hit ÷ time to be back, if they come evenly"],
    ["Load after an outage", storm, "requests a second", "logins × 2 (login and start) + reports of the others"],
    ["Plan the server for", top * (1 + pc(v.head)), "requests a second", "the higher of the two loads + headroom", "h"],
    ["Session licences", s * (1 + pc(v.head)), "", "sessions + headroom, if the licence counts sessions"],
    ["Internet traffic", s * v.mb / 1000 * (1 + pc(v.head)), "Gbps", "sessions × Mbps ÷ 1,000 + headroom"],
    ["Storage for records", (i + l * 2) * 86400 * v.mon * 30 * v.rec / 1e12, "TB", "reports, starts and stops a day × days × size. One copy, without indexes"]]; },
  tip: "The time to be back decides the size. Routers restart together, so the first minute can be several times higher. Repeated requests come on top: if the server answers late, the BNG asks again. If the wave is too high, ask if the BNG can let homes in more slowly." },
{ k: "core", t: "Mobile core: policy and charging", s: "Sessions, policy and quota requests, throughput", in: [
  ["subs", "Subscribers", 2000000, "", "Active SIM cards"],
  ["on", "Attached in the busy hour", 80, "%", "Phones that are on and registered", 100],
  ["ses", "Data sessions for each phone", 2, "", "Internet and voice (IMS) make 2"],
  ["st", "New sessions for each phone in the busy hour", 1, "", "Phones that switch on, lose coverage or reconnect"],
  ["ch", "Policy changes for each phone in the busy hour", 0.5, "", "New speed, new radio type, limit reached"],
  ["call", "Voice calls for each phone in the busy hour", 0.5, "", "VoLTE calls. Each one asks the policy server about four times"],
  ["gb", "Data for each subscriber", 20, "GB a month", "Take it from the operator's own report"],
  ["bh", "Share of the day in the busy hour", 8, "%", "Often 6 to 10", 100],
  ["q", "Quota chunk", 200, "MB", "Smaller chunks: more requests, less risk"],
  ["onl", "Data that is charged online", 100, "%", "Lower if part of it is charged only by records", 100],
  ["head", "Headroom", 40, "%", "For growth, and for the evening of a big match"]],
  out: v => { const a = v.subs * pc(v.on), st = a * v.st / 3600, ch = a * v.ch / 3600, g = v.subs * v.gb / 30 * pc(v.bh), p = st * 2 + ch + a * v.call * 4 / 3600, q = g * 1000 * pc(v.onl) / v.q / 3600, c = q + st * 2 * pc(v.onl), H = 1 + pc(v.head); return [
    ["Data sessions", a * v.ses, "", "subscribers × attached × sessions"],
    ["New sessions", st, "a second", "attached phones × new sessions ÷ 3,600"],
    ["Policy requests", p, "a second", "start and end of each session + changes (Gx or N7) + 4 for each voice call"],
    ["Data in the busy hour", g / 1000, "TB", "subscribers × GB a month ÷ 30 × share of the busy hour"],
    ["Quota renewals", q, "a second", "MB in the busy hour ÷ chunk ÷ 3,600"],
    ["Plan the PCRF or PCF for", p * H, "requests a second", "policy requests + headroom", "h"],
    ["Plan the OCS or CHF for", c * H, "requests a second", "quota renewals + start and end of online sessions + headroom", "h"],
    ["Plan the PGW or UPF for", g * 8 / 3600 * H, "Gbps", "GB in the busy hour × 8 ÷ 3,600 + headroom", "h"],
    ["Session licences", a * v.ses * H, "", "sessions + headroom, if the licence counts sessions"]]; },
  tip: "Quotas also expire by time, and each service can have its own, so real quota requests can be several times higher: ask for both. Charging for calls and SMS, and Sy, aren't included. One request with its answer counts as one. Some suppliers count both, so ask before you compare. For two sites, each one must be able to carry everything alone." },
{ k: "wifi", t: "WiFi for a venue", s: "Access points, internet line, addresses, logins", in: [
  ["ppl", "People at the busiest time", 8000, "", "At the same moment, not in one day"],
  ["use", "They use the WiFi", 60, "%", "Free and easy to join: higher", 100],
  ["dev", "Devices for each user", 1.2, "", "Hotels and offices: 2 to 3"],
  ["ap", "Devices for each access point", 50, "", "Take it from the supplier's planning guide"],
  ["m2", "Area", 20000, "m²", "Only where people really are"],
  ["cov", "Area for each access point", 150, "m²", "Less with thick walls. A site survey decides"],
  ["act", "Active at the same moment", 20, "%", "The others are only connected", 100],
  ["mb", "Speed for each active device", 3, "Mbps", "Video needs about 3 to 5"],
  ["turn", "New visitors during one lease", 100, "%", "Two groups during one address lease: 100"],
  ["arr", "Half of them arrive within", 30, "minutes", "For the login server and the SMS"],
  ["head", "Headroom", 20, "%", "For events and broken devices"]],
  out: v => { const d = v.ppl * pc(v.use) * v.dev, a = d / v.ap, b = v.m2 / v.cov, H = 1 + pc(v.head); return [
    ["Connected devices", d, "", "people × share × devices"],
    ["Access points by devices", Math.ceil(a), "", "devices ÷ devices for each access point"],
    ["Access points by area", Math.ceil(b), "", "area ÷ area for each access point"],
    ["Plan access points", Math.ceil(Math.max(Math.ceil(a), Math.ceil(b)) * H), "", "the higher of the two + headroom", "h"],
    ["Plan the internet line for", d * pc(v.act) * v.mb / 1000 * H, "Gbps", "devices × active × Mbps ÷ 1,000 + headroom", "h"],
    ["IP addresses", d * (1 + pc(v.turn)) * H, "", "devices, now and new during one lease, + headroom"],
    ["Logins when people arrive", d / 2 / (v.arr * 60), "a second", "half of the devices ÷ arrival time. Each login makes several RADIUS requests"]]; },
  tip: "If the area decides, you have a coverage job. If the devices decide, you have a capacity job: smaller cells and more channels. Never promise the number of access points without a site survey." }
];
const OBJ = [
["Money", "Price, discount, open source, cloud", [
  ["Finance head", "Your competitor is 30% cheaper.", "They don't know why you're more expensive. Or they know, and they want to see if you believe in your price.", "A fair point. May I ask what is included in their price? Often the second site, the move of the data and five years of support aren't. Let's put both offers next to each other over five years. If theirs is still cheaper for the same content, then the question is what an hour without service costs you. You told me 5 lakh.", ["Asked what is included before defending", "Compared five years, not only the first price", "Used the customer's own number"], "Attacking the competitor, or giving a discount in the first minute."],
  ["Purchasing manager", "Give me 20% off, and I sign today.", "It's their job to ask. They also test if your first price was honest.", "I'd like to sign today too. The price fits this content. If the budget is fixed, we can change the content: start with one site, or pay for the third module next year. Which one would hurt you least? If I simply took 20% off, you'd ask what else in my offer isn't true.", ["Stayed friendly and didn't say yes at once", "Changed content or timing in return for price", "Protected trust in the offer"], "A discount without anything in return. It teaches the customer to ask again."],
  ["IT head", "Why not open source? It's free.", "They have good engineers and don't want to depend on a supplier.", "For a lab or a small network it can be the right choice, and I'd say so. The licence is free, the work isn't. Who repairs it at 2 am, who tests each update, who proves to the auditor that it's safe? If you have three people for that, let's compare the cost honestly. If not, that work is what you'd pay us for.", ["Admitted where open source is right", "Named the work: repair, tests, proof", "Offered an honest comparison"], "Saying that open source is unsafe or not serious. Large networks use it."],
  ["CEO", "In the cloud it would be cheaper, wouldn't it?", "They've heard it from others. They want a simple answer to a question that isn't simple.", "Sometimes. The cloud is cheap when the load goes up and down, or when you start small. A core must be there day and night, and carrying the traffic out costs money too. So I'd put the test system and the reports in the cloud, and keep the traffic close to your customers. I can show you both sums on one page.", ["Said when it is true and when it isn't", "Named running time and traffic as the reasons", "Offered a mixed solution"], "A yes to please, or a no from habit."]]],
["Trust", "Size, references, honesty, failure", [
  ["CTO", "You're a small company. What if you close next year?", "They were asked this by their board. They need an answer that they can repeat.", "I'd ask that too. Three things protect you: the interfaces are standard, so another system can take our place. Your data can be exported at any time in an open format. And the source code can be placed with a neutral third party, who gives it to you if we stop. Being small also has a good side: you'll know the people who wrote it.", ["Took the worry seriously", "Named a way out: standards, export, code deposit", "Gave a sentence for the board"], "Being offended, or answering only with your company history."],
  ["Network head", "Your rival has 100 customers. You have eight.", "They're afraid to be the one who chose the unknown name.", "That's right. Ask how many of the 100 are like you: your size, fibre and mobile together. Two of our eight are, and you can call them without me in the room. And let's do a test on your own network for four weeks, with the three cases that worry you most. If one fails, you've lost four weeks, not two years.", ["Agreed with the fact", "Offered customers that are similar, and free to talk", "Offered a test with clear cases"], "Making your number larger than it is. One phone call ends it."],
  ["Tender manager", "You wrote partly comply six times. The other bidder complies with everything.", "They have a table with points, and they must explain your red fields to others.", "I know that it costs us points. Each of the six has a sentence that says what works today and what doesn't. Please ask the other bidder for a live demo of these six lines. If they can show all of them, they've earned the points. If not, you've just found your six problems before signing, and not after.", ["Stood by the honest answers", "Offered a fair test for both bidders", "Showed the use for the customer"], "Changing partly to fully on the same evening."],
  ["Operations head", "What happens when it fails at 8 pm?", "They've stood there at 8 pm before. They want to know if you have too.", "It will fail one day, so let's plan it. If one server stops, the other takes over, and customers don't notice. If a whole site stops, sessions whose gateway is in the other site continue, and the rest log in again there, new ones within a minute. We test it with you before go-live, in the evening, by switching it off. And here is the number of the engineer on duty, not of a mailbox.", ["Admitted that it can fail", "Explained what customers feel in each case", "Offered to prove it by switching it off"], "Saying that it never fails."]]],
["Timing", "Do we need it, now, from you, this fast?", [
  ["CTO", "Why do we need 5G SA now? Our customers are happy.", "They've paid for many promises about 5G. They want a reason that they can count.", "Perhaps you don't need it everywhere. SA pays when you want to sell something that NSA can't do well: a slice for a company, home internet with its own rules, or a private network. Do you have a customer for one of these? If yes, start small for that one. If no, let's prepare the core and the SIM cards, and wait. I'd rather come back in a year than sell you an empty network.", ["Allowed the answer no", "Linked SA to a product that somebody buys", "Offered a small start"], "Promising speed. It comes mostly from spectrum and radio, not from SA alone."],
  ["Network head", "Our PCRF works. Why should we change it?", "A change means nights, risk and blame. If nothing changes, nobody is blamed.", "If it does everything you need until 2030, keep it. Three questions show that: Until when is it supported? How long does a new plan take? Can it serve 5G SA sessions, or will you run two policy systems with two sets of rules? If the answers are good, I'll go home. If not, let's plan it now, while it isn't urgent. A change in a hurry is the risky one.", ["Respected a system that works", "Asked questions in place of making claims", "Explained the cost of waiting too long"], "Calling the old system old. Someone in the room chose it."],
  ["IT director", "We can build this ourselves.", "They're proud of their team, often with good reason. They want control.", "You probably can. The question is whether you want to maintain it for ten years. The first version is about a third of the work. After that come new 3GPP versions, new phones, audits, and the two people who know it leave. My suggestion: you build what makes you different, for example the plans and the app. We deliver the part that is the same for every operator, with open interfaces.", ["Respected the team", "Talked about ten years, not about version one", "Divided the work: different and common"], "Doubting that they can do it."],
  ["Project head", "Can you finish it in six weeks?", "There's a date behind it: a launch, a contract, a promise by the boss.", "What happens in six weeks? If it's the launch, then let's see what must be ready on that day. In six weeks we can have one city with two plans and a manual report. The full system takes five months, mostly for moving data and tests. I could say yes today, and in week five we'd both have a bad day. Shall we plan the first step so that it fits your date?", ["Asked what is behind the date", "Offered a smaller first step for that date", "Gave the honest time for the rest"], "Yes, and then hope."]]]
];
WORDS.push(...`RFI / RFP / RFQ|Three requests to suppliers: for information, for a full proposal, for a price only.
Compliance matrix|Table with every tender line and your answer: comply, partly, or don't comply.
Discovery|First meetings, in which you ask and listen before you offer anything.
PoC|Proof of concept. A small test with the customer's own cases and a clear end.
Scope of work|What you will do, what you won't, and what the customer must provide.
TCO|Total cost of ownership: buying, running, growing and leaving, usually over five years.
Bill of materials|List of everything in the offer: licences, servers, services.
Interim accounting|Regular usage report during a session, sent by the BNG or WiFi controller.
Escrow|Source code is kept by a neutral third party, in case the supplier stops.`.split("\n").map(l => l.split("|")));

// Ten-minute pitch. Each solution has three listeners. open: [sentence, what it does], first = right. keep: [minutes, piece, what to say], in order, 10 minutes together. drop: [piece, why not here]. hard: [question, answer].
const PITCH = [
{ t: "A town back online in ten minutes", s: "Login system for a fibre provider with 300,000 homes", facts: ["After a power cut, a town is offline for up to an hour. This happened 14 times last year. The largest town has 70,000 homes", "Each such hour: 5 lakh penalty and about 8,000 calls, at 25 rupees each. That is 7 lakh, or 98 lakh a year", "Your solution: a second login site, a copy of the customer data near the login servers, and a BNG setting that lets homes in step by step", "Result: ten minutes in place of an hour. The penalty is counted by the minute, and we assume that calls fall in the same way. So about 82 lakh a year is saved", "Price: 1.2 crore once, then 20 lakh a year", "The old customer database may not be touched before the audit in August"],
  p: [
  { who: "CEO", wants: "Reputation, risk, a date. Not the technology.",
    open: [["Fourteen times last year, a whole town had no internet for up to an hour. We can make that ten minutes.", "The problem and the result in two sentences. Now there's a reason to listen."], ["Thank you for your time. Before we start, let me introduce our company, our history, our offices and the team behind this offer.", "The first minute is the most valuable one, and you spent it on yourself."], ["Your RADIUS servers can't handle the reconnect wave.", "True, but it's a sentence for the CTO. A CEO hears only that something is wrong with a box."]],
    keep: [[1, "What happened last year", "14 times, a town without internet, a promise to the government that was broken."], [2, "What people will notice", "Ten minutes in place of an hour. Fewer angry calls."], [3, "The plan in three steps", "Slow the wave, add the second site, test with a whole town. One picture."], [2, "The risk, and how you limit it", "The old database stays as it is until the audit in August."], [2, "Money and the decision", "1.2 crore once and 20 lakh a year, paid back in about two years. You need a yes by the end of the month."]],
    drop: [["How the BNG repeats its requests", "A CEO can't use this. Keep it ready for the CTO."], ["A list of all functions", "It makes the offer look long, not good."], ["A live demo of the screens", "Four minutes for something that this listener will never open."]],
    hard: ["Can you promise me that this never happens again?", "No, a power cut can always happen, and nobody honest will promise that. What I can promise is what happens after it: a town is back in ten minutes, and we'll prove it together: we switch off one town at night, announced and agreed with the government, before you pay the last part."] },
  { who: "CTO", wants: "Will it work, what can break, how do we get out again?",
    open: [["Your server is fast enough on normal days. It fails when 70,000 homes knock at once, and we've looked at where it gets stuck.", "It shows that you understood the problem and didn't come to sell a bigger box."], ["Our platform is used by leading operators all over the world, and it has been built for the highest demands in performance, safety and comfort.", "A CTO has heard this from every supplier. It answers no question."], ["This will save you 82 lakh a year.", "Good to know, but it's the finance head's sentence. The CTO wants to know first if it works."]],
    keep: [[2, "Where the wave gets stuck", "Late answers from the database, repeated requests, and a wave that grows."], [3, "The architecture on one page", "Two sites, a copy of the data near the login servers, homes let in step by step."], [2, "What happens when a part fails", "One server, one site, the database: what customers feel in each case."], [2, "Changeover and way back", "One BNG first. The old system stays ready until the test is passed."], [1, "What you need from the team", "One engineer, access to the measurements, and one test evening."]],
    drop: [["Market growth of fibre in India", "Nice in a report. It takes time from the failure cases."], ["The penalty per minute, in detail", "One sentence is enough. This table belongs to finance."], ["Logos of your customers", "One customer to call is worth more than twenty logos."]],
    hard: ["What if the copy of the customer data is old?", "It can be a few minutes behind. For most homes nothing changes in that time. The risk is a customer who was blocked or activated a moment ago. So we send those changes at once, and compare the two sides every night. If the copy is too old, an alarm comes before a customer does."] },
  { who: "Finance head", wants: "What it costs, what it brings, what could make it dearer.",
    open: [["One hour without service costs you about 7 lakh, and you had 14 of them. That is close to one crore a year.", "A number that they can check, from their own books. Now your price has something to stand next to."], ["We're offering you a very attractive price today.", "Attractive compared with what? You talked about your price before their cost."], ["With active-active login clusters, the problem is solved.", "Three technical words, no number. You've lost the finance head in the first sentence."]],
    keep: [[2, "What it costs today", "98 lakh a year: penalties and calls. Show the sum."], [3, "Five years, both ways", "Doing it: 2.2 crore. Not doing it: about 4.1 crore that could have been saved."], [2, "What is included, and what isn't", "Two sites, copying the data, support. Not included: work at the BNG supplier. Say what it may cost."], [2, "What could change the sum", "With half as many outages it pays back after about six years. If the calls don't fall, after about three."], [1, "Payment and next step", "One part at the start, one after the test, one after three months in use."]],
    drop: [["How RADIUS works", "They'll be polite and stop listening."], ["The name of each server", "It's in the bill of materials. Nobody pays for a name."], ["Awards that your product has won", "An award doesn't change the sum."]],
    hard: ["What if we have fewer power cuts next year?", "Then it pays back later. With half as many it takes about six years, and I'd rather tell you that now. But you also promised the government 99.9%. If that contract is worth more to you than the penalties, then it's a kind of insurance, and I'd judge it like one."] }] },
{ t: "A new plan in two weeks", s: "Plans, policy and charging for a mobile operator", facts: ["A new plan takes four months, and only three days of it are work in the network. The goal is two weeks. The first plan in the new way can be ready in ten weeks", "Last year about 60,000 customers left for a plan that came three months earlier elsewhere. Each brings a margin of 50 rupees a month: 3.6 crore a year", "Your solution: ready plan templates and automatic tests now. The new policy system comes next year, together with the new CRM", "Result, carefully estimated: a third of these customers stay. That is 1.2 crore a year", "Price: 1.5 crore once, then 40 lakh a year", "The CRM is frozen until it's replaced next year"],
  p: [
  { who: "CEO", wants: "Winning against the others, and no surprises.",
    open: [["Last year a competitor launched your idea three months before you. 60,000 customers didn't wait.", "It hurts, it's true, and it has a number. Everything after it is the answer."], ["Today I'd like to show you our new policy and charging platform, with all its modules and the plans for next year.", "That's your topic, not theirs."], ["Your PCRF is outdated and should be replaced.", "It's also wrong: the four months are lost between the teams, not in the box."]],
    keep: [[1, "The launch that came too late", "One plan, one date, 60,000 customers."], [2, "Where the four months go", "A line with days on it. Most of them are waiting."], [3, "What changes in two weeks", "Templates, automatic tests, one owner for each plan."], [2, "What you don't do this year", "No change to the CRM, no new policy system. Less risk."], [2, "The decision", "Step one now: 1.5 crore once, then 40 lakh a year. The first plan with the new way in ten weeks."]],
    drop: [["The Gx and N7 interfaces", "Keep them for the network head."], ["All 40 plan templates", "Show one plan that they know. One is a story, forty are a list."], ["A comparison with three suppliers", "They want your advice, not a shopping list."]],
    hard: ["Our own people say it can't be done in two weeks. Who is right?", "Both. With today's way of working they're right. With a template, most of the work is done once, and later plans only change the numbers. A completely new kind of plan will still take longer, perhaps six weeks. Let's take the last plan and do it again together. Then nobody has to believe me."] },
  { who: "CTO", wants: "Will it work, what can break, how do we get out again?",
    open: [["We followed your last plan day by day. The network needed three days of four months.", "You did your homework, and you defend the team before you ask for a change."], ["AI will create your plans automatically.", "A big word at the start makes an engineer careful, and rightly so."], ["We can increase your policy capacity to 20,000 requests a second.", "Capacity isn't the problem, and the CTO knows it."]],
    keep: [[2, "The last plan, day by day", "Who waited for whom, and where mistakes were found late."], [3, "How templates work", "Limit, speed, price and exceptions as fields. No free text in the policy server."], [2, "Automatic tests", "Each plan runs through the same cases: limit reached, top-up, roaming, end of month."], [2, "What happens when a plan is wrong", "Start with 1,000 customers, compare, then all. One click back to the old rules, and a list of customers whose bill must be corrected."], [1, "The way to the PCF", "The fields of the templates can stay. The link to the new policy system must be built and tested again."]],
    drop: [["How many customers left", "One sentence. The CTO knows, and didn't cause it."], ["Your company's plan for the next ten years", "They're thinking about the next twelve weeks."], ["Discounts for a quick signature", "Wrong listener. It also makes the technical part look weak."]],
    hard: ["We already have templates. Nobody uses them. Why should yours be different?", "Good question, and I'd ask the people who don't use them. Usually it's one of two reasons: the template doesn't fit real plans, or using it is slower than copying an old one. So we start with your last five plans. If a template can't make at least four of them, it isn't good enough, and we change it before we build anything else."] },
  { who: "Finance head", wants: "What it costs, what it brings, what could make it dearer.",
    open: [["60,000 customers left last year for a plan that came earlier. That is 3.6 crore of margin a year.", "One number from their world, and you can explain how it was made."], ["This investment is strategic for your digital transformation, and it will make your company ready for everything that comes.", "Finance hears: there's no sum behind it."], ["Our licence model is very flexible.", "That is the answer to a question that nobody has asked yet."]],
    keep: [[2, "How the 3.6 crore were calculated", "60,000 customers, 50 rupees, 12 months. Say what is measured and what is assumed."], [3, "Five years, carefully", "Costs 3.5 crore. Brings 6 crore, if only a third of these customers stay."], [2, "How few are enough", "About 11,700 customers kept each year cover the cost."], [2, "What isn't in the price", "The new CRM, and the policy system next year. No surprise later."], [1, "Payment and next step", "Half after the first plan went live in two weeks."]],
    drop: [["How the automatic tests are built", "One line: fewer mistakes on the bill."], ["The word digital, more than once", "It doesn't belong to any row in their table."], ["All risks of the network", "Name the ones that change the sum. The rest is for the CTO."]],
    hard: ["How do you know that these customers will stay?", "I don't know it. A third is my assumption, and I've marked it as one. What I know is the point where it pays: about 11,700 customers a year, out of 60,000 who left. That is one in five. Ask your marketing head if this is realistic. If they say no, don't buy it."] }] },
{ t: "Cranes that don't stop", s: "Private 5G for a port with ten cranes", facts: ["Each of the ten cranes stands still for about 6 hours a month, because the WiFi connection drops. The port has 30 access points", "One such hour costs about 20,000 rupees: 1.44 crore a year", "Your solution: a small 5G network in the port. Its core stands in the port too, and your team runs it", "Result, to be proven in a test: 5 of the 6 hours disappear. That is 1.2 crore a year", "Price: 1 crore a year for three years, operation included. The port can leave after each year", "The radio licence isn't granted yet. Without it, no 5G signal may be sent. With it, the first crane runs after four months, or six weeks earlier if the site is measured now"],
  p: [
  { who: "CEO", wants: "Ships that leave on time, and no trouble with safety.",
    open: [["Every month your ten cranes stand still for 60 hours, only because a connection drops.", "Simple, in the language of the port, and easy to check."], ["5G is the future of every modern port, and with us you can be one of the first in the country.", "Perhaps. But nobody buys the future for a crane that stops today."], ["Our network has a latency below ten milliseconds.", "A number without a meaning for this listener."]],
    keep: [[1, "60 hours a month", "What a standing crane means: the ship waits, and the next one too."], [2, "Why the WiFi loses them", "Metal, movement, and many small cells. One picture."], [3, "What you put in place", "A network only for the port. It keeps working when the internet line is cut."], [2, "The open point: the radio licence", "Say it yourself, with the date on which you expect an answer."], [2, "The test, and the decision", "Ten cranes, four weeks. No success, no payment."]],
    drop: [["The difference between SA and NSA", "Two short names that change nothing for the port."], ["Self-driving trucks in five years", "A dream makes the real offer look small."], ["The CVs of your engineers", "In the attachment, if someone asks."]],
    hard: ["If I say yes today, when does the first crane run on it?", "About four months after we have the radio licence, and that isn't in my hands. I'll tell you the date on which we expect an answer, but I can't promise it. What we can do now without the licence: measure the site and plan the masts. That costs little, and saves us six weeks later."] },
  { who: "CTO", wants: "Will it work, what can break, how do we get out again?",
    open: [["Your WiFi isn't bad. It just wasn't made for a metal crane that moves between 30 access points.", "You respect what they built, and you explain the cause in one sentence."], ["WiFi is an old technology. Everyone moves to 5G now, and in a few years nobody will build a network like yours.", "Not true, and the person in front of you chose the WiFi."], ["We'd like to start with the commercial part.", "You're in the wrong room for that."]],
    keep: [[2, "What happens when a crane moves", "The handover between access points, and what the video does in that second."], [3, "The network in the port", "Few masts, local core and UPF, connection to the crane system."], [2, "What happens when a part fails", "Mast, server, power, internet line. Say what stops and what goes on."], [2, "Security and the border to your IT", "Own SIM cards, a firewall between, who can log in."], [1, "The test", "Ten cranes with video, four weeks, numbers agreed before."]],
    drop: [["The cost of a standing hour, in detail", "One sentence. The table is for finance."], ["History of mobile networks", "Ten minutes are too short for 2G."], ["Everything that a slice could do", "They have one job for this network. Slices don't solve it."]],
    hard: ["Why not just repair the WiFi? It would be cheaper.", "Perhaps it would, and we should check it first. Better roaming settings and a few more access points may give you half of the hours back. If that's enough, take it. What stays difficult is a fast crane between stacks of metal, with many handovers. Let's measure the WiFi on a few cranes for a month now, and the same cranes on 5G when the licence is there. Then you decide with numbers from your own port."] },
  { who: "Finance head", wants: "What it costs, what it brings, what could make it dearer.",
    open: [["Standing cranes cost you about 1.44 crore a year. We ask for 1 crore, and only if the test shows that it works.", "Cost, price and safety in two sentences. They can start to calculate."], ["The price is only 1 crore a year.", "The word only makes everyone careful. And there's nothing to compare it with."], ["You can't measure innovation in rupees.", "In this room, everything is measured in rupees."]],
    keep: [[2, "What a standing hour costs", "20,000 rupees, 10 cranes, 6 hours, 12 months. Ask if they agree with it."], [3, "Three years, side by side", "3 crore out, 3.6 crore back. Say openly that this isn't much."], [2, "What makes it better or worse", "Four hours saved in place of five: 96 lakh a year, and it no longer pays."], [2, "What is included", "Masts, core, operation, repairs. Not the radio licence, not new cameras. Give an estimate for the licence: above 20 lakh a year, the gain is gone."], [1, "How you share the risk", "No payment before the test is passed. They can leave after each year."]],
    drop: [["A picture of the core network", "Boxes and lines, without a single rupee."], ["What other ports in the world do", "Their wages and cranes are different, so their sums are too."], ["A long list of later uses", "Each one without a number makes the good number weaker."]],
    hard: ["You save me 20 lakh a year. Why should I do this at all?", "For the money alone, it's a close decision, and I won't make it look bigger. There are two things that I can't put into the sum: ships that leave on time, and a network that can also carry safety cameras, if you buy them. If those are worth nothing to you, wait. If you plan more cranes, the picture changes, because the network is already there."] }] }
];
WORDS.push(...`Payback|Time until the savings, minus the yearly costs, have paid back the price.
CAPEX / OPEX|Money spent once to buy something, and money spent every year to run it.
Business case|The sum behind a decision: cost, benefit, risk, and what happens if you do nothing.`.split("\n").map(l => l.split("|")));

// Weekly plan: 36 weeks from 4 January 2027. [title, items]. Items: "l1" lesson, "n-mme" node page, "t1" trace, "c1" customer, "m1" match round, "lab3" lab steps up to 3, or [minutes, "own task"].
// Own tasks are saved by position (plan/week-item): add new ones at the end of a week, never reorder.
const PLAN = [
["Power-on to IP address", ["l1", "n-mme", "n-hss", "t1", "t2", "lab3", [30, "Draw the 4G attach on paper from memory. Then compare it with the flow and mark what you forgot."]]],
["Lanes on the road", ["l2", "n-sgw", "n-pgw", "t6", "lab5", [30, "Write in five lines: when does a phone need a second bearer, and who decides?"]]],
["Policy and money", ["l3", "n-pcrf", "n-ocs", "t3", "t4", "t5", "c1", [30, "Think of one real policy fault from your work. Write it as a trace: what was asked, what came back, which line gave it away. Leave out customer names."], "l29", "t33"]],
["WiFi, fibre and FWA", ["l4", "n-aaa", "n-epdg", "t7", "t8", "t9", "t10", "c2", [30, "Draw one home with fibre, WiFi and mobile. Mark who checks the identity on each path."], "v1", "r4"]],
["Test: 4G without notes", ["n-dra", "n-wlc", "c3", "lab7", [60, "Exit test: explain power-on to the first data packet aloud, in five minutes, without notes. Record yourself and listen once."], [30, "Repeat the questions and flows that you missed in lessons 1 to 4."], "v4", "r1"]],
["A core made of services", ["l5", "n-nrf", "m1", "t11", "t12", "lab8", [30, "Write one paragraph for a manager: why do the nodes talk HTTP now?"], "l30", "t34"]],
["Joining a 5G network", ["l6", "n-gnb", "m5", "lab10", [30, "Draw the 5G registration beside the 4G attach. Circle three differences."]]],
["The nodes that carry you", ["l19", "n-amf", "n-upf", "m3", [120, "Lab: capture a registration in your own 5G core. Find the AMF, the AUSF and the UDM in it."], "l27", "t31"]],
["The nodes that know and decide", ["l20", "n-udm", "n-ausf", "t13", "c10", [60, "Lab: give the simulated phone a wrong key. Find the message that shows it."]]],
["PCRF becomes PCF", ["l7", "n-smf", "n-pcf", "m2", "m4", "t18", [90, "Deliverable: one page that compares Gx with N7. Use your own words and one table."], "v3", "r2"]],
["One phone, end to end", ["l21", "m6", "t14", "t17", "c8", [90, "Lab: follow one IP address from the session set-up to the first ping."], "l24", "t28"]],
["Moving and sleeping", ["l22", "n-nssf", "t16", "t19", "c9", [60, "Lab: stop the SMF, then start it again. Write down what the phone notices."], "l25", "t29"]],
["Errors and roaming", ["l23", "n-bsf", "n-sepp", "t15", "t20", "c11", [60, "Make your own card: ten cause numbers and codes, and the first thing to check for each."]]],
["Test: from 4G to 5G", ["l8", "c5", "c7", [90, "Exit test: write a migration design from 4G to 5G on two pages: order of steps, voice, way back, risks."], [30, "Defend it aloud against three questions that a CTO would ask."], "v2", "r3"]],
["Where the rupee lives", ["l9", "n-chf", [60, "Take your own mobile plan. Write its limits, prices and exceptions as rules for a charging system."], [60, "Work out the quota requests per second for 20 lakh users. Change the chunk size twice and compare."], "v6"]],
["From usage to a paid bill", ["l10", "n-tas", [60, "Follow one 10-minute call from the network to the line on the bill. Name each system."], [60, "List five places where usage can be lost, and one check for each."]]],
["From a click to a connection", ["l11", "n-pcscf", "t21", [60, "Order something online and note each status that you see. Which telecom system would send it?"], [60, "Draw the order for a new fibre line, with the step that fails most often."]]],
["The whole BSS map", ["l12", "n-scscf", "t22", [60, "Put the TM Forum API numbers that you know on your order drawing."], [60, "Explain BSS and OSS to a friend in two minutes, without short names."], "r5"]],
["Order to cash, part 1", [[120, "Deliverable: choose one real product, for example fibre with a family SIM. Write its offer, price and rules."], [60, "Draw the order: from the shop to each network system."], [60, "Repeat what you missed in lessons 9 and 10."]]],
["Order to cash, part 2", [[120, "Continue: usage, rating, bill and payment for your product. Mark each interface."], [60, "Add three failures, and who notices each one first."], [60, "Repeat what you missed in lessons 11 and 12."]]],
["Order to cash, part 3", [[90, "Finish: put the design on four pages, with one drawing and a list of open questions."], [60, "Read it as the finance director. Write down three hard questions."], [60, "Answer them, and change the design where they are right."]]],
["Voice, one more time", ["t23", "t24", [60, "Draw a VoLTE call and a WiFi call side by side. Which nodes are the same?"], [60, "Read the P-CSCF, S-CSCF and TAS pages again. Answer all nine questions aloud."], [90, "Lab: open a sample SIP call from the Wireshark website. Follow it from INVITE to BYE, and find where the codec is agreed."]]],
["Test: a new tariff", [[90, "Exit test: a product manager wants free music at night. List each system that must change, and why."], [60, "Write the test cases: five that must work and five that must fail."], [60, "Play Break it until no node is left."]]],
["Knowing the network", ["l13", "n-olt", "n-ont", "c4", "t25", [60, "Do the light calculation for a home 12 km away, with a 1:32 splitter (about 17 dB)."], "v5"]],
["Watching the network", ["l14", "n-bng", "t26", [60, "Choose ten numbers for one screen in the operations room. Say who acts on each."], [60, "Write one alarm rule that would have found a real fault earlier."]]],
["From complaint to cause", ["l15", "n-acs", "t27", [60, "Write the questions that care should ask for slow internet, in the right order."], [60, "Draw how one complaint finds its cause in fibre, router or core."]]],
["Fibre activation design", [[120, "Deliverable: fibre activation from the order to the first web page, with each system and each check."], [90, "Add what happens when the ONT is wrong, the port is full or the customer isn't at home."], [30, "Repeat what you missed in lessons 13 to 15."]]],
["Test: one failed activation", [[90, "Exit test: the customer paid, the light is green, nothing works. Follow it through BSS, OSS and network."], [90, "Finish your fibre design and explain it aloud in ten minutes."], [60, "Repeat all trace cases that you didn't solve at the first try."]]],
["One customer, many networks", ["l16", "c6", [90, "Capstone 1: describe the customer. Fibre, FWA, mobile and WiFi, one identity, one policy, one bill. Write the ten most important needs."], [30, "Write what you will not do."], "p1"]],
["Sizing and surviving", ["l17", "c12", [120, "Capstone 2: the numbers. Customers, sessions, messages per second, storage. Show each sum."], [20, "Check your capstone numbers with the sizing calculator (Practice, Presales). Explain each difference."], "p2"]],
["From a request to a proposal", ["l18", [120, "Capstone 3: draw the high-level architecture on one page. Each box has one job."], [45, "Write three decisions, each with the option that you refused, and why."], "o1", "p4"]],
["Interfaces and failure", [[120, "Capstone 4: list each interface, with owner, protocol and what happens when it fails."], [90, "Add two sites, the way back, and the order of recovery after a power cut."], [30, "Play all six match rounds without a mistake."], "p3"]],
["Security and cost", [[90, "Capstone 5: identity, borders, certificates, personal data. Who can see what?"], [90, "Cost drivers: what grows with customers, with traffic, and with nothing?"], [60, "Build or buy: choose for three systems, and give the reason."], "o2", "p5"]],
["Rollout and demo", [[120, "Capstone 6: a rollout in four steps, each with a test and a way back."], [120, "Lab: show one part of your design in your own core, for example a policy change."], "p6"]],
["The presentation", [[120, "Capstone 7: ten slides. First the problem, last the decision that you need."], [60, "Present aloud to an empty room, 15 minutes. Cut what you didn't need."], [60, "Prepare for ten hard questions."], "o3", "p7", "p8"]],
["Final test: two listeners", [[60, "Present it as if to a CTO: risk, architecture, cost."], [60, "Present it as if to a product head: customers, time, price."], [60, "Answer the baseline questions from January again and compare."], [60, "Write your next goal: which role, which gap, which date."], "p9"]]
];

// The network under and around the core: IP and transport (32-35), telco cloud (36-39), WiFi and fibre for experts (40-43)
{
// Small helpers: a star in front of a name gives it the strong colour
const nd = (x, y, s) => s[0] === "*" ? [x, y, s.slice(1), "h"] : [x, y, s], key = i => "n" + i;
const fan = (a, ...b) => ({ h: Math.max(170, 55 * b.length + 15), n: Object.fromEntries([["r", nd(65, 30 + 27.5 * (b.length - 1), a)], ...b.map((s, i) => [key(i), nd(240, 30 + 55 * i, s)])]), l: b.map((_, i) => ["r", key(i)]) });
const join = (a, ...b) => ({ h: Math.max(170, 55 * b.length + 15), n: Object.fromEntries([...b.map((s, i) => [key(i), nd(85, 30 + 55 * i, s)]), ["r", nd(270, 30 + 27.5 * (b.length - 1), a)]]), l: b.map((_, i) => [key(i), "r"]) });
const line = (n, ...t) => ({ h: 120, n: Object.fromEntries(n.map((s, i) => [key(i), nd(n.length === 2 ? 80 + 180 * i : n.length === 3 ? 52 + 118 * i : 40 + 86.6 * i, 60, s)])), l: n.slice(1).map((_, i) => t[i] ? [key(i), key(i + 1), t[i]] : [key(i), key(i + 1)]) });
const tb = (...r) => "<table>" + r.map((x, i) => "<tr>" + x.split("|").map(c => i ? `<td>${c}</td>` : `<th>${c}</th>`).join("") + "</tr>").join("") + "</table>", ul = (...r) => "<ul>" + r.map(x => `<li>${x}</li>`).join("") + "</ul>", p = x => `<p>${x}</p>`;
const part = (t, scene, pic, body, note, more) => ({ t, scene, pic, body, note, ...more });
LESSONS.push(
{ ph: 4, g: "IP and transport: the network under your core", t: "Addresses: IPv6 and CGNAT", s: "Too many phones, too few numbers", flow: "nat64", parts: [
  part("One number for many homes", "A big office has one phone number outside and 200 extensions inside. Calling out is easy for everyone. But if a stranger calls the main number, somebody must know which extension is meant.",
    line(["Phone", "*CGNAT", "Internet"], "private", "public"),
    p("IPv4 has about 4.3 billion addresses, and the free ones are gone. So customers get an inside address, and many of them share one public address.") + tb("Range|Used for", "10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16|Private, inside a home or company", "100.64.0.0/10|Between the operator and its customers, for CGNAT", "All other normal ranges|Public, must be yours or rented"),
    "Outgoing is easy with a shared address. Incoming needs a plan.", { fail: "The operator gives customers 192.168.1.x on the outside. The home router uses the same range inside, and nothing works any more. That's what 100.64.0.0/10 is for." }),
  part("Ports are the real stock", "The office has one number, but only so many lines. If one department keeps 40 lines open, others hear the busy tone, although the number is fine.",
    fan("One address", "*64,512 ports", "1,000 for each home", "64 homes"),
    p("CGNAT tells customers apart by the <b>port</b>. One public address has about 64,500 usable ports for TCP, and the same again for UDP.") + tb("Ports for each customer|Customers on one address|Addresses for 10 lakh online", "500|129|7,752", "1,000|64|15,625", "2,000|32|31,250") + p("A modern web page can open dozens of connections at once, and a home has many devices. Give a <b>block</b> at the start, and allow one or two more blocks when it's full."),
    "Count ports, not only addresses.", { fail: "The block is full. Open pages go on, new ones don't start. The customer says: half of the internet is broken.", arch: "Ask for a report of customers who reach their port limit. It shows the problem weeks before the complaints do." }),
  part("Who used it last Tuesday?", "The police have the office number and the time of a call. The office can only help if it wrote down which extension was on which line at that moment.",
    line(["Address", "Port, time", "*Customer"]),
    p("With CGNAT, an address alone doesn't lead to a person. You need three things together: <b>public address, port and exact time</b>.") + ul("A log line for each connection: precise, but huge", "A log line for each <b>port block</b>: much smaller, and usually enough", "Fixed blocks by calculation: almost no log, but less flexible") + p("The log then has to meet your AAA or PGW records: inside address and time give the customer. So all clocks must agree. What you must store, and for how long, depends on the country. India's official log format, for example, also has fields for the destination. Then block logs alone aren't enough."),
    "Address, port, time. Without the port you find 64 suspects.", { fail: "A website stores the visitor's address, but not the port. With port-block logs, you can't say who it was.", arch: "This is close to your AAA world. In a tender, connect it: CGNAT log, accounting record, customer. Many offers forget the middle step." }),
  part("IPv6: enough for everyone", "A new city gives each house its own street, not just a number. Nobody has to share, and visitors can find each door.",
    fan("IPv6", "*Phone: a /64", "Home: a /56", "No sharing"),
    p("An IPv6 address has 128 bits. You don't give single addresses to customers, you give <b>prefixes</b>:") + tb("Customer|Gets|How", "Phone|One /64 for each session|From the PGW or SMF, through a router advertisement", "Home router|Often a /56, which is 256 networks|DHCPv6 prefix delegation from the BNG", "On Gx and RADIUS|Framed-IPv6-Prefix, Delegated-IPv6-Prefix|Beside or in place of Framed-IP-Address") + p("The phone makes the second half of its address by itself and may change it. So policy and logs must look at the <b>prefix</b>. On Rx the P-CSCF sends the full address, and the PCRF must find the prefix that contains it."),
    "Identify the customer by the prefix. The last 64 bits belong to the phone.", { fail: "The P-CSCF sends the full IPv6 address, and an old PCRF compares it with the prefix, letter by letter. No match, no voice bearer." }),
  part("Living with both worlds", "A town changes from one electric plug to another. For ten years each hotel needs both sockets, or an adapter in each room.",
    fan("Phone", "Dual stack: both", "*IPv6 only + NAT64", "Old app: 464XLAT"),
    tb("Way|What the phone has|What you need", "Dual stack|IPv4 and IPv6|CGNAT for the IPv4 part", "IPv6 only|IPv6|NAT64 and DNS64 for the old internet", "464XLAT|IPv6, plus a small translator in the phone|NAT64") + p("<b>DNS64</b> invents an IPv6 address for a site that has only IPv4. The old address is hidden inside. <b>NAT64</b> takes it out again and connects.") + p("Some apps write an IPv4 address directly, without DNS. For them the phone has a translator, called <b>CLAT</b>. The whole way is 464XLAT."),
    "DNS64 makes the address, NAT64 uses it, CLAT helps old apps.", { arch: "Each gigabyte that goes over IPv6 doesn't need CGNAT. Big video and social sites already use IPv6, so turning it on often makes the next CGNAT purchase much smaller." }),
  part("What customers notice", "Because the whole office has one number, one rude caller is enough, and a shop blocks the number for all 200 people.",
    fan("Shared address", "Games, cameras", "Blocked by a site", "*Wrong city"),
    ul("<b>Incoming connections</b>: cameras at home, some games and servers don't work. Sell a public address, or use IPv6", "<b>Blocking</b>: a site sees thousands of logins from one address and asks for a captcha, or blocks it", "<b>Location</b>: the site thinks that the customer is where the CGNAT is", "<b>Quiet connections</b>: CGNAT forgets them after some minutes, and messages come late"),
    "The customer never says CGNAT. They say: my camera doesn't work outside.", { fail: "An AAA or bank server allows five logins a minute from one address. Behind CGNAT that's five for 64 homes.", arch: "Put one line into the business offer: public address, price, and who needs it. It saves long calls with care later." })
] },
{ ph: 4, t: "Routing and BGP", s: "How traffic finds its way, and its way around", flow: "bgp", parts: [
  part("The most exact sign wins", "One sign says: all of Gujarat, turn left. Another says: Surat, turn right. If you go to Surat, you follow the second one, because it's more exact.",
    fan("To 10.1.5.9", "0.0.0.0/0: way A", "10.1.0.0/16: way B", "*10.1.5.0/24: way C"),
    p("A router doesn't know the whole way. It knows the <b>next hop</b> for each group of addresses. If several entries fit, the longest prefix wins, so the most exact one.") + p("0.0.0.0/0 is the <b>default route</b>: for everything that I don't know."),
    "Longest prefix first. Only then other rules count.", { fail: "Somebody adds a /32 route for a test and forgets it. Months later the server moves, and only this one address is lost." }),
  part("Inside one company, between companies", "In your own house you know each door and the shortest way. Between cities you need contracts: who takes my letters, and at what price?",
    line(["Your core", "*Border", "Provider"], "IS-IS", "BGP"),
    tb("|Inside: OSPF, IS-IS|Between: BGP", "Question|What's the shortest way?|Which way do I want?", "Knows|Each link of its own network|Which networks are behind which neighbour", "Reacts|Within a second or so|Slower, up to minutes on the internet", "Decides by|Cost of the links|Rules, contracts, money") + p("Each operator has a number, the <b>AS</b>. A BGP message says: I can reach these addresses, and this is the list of AS numbers on the way."),
    "Inside you look for the shortest way. Outside you choose the wanted one."),
  part("Out and in are two decisions", "You decide which road you take to work. You can't decide which road your visitors take. You can only put up signs and hope that they follow them.",
    fan("Your border", "*Out: Local Pref", "In: longer AS path", "In: MED, exact routes"),
    p("BGP compares routes to the same prefix step by step. The most important steps:") + ul("<b>Local Preference</b>: the highest wins. It's your own decision, for traffic going out", "<b>AS path</b>: the shortest wins", "<b>MED</b>: the lowest wins. A hint to one neighbour with several links") + p("For traffic coming in, others decide. You can make one way look longer (prepending), or announce more exact prefixes on the other way."),
    "Going out you command. Coming in you only suggest.", { fail: "Outgoing is spread well on both links, but all downloads come in on one. For an internet provider that's the big part, and this link is full.", arch: "Ask first which direction is big. For home and mobile customers it's incoming, up to ten times more." }),
  part("A link fails: who notices?", "Two bridges cross the river. If one closes, the radio should say it at once. If drivers only find out at the broken bridge, there's a long queue.",
    line(["Core", "*Border A", "Provider 1"], "", "broken"),
    p("The failure must first be <b>seen</b>, then <b>told</b>, then a new way is used.") + tb("How it's seen|Time", "The light on the port goes out|Milliseconds", "BFD, small signs of life|Often under a second", "BGP hold timer alone|Up to 90 or 180 seconds") + p("Between two routers there's often a switch or a transport system. The far side fails, but your port stays green. Then only BFD or the timer finds it."),
    "Without BFD, a green port can hide a dead link for minutes.", { fail: "Two links at 70 percent. One fails, and the other should carry 140. The backup worked, and the customers are still slow.", arch: "Two links, each for the full load at the busy hour. And test it once a year in reality, at night, with a plan to go back." }),
  part("Routes to your customers", "A hotel tells the taxi centre: guests with room numbers 1 to 500, bring them to entrance A. If entrance A burns, somebody must change this sentence.",
    fan("10.20.0.0/16", "*PGW 1 announces", "PGW 2: silent", "Router chooses"),
    p("The PGW, UPF or BNG has a pool of customer addresses. It <b>announces</b> the pool to its router, often with BGP. So answers from the internet find the right box.") + ul("Two active boxes: each has its <b>own</b> pool", "If one dies, its route disappears. Its customers must connect again and get addresses from the other pool", "Pairs with copied sessions: the partner announces the same pool") + p("<b>Anycast</b> is the same idea for DNS: several servers announce one address, and each customer reaches the nearest."),
    "A pool lives where its route is announced.", { fail: "The new pool was added on the PGW, but the border doesn't announce it. Customers get an address, can send, and never get an answer.", arch: "For each pool, write down: who announces it, who filters it, does CGNAT know it, does the firewall know it? Four teams, one new pool." }),
  part("When the map is wrong", "Someone puts up a sign: airport, this way. It's a small village road. Within ten minutes all taxis of the city stand there.",
    fan("False route", "Leak: a mistake", "Hijack: on purpose", "*Two ways, one guard"),
    ul("<b>Route leak</b>: a customer passes on routes between two providers, and a small link gets half of the world", "<b>Hijack</b>: somebody announces your addresses. <b>RPKI</b> helps: a signed record says which AS may announce a prefix", "<b>Asymmetric ways</b>: out through firewall A, back through firewall B. B has never seen this connection and throws the answer away"),
    "Routes are only claims. Filter what you accept, and sign what is yours.", { fail: "Both internet links work, both firewalls are green, and every second connection fails.", arch: "Behind each firewall or CGNAT, traffic must come back the same way, or the two boxes must share their sessions. Draw both directions, always." })
] },
{ ph: 4, t: "MPLS, VPNs and SD-WAN", s: "A bank, 200 branches and three offers", flow: "sdwan", parts: [
  part("A label at the door", "At the airport your bag gets a label once. After that nobody opens it or asks who you are. Each belt only reads the label.",
    line(["Branch", "*PE", "P", "PE 2"], "", "label"),
    p("In <b>MPLS</b>, the first router of the operator reads the address and puts a label in front. The routers inside look only at the label.") + tb("Name|Where|Knows your customer?", "CE|At the customer|Yes, it's theirs", "PE|Edge of the operator|Yes", "P|Inside|No, only labels") + p("Newer networks use <b>segment routing</b>: the first router writes the way as a list of labels. Fewer protocols, same idea."),
    "The edge is clever, the middle is simple. That's how it grows.", { fail: "The link works for small packets only: nobody made room for the 4 bytes of each label." }),
  part("Two banks with the same addresses", "Two families live in one house, and both have a room called kitchen. No problem, as long as each family has its own front door and its own plan.",
    fan("PE router", "*Table of bank A", "Table of bank B", "Table: internet"),
    p("The PE keeps a separate routing table for each customer, a <b>VRF</b>. So two customers may both use 10.1.0.0/16.") + tb("Term|Job", "Route distinguisher (RD)|Makes equal addresses different while they travel in BGP", "Route target (RT)|Says which tables may import a route") + p("With route targets you can build: all branches see each other, or branches see only the head office, or two companies share one server."),
    "RD keeps them apart, RT decides who meets.", { fail: "A wrong route target, and customer A suddenly sees the network of customer B. No alarm comes, because everything works.", arch: "MPLS VPN separates customers, but it doesn't encrypt. A bank should know this sentence before it signs, not after." }),
  part("A long cable, or a big router?", "You can rent an empty tunnel and drive through it as you like. Or you can call a taxi company that knows the way. In both cases you arrive.",
    fan("Business link", "E-Line: a cable", "E-LAN: a switch", "*L3VPN: a router"),
    tb("Service|Feels like|Good for", "E-Line|One long cable between two places|Data centres, mobile backhaul", "E-LAN|One big switch|A few sites, own routers", "L3VPN|One big router|Many branches, little own staff") + p("Modern networks build all of these with <b>EVPN</b>: BGP carries the MAC and IP addresses, so the switches don't have to flood and guess."),
    "Layer 2: the customer routes. Layer 3: you route for them.", { fail: "200 branches in one big layer 2 network. One loop in one branch, and all 200 stand still." }),
  part("SD-WAN: clever at the edge", "A driver has two roads and a phone that shows the traffic. The doctor goes on the good road, the furniture on the cheap one. If one closes, the phone says so.",
    { h: 170, n: { b: [55, 85, "Branch", "h"], i: [170, 35, "Internet"], m: [170, 135, "MPLS or 5G"], d: [285, 85, "Data centre"] }, l: [["b", "i"], ["b", "m"], ["i", "d"], ["m", "d"]] },
    p("<b>SD-WAN</b> puts a box into each branch. It builds encrypted tunnels over any line, measures them, and chooses the way for each application.") + ul("<b>Controller</b>: one place for all rules", "<b>Zero touch</b>: the box is plugged in, calls home and gets its settings", "<b>Local exit</b>: cloud apps go straight to the internet, not first to the head office"),
    "MPLS makes the road better. SD-WAN chooses between roads.", { fail: "Both lines of the branch lie in the same cable duct. One digger, and both are gone.", arch: "SD-WAN can hide some packet loss, by sending extra or double packets. It can't add speed or shorten a long way. Ask how the second line enters the building." }),
  part("MPLS, SD-WAN, or both?", "The company bus is on time and costs the same each month. A taxi app is flexible, but in the rain nobody knows when it comes. Many companies use both.",
    fan("Each branch", "*Critical: MPLS", "Normal: internet x 2", "Small: internet + 5G"),
    tb("Question|MPLS VPN|SD-WAN on internet", "Promise for delay and loss|Yes, in the contract|Only measured, not promised", "New branch|Weeks, needs a line|Days, with any line", "Encrypted|Not by itself|Yes", "Access to cloud apps|Often through the head office|Direct", "Who is responsible|One operator|Often several") + p("Most large companies end with a mix: MPLS for a few critical places, two different internet lines for the rest, and SD-WAN over everything."),
    "Don't choose for the company. Choose for each type of branch.", { arch: "Local exit to the internet means 200 small doors in place of one. Ask who guards them: the box, a cloud security service (SASE), or nobody?" }),
  part("The bank's meeting", "A customer says: we want SD-WAN. That's like telling a doctor: I want the blue pills. First ask where it hurts.",
    fan("200 branches", "What stops if offline?", "How long may it?", "*What's there today?"),
    p("Ask before you draw:") + ul("Which applications, and where do they live: own data centre or cloud?", "What does one hour offline cost for a branch? And for a cash machine?", "Which lines exist today, and when do the contracts end?", "Who changes rules: the bank, or you as a managed service?", "Which rules does the bank have for encryption and logs?") + p("Then make three branch types, not 200 designs. Move ten branches first, and keep the old line until the new one has run for some weeks."),
    "Three types, ten pilots, one way back.", { fail: "The offer has 200 boxes and no word about the old MPLS contract. It runs for two more years, and the bank pays twice.", arch: "Tunnels cost space: the inside packet must be smaller, often around 1,400 bytes. Set the MSS on the box, or large pages hang while small ones work." })
] },
{ ph: 4, t: "From the site to the core", s: "Transport, clocks and tunnels for 4G and 5G", flow: "haul", parts: [
  part("Three parts of one road", "Milk goes from the cow to the village tank, then to the dairy, then to the shop. The first part must be fast, or the milk goes bad. The last part may take a night.",
    line(["RU", "DU", "*CU", "Core"], "front", "mid", "back"),
    tb("Part|Between|What it needs", "Fronthaul|RU and DU|Very much capacity, about 0.1 ms one way", "Midhaul|DU and CU|A few milliseconds", "Backhaul|CU or whole site and core|What the users really send") + p("In most networks DU and CU stand at the site, and you only see backhaul. Central DUs save space at the site, but they need fibre for the fronthaul."),
    "The nearer to the antenna, the stricter the road.", { fail: "The plan puts all DUs in one place, 60 km away. Light alone needs 0.3 ms for this. It can't work.", arch: "Light in fibre needs about 5 microseconds for each km. Write this number on every drawing with a distance." }),
  part("Fibre, microwave or satellite", "A letter can go by train, by motorbike or by plane. The question isn't which is best, but which one reaches this village.",
    fan("Site", "*Fibre", "Microwave", "Satellite"),
    tb("|Good|Watch", "Fibre|10 Gbps and more, low delay|Digging: time, permits, cuts", "Microwave|Ready in weeks, 1 to 10 Gbps|Clear view, and heavy rain in high bands", "Satellite, high orbit|Everywhere|About 600 ms for a round trip", "Satellite, low orbit|Everywhere it's allowed|Changing delay, shared capacity") + p("High microwave bands (<b>E-band</b>, 80 GHz) carry 10 Gbps, but only for a few kilometres. Good radios slow down in the rain rather than fail."),
    "Design for the rain, not for the test day.", { fail: "The link passes the test in January. In July, in the first heavy rain, three sites lose 5G in the evening." }),
  part("How big must the line be?", "Ten families share one car park. All of them are never home at once. But on one evening, one family has a party.",
    join("*Line for 10 sites", "All sites: average", "One site: peak"),
    p("A site has two numbers: the <b>peak</b> with one phone near the mast, and the <b>average</b> in the busy hour. The average is much lower.") + p("Common rule for a line: take the larger of these two:") + ul("The peak of one site", "The busy-hour average of all sites on this line") + p("Example with 10 sites, peak 3 Gbps, average 0.5 Gbps each: the average of all is 5 Gbps, one peak is 3. So plan 5 Gbps, plus about 15 to 25 percent for tunnels and growth. A 10 Gbps line fits well."),
    "One peak, or all averages. The larger one counts.", { fail: "Somebody adds all peaks: 30 Gbps. The offer is three times too expensive, and the competitor wins." }),
  part("Everyone needs the same clock", "Two trains use one track in turns. Each waits for its time. If one watch is wrong by a minute, both watches look fine, and the trains still meet.",
    line(["GPS", "*Grandmaster", "Site"], "", "PTP"),
    tb("Need|For|How exact", "Same speed (frequency)|All 4G and 5G|50 parts in a billion on the air", "Same time (phase)|TDD, where up and down take turns|Within 1.5 microseconds of the true time") + p("The time comes from a <b>satellite receiver</b> at the site, or over the network with <b>PTP</b>. For PTP, the routers on the way must help. If not, their waiting times spoil it."),
    "TDD needs time, not only speed. 1.5 microseconds are the budget from the source to the antenna.", { fail: "One site loses its clock and runs early. Its neighbours suffer first, because it sends while they still listen. If it runs late, it suffers itself.", arch: "Many old transport networks carry data well, but not PTP. Ask this before you promise 5G on mid-band with existing routers." }),
  part("Signs on the packets, and their size", "On the motorway there's a lane for ambulances. It only helps if the driver in the van knows that this is an ambulance, although it's packed in a box.",
    line(["5QI", "*DSCP", "Queue"]),
    p("The transport doesn't know 5QI. The gNB and UPF must write a mark on the <b>outside</b> of the tunnel: the <b>DSCP</b>. Routers put it into the right queue.") + p("Packets also get bigger on the way:") + tb("Added|Bytes", "GTP-U tunnel, IPv4 (IP 20, UDP 8, GTP 8)|36", "5G extra header with the QFI|8", "IPsec|About 50 to 80") + p("A phone packet of 1,500 bytes doesn't fit into a normal 1,500 line any more. Use larger packets on the transport (for example 1,700 or 9,000), or tell the phones to send smaller ones."),
    "Mark outside, and make room for the tunnel.", { fail: "Voice has QCI 1 in the radio, but no mark on the outside. In the busy evening it waits behind the films.", arch: "Make one table: 5QI, DSCP, queue. Radio, transport and core teams sign the same page." }),
  part("The tunnel from the mast", "The site is a small house in a field, with a lock from the shop. Whoever opens it has a cable that leads into your core.",
    line(["gNB", "*SecGW", "Core"], "IPsec", "inside"),
    p("The radio encryption ends at the site. From there to the core, <b>IPsec</b> protects the data, up to a <b>security gateway</b>.") + ul("The site shows a certificate, the gateway too", "Tunnels for control, user data and management", "Two gateways in two places, and a site that knows both") + p("If your own fibre and rooms are really closed, the standard lets you decide without it. Over rented lines or home internet, use it always."),
    "The mast is the weakest door. IPsec is its lock.", { fail: "All certificates were made on the same day, and they end on the same day. In one night, 800 sites go dark.", arch: "In each design with a SecGW, write three lines: who renews certificates, who gets the warning, and what happens when the second gateway carries all sites." })
] });
Object.assign(FLOWS, {
nat64: { t: "An IPv6 phone opens an old website", s: "The site has only IPv4. DNS64 and NAT64 build the bridge", n: ["Phone", "PGW / UPF", "DNS64", "NAT64", "Website", "Log"], st: [
  [0, 1, "Session: IPv6", "NAS", "The phone asks for an IPv6 session."],
  [1, 0, "Prefix /64", "RA", "It gets a prefix and makes the rest of the address itself."],
  [0, 2, "AAAA for the site?", "DNS", "Give me the IPv6 address of this name.", "The phone uses a foreign DNS server: it doesn't know your NAT64, and old sites don't open."],
  [2, 2, "Only IPv4 found", "in the DNS64", "The site has an A record (IPv4), but no AAAA record (IPv6)."],
  [2, 0, "Made-up AAAA", "DNS", "The NAT64 prefix, with the IPv4 address of the site hidden at the end."],
  [0, 3, "SYN over IPv6", "IPv6", "The packet goes to the made-up address. The route leads to the NAT64.", "The route to the NAT64 prefix is missing: DNS works, but nothing opens."],
  [3, 3, "Pick address, port", "in the NAT64", "A public IPv4 address and a free port for this customer.", "All ports of the block are in use: new pages don't open, old ones go on."],
  [3, 5, "Who has the block", "log", "Customer prefix, public address, port block and time.", "The clock is wrong: the log later points to the wrong customer."],
  [3, 4, "SYN over IPv4", "IPv4", "The website sees a normal IPv4 visitor."],
  [4, 3, "SYN-ACK", "IPv4", "The answer to the public address and port."],
  [3, 0, "SYN-ACK in IPv6", "IPv6", "Translated back. The phone notices nothing."] ] },
bgp: { t: "An internet link fails", s: "Two borders, two providers. What must happen in which order", n: ["Core router", "Border A", "Border B", "Provider 1", "Provider 2", "Internet"], st: [
  [3, 1, "I know all routes", "BGP", "Provider 1 announces its routes to border A."],
  [4, 2, "I know it too", "BGP", "Provider 2 announces its routes to border B."],
  [1, 0, "Use me: 200", "BGP inside", "Border A passes the routes on, with Local Preference 200."],
  [2, 0, "Or me: 100", "BGP inside", "Border B offers the same, with 100. The higher one wins, so traffic goes to A. For this, B needs the setting best external.", "Without best external, B keeps its offer back until A's route is gone: the change takes longer."],
  [0, 1, "Normal traffic", "IP", "All outgoing traffic takes border A."],
  [3, 1, "Line breaks", "fibre", "Somewhere on the way. The port on border A may stay green."],
  [1, 1, "BFD: no answer", "in border A", "The small signs of life are missing, so the link counts as dead.", "BFD isn't set up: border A waits for the BGP timer, up to three minutes."],
  [1, 0, "My routes are gone", "BGP inside", "Border A takes its routes back.", "Border A still offers a default route: the core keeps sending traffic into the hole."],
  [0, 2, "Traffic to B", "IP", "The core uses the second offer.", "Link B is too small for everything: the backup works, and all are slow."],
  [3, 5, "Not here any more", "BGP", "Provider 1 takes back your addresses, after it has noticed the failure too."],
  [5, 4, "The other way in", "BGP", "The internet now uses the way through provider 2. This can take a minute or more."],
  [4, 2, "Answers arrive", "IP", "Incoming traffic comes through border B. Now both directions work again.", "Border B has its own firewall without a copy of the sessions: old connections break."] ] },
sdwan: { t: "A new branch opens", s: "The box arrives by post. Nobody in the branch is a technician", n: ["Branch box", "Internet line", "Start server", "Controller", "Data centre", "Cloud app"], st: [
  [3, 2, "Box 4711: bank A", "before", "Serial number, customer and branch type are entered before the box is sent.", "The serial number is wrong: the box calls, and nobody knows it."],
  [0, 1, "DHCP: address?", "line 1", "Someone plugs in power and cable. The box asks for an address."],
  [1, 0, "Address, DNS", "line 1", "Now the box has internet, nothing more."],
  [0, 2, "Who am I?", "HTTPS", "The box shows its serial number and its certificate from the factory.", "The clock of the box is wrong: the certificate seems not valid yet."],
  [2, 0, "Your controller", "HTTPS", "You belong to bank A. Here is your controller."],
  [0, 3, "Secure connection", "control", "Both sides check certificates."],
  [3, 0, "Settings, rules", "control", "Branch type 2: networks, applications, ways, security."],
  [0, 4, "Tunnel, line 1", "IPsec", "Encrypted, straight to the data centre.", "UDP 500 or 4500 is closed on this line: no tunnel."],
  [0, 4, "Tunnel, line 2", "IPsec", "The same over 5G. Now there are two ways."],
  [0, 0, "Measure both", "in the box", "Delay, loss and jitter, again and again."],
  [0, 4, "Payments: line 1", "tunnel", "The rule says: under 100 ms and almost no loss. Today line 1 is the better one."],
  [0, 5, "Cloud: direct", "internet", "The office app doesn't take the way through the head office."],
  [0, 0, "Line 1 gets bad", "in the box", "Loss goes up to 4 percent. The line isn't dead, only bad."],
  [0, 4, "Payments: line 2", "tunnel", "The box moves them within seconds. The cashier notices nothing.", "Both lines use the same last cable: both are bad at the same time."],
  [0, 3, "Report", "control", "What happened, when and on which line. Good proof against the line provider."] ] },
haul: { t: "A new 5G site goes on air", s: "Before the first phone: address, tunnel, clock and settings", n: ["gNB", "Site router", "Clock", "SecGW", "Management", "AMF"], st: [
  [0, 1, "DHCP: address?", "transport", "The new gNB asks for an address on the management network."],
  [1, 0, "Address, SecGW", "transport", "Address, and where to find the security gateway.", "Wrong VLAN on the port: no answer. The team on the mast waits."],
  [0, 3, "IKE: certificate", "IPsec", "The gNB shows its operator certificate, which it got earlier with its factory one. The gateway shows its own.", "The gNB never got its operator certificate: no tunnel."],
  [3, 0, "Tunnel is up", "IPsec", "Now the site can reach the inside, and nothing before."],
  [0, 4, "Here I am", "management", "Serial number and place."],
  [4, 0, "Software, settings", "management", "Cells, neighbours, network codes, tracking area, AMF addresses."],
  [2, 0, "PTP: the time", "transport", "Sync messages from the clock, again and again.", "A router on the way doesn't support PTP: the time isn't exact enough."],
  [0, 0, "Within 1.5 µs?", "in the gNB", "A TDD cell must not send before the time is right."],
  [0, 5, "SCTP + NG Setup", "N2", "I'm this gNB, with these tracking areas and slices."],
  [5, 0, "NG Setup answer", "N2", "The AMF knows the site.", "The tracking area is unknown in the AMF: setup is refused."],
  [0, 0, "Cell on air", "radio", "Only now does the antenna send."] ] }
});
Object.assign(NEED, {
nat64: ["This is the start: without a session there's no address.", "The prefix comes only after the request.", "The phone needs an address before it can ask the DNS.", "The DNS64 looks only after the question.", "The DNS64 must first see that there's no IPv6 address.", "The phone needs the made-up address first.", "The NAT64 chooses a port only when a packet arrives.", "The block must be chosen before it can be logged.", "The NAT64 needs a public address and port first.", "The website answers only a request.", "The NAT64 must first have the answer."],
bgp: ["This is a start: a border can pass on only what it has learned.", "This is a start: border B learns its routes from its own provider.", "Border A must first have the routes from provider 1.", "Border B must first have the routes from provider 2.", "The core needs both offers before it can choose the better one.", "The story begins in normal operation.", "The link must fail before the signs of life are missing.", "Border A must notice the failure first.", "The core changes only when the better routes are gone.", "Provider 1 acts only after the failure.", "The internet looks for another way only after provider 1 has taken the routes back.", "Answers come this way only after the internet has changed it."],
sdwan: ["This is the start: the box must be known before it calls.", "The box must be entered before it's sent and plugged in.", "The line answers only a request.", "The box needs an address first.", "The start server must first know who is calling.", "The box needs the name of its controller first.", "Settings come only over the secure connection.", "The box learns the data centre from its settings.", "The box learns the second line's rules from its settings.", "There must be two tunnels before they can be compared.", "The best line is known only after measuring.", "The rule for cloud apps comes with the settings.", "A change shows only after the lines are being measured.", "The box moves traffic only after it sees the problem.", "It can report the change only after it has happened."],
haul: ["This is the start: without an address nothing works.", "The router answers only a request.", "The gNB must know the gateway's address first.", "The gateway must check the certificate first.", "Management is reachable only through the tunnel.", "Management must first know which site is calling.", "The site needs its settings to know its clock.", "The gNB can check the time only after it gets it.", "The gNB needs the AMF address from its settings.", "The AMF answers only a request.", "The cell needs the right time and a core that knows it."]
});
Object.assign(EITHER, { nat64: [[7, 8], [7, 9], [7, 10]], bgp: [[0, 1], [0, 3], [1, 2], [2, 3], [7, 9], [8, 9], [7, 10], [8, 10], [7, 11], [8, 11], [6, 9], [6, 10], [6, 11]], sdwan: [[7, 8], [7, 11], [8, 11], [9, 11], [10, 11], [11, 12], [11, 13], [11, 14]], haul: [[6, 8], [6, 9], [7, 8], [7, 9]] });
QUIZ.push([
  ["What does 100.64.0.0/10 serve for?", "Addresses between operator and customers behind CGNAT", "Public addresses for business customers", "Addresses for servers in the data centre only", "Multicast for television", "It can't collide with the private ranges in a home."],
  ["Each customer gets 1,000 ports. About how many share one public address?", "64", "1,000", "16", "254", "About 64,500 usable ports divided by 1,000."],
  ["The police ask who used a public address yesterday at 14:03. What else do you need?", "The port", "The name of the website", "The IMEI of the phone", "The size of the download", "With CGNAT many customers had this address at that moment."],
  ["What does a phone normally get for an IPv6 session?", "A /64 prefix", "One single address from the HSS", "A /24 network", "Only a port block", "It makes the second half of the address itself."],
  ["An app writes an IPv4 address directly, and the phone has only IPv6. What helps?", "The translator in the phone (CLAT)", "A bigger port block", "DNS64 alone", "A second APN for voice", "DNS64 helps only when a name is asked for."],
  ["Which step makes the CGNAT purchase smaller?", "Turning on IPv6 for customers", "Using shorter log times", "Selling more public addresses", "Making the port blocks larger", "Traffic that uses IPv6 end to end doesn't touch CGNAT."]
], [
  ["A router has routes for 10.0.0.0/8 and 10.1.5.0/24. Where does a packet for 10.1.5.9 go?", "To the /24", "To the /8", "Half to each one", "To the default route", "The longest, most exact prefix wins."],
  ["Which BGP value do you use to choose the way for outgoing traffic?", "Local Preference", "MED sent to the neighbour", "A longer own AS path", "The hold timer", "It's your own decision, and the highest value wins."],
  ["The far end is dead, but your port stays green. What finds it fastest?", "BFD", "The BGP hold timer", "SNMP every five minutes", "A call from a customer", "Small signs of life several times a second."],
  ["Customers with the new pool get an address, but no answers. What do you check first?", "If the pool is announced", "If the SIM keys are right", "If the radio is full", "If the OCS has balance", "Without a route, the internet can't send anything back."],
  ["What does RPKI prove?", "Which AS may announce a prefix", "That a website is safe", "That the link has enough capacity", "Which customer uses an address", "It stops many false announcements, mostly mistakes."],
  ["Traffic leaves through firewall A and comes back through B. What happens?", "B drops it, because it knows no session", "It gets faster on both ways", "A and B share the load well", "BGP corrects it within a second", "Bring it back the same way, or let the two share sessions."]
], [
  ["Which router in MPLS doesn't know the customers?", "P", "PE", "CE", "The one at the head office", "It only looks at labels."],
  ["Two customers both use 10.1.0.0/16. What keeps them apart on the PE?", "A VRF for each one", "A faster line", "Different VLAN colours", "A shared firewall", "Each has its own routing table."],
  ["The bank asks: is MPLS encrypted? What is right?", "No, only separated", "Yes, always with AES", "Yes, by the labels", "Only inside one city", "If it needs encryption, add it on top."],
  ["What can SD-WAN not do?", "Make a slow line carry more than it can", "Choose a way for each application", "Use 5G as a second line", "Change rules from one place", "It can repair some loss and choose the better line, but it can't add capacity."],
  ["Two internet lines, one digger, branch offline. What was forgotten?", "Different ways into the building", "A larger controller", "A longer contract", "A second VRF", "Two contracts can still use one duct."],
  ["Small pages open, large ones hang over the tunnel. What do you suspect?", "The packet size (MTU)", "The route target", "The price plan", "The DNS server", "The tunnel needs space. Set the MSS or a smaller MTU."]
], [
  ["Which part of the transport is the strictest about delay?", "Fronthaul", "Backhaul", "Midhaul", "The link to the billing system", "About 0.1 ms one way between RU and DU."],
  ["Ten sites, peak 3 Gbps and busy average 0.5 Gbps each. What do you plan for, before the extra?", "5 Gbps", "30 Gbps", "3 Gbps", "0.5 Gbps", "The larger one of: one peak, or all averages."],
  ["Why does TDD need exact time?", "Sending and receiving take turns", "The SIM checks the clock", "Billing needs the hour", "The fibre gets warm", "If one site is early, it sends while its neighbours still listen."],
  ["Who tells the transport that a tunnel packet is voice?", "gNB and UPF, with a DSCP mark outside", "The phone, with its APN", "The PCRF, directly over Gx", "The router, by listening to it", "The transport doesn't see 5QI."],
  ["How many bytes does a GTP-U tunnel over IPv4 add in 4G?", "36", "4", "8", "150", "20 for IP, 8 for UDP and 8 for GTP."],
  ["800 sites lose their tunnel in the same night. What do you check first?", "The end date of the certificates", "The weather", "The price plans", "The number of phones", "Many certificates are made on the same day."]
]);
TRACES.push(
{ g: "IP and transport", t: "One game that never starts", les: 32, say: "A new data plan uses IPv6 only. Everything works, except one old game. On the old plan the same phone plays it well.", key: 3, tr: [
  ["20:01:00.000", "PGW", "Phone", "Router advertisement", "Prefix 2001:db8:77:12::/64", "The session has an IPv6 prefix. Normal for this plan."],
  ["20:01:05.110", "Phone", "DNS64", "AAAA for news.example", "", "A normal question for a name."],
  ["20:01:05.140", "DNS64", "Phone", "AAAA answer", "64:ff9b::c633:6407", "The made-up address for an old site. NAT64 will do the rest. This part works."],
  ["20:03:12.500", "Game", "Phone", "Connect to 198.51.100.20", "Error: network is unreachable. No IPv4 on this phone, CLAT: off", ""],
  ["20:03:20.000", "Phone", "NAT64", "Data for news.example", "OK", "NAT64 is fine. The news page loads at the same moment."]],
  why: "The game connects to an IPv4 address that is written in the app. It never asks the DNS, so DNS64 can't help. The phone would need its own translator, and it's off.",
  q: ["The app uses a fixed IPv4 address", "The NAT64 has no free ports left", "The DNS64 gives a wrong address"],
  fix: "Turn on 464XLAT for this phone model through the operator settings, or give the plan dual stack until it's ready. Test the ten most used apps before each new IPv6 plan.",
  code: "Name asked: DNS64 and NAT64 are enough. Address written in the app: the phone needs CLAT." },
{ t: "Every second page", les: 33, say: "A second internet link was added at the weekend. Since then, about every second connection fails. Both links show green.", key: 2, tr: [
  ["09:15:01.000", "Customer", "Firewall A", "SYN to 203.0.113.80", "Session created", "The way out goes through firewall A. It remembers the connection."],
  ["09:15:01.020", "Firewall A", "Website", "SYN", "Sent over link 1", "Normal."],
  ["09:15:01.055", "Website", "Firewall B", "SYN-ACK", "Came in over link 2. No session found: dropped", ""],
  ["09:15:02.000", "Customer", "Firewall A", "SYN, again", "Same session", "The phone waits for an answer and tries again."],
  ["09:15:09.000", "Monitoring", "Team", "Link 1: up. Link 2: up", "Load 41% and 38%", "Both links are fine. That's why nobody finds the fault here."]],
  why: "The answer comes back over the other link. Firewall B has never seen this connection, so it throws the answer away.",
  q: ["The way back uses a firewall without the session", "The website blocks every second visitor", "The second link has too little capacity"],
  fix: "Let the two firewalls share their sessions, or make sure that each address range leaves and returns through the same side. Before the next change, draw both directions.",
  code: "SYN on one box, SYN-ACK on another: asymmetric routing. Always look at both directions." },
{ t: "Small pages yes, big pages no", les: 34, say: "The first pilot branch is on SD-WAN. Chat works and ping is fine, but the bank's main application hangs on a white page.", key: 2, also: 4, tr: [
  ["11:20:00", "Branch PC", "Data centre", "ping, 56 bytes", "Answer after 18 ms", "The way exists. But a small ping proves only small packets."],
  ["11:20:10", "Branch PC", "Data centre", "ping, 1,372 bytes, don't fragment", "Answer after 19 ms", "Still fine. 1,372 plus 28 bytes of headers make 1,400."],
  ["11:20:20", "Branch PC", "Data centre", "ping, 1,472 bytes, don't fragment", "No answer, and no message why", ""],
  ["11:21:00", "Branch PC", "Data centre", "TCP SYN", "MSS 1460", "Normal for a PC. The SD-WAN box should lower this number on the way."],
  ["11:21:00", "Data centre", "Branch PC", "Large answer, 1,500 bytes", "Sent 5 times, never confirmed", "The large answer never arrives. It shows the same fault from the other side."]],
  why: "The tunnel has room for about 1,400 bytes. Larger packets may not be cut, so they are lost, and the message that would explain it is blocked on the way.",
  q: ["Packets are too large for the tunnel", "The application server has too little memory", "The branch has the wrong DNS server"],
  fix: "Set the MSS on the SD-WAN box, for example to 1,360, and the MTU of the tunnel to 1,400. Allow the ICMP messages about size through the firewall. Add a large ping to the acceptance test of each branch.",
  code: "Small works, large hangs: test with a large ping that may not be cut." },
{ t: "The healthy site that disturbs its neighbours", les: 35, say: "Since last night, five 5G sites in one area have a bad uplink. A sixth site between them has no alarm that anyone took seriously.", key: 3, tr: [
  ["07:00:00", "Site 1 to 5", "Radio team", "Uplink noise", "15 dB higher than yesterday", "Five sites suffer. That's the result, not the reason."],
  ["07:05:00", "Site 1", "Radio team", "Clock status", "PTP locked, offset 0.2 microseconds", "This site has the right time."],
  ["07:06:00", "Site 3", "Radio team", "Clock status", "PTP locked, offset 0.3 microseconds", "This one too."],
  ["07:08:00", "Site 6", "Radio team", "Clock status", "Holdover for 9 hours, estimated offset 6.8 microseconds early", ""],
  ["07:09:00", "Site 6", "Radio team", "Traffic", "Normal", "The guilty site feels well. Its own phones follow its clock."]],
  why: "Site 6 lost its time source and has gone on with its own clock. It's now several microseconds early, far over the limit of 1.5, so it sends while the neighbours still listen.",
  q: ["Site 6 runs on its own clock and has drifted", "Sites 1 to 5 have broken receivers in the cold", "The transport line to the five sites is full"],
  fix: "Switch the TDD cells of site 6 off now, then repair the time source. Set the gNB to stop sending when holdover is too long, and make the holdover alarm a serious one.",
  code: "TDD: look for the site with a clock alarm, not for the sites with the complaints." }
);
WORDS.push(...`CGNAT|Many customers share one public IPv4 address, told apart by ports.
Port block|A group of ports given to one customer on a shared address.
NAT64 / DNS64|Pair that lets an IPv6-only phone reach IPv4-only sites.
464XLAT / CLAT|Small translator in the phone for apps that use IPv4 addresses directly.
Dual stack|Phone or line with IPv4 and IPv6 at the same time.
AS|Number of one network in BGP, for example an operator.
BGP|Protocol between networks: who can reach which addresses, and over whom.
OSPF / IS-IS|Protocols that find the shortest way inside one network.
BFD|Very fast signs of life between two routers.
RPKI|Signed record that says which AS may announce a prefix.
Anycast|Several servers announce the same address, and the nearest answers.
MPLS|Forwarding by labels in place of addresses inside an operator's network.
PE / P / CE|Edge router of the operator, inner router, router at the customer.
VRF|Separate routing table for one customer on a shared router.
EVPN|Modern way to build layer 2 and layer 3 services with BGP.
SD-WAN|Boxes in the branches that choose the best line for each application.
SASE|Security from the cloud, together with SD-WAN.
Fronthaul|Line between radio unit and DU. Very strict about delay.
PTP|Exact time over the network, needed for TDD.
Holdover|A site goes on with its own clock after losing the time source.
DSCP|Mark on an IP packet that tells routers which queue to use.
MTU / MSS|Largest packet on a line, and largest piece of data in one TCP packet.
SecGW|Gateway where the IPsec tunnels of the radio sites end.`.split("\n").map(l => l.split("|")));
LESSONS.push(
{ ph: 4, g: "Telco cloud: where a 5G core lives", t: "From a box to a container", s: "Kubernetes in telecom words", flow: "pod", parts: [
  part("Own house, flat, hotel room", "In your own house, everything belongs to you, also the empty rooms. In a flat you share the building. A hotel room is ready in minutes, and nobody asks which room you had yesterday.",
    fan("Software runs in", "A box: own house", "A VM: a flat", "*A container: a room"),
    tb("|Contains|Starts in", "Box (appliance)|Hardware and software from one supplier|Weeks, by lorry", "Virtual machine|Own operating system, software|Minutes", "Container|Only the software and its files. It shares the operating system of the server|Seconds") + p("A network function in VMs is called <b>VNF</b>, in containers <b>CNF</b>. A 5G core is usually offered as CNF today."),
    "The smaller the unit, the faster it starts, and the less it should remember.", { fail: "An old MME is packed into one giant container. It starts in 20 minutes and can't be split. It's the old box in new clothes." }),
  part("Five words are enough to begin", "A shipping company has ships, containers and a harbour master. You don't say: put my box on ship 7. You say: I need three of these, somewhere safe.",
    fan("Cluster", "Node: a server", "*Pod: smallest unit", "Deployment: how many"),
    tb("Word|Meaning|In telecom words", "Cluster|All servers together|The core site", "Node|One server|Careful: not a network node!", "Pod|One or more containers that live together, with one IP address|One working copy, for example of the SMF", "Deployment|I want three equal pods|N+1", "Namespace|A named area in the cluster|A room for each team or product") + p("The brain is the <b>control plane</b>: the API server, a scheduler that chooses servers, controllers that watch, and <b>etcd</b>, the memory of the cluster."),
    "Cluster, node, pod, deployment, namespace. With these you can follow most meetings.", { fail: "In a meeting, one person says node and means the AMF, the other means a server. Clear this up in the first five minutes." }),
  part("Tell it what, not how", "You set the air conditioner to 24 degrees. You don't switch it on and off all day. It compares, and acts.",
    line(["Wanted: 3", "*Compare", "Running: 2"]),
    p("You write the <b>wanted state</b> in a file: three SMF pods, this version, this memory. Controllers compare it with the real state all the time and close the gap.") + ul("A pod dies: a new one is started, without a ticket", "You change 3 to 5: two more start", "Somebody deletes one by hand: it comes back") + p("It's the same idea as the closed loop in OSS. TMF calls it intent."),
    "Kubernetes always asks: is it as you wished?", { fail: "A person repairs something by hand in a running pod. An hour later the pod is replaced, and the repair is gone.", arch: "The question in each review: is this in the file, or only in the system? What isn't in the file won't survive." }),
  part("How do they find each other?", "In a hotel you call reception, not room 312. The person behind the desk changes, the number doesn't.",
    line(["Client", "*Service", "3 pods"]),
    p("Pods come and go, and each new one has a new IP address. So in front of them stands a <b>Service</b>: one fixed name and address that leads to the healthy pods.") + p("In 5G there are two phone books:") + tb("Book|Knows|Asks", "Kubernetes DNS and Service|Pods inside this cluster|Is there a healthy copy?", "NRF|Network functions, also in other sites|Who can do this slice, this area, this task?") + p("They work together: the AMF learns the address of the SMF from the NRF, and behind this address a Service or load balancer chooses a pod."),
    "Kubernetes knows copies. The NRF knows abilities.", { fail: "An SMF registers its pod address in the NRF. The pod is replaced, and for minutes others call a number that no longer exists." }),
  part("Where does the memory live?", "A hotel guest who changes rooms wants to find the luggage. If it stays in the old room, moving is no fun. If it's at reception, nobody notices.",
    line(["SMF pod", "*Data store", "New pod"]),
    p("A pod can disappear at any time. If it holds the sessions only in itself, they're gone too. So good CNFs keep the state outside:") + tb("What|Where", "Sessions, contexts|A fast data store, copied to several servers (in 5G words: UDSF, or the supplier's own)", "Subscriber data|UDR, a database with fixed storage", "Settings|In files in Git, given to the pod at the start") + p("Databases use a <b>StatefulSet</b>: each pod keeps its name and its own disk."),
    "Pods may forget. The data store may not.", { fail: "The supplier says stateless, but a restart of one pod drops 50,000 sessions. The word was in the slides, not in the software.", arch: "Don't ask: is it cloud native? Ask: kill this pod while I watch. What do the customers notice?" }),
  part("Who is to blame at 3 am?", "The oven is from one shop, the gas from another, the recipe from a third. The cake is burnt. Each of them says: not me.",
    fan("5G core", "App: supplier A", "*Platform: B", "Servers: C"),
    p("With a box you had one supplier and one number to call. Now there are layers:") + ul("<b>Application</b>: the network functions", "<b>Platform</b>: Kubernetes, storage, network", "<b>Hardware</b>: servers and switches") + p("Often three contracts. So you need two things: a list of tested combinations, and one partner who takes the call and finds the layer."),
    "More freedom, more seams. Somebody must own the seams.", { fail: "The app is approved for platform version X only. The platform needs an urgent security update to Y. Nobody may do anything.", arch: "Small operator, small team: a full stack from one supplier can be right, although it's less open. Say this honestly in the options." })
] },
{ ph: 4, t: "A 5G core on Kubernetes", s: "Why telecom needs more than a web shop", flow: "scale", parts: [
  part("Easy guests and difficult guests", "Most hotel guests want a bed. One brings a grand piano, needs the ground floor and may not be moved. The hotel can do it, but not in any room.",
    fan("5G core", "Easy: PCF, NRF, UDM", "Middle: AMF, SMF", "*Hard: UPF"),
    tb("|Like a web app|Special", "PCF, UDM, AUSF, NRF, NSSF|Yes, HTTP and a database|Little", "AMF|Mostly|SCTP to thousands of gNBs", "SMF|Mostly|PFCP to the UPF, many sessions", "UPF|No|Every packet of every customer, at full speed") + p("So a design often has two kinds of servers: normal ones for control, and special ones for the UPF."),
    "Control is a web app with strict rules. The UPF is a router in a container.", { arch: "Ask for the UPF numbers with your packet size and with all features on, on this exact server. Slides often show large packets and no features." }),
  part("One cable isn't enough", "A normal flat has one door. A restaurant needs one for guests, one for deliveries and one for the bins. If all use the front door, nobody is happy.",
    fan("UPF pod", "eth0: Kubernetes", "*N3: to the sites", "N6: internet"),
    p("Normally a pod has one network card. A telecom pod needs several, on separate networks: N2, N3, N4, N6.") + ul("<b>Multus</b> gives a pod more network cards", "<b>SR-IOV</b> gives a pod a piece of the real card, past the slow software in between", "Each one lands in its own VLAN or VRF outside") + p("That's the point where the cloud team and the network team must sit at one table."),
    "Several networks for one pod: Multus. A direct way to the card: SR-IOV.", { fail: "The pod starts, all lights are green, but N3 is in the wrong VLAN. Kubernetes sees nothing: for it, only eth0 counts." }),
  part("Packets at full speed", "A cashier who also answers the phone and signs for parcels is slow. Give one person only this cash desk, everything within reach, and the queue moves.",
    fan("UPF", "*Own CPU cores", "Large memory pages", "Same side: NUMA"),
    p("10 Gbps with small packets are almost 15 million packets each second. For each one, a CPU core has only a few hundred steps. So the UPF gets:") + tb("Help|Why", "DPDK or similar|The software takes packets straight from the card, without waiting for the system", "Fixed cores (CPU pinning)|Nobody else interrupts", "Huge pages|Less searching in the memory", "NUMA|Card, memory and core on the same side of the server"),
    "Own cores, near memory, straight from the card.", { fail: "After a repair, the UPF runs on a server where the card is on the other side. Everything works, but at the busy hour it loses packets.", arch: "These cores are always at 100 percent, even at night, because the software always asks for packets. Tell the operations team, or they'll open a ticket each day." }),
  part("The gNB wants a fixed address", "The postman has walked to the same door for 20 years. If you move each week, you need a mailbox that stays.",
    line(["gNB", "*Fixed address", "AMF pods"], "SCTP"),
    p("Each gNB keeps a long connection to the AMF, with <b>SCTP</b>. It isn't a short question like in HTTP. If the pod behind it dies, the connection breaks, and the gNB must build a new one.") + ul("The AMF needs a fixed address outside the cluster", "The load balancer must know SCTP. Many don't", "Good designs separate: one part holds the connection, another does the work", "An AMF Set shares the phones: another AMF of the set can go on"),
    "HTTP asks and leaves. SCTP stays. Plan for it.", { fail: "The platform team moves pods at noon, as with any web app. 900 sites lose their connection to the AMF at once." }),
  part("Not all eggs in one basket", "Three brothers work as guards, so that one is always awake. But they all sleep in the same house, and the house has one fuse.",
    fan("3 AMF pods", "*3 servers", "2 racks or more", "2 power lines"),
    tb("Word|What you say with it", "Request|I need at least this much CPU and memory. It's kept for me", "Limit|Never more than this", "Anti-affinity|Never two of us on one server", "Zone|Spread us over racks or rooms", "Priority|If space is short, I stay and the test system goes") + p("If a pod needs more memory than its limit, its container is killed and started again. If it needs more CPU, it only gets slower. Slow is harder to see."),
    "Copies help only if they don't share the same fate.", { fail: "Three copies, one server. The scheduler prefers to spread them, but the others were full, and nobody had made it a rule.", arch: "Count the spare: if one server dies, do its pods still fit on the others? With 4 servers, each may be filled to 75 percent at most." }),
  part("Growing and shrinking", "A restaurant calls two more waiters on Diwali evening. That works. But if a waiter goes home in the middle, somebody has to take over the tables.",
    line(["Load", "*More pods", "Drain, stop"]),
    p("A rule can say: above 70 percent CPU, start another pod. Growing is easy. Shrinking is the difficult half:") + ul("New sessions go to other pods (<b>drain</b>)", "Running sessions end, or move over the common data store", "Only then does the pod stop") + p("In telecom, CPU is often the wrong signal. Better: sessions, registrations per second, waiting messages."),
    "Growing takes a minute. Shrinking takes patience.", { fail: "The rule reacts to CPU, up and down, every few minutes. Pods start and stop all evening, and each stop costs sessions.", arch: "Your licence may count sessions or pods. Ask before you turn on automatic growth, or the bill grows automatically too." })
] },
{ ph: 4, t: "Updates without an outage", s: "Rolling, canary, Git and the way back", flow: "canary", parts: [
  part("One after the other", "A school paints its classrooms. It doesn't close the school. One class moves to the spare room, the room is painted, then the next.",
    line(["Old 3", "*2 + 1", "New 3"]),
    p("A <b>rolling update</b> starts a new pod, waits until it's ready, then stops an old one. Two numbers control it:") + tb("Number|Question", "maxSurge|How many extra may run during the update?", "maxUnavailable|How many may be missing?") + p("In between, old and new work <b>side by side</b>. So both versions must understand each other and the same data."),
    "Rolling means: for some time you run two versions.", { fail: "The new version writes a new format into the session store. The old pods can't read it, and half of the customers have errors during the update." }),
  part("Alive isn't the same as ready", "The cook is in the kitchen, but the oven is still cold. If the waiter takes orders now, guests wait and leave angry.",
    fan("Kubernetes asks", "Startup: started?", "*Readiness: take work?", "Liveness: stuck?"),
    tb("Probe|If the answer is no", "Startup|Wait. The other two don't begin yet", "Readiness|Send no traffic to this pod. It isn't restarted", "Liveness|Restart it"),
    "Not ready: no guests. Not alive: restart.", { fail: "The liveness check also tests the database. The database is slow for a minute, and Kubernetes restarts all healthy pods at once. A small problem becomes a big one.", arch: "Ask what the readiness check really tests. An open port isn't enough. A PCF is ready when it reaches the UDR and is registered in the NRF." }),
  part("First a few customers", "A sweet shop has a new recipe. It doesn't change all shops overnight. One shop sells it for a week, and the owner watches the faces.",
    { h: 170, n: { u: [60, 85, "Customers"], o: [225, 35, "95%: old version"], n: [225, 135, "5%: new version", "h"] }, l: [["u", "o"], ["u", "n"]] },
    tb("Way|How|Good for", "Canary|A small part goes to the new version, then more|Most changes", "Blue and green|Two full systems, then switch|Large jumps, needs double space", "Rolling|Pod by pod|Small, safe changes") + p("In 5G, you can choose with the NRF (priority and capacity of each function), or by area, slice or test SIM. Begin with your own staff."),
    "Small group, clear numbers, fixed waiting time, then more.", { fail: "The canary runs for ten minutes at 3 am. It looks perfect, because nobody is awake. In the evening it breaks.", arch: "Write the stop rule before you start: if registrations fail for more than 0.5 percent, go back. In the night, nobody should have to discuss." }),
  part("The truth is in Git", "A family has one recipe book. If someone changes the recipe, they write it in the book with date and name. Then everybody cooks the same.",
    line(["Git", "*Check", "Cluster"]),
    ul("<b>Git</b>: all settings as files. Who changed what, when and why", "<b>Helm</b>: a package with templates and values for one product", "<b>GitOps</b>: a program in the cluster compares it with Git and brings it in line", "<b>Pipeline</b>: tests before anything goes live") + p("A change is a proposal in Git. A second person reads it. Going back means: take the old version from Git."),
    "What isn't in Git doesn't exist.", { fail: "At night somebody changes a value directly in the cluster to save the evening. In the morning GitOps sets it back, and the fault returns.", arch: "Passwords and keys don't belong in Git as plain text. Ask where they live: a vault, or encrypted files." }),
  part("The data has no way back", "You can repaint a wall. If you've thrown away the old furniture, the old photo won't help you.",
    line(["Add new", "*Use both", "Remove old"]),
    p("Software goes back in a minute. A changed database doesn't. So change it in three steps, often weeks apart:") + ul("<b>Add</b> the new field. The old software ignores it", "<b>Use both</b>: the new software writes both. Copy the old data over, and only then read the new one", "<b>Remove</b> the old one, when no old version is left") + p("Take a backup before, and try to restore it. A backup that nobody has restored is only a hope."),
    "Add, use both, remove. Never all in one night.", { fail: "The plan says: way back possible at any time. But step 3 has already deleted the old column." }),
  part("The platform also gets older", "You have a flat, and the building gets a new lift every year. You don't have to do it yourself, but you must live with it, and plan the day.",
    fan("Updates", "Kubernetes: 3 a year", "*About 14 months", "App: test each one"),
    p("Kubernetes brings about three versions a year, and each is supported for about 14 months. In telecom, ten years without a change were normal. That's over.") + ul("Updating means: empty a server (<b>drain</b>), renew it, go to the next", "A <b>disruption budget</b> says: never take more than one AMF pod away", "Platform suppliers sell longer support. Ask for how long, and at what price"),
    "A cloud core is never finished. Budget for its care.", { fail: "Three years without updates. Now it needs about nine jumps, one after the other, and each one with a full test.", arch: "Put it in the cost table: two platform updates a year, often with more than one version jump each, with test system, people and night work. Many offers leave this line out." })
] },
{ ph: 4, t: "When a server dies", s: "Minutes, majorities, two sites and safety", flow: "nodefail", parts: [
  part("Why does it take five minutes?", "A colleague doesn't come to work. First you wait ten minutes: maybe the bus. Then you call. Only then do you give the work to someone else.",
    line(["Silent", "*Not ready", "Moved"], "~ 45 s", "5 min"),
    tb("Time|What happens, with normal settings", "0 s|The server loses power", "About 40 to 50 s|The cluster marks it as not ready. No new traffic to its pods", "5 minutes more|Pods of a Deployment are given up and started elsewhere. Database pods (StatefulSet) wait until the server is back or somebody removes it from the cluster") + p("For a web shop that's fine. For a core it isn't. So you don't wait for new pods: enough <b>copies already run</b> on other servers, and a load balancer or the partner notices in a second or two."),
    "Self healing repairs the reserve. It doesn't save the call.", { fail: "The offer says: self healing, so one copy is enough. The first broken server means almost six minutes without an SMF.", arch: "Ask two questions: when does traffic leave the dead pod, and when is the reserve complete again? They have very different answers." }),
  part("The majority decides", "Three friends keep the key together. Two must agree to open. If two are ill, the third stands in front of a closed door, although the key works.",
    fan("etcd: 3 copies", "1 lost: goes on", "*2 lost: stands still", "Rule: over half"),
    p("The memory of the cluster, <b>etcd</b>, and many databases need more than half of their copies:") + tb("Copies|May lose", "2|0", "3|1", "5|2") + p("Without a majority, the cluster can't change anything. Pods that run normally go on running, but no pod is replaced or moved. Only a crashed container is restarted on its own server."),
    "Odd numbers: 3 or 5. And two rooms can never make a safe majority alone.", { fail: "Two rooms, with 2 copies here and 1 there. The larger room burns, and the smaller one can't decide.", arch: "For a real majority you need a third place. It can be small, only for the vote, but it must have its own power and its own line." }),
  part("One big cluster, or two?", "Two shops under one roof share the cash desk, and one fire. Two shops in two streets need two cash desks, but one fire doesn't close both.",
    { h: 170, n: { g: [60, 85, "gNBs"], a: [230, 35, "Site A: own cluster", "h"], b: [230, 135, "Site B: own cluster"] }, l: [["g", "a"], ["g", "b"]] },
    p("For two sites, the usual answer in telecom is: <b>two independent clusters</b>. A wrong setting or a bad update then hits only one.") + ul("Each site can carry the full load", "The 5G functions share the work: AMF Set or pool, NRF, UDR copies", "Update site A first, wait some days, then site B") + p("Session data can be copied between sites. It costs a line with low delay, and careful tests."),
    "The core's own redundancy goes between sites. Kubernetes works inside one.", { fail: "One cluster over two sites. An administrator deletes a namespace by mistake, and both sites are empty in the same second." }),
  part("Watching a thing that moves", "In a hotel you don't watch room 312. You watch: do the guests get their breakfast, how long do they wait, how many complain?",
    fan("Watch", "*Success rate", "Delay", "How full?"),
    tb("Kind|Answers|Often used", "Metrics|How much, how fast?|Prometheus, Grafana", "Logs|What exactly happened?|A central log store", "Traces|Which way did one request take?|OpenTelemetry") + p("Don't wake anyone because one pod restarted. Wake them when registrations fail. Alarm on what customers feel, and use the rest to find the cause."),
    "Alarm on the service. Look at the pods later.", { fail: "The pod is replaced, and its logs are gone with it. The only witness has left. Send logs out at once.", arch: "Old OSS systems expect fixed names and SNMP. Plan how pods that live for a day appear in inventory and alarms: show the service, not the pod." }),
  part("Doors in the cloud", "A shared building has a porter, keys for each floor and a list of who may enter. If everyone has the master key, the porter is only decoration.",
    fan("Cluster", "Who may do what", "*Who may talk", "Which software"),
    tb("Lock|What it does", "RBAC|Each person and program gets only the rights that it needs", "Network policy|The PCF may talk to the UDR, the test pod may not", "Signed images|Only tested software from your own store starts", "No root|It's much harder for a broken pod to take over the server", "Secrets|Keys come from a vault and are changed regularly") + p("In 5G, the functions also use TLS and tokens between them. Both layers are needed."),
    "By default, every pod can talk to every pod. Change that first.", { fail: "The control panel of the cluster can be reached from the office network, with one shared password." }),
  part("Own room, or public cloud?", "You can buy a kitchen, rent one, or order food. A wedding, a small family and a hospital choose differently, and all are right.",
    fan("Where?", "Own data centre", "*Edge at customer", "Public cloud"),
    tb("Part|Often good in", "UPF|Near the users: own site or at the customer", "AMF, SMF, PCF|Own data centre. Public cloud is possible, with two regions and good lines", "Test system|Public cloud, switched off at night", "Data analysis, portals|Public cloud, if the law allows the data there") + p("Ask in this order: What does the law say about the data? What happens if the line to the cloud is cut? Who is on duty at night? Only then the price."),
    "Law, line, people, price. In this order.", { fail: "The price of the cloud servers looked good. Nobody counted the traffic that leaves the cloud, and for a UPF that's all of it.", arch: "For a private 5G network in a factory: UPF, AMF, SMF and the subscriber data (UDM, AUSF) on site, so that work goes on when the internet is down. Management can be elsewhere." })
] });
Object.assign(FLOWS, {
pod: { t: "A new PCF pod starts", s: "From one line in Git to the first policy request", n: ["Git", "API server", "Scheduler", "Server", "PCF pod", "NRF", "SMF"], st: [
  [0, 1, "PCF: 3, not 2", "GitOps", "The new wish arrives in the cluster."],
  [1, 1, "One is missing", "in the cluster", "The controller compares: wanted 3, running 2. It creates a new pod entry."],
  [1, 2, "Pod without server", "in the cluster", "The scheduler sees a pod that has no server yet."],
  [2, 1, "Take server 4", "in the cluster", "Enough CPU and memory, and no other PCF there.", "No server has enough space: the pod stays in the state Pending."],
  [1, 3, "This one is yours", "kubelet", "The agent on server 4 sees its new pod."],
  [3, 3, "Load the image", "from the store", "The software package comes from your own store.", "Wrong name or no access: ImagePullBackOff."],
  [3, 4, "Start", "on the server", "The container starts with its settings and keys.", "A setting is missing: it starts, fails and starts again. That's CrashLoopBackOff."],
  [3, 4, "Ready?", "readiness", "The agent asks again and again. At first the answer is no: the PCF is still loading."],
  [4, 5, "Register me", "Nnrf", "The PCF tells the NRF what it can do."],
  [4, 3, "Yes, ready", "readiness", "Now the Service may send traffic to it."],
  [6, 5, "Who is a PCF?", "Nnrf", "An SMF looks for a PCF for this slice and network."],
  [5, 6, "This address", "Nnrf", "The address of the PCF service. Behind it are now three pods."],
  [6, 4, "Policy please", "N7", "The new pod gets its first request.", "The pod was called ready too early: the first requests fail."] ] },
scale: { t: "A festival evening: one more SMF pod", s: "Growing is easy, shrinking needs patience", n: ["Phones", "AMF", "SMF service", "Old pods", "New pod", "Data store", "Kubernetes"], st: [
  [0, 1, "Many want sessions", "N1", "It's 8 pm, and everyone sends pictures."],
  [1, 2, "Create sessions", "N11", "The AMF sends the requests to the address of the SMF service."],
  [2, 3, "Share the work", "in the cluster", "A proxy that understands HTTP/2 spreads the requests. A simple Service spreads only connections."],
  [3, 6, "We're at 80%", "metrics", "Sessions per second are over the limit in the rule.", "The rule looks only at CPU: the queue grows, and nothing happens."],
  [6, 4, "Start", "in the cluster", "A new pod on a server with free space.", "The licence allows only the old number of pods."],
  [4, 5, "Load what's needed", "in the cluster", "The new pod connects to the common store with all sessions."],
  [4, 6, "Ready", "readiness", "Only now does it get work."],
  [2, 4, "New sessions", "in the cluster", "It takes its share. The others can breathe.", "Only a simple Service: the old connections stay with the old pods, and the new pod has nothing to do."],
  [6, 6, "Quiet for an hour", "in the cluster", "11 pm. The rule waits, so that it doesn't jump up and down."],
  [6, 4, "Take no new ones", "drain", "The pod leaves the service, but goes on working."],
  [4, 5, "Everything saved", "in the cluster", "The last changes of its sessions are in the store.", "Sessions live only in the pod: when it stops, they're gone."],
  [6, 4, "Stop", "in the cluster", "After a waiting time, the pod ends."],
  [2, 3, "Old sessions too", "in the cluster", "The next message for these sessions goes to another pod. It reads them from the store."] ] },
canary: { t: "A new PCF version, 5 percent first", s: "With a stop rule that was written before", n: ["Engineer", "Git", "Pipeline", "Cluster", "Old PCF", "New PCF", "Monitoring"], st: [
  [0, 1, "Version 8, for 5%", "change", "The change is a proposal in Git. A second person reads it."],
  [1, 2, "Test it", "pipeline", "The pipeline begins by itself."],
  [2, 2, "200 test calls", "test system", "Registration, session, quota, voice, slow-down.", "The test system has other settings than the real one: the tests are green and prove little."],
  [2, 3, "Go", "GitOps", "Only a tested version may enter."],
  [3, 5, "Start beside", "in the cluster", "The new version runs beside the old one. Nobody is moved yet."],
  [5, 3, "Ready", "readiness", "Connected to the data store and registered."],
  [3, 5, "5% of new sessions", "N7", "A small group. Staff SIMs first is even better.", "The new version writes data that the old one can't read."],
  [5, 6, "My numbers", "metrics", "Success, delay and errors of the new version, separate from the old one."],
  [6, 6, "Compare for a day", "in monitoring", "Including the evening. The stop rule: over 0.5% errors, go back.", "Only an average of both is shown: 5% hide well in it."],
  [6, 0, "It's good", "report", "Numbers, not feelings."],
  [0, 1, "Now 100%", "change", "The next proposal, again with a second person."],
  [3, 5, "All new sessions", "N7", "Step by step: 25, 50, 100 percent."],
  [3, 4, "Drain, then stop", "in the cluster", "The old version stays for some days. That's the short way back."] ] },
nodefail: { t: "A server loses power", s: "What saves the customers, and what only repairs the reserve", n: ["AMF", "Service", "SMF pod A", "SMF pod B", "Server 1", "Kubernetes", "Data store"], st: [
  [0, 1, "Session update", "N11", "Normal work. Pod A runs on server 1, pod B on server 2."],
  [1, 2, "To pod A", "in the cluster", "Pod A works on the session and saves it in the common store."],
  [2, 6, "Saved", "in the cluster", "Copies lie on three servers.", "Copies on one server only: they die together with it."],
  [4, 4, "Power off", "hardware", "Server 1 is dead, and pod A with it."],
  [0, 1, "Next message", "N11", "The AMF knows nothing about it."],
  [1, 0, "No answer", "timeout", "The request went to the dead pod. After a second or two the AMF gives up."],
  [0, 1, "Once more", "N11", "A second try, with the same content.", "No second try in the AMF: the customer sees an error."],
  [1, 3, "To pod B", "in the cluster", "The second try uses a new connection, and this time the healthy pod gets it."],
  [3, 6, "Read the session", "in the cluster", "Pod B has never seen it, but finds it in the store."],
  [3, 0, "Done", "N11", "The customer has noticed a short wait, at most."],
  [5, 5, "Server 1 is dead", "after ~ 45 s", "No sign of life. Pod A is taken out of the service."],
  [5, 5, "Give up pod A", "after 5 min more", "With normal settings the cluster waits this long."],
  [5, 3, "Pod C beside you", "in the cluster", "A new copy on server 3. Now the reserve is complete again.", "The other servers are full: pod C waits, and the next failure hurts."] ] }
});
Object.assign(NEED, {
pod: ["This is the start: somebody must want a third pod.", "The cluster can compare only after it knows the new wish.", "The pod entry must exist before it can be placed.", "The scheduler chooses only after it sees the pod.", "The server learns it only after the choice.", "The server must first know what to load.", "The image must be there before it can start.", "Only a started container can be asked.", "The PCF can register only when it runs.", "In this design it says yes only after it's registered. Others do it the other way round.", "The SMF asks when it needs a PCF. In this story that's after the start.", "The NRF answers only a question.", "The SMF needs the address first."],
scale: ["This is the start: the load comes from the customers.", "The AMF acts only when phones ask.", "The service can share only what arrives.", "The pods must feel the load first.", "Kubernetes acts only after the numbers.", "The pod must run before it can connect.", "It's ready only after it has its connection.", "Work comes only after it's ready.", "The evening must first become quiet.", "Shrinking begins only after the waiting time.", "The pod saves the last changes after the new work has stopped.", "It may stop only when everything is saved.", "Another pod can read the session only after the last changes are saved."],
canary: ["This is the start: the proposal.", "The pipeline needs a change to test.", "The tests run only after the pipeline has started.", "Only a tested version may go in.", "The cluster starts it only after the go.", "It can be ready only after the start.", "Customers come only when it's ready.", "Numbers exist only after real traffic.", "There must be numbers to compare.", "The result is known only after the day.", "The next step needs a good result.", "All sessions move only after the second proposal.", "The old version stops only when nobody needs it."],
nodefail: ["This is the start: normal work.", "The service sends on only what arrives.", "The pod must first have worked on the session.", "The story needs a saved session before the failure.", "The next message comes after the power is off.", "The timeout comes only after a message to the dead pod.", "The AMF tries again only after the timeout.", "Pod B gets it only with the second try.", "Pod B looks in the store only when it has a message.", "It can answer only after it has read the session.", "This takes about 45 seconds. The customer was helped long before.", "The five minutes begin after the server is marked.", "The new pod starts only after the old one is given up."]
});
Object.assign(EITHER, { pod: [[7, 8], [8, 9]], scale: [[11, 12]] });
QUIZ.push([
  ["What does a container share with others on the server?", "The operating system", "Its files", "Its IP address", "Nothing at all", "That's why it's small and starts in seconds."],
  ["In Kubernetes, what is a node?", "A server", "A network function", "A radio site", "A session", "Clear up this word early in each meeting."],
  ["You delete one of three pods by hand. What happens?", "A new one is started", "The cluster stays at two", "The other two stop as well", "The version is updated", "The wanted state still says three."],
  ["Pods change their addresses. What stays the same for the client?", "The Service", "The scheduler", "The image", "The namespace of etcd", "One fixed name in front of the healthy pods."],
  ["What does the NRF know that Kubernetes doesn't?", "Which slice and area a function serves", "On which server a pod runs", "How much memory is free", "Which image is loaded", "Kubernetes knows copies, the NRF knows abilities."],
  ["How do you test if a CNF is really stateless?", "Kill a pod and watch the sessions", "Read the product brochure", "Count the containers in it", "Look at the CPU at night", "The word is easy to print. The test takes one minute."]
], [
  ["Which function is the hardest to run in a normal cluster?", "UPF", "NRF", "NSSF", "AUSF", "It touches each packet of each customer."],
  ["What does Multus do?", "It gives a pod more network cards", "It copies pods to other sites", "It encrypts the storage", "It counts the licences", "Telecom pods need separate networks, for example N3 and N6."],
  ["The UPF cores are at 100 percent at night. What is likely?", "Normal: it always asks for packets", "An attack on the UPF", "A broken fan", "Too many registrations", "That's how DPDK works. Look at lost packets in place of CPU."],
  ["Why is the AMF not like a normal web app?", "It holds long SCTP connections to the gNBs", "It has no settings", "It doesn't use HTTP at all", "It needs no memory", "If the pod dies, the connection must be built again."],
  ["Three copies run on one server. Which rule was missing?", "Anti-affinity", "A larger limit", "A liveness probe", "A second namespace", "Without it, the scheduler may do this."],
  ["A pod uses more memory than its limit. What happens?", "It's stopped", "It gets slower", "It moves to a larger server", "It borrows from its neighbour", "For CPU it would only get slower."]
], [
  ["During a rolling update, what must be true?", "Old and new version can work side by side", "All pods stop at the same time", "The database is empty", "Nobody uses the network", "For some time both serve customers."],
  ["Readiness says no. What does Kubernetes do?", "It sends no traffic to this pod", "It restarts the pod at once", "It deletes the Deployment", "It calls the supplier", "Restarting is the answer to liveness."],
  ["The canary was perfect from 3:00 to 3:10. Is that enough?", "No, it needs a busy evening too", "Yes, ten minutes are always enough", "Yes, if the CPU was low", "No, it needs a new cluster", "At night there's almost no load."],
  ["A value was changed directly in the cluster. Next morning it's gone. Why?", "GitOps set it back", "The pod was full", "The licence ended", "The NRF deleted it", "Git is the truth. Change it there."],
  ["How do you change a database field safely?", "Add, use both, remove later", "Delete, then add on the same night", "Change it while the old version writes", "Only with a new cluster", "So that the software can still go back."],
  ["How long is a Kubernetes version supported, about?", "14 months", "10 years", "4 weeks", "5 years", "Suppliers sell longer support. Ask for the price."]
], [
  ["With normal settings, when are the Deployment pods of a dead server started elsewhere?", "After more than five minutes", "After one second", "After about 45 seconds", "Never", "First the server is marked, then the cluster waits five minutes."],
  ["etcd has three copies. How many may fail?", "1", "0", "2", "3", "More than half must be alive."],
  ["The cluster lost its majority. What happens to running pods?", "They go on, but lost pods aren't replaced", "They all stop at once", "They move to the other site", "They start twice", "The brain can't decide, the hands go on."],
  ["Two sites for a 5G core. What is the usual choice?", "Two independent clusters", "One cluster over both sites", "One cluster and a backup tape", "Two sites with one etcd copy each", "A mistake then hits only one site."],
  ["When should someone be woken up at night?", "When registrations fail", "When one pod was restarted", "When the CPU of a UPF is at 100 percent", "When a new image is loaded", "Alarm on what customers feel."],
  ["A factory wants private 5G. The internet line fails. What must be on site?", "At least UPF and AMF, SMF", "Only the monitoring", "Only the website", "Nothing, the cloud does it", "Otherwise the machines stop together with the line. User data and SIM check are needed there too for new logins."]
]);
TRACES.push(
{ g: "Telco cloud", t: "The pod that starts again and again", les: 36, say: "After an update, one SMF pod restarts about every ten minutes. Each time some session requests fail. The supplier says: our software is fine.", key: 3, tr: [
  ["14:00:00", "Kubernetes", "SMF pod", "Start", "Memory limit 2 Gi", "The pod gets a limit. It's the same value as before the update."],
  ["14:00:40", "SMF pod", "Kubernetes", "Readiness", "OK", "The pod starts normally and takes work."],
  ["14:09:10", "SMF pod", "Metrics", "Sessions", "118,000 and growing", "Normal growth. The old version handled 150,000 here."],
  ["14:10:05", "Kubernetes", "SMF pod", "Terminated", "Reason: OOMKilled, exit code 137", ""],
  ["14:10:06", "Kubernetes", "SMF pod", "Restart", "Restart count 14", "It begins again. It will end the same way."]],
  why: "OOMKilled means: the pod wanted more memory than its limit, and was stopped. The new version needs more memory for each session, and nobody raised the limit.",
  q: ["The memory limit is too low for the new version", "The readiness check fails under load", "The server has lost its network card"],
  fix: "Raise the limit to the value that the supplier has tested for this version. First check for a leak: if memory grows while the sessions don't, a higher limit only buys time. Compare memory for each session in the test system before each update. Set an alarm at 85 percent of the limit.",
  code: "Exit code 137 with OOMKilled: memory limit. A failed liveness check gives another reason." },
{ t: "Two copies, one goodbye", les: 37, say: "The core has two AMF pods, so one may fail. A single server broke, and all sites lost the AMF for six minutes.", key: 1, tr: [
  ["02:00:00", "Kubernetes", "AMF", "Deployment", "Wanted 2, ready 2", "The number is right. But it says nothing about the place."],
  ["02:00:01", "Kubernetes", "AMF", "Pod list", "amf-1: server 3. amf-2: server 3", ""],
  ["02:14:20", "Server 3", "Kubernetes", "No sign of life", "", "A server fails. That's normal, and the design should survive it."],
  ["02:14:35", "gNB", "AMF", "SCTP", "Connection lost, 412 sites", "All sites within seconds. A dead server says no goodbye, so SCTP must first notice the silence."],
  ["02:20:10", "Kubernetes", "AMF", "Start", "amf-1: server 1. amf-2: server 2", "After the waiting time, new pods start. This time there was space on two servers."]],
  why: "Both copies were on the same server. Kubernetes tries to spread them, but nobody had made it a rule.",
  q: ["Both copies were on the same server", "The AMF pods had too little memory", "The gNBs had only one AMF address"],
  fix: "Add an anti-affinity rule: never two AMF pods on one server, and spread them over racks. Set a disruption budget. Then switch a server off on purpose, in a quiet night, and look.",
  code: "Don't only count copies. Look at the column with the server." },
{ t: "Ninety seconds of errors", les: 38, say: "Each update of the PCF gives errors for about a minute and a half. The rolling update shows green all the time.", key: 1, tr: [
  ["01:00:00", "Kubernetes", "PCF new", "Start", "Version 8.2", "The new pod starts. So far normal."],
  ["01:00:03", "PCF new", "Kubernetes", "Readiness: OK", "Check: port 8080 is open", ""],
  ["01:00:04", "Kubernetes", "PCF old", "Stop", "", "The new one said ready, so the old one may go. That's the rule."],
  ["01:00:05", "SMF", "PCF new", "Create policy", "503, not available", "The first customer gets an error."],
  ["01:01:33", "PCF new", "Log", "Connected to UDR", "Loaded 4,200 rules", "Only now can it really work."]],
  why: "The check only asks if the port is open. That's true after three seconds. The PCF needs 93 seconds before it has its data.",
  q: ["The pod is called ready too early", "The old pod runs for too long", "The UDR is too slow for the new version"],
  fix: "Let the readiness check ask for what matters: connected to the UDR, rules loaded, registered in the NRF. Test it by watching the errors during an update, not only the colours.",
  code: "Compare two times: when the pod said ready, and when its own log says that it can work." },
{ t: "The cluster that didn't help itself", les: 39, say: "Room A lost power. The pods in room B went on, but nothing from room A was started there. The team had expected self healing.", key: 2, tr: [
  ["18:30:00", "Room A", "Monitoring", "Power lost", "4 servers", "One of two rooms is dark."],
  ["18:30:05", "Room B", "Monitoring", "Pods", "All running", "What ran in room B goes on running."],
  ["18:30:20", "etcd", "Log", "Members", "1 of 3 can be reached. No leader", ""],
  ["18:36:00", "Kubernetes", "Admin", "Command: list pods", "Timeout", "The API server can't answer without its memory. That follows from the line before."],
  ["19:40:00", "Room A", "Monitoring", "Power is back", "3 of 3 members", "With the majority back, the cluster works again."]],
  why: "Two of the three etcd copies were in room A. With only one left there's no majority, so the cluster can't decide anything, also not to start pods in room B.",
  q: ["The cluster lost its majority together with room A", "Room B had no space left for the new pods", "The pods of room A had no readiness check"],
  fix: "Put the three copies in three places. The third can be small, with its own power and line. Or build one cluster for each room, and let the core do the redundancy.",
  code: "Lost pods aren't replaced and commands don't answer: look at the etcd members first." }
);
WORDS.push(...`VNF / CNF|Network function in virtual machines, or in containers.
Container|Software with its files, sharing the operating system of the server.
Kubernetes|Software that runs containers on many servers and keeps the wanted state.
Pod|Smallest unit in Kubernetes: one or more containers with one IP address.
Node (Kubernetes)|One server of the cluster. Not a network function.
Deployment|The wish for a number of equal pods.
StatefulSet|Pods with fixed names and their own disks, for databases.
Namespace|Named area in a cluster for one team or product.
etcd|The memory of a Kubernetes cluster. Needs a majority of its copies.
Kubernetes Service|Fixed name and address in front of changing pods.
Multus|Gives a pod more than one network card.
SR-IOV|Gives a pod a piece of the real network card.
DPDK|Way for software to take packets straight from the network card.
Anti-affinity|Rule: don't put these pods on the same server.
Readiness / liveness|Checks: may it take work, and must it be restarted?
Canary|A new version for a small group first.
Helm|Package format for software on Kubernetes.
GitOps|A program keeps the cluster equal to the files in Git.
Drain|Give no new work, finish the old, then stop.
RBAC|Rights by role: who may do what.`.split("\n").map(l => l.split("|")));
LESSONS.push(
{ ph: 4, g: "WiFi and fibre: for experts", t: "WiFi radio, from 6 to 7", s: "Channels, air time, OFDMA, MLO and moving", flow: "roam", parts: [
  part("Wide road or many roads?", "One hall, many groups talking. If each group gets the whole hall in turns, few talk. With small rooms, many talk at once, but each a bit less.",
    fan("5 GHz", "20 MHz: many cells", "*40 MHz: middle", "80 MHz: few cells"),
    tb("Band|Room for|Remember", "2.4 GHz|3 channels of 20 MHz without overlap: 1, 6, 11|Goes far, always full", "5 GHz|About 20 to 25 channels of 20 MHz, by country|Some must give way to radar (DFS)", "6 GHz|Up to 59 channels of 20 MHz|Only new devices, and rules differ a lot by country") + p("A channel of double width gives about double speed for one device, but only half as many channels. In a crowded place, neighbours with the same channel must wait for each other."),
    "At home wide, in a stadium narrow.", { fail: "160 MHz in an office with 40 access points. There are only two such channels in the 5 GHz band, so everyone waits for everyone.", arch: "Before you promise 6 GHz, look up the rules of the country: which part of the band, indoor only, how much power." }),
  part("Air time is the money", "At the bank, one customer brings a bag of coins. The queue behind waits, although each of them needs only a minute.",
    line(["Far: slow", "*Air time", "All wait"]),
    p("The access point and its devices share one channel and take turns. The number on the box isn't what you get:") + tb("Step|Example: WiFi 6, 80 MHz, 2 streams", "Best rate on the air|1,201 Mbps", "Real data, one device near|About 600 to 800 Mbps", "30 active devices, mixed places|Perhaps 200 to 400 Mbps together") + p("A device with a rate of 24 Mbps needs 25 times as long for the same page as one with 600."),
    "Plan with half of the printed rate for one device, and less for many.", { fail: "One old scanner in the storeroom connects at 1 Mbps, and the whole channel becomes slow. Nobody suspects the scanner.", arch: "Count active devices for each radio, not square metres. 30 to 50 active ones are a careful number for normal use." }),
  part("WiFi 6: a bus in place of taxis", "Thirty people each take a taxi for one small parcel. With one delivery van that stops at all doors, the street is free again.",
    fan("WiFi 6", "*OFDMA: share a turn", "TWT: sleep longer", "Colour: ignore far ones"),
    tb("Idea|What it does|Helps", "OFDMA|Several devices in one turn, each with a part of the channel|Many small packets", "MU-MIMO|Several devices at once, by direction|Large downloads, good places", "BSS colouring|A weak signal from a foreign cell may be ignored|Dense places", "TWT|A device agrees when it wakes up|Batteries, sensors") + p("<b>WiFi 6E</b> is WiFi 6 in the 6 GHz band. The gain comes only with devices that can do it. Old ones still take the taxi."),
    "WiFi 6 is less about top speed, more about order in the crowd.", { fail: "The hotel bought WiFi 6 access points, and most guests have older phones. On day one, almost nothing changes." }),
  part("WiFi 7: two roads at once", "A driver has two roads to the office and uses both: one bag on each. If one has a jam, the other goes on.",
    { h: 170, n: { p: [55, 85, "Phone"], a: [170, 35, "5 GHz"], b: [170, 135, "6 GHz"], c: [285, 85, "WiFi 7 AP", "h"] }, l: [["p", "a"], ["p", "b"], ["a", "c"], ["b", "c"]] },
    tb("New|Meaning|Honest view", "MLO|One connection over several bands|The best part: less waiting. Many phones switch between links rather than use both at once", "320 MHz|Double width|Only in 6 GHz, and only where it's allowed", "4096-QAM|About 20 percent more|Only close to the access point", "Puncturing|Use a wide channel although a piece is busy|Helps in busy places") + p("The access point also needs a faster cable (2.5 Gbps or more) and enough power over it (PoE)."),
    "The strongest reason for WiFi 7 is lower waiting time, not the number on the box.", { fail: "New WiFi 7 access points on old 1 Gbps switches, with too little PoE. The radios switch a part of themselves off.", arch: "In an offer, put switches, cabling and PoE next to the access points. They're often the larger part of the cost." }),
  part("Moving without silence", "At each checkpoint in the building you show your passport, and it's checked by phone with the head office. Or you show a stamp from the first checkpoint and walk on.",
    line(["AP 1", "*Fast: 50 ms", "AP 2"]),
    p("The phone decides when to change. What happens at the new access point takes the time:") + tb("Way|Asks the AAA?|Typical time", "Full login (802.1X)|Yes, several messages|Some hundred ms up to seconds", "Key from before (PMK caching)|No, but only where it was already|Short", "Fast transition (802.11r)|No|Under about 50 ms") + p("With 802.11r, the keys for the neighbours are made from the first login. The controller gives them out inside one <b>mobility domain</b>."),
    "802.11k says where, v says please, r makes it fast.", { fail: "WiFi calling breaks at each corner of the hospital. The coverage is perfect. The AAA is in another city, and each change asks it again.", arch: "Some old devices don't join a network with 802.11r. Test with the customer's oldest devices, or make a separate network for them." }),
  part("A plan before the ladder", "You don't place lamps by counting square metres. You ask what people do there: reading, sleeping, operating.",
    fan("Plan", "*What do they do?", "How many devices?", "Which walls?"),
    tb("Use|Signal|Also", "Mail, web|About −70 dBm|", "Voice, video calls|About −67 dBm|Two access points can be heard at each place", "Many people|−65 dBm or better|Small cells, low power") + p("Noise counts too: the signal should be about 25 dB above it. Then measure three times: before (walls, neighbours), as a plan on the computer, and after the installation."),
    "First the use, then the number of people, then the walls.", { fail: "The survey was made in the empty hall. On the day of the fair there are 3,000 people, and people are mostly water. Water stops WiFi.", arch: "Turn the power down so that phone and access point hear each other equally well. A loud access point invites far phones, and can't hear them." })
] },
{ ph: 4, t: "WiFi login and guests", s: "WPA3, EAP, portals, changing addresses", flow: "portal", parts: [
  part("Four kinds of doors", "An open garden, a house with one key for all, a house with a better lock, and an office where each person has a badge.",
    fan("Networks", "Open", "One password", "*Own login: 802.1X"),
    tb("Door|For|Watch", "Open|Guests|Everyone nearby can read what isn't encrypted by the app", "OWE (Enhanced Open)|Guests|Encrypted, no password. It doesn't prove whose network it is", "WPA2 password|Homes, small shops|A recorded login can be tried at home, with millions of guesses", "WPA3 password (SAE)|Homes, small shops|Guessing only works live, one try at a time", "802.1X|Companies, operators|Own login for each user, needs an AAA") + p("WPA3 also requires <b>protected management frames</b>. Then a stranger can't throw devices out with false messages. In 6 GHz, WPA3 or OWE is a must."),
    "One password means: whoever leaves the company still has the key.", { fail: "The café has WPA2 with the password on the wall. That's not much better than open." }),
  part("From the AAA to the radio key", "The head office tells the porter: this person is fine, and here's half of a code. The person has the same half. Now they agree on a new secret for today.",
    line(["AAA", "*AP", "Phone"], "key", "4 steps"),
    p("You know the first part: EAP between phone and AAA. At the end both have the same key, the <b>MSK</b>. The AAA sends it to the access point inside the Access-Accept, in the two <b>MS-MPPE</b> attributes.") + p("Then come four small messages, the <b>4-way handshake</b>: both sides prove that they have the key, without sending it, and make fresh keys for this connection."),
    "Accept isn't the end. Without the four messages there's no traffic.", { fail: "The AAA says Accept, the phone still can't connect. A proxy in between has removed the two MS-MPPE attributes, or not encrypted them again for the next hop. The access point has no good key, and the 4-way handshake fails. A wrong RADIUS secret looks different: the packets are dropped in silence, and there's no Accept at all.", arch: "When you change the AAA or put a proxy in front, test a real login up to the web page. The Accept in the log proves only half." }),
  part("Which EAP, and who checks whom?", "A man in uniform asks for your password. Do you first look at his badge, or do you just tell him?",
    fan("EAP", "*TLS: two badges", "PEAP: password inside", "AKA: the SIM"),
    tb("Method|Phone proves itself with|Good for", "EAP-TLS|Certificate|Companies with managed devices", "PEAP, EAP-TTLS|Name and password in a TLS tunnel|Schools, older systems", "EAP-AKA, AKA'|SIM|Operators") + p("With the first two, the phone must check the <b>server certificate</b>: the right issuer <b>and</b> the right name. If users just press accept, a false access point can collect passwords."),
    "The phone must check the server too. If it doesn't, the best AAA doesn't help.", { fail: "The certificate of the AAA ends on Sunday. On Monday no laptop connects, and the AAA log shows only that phones stop in the middle.", arch: "Devices need the settings, not only the password: issuer, server name, method. Ask who brings them onto private phones." }),
  part("How a portal catches you", "At the hotel door someone stops each new guest and shows the way to reception. After that, the porter knows you and lets you walk.",
    line(["Phone", "*Gateway", "Portal"], "http?", "redirect"),
    p("The phone tests by itself after connecting: it opens a small known page over plain HTTP. The gateway answers with a <b>redirect</b> to the portal, and the phone shows it in a small window.") + ul("<b>HTTPS can't be redirected</b> without a certificate warning. That's how it should be", "<b>Walled garden</b>: portal, payment page and the needed DNS must be open before the login", "Newer way: DHCP or the router advertisement tells the phone the address of the portal's API (RFC 8910)") + p("After the login, the AAA opens the door with a <b>CoA</b>, or the gateway asks it again."),
    "The portal lives from one unencrypted question of the phone.", { fail: "The login with a social account doesn't work. Its pages use ten other addresses, and the walled garden knows only one.", arch: "Which data you ask from guests, how you check it and how long you keep it depends on the country. Clear this up before you design the page." }),
  part("The phone wears a mask", "A regular guest comes each day with another hat. The porter knows only hats, and asks each time: are you new here?",
    line(["Phone", "*Random MAC", "New guest?"]),
    p("New phones don't show their real MAC address. They invent one for each network, and some change it from time to time.") + tb("What used the MAC|What happens", "Remember a guest for 30 days|Asked again after the change", "One free hour each day|New address, new hour", "Counting visitors|Too many", "Lists of allowed devices|Private phones drop out") + p("You can recognise it: the second character of the address is <b>2, 6, A or E</b>."),
    "A MAC address is no longer a person, and not even a device.", { fail: "The licence counts devices in 30 days. The number doubles, and so does the invoice, with the same number of guests.", arch: "Move the identity up: an account, a voucher, a SIM or a Passpoint profile. The address is only good for one visit." }),
  part("No portal at all", "With your bank card you can get money in another bank's machine. You don't open an account there. The two banks have an agreement and a clearing house.",
    line(["Visited WiFi", "*Hub", "Home AAA"], "RadSec", "RadSec"),
    p("<b>Passpoint</b> lets the phone see before connecting: does this network work with my provider? Then it logs in by itself, encrypted, with SIM or profile.") + ul("<b>OpenRoaming</b> is a large federation of such networks and providers, run by the WBA", "<b>RadSec</b>: RADIUS inside TLS over TCP. Good for the way through the internet", "The answer can bring rules too: VLAN (Tunnel-Private-Group-ID), speed, time"),
    "Passpoint finds the partner, RadSec carries the question, the home AAA decides.", { fail: "Two operators have signed the roaming agreement, but the realm isn't in the proxy. The phone sees the network, tries, and gives up in silence.", arch: "Here you're ahead of most people: AAA, realms, proxies and EAP-AKA are your daily work. For airports, cities and malls this is a real offer: no portal, and safe." })
] },
{ ph: 4, t: "Fibre access for experts", s: "GPON to XGS-PON, light, queues, protection", flow: "pon", parts: [
  part("One glass, several colours", "On one road, cars drive on the ground, trains on a bridge above. They don't meet. So you can build the new line without closing the old one.",
    fan("One fibre", "GPON: 1490 / 1310", "*XGS-PON: 1577 / 1270", "Video: 1550"),
    tb("System|Down|Up", "GPON|2.5 Gbps|1.25 Gbps", "XG-PON|10 Gbps|2.5 Gbps", "XGS-PON|10 Gbps|10 Gbps", "50G-PON|50 Gbps|Up to 50 Gbps") + p("The numbers in the picture are wavelengths in nm, down and up. Because they differ, GPON and XGS-PON can share fibre and splitters. After all overhead, XGS-PON gives about 8.5 Gbps."),
    "New colour, same glass. The expensive part stays in the ground.", { fail: "The first ONTs were bought without a filter for other colours. When XGS-PON is switched on, the old ones are disturbed.", arch: "Digging is by far the largest cost of a fibre network. So spend a little more on ducts and spare fibres now. Electronics are changed every ten years anyway." }),
  part("The light calculation", "You start with a full bucket. Each hole on the way takes some water. At the end enough must be left, also on a bad day.",
    line(["OLT +3", "*Losses −23", "ONT −20"]),
    p("The <b>budget</b> is what may be lost between OLT and ONT. A common class, B+, allows <b>28 dB</b>. C+ allows 32.") + tb("Part|Loss", "Splitter 1:32|About 17 dB", "Splitter 1:64|About 20 to 21 dB", "1 km of fibre|0.35 dB at 1310 nm, less at 1490", "A connector|0.3 to 0.5 dB", "A splice|About 0.1 dB") + p("Example: 1:64 (20.5), 10 km (3.5), 4 connectors (2), 5 splices (0.5) makes 26.5 dB. With B+ only 1.5 dB are left. That's too little: plan <b>3 dB</b> for repairs and age."),
    "Add everything, then keep 3 dB in the pocket.", { fail: "It passes on the day of the test. Two years and three repairs later, the last homes of the street have errors.", arch: "Far villages: use a smaller split or a stronger class. Decide it for each area, not once for the country." }),
  part("Who may send, and how much?", "Each family has its own envelopes: one for school money, one for food, one for fun. Food comes first. Fun gets what's left.",
    fan("One ONT", "*Voice: fixed", "Business: assured", "Internet: best effort"),
    p("Upstream, all homes share one fibre, so the OLT gives out time. It doesn't give it to the ONT as a whole, but to its queues:") + tb("Word|Meaning", "T-CONT|A queue group in the ONT that gets time. Its number is the Alloc-ID", "GEM port|The label for one kind of traffic inside", "DBA|The method that shares the time by need, thousands of times a second") + p("Each T-CONT has a contract: <b>fixed</b> (always, even if empty), <b>assured</b> (when needed), <b>best effort</b> (if something is left)."),
    "T-CONT is the queue, GEM is the label, DBA is the one who shares.", { fail: "Someone sells 100 business lines with fixed bandwidth on one port. The time is given away even when they're silent, and nothing is left for the homes." }),
  part("VLANs: one house or one street?", "The postman can carry one bag for the whole street, with names on the letters. Or one bag for each house. The second is clearer, but there are more bags.",
    { h: 170, n: { h: [50, 85, "Homes"], o: [150, 85, "OLT", "h"], a: [270, 35, "N:1, one VLAN"], b: [270, 135, "1:1, own VLAN"] }, l: [["h", "o"], ["o", "a"], ["o", "b"]] },
    tb("|N:1|1:1", "Idea|One VLAN for a service, many homes|Own VLAN pair for each home", "Who is it?|Option 82 or the PPPoE tag from the OLT|The VLAN itself", "Good for|Internet, IPTV|Business, wholesale", "Watch|Homes must not see each other|4,094 numbers: use two tags") + p("Two tags (<b>QinQ</b>): the outer one for the OLT or port, the inner one for the home. In a wholesale network, the outer tag often stands for the partner."),
    "N:1 needs a good line ID. 1:1 needs good bookkeeping.", { fail: "In N:1, the OLT software is updated and writes option 82 in a new format. The AAA knows no line any more, and a whole town is rejected.", arch: "Write the exact format of the line ID into the contract between OLT, BNG and AAA teams. It's one line of text, and it can switch off a city." }),
  part("One cut, how many homes?", "A bridge is the only way to the village. When it breaks, everyone waits. A second bridge costs money, so you ask first: who lives there?",
    { h: 170, n: { o: [60, 35, "OLT 1", "h"], p: [60, 135, "OLT 2: ready"], s: [190, 85, "Splitter"], h: [295, 85, "Homes"] }, l: [["o", "s"], ["p", "s"], ["s", "h"]] },
    tb("Protection|What is double|For whom", "None|Nothing|Normal homes", "Type B|Fibre to the splitter and OLT port, best in two places|Whole areas, business parks", "Type C|Everything, up to the ONT|Hospitals, banks, mobile sites") + p("When power fails at a home, the ONT sends a last message, <b>dying gasp</b>. So you can tell: no power at the customer, or a cut fibre? If 40 homes disappear in one second <b>without</b> it, it's the fibre."),
    "Dying gasp: the customer's power. Silence from many: your cable.", { fail: "Two fibres, two OLT ports, but the same duct and the same OLT. On paper protected, in reality one digger is enough." }),
  part("From GPON to XGS-PON", "The village gets a second train line. The old one runs on. Each family changes when it wants to, and nobody has to leave home on the same day.",
    { h: 170, n: { a: [65, 35, "GPON port"], b: [65, 135, "XGS port", "h"], c: [185, 85, "Filter"], d: [285, 85, "Splitter"] }, l: [["a", "c"], ["b", "c"], ["c", "d"]] },
    p("Two ways to bring both onto one fibre:") + ul("A <b>coexistence filter</b> in front of the two ports. It costs about 1 dB or more", "A <b>combo port</b> with both in one module. Less space and no filter") + p("Then change only homes that buy more than about 1 Gbps, and business customers. A new ONT is enough, nobody touches the cable.") + p("When is a GPON port full? Look at the evening: 64 homes with 3 to 4 Mbps on average make about 250 Mbps. The port has 2,400. So most ports aren't full. It's the <b>1 Gbps offer</b> that asks for XGS-PON, not the traffic."),
    "Change by customer and offer, not by street and date.", { fail: "The filter takes 1.5 dB. The homes at the end had only 1 dB left. They fail on the day of the improvement.", arch: "Tell the board both numbers: the real evening load, and the speed that marketing wants to print. They lead to different investments." })
] },
{ ph: 4, t: "Fibre services and quality", s: "Speed tests, TV, BNG failure, finding the cut", flow: "iptv", parts: [
  part("Why does 1 Gbps show 940?", "A lorry may weigh 10 tons. A part of it is the lorry itself and the boxes. What you can sell is what's inside.",
    line(["1,000", "*Headers", "About 940"]),
    p("A gigabit cable carries 1,000 Mbps, but each packet has packing: Ethernet, IP and TCP. Of 1,538 bytes on the cable, about 1,448 are data. That's 94 percent, so <b>about 940 Mbps</b>.") + p("What else limits a test?") + ul("WiFi: usually the first limit", "An old laptop, or a cable with only four good wires: then exactly about 94 Mbps", "The test server, far away", "The speed profile on the BNG or OLT"),
    "940 is perfect. 94 is a cable. Everything between is worth a question.", { fail: "Care sends a technician because of 940 Mbps. Twelve times a week.", arch: "If the offer says 1 Gbps, set the profile a little higher where the port allows it. And write in the terms what is measured, and where." }),
  part("TV: one copy for all", "A teacher doesn't dictate to each child alone. The teacher speaks once, and everybody who wants to listens.",
    { h: 170, n: { s: [50, 85, "TV source"], o: [170, 85, "OLT", "h"], a: [285, 30, "Home 1"], b: [285, 85, "Home 2"], c: [285, 140, "Home 3"] }, l: [["s", "o"], ["o", "a"], ["o", "b"], ["o", "c"]] },
    p("With <b>multicast</b>, a channel goes once over each line, no matter how many watch. The box in the home says <b>join</b> with IGMP, and the OLT copies the stream.") + tb("|Multicast|Unicast (streaming)", "1,000 homes, 8 Mbps|8 Mbps for each channel|8,000 Mbps", "Good for|Live TV, cricket|Films when you want", "Needs|All devices on the way must play along|Only internet, and caches near the customer"),
    "Multicast counts channels, unicast counts viewers.", { fail: "The home router doesn't know multicast on WiFi well and sends it to everyone at the slowest rate. TV runs, WiFi stands still.", arch: "Many operators now stream TV like any app and put caches into the network. Ask how many still watch live before you build multicast again." }),
  part("PPPoE or IPoE, seen from a failure", "At one door you sign in, and the porter calls every minute: still there? At the other you just walk in. If the porter changes, only the first door notices at once.",
    fan("Home router", "PPPoE: login, echo", "*IPoE: DHCP, line ID", "1,492 or 1,500"),
    tb("|PPPoE|IPoE (DHCP)", "Packet size|1,492 bytes, 8 are for PPPoE|1,500", "Sees a dead BNG|After some missed echoes, often within a minute|Perhaps only when the address must be renewed", "Leaves a clear end|Yes|Not always, the time must run out", "Customer changes the router|Needs name and password|Just works, if the line is the identity"),
    "PPPoE notices failure itself. IPoE needs help: short leases, or a BNG pair with copied sessions.", { fail: "Lease time 24 hours, BNG dies, the second one takes over without the sessions. The routers believe that all is well, and the customers are offline until they restart them.", arch: "Changing from PPPoE to IPoE is popular. In the plan, the first question must be: what happens to a running home when the BNG fails?" }),
  part("When the BNG fails", "The only bank in town closes for a day. The next town has one, but suddenly it has double the queue, and everybody must show a passport first.",
    line(["OLT", "*BNG pair", "AAA"]),
    p("40,000 homes on one BNG are 40,000 logins when it fails. Your AAA must survive this:") + ul("40,000 homes that try again each 30 seconds: about 1,300 requests a second on average, and much more if they all try together", "Routers should wait a random time, and longer after each failure", "The BNG can limit how many logins it starts per second") + p("Better: a pair with copied sessions. Then nobody logs in again. New designs separate control and data (<b>CUPS</b>), as in the 5G core: one brain, several data boxes."),
    "Plan the AAA for the day after the failure, not for a normal evening.", { fail: "The second BNG has space for the sessions, but its address pool was planned for its own homes only.", arch: "Fewer homes for each BNG means a smaller fire. Ask the business: how many homes may be dark at once? That number decides the size, not the brochure." }),
  part("Where is the cut?", "You shout into a valley and count the seconds until the echo. With the time you know how far the wall is.",
    line(["OTDR", "*Echo", "4.2 km"]),
    p("An <b>OTDR</b> sends light pulses and listens to the echo. It shows each splice, connector and cut, with the distance.") + tb("What you see|Think of", "All homes of a port gone|Main fibre or OLT port", "All homes behind one splitter|The cable to this splitter", "One home, light too low|Its own cable, a bend, a dirty connector", "Light good, many errors|A rogue ONT, or reflections", "Got worse slowly|Water in a closure, a bend, age") + p("You don't need the OTDR first. The OLT knows the light of all ONTs. Compare neighbours, and you know the piece before anybody drives out."),
    "First compare neighbours on the screen. Then drive with the OTDR.", { fail: "The technician cleans the connector in the home. The light doesn't change, because all eight neighbours have the same problem since yesterday.", arch: "Store the light of each ONT every day. A slow loss of 3 dB over months is a repair that you can plan." }),
  part("Fibre, FWA or first WiFi?", "Not every village needs a motorway tomorrow. But a village without any road doesn't wait for five years either.",
    fan("Which access?", "*Fibre: dense, long", "FWA: fast, limited", "WiFi: one building"),
    tb("Question|Fibre|FWA", "Start|Months, permits, digging|Days, if the site has room", "Cost|High for each home passed, low later|Low at the start, grows with use", "Limit|Practically none|The radio cell, in the evening", "Good for|Towns, new buildings|Countryside, start-up, backup") + p("Two numbers decide a fibre case: cost for each home <b>passed</b>, and the share that really buys (<b>take rate</b>). If a home passed costs 10,000 rupees and 25 percent buy, each customer costs 40,000, before the ONT and the installation."),
    "The take rate is the lever. From 25 to 50 percent, and the cost for each customer is halved.", { fail: "The plan counts homes passed, and the board hears customers. A year later, two different numbers are in one room.", arch: "A good path: FWA first, watch where people buy, then dig there. Keep one identity and one bill, so that changing over is only a new device." })
] });
Object.assign(FLOWS, {
roam: { t: "A WiFi call moves to the next access point", s: "Company WiFi with 802.11k, v and r", n: ["Phone", "AP 1", "AP 2", "Controller", "AAA"], st: [
  [0, 1, "Connect", "802.11", "The phone joins the first access point and says that it can do 802.11r."],
  [0, 4, "EAP login", "EAP, RADIUS", "The full login with the AAA. It takes time, but nobody is on a call yet."],
  [4, 3, "Accept + key", "RADIUS", "The key for this phone goes to the controller."],
  [3, 1, "Key for AP 1", "inside", "Made from the first key, only for this access point."],
  [0, 1, "4-way handshake", "802.11", "Both prove that they have the key. Now data flows, and the call begins."],
  [0, 1, "Who is near?", "802.11k", "The signal gets weaker. The phone asks for a list of neighbours."],
  [1, 0, "AP 2, channel 44", "802.11k", "So the phone doesn't have to search all channels."],
  [1, 0, "Please move", "802.11v", "A suggestion. The phone may ignore it.", "Some phones stay with a far access point for too long, and the call gets bad before it moves."],
  [0, 2, "I come, with key", "802.11r", "The phone goes to AP 2 and names its first key.", "802.11r is off: the full login starts again, and the call has a hole of a second."],
  [2, 3, "Key for it?", "inside", "AP 2 needs its own key. Often it already has it."],
  [3, 2, "Here it is", "inside", "Made from the first login. The AAA isn't asked.", "AP 2 belongs to another mobility domain: there's no key."],
  [2, 0, "Welcome", "802.11r", "The two short exchanges also make the fresh keys, so no extra handshake is needed."],
  [0, 2, "The call goes on", "data", "The gap was some tens of milliseconds. Nobody has heard it."] ] },
portal: { t: "A guest in the mall", s: "Portal, SMS code and CoA", n: ["Phone", "WiFi gateway", "Portal", "AAA", "SMS sender", "Internet"], st: [
  [0, 1, "Connect, DHCP", "WiFi", "Open network. The phone gets an address."],
  [1, 3, "Know this MAC?", "RADIUS", "MAC login: maybe the guest was here before."],
  [3, 1, "Portal only", "RADIUS", "Unknown. Accept, but with a rule: only the walled garden, and the address of the portal."],
  [0, 1, "Test page, HTTP", "HTTP", "The phone checks if it has real internet.", "The gateway drops it silently: no window opens, and the guest thinks that WiFi is broken."],
  [1, 0, "Go to the portal", "redirect", "The answer is a redirect, with session details in the link."],
  [0, 2, "Open the portal", "HTTPS", "The page with the terms and the number field.", "The portal's certificate has ended: a big warning, and the guest leaves."],
  [0, 2, "My number", "HTTPS", "The guest gives the number and accepts the terms."],
  [2, 4, "Send this code", "API", "A code with a short life."],
  [4, 0, "Code 4 8 1 6", "SMS", "It comes over the mobile network, not over WiFi.", "Bad mobile coverage in the basement, or a foreign number that gets no SMS."],
  [0, 2, "4 8 1 6", "HTTPS", "The guest types it in."],
  [2, 3, "This one is fine", "API", "The portal tells the AAA: session, number, plan of the guest."],
  [3, 1, "CoA: open", "RADIUS", "New rule: internet, 10 Mbps, 2 hours.", "The gateway doesn't accept CoA from this address: the guest is logged in, and still locked."],
  [1, 3, "CoA-ACK", "RADIUS", "Done."],
  [0, 5, "Internet", "IP", "Now everything opens."],
  [1, 3, "Accounting", "RADIUS", "Time and volume, again and again."] ] },
pon: { t: "A new ONT wakes up", s: "From the first light to the first address", n: ["ONT", "OLT", "OSS", "BNG", "AAA"], st: [
  [2, 1, "Serial, services", "before", "The order has put the serial number and the services into the OLT.", "A typing error in the serial number: the ONT is seen, but not accepted."],
  [1, 0, "Light: O1 to O2", "GPON", "The ONT finds light and gets in step with it. So it leaves O1.", "Light too low: it stays in O1."],
  [1, 0, "New ones: speak!", "GPON", "The OLT opens a quiet window for unknown ONTs."],
  [0, 1, "My serial number", "GPON", "After a random wait, so that two new ones don't speak together."],
  [1, 0, "You are number 17", "GPON", "The ONT-ID on this port."],
  [1, 0, "How far are you?", "ranging", "The OLT asks and measures the time."],
  [0, 1, "Here", "ranging", "The answer shows the distance."],
  [1, 0, "Your delay. O5", "GPON", "Now its time slots fit between the others. It's in operation."],
  [1, 0, "Queues, VLANs", "OMCI", "T-CONTs, GEM ports, VLANs, ports of the ONT.", "Wrong profile: light is green, internet is dead."],
  [0, 1, "DHCP Discover", "IPoE", "The router behind it asks for an address."],
  [1, 3, "+ line ID", "option 82", "The OLT adds: this port, this ONT.", "The format of the line ID has changed: the AAA doesn't know it."],
  [3, 4, "Access-Request", "RADIUS", "With the line ID as the name."],
  [4, 3, "Accept + profile", "RADIUS", "Speed, address pool, services."],
  [3, 0, "Address", "DHCP", "After offer, request and confirmation, the home is online."] ] },
iptv: { t: "Changing the channel", s: "Multicast from the join to the picture", n: ["TV box", "Home router", "OLT", "BNG / router", "TV source"], st: [
  [4, 3, "Channel 5, once", "multicast", "The source sends each channel one time into the network."],
  [0, 1, "Leave channel 3", "IGMP", "You press the button. The box says goodbye to the old channel."],
  [0, 1, "Join channel 5", "IGMP", "And asks for the new one."],
  [1, 2, "Join, passed on", "IGMP", "The router passes it on to the OLT.", "The router has the TV network on the wrong port: the join never arrives."],
  [2, 2, "Allowed?", "in the OLT", "Does this home have this channel? How many streams may it have?"],
  [2, 2, "Already here?", "in the OLT", "If a neighbour watches channel 5, it's already at the OLT."],
  [2, 3, "I need channel 5", "IGMP", "Nobody has it yet, so the OLT asks for it once."],
  [3, 2, "Stream", "multicast", "One copy to the OLT, for all homes there."],
  [2, 1, "Copy for you", "multicast", "On the PON even one copy serves several homes."],
  [1, 0, "Stream", "home", "By cable, best without WiFi."],
  [0, 0, "Wait for a picture", "in the box", "The box needs a full picture to begin. That's often the longest part."],
  [3, 2, "Still watching?", "IGMP query", "About every two minutes.", "Nobody asks: the OLT or a switch forgets the group, and the picture freezes after some minutes."],
  [0, 2, "Yes, channel 5", "IGMP report", "The stream goes on."] ] }
});
Object.assign(NEED, {
roam: ["This is the start: the phone must join a network.", "The phone needs a connection to an access point for the login.", "The AAA answers only after the login.", "The controller needs the first key.", "AP 1 must have the key first.", "The phone looks for others only when it's connected and the signal gets weaker.", "The list comes only after the question.", "The suggestion comes while the phone is still at AP 1.", "The phone must know where to go.", "AP 2 asks only when the phone knocks.", "The controller answers only a question.", "AP 2 needs the key before it can say yes.", "Data flows only after the welcome."],
portal: ["This is the start: the phone joins.", "The gateway asks only when it sees a phone.", "The AAA answers only a question.", "The phone tests only when it has an address and a rule applies.", "The redirect is the answer to the test page.", "The phone must first know the portal's address.", "The page must be open before a number can be typed.", "The portal needs the number first.", "The code comes only after the portal has ordered it.", "The guest needs the code first.", "The portal must check the code first.", "The AAA opens the door only after the portal's message.", "The gateway confirms only what it has received.", "The door must be open first.", "Volume is reported only after there's traffic."],
pon: ["This is the start: the order prepares the OLT.", "In this story the OLT is prepared before the ONT is plugged in.", "The ONT can hear the question only when it's in step with the light.", "The ONT speaks only when it's asked.", "The OLT must first know the serial number.", "The OLT measures only an ONT that has a number.", "The ONT answers only the question.", "The delay is known only after measuring.", "OMCI works only when the ONT is in operation.", "The router's packets need the queues and VLANs.", "The OLT can add the line ID only to a packet that arrives.", "The BNG needs the line ID for its question.", "The AAA answers only a question.", "The BNG gives an address only after the Accept."],
iptv: ["This is the start: the channel must exist.", "The story begins with the button. The box first leaves the old channel.", "In this story the box leaves the old channel first.", "The router passes on only what the box has sent.", "The OLT checks only after the join.", "It looks for the stream only for a home that is allowed.", "The OLT asks upwards only when it doesn't have the channel.", "The stream comes only after the request.", "The OLT can copy only what it has.", "The router must have the stream first.", "The box needs data before it can show a picture.", "The check comes later, while the stream runs.", "The box answers only the question."]
});
Object.assign(EITHER, { roam: [[5, 7], [6, 7]], portal: [[12, 13]], iptv: [[1, 2], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [10, 11]] });
QUIZ.push([
  ["Which 2.4 GHz channels don't overlap?", "1, 6 and 11", "1, 2 and 3", "All 13", "5, 6 and 7", "That's why the band is full so quickly."],
  ["40 access points in one office. Which width in 5 GHz is the careful choice?", "20 or 40 MHz", "160 MHz", "320 MHz", "As wide as the devices allow", "You need many different channels, so that neighbours don't wait."],
  ["What is OFDMA good for?", "Many small packets from many devices", "One very large download", "A longer range outside", "Saving a cable", "Several devices share one turn."],
  ["What is the most useful part of WiFi 7 in a busy place?", "MLO: one connection over several bands", "4096-QAM far from the access point", "The new name", "320 MHz in the 2.4 GHz band", "Less waiting, because there's a second way."],
  ["WiFi calls break when people walk, but the coverage is good. What do you check?", "802.11r and the time of a full login", "The colour of the access points", "The IPv6 prefix", "The size of the internet line", "Each full login asks the AAA and takes too long for a call."],
  ["Why can too much power on an access point be bad?", "Far phones hear it, but it doesn't hear them", "It makes the cable hot", "It needs a new licence each day", "It changes the channel width", "The weak side of the link is the phone."]
], [
  ["What is better in WPA3 with a password than in WPA2?", "Guessing offline from a recording doesn't work", "It needs no password at all", "It works without an access point", "It hides the name of the network", "Each guess needs a live try."],
  ["Access-Accept is sent, but the phone doesn't connect. What comes next in the login?", "The 4-way handshake", "The PADI message", "A DNS question", "The Diameter CCR", "If the key is missing or broken, it fails there."],
  ["What must a phone check with PEAP?", "Issuer and name of the server certificate", "The MAC address of the server", "The colour of the logo", "The speed of the network", "Or it gives the password to a false access point."],
  ["Why doesn't the portal open when a guest types an https address?", "An encrypted page can't be redirected cleanly", "The guest has no SIM", "HTTPS is slower", "The portal is too small", "The phone's own HTTP test page is what opens it."],
  ["A MAC address begins with d6. What does it tell you?", "It's probably a random one", "It's a router from one maker", "It's a WiFi 7 device", "It's blocked", "The second character is 2, 6, A or E."],
  ["What carries RADIUS safely through the internet to a partner?", "RadSec", "OMCI", "IGMP", "Option 82", "RADIUS inside TLS."]
], [
  ["Why can GPON and XGS-PON use the same fibre?", "They use different wavelengths", "They send at different hours", "They have the same speed", "They use two cores in the cable", "New colour, same glass."],
  ["Splitter 20.5 dB, fibre 3.5, connectors 2, splices 0.5. The class allows 28. What do you say?", "Too tight, only 1.5 dB are left", "Fine, there's plenty left", "Impossible, it's over 28", "The splitter doesn't count", "Plan about 3 dB for repairs and age."],
  ["What does DBA do?", "It shares the upstream time by need", "It encrypts the downstream", "It gives out IP addresses", "It measures the distance", "The distance is measured by ranging."],
  ["In an N:1 VLAN design, how does the AAA know the home?", "By the line ID that the OLT adds", "By the VLAN number alone", "By the colour of the fibre", "By the WiFi name", "So its format must never change by surprise."],
  ["40 homes vanish in one second, without dying gasp. What is likely?", "A cut fibre", "A power cut at the homes", "A wrong price plan", "40 broken routers", "With a power cut, most ONTs would send a last message."],
  ["What usually forces the move to XGS-PON?", "Offers of 1 Gbps and more", "A full port each evening", "The age of the fibre", "The number of phones", "Average evening load is far below the port's capacity."]
], [
  ["A test on a gigabit cable shows 940 Mbps. What do you do?", "Nothing, that's the maximum", "Send a technician", "Change the ONT", "Open a ticket for the BNG", "The rest is packing: Ethernet, IP and TCP."],
  ["A cable test shows exactly 94 Mbps. What is likely?", "The link runs at 100 Mbps", "The customer has used the quota", "The splitter is too large", "WPA3 is on", "Often a bad cable with only four good wires."],
  ["1,000 homes watch the same match in multicast, 8 Mbps. How much reaches the OLT?", "8 Mbps", "8,000 Mbps", "1,000 Mbps", "80 Mbps", "One copy, no matter how many watch."],
  ["A BNG dies. Which homes may notice it late?", "IPoE homes with long leases", "PPPoE homes with echo", "Homes with a new ONT", "Homes with IPTV only", "DHCP asks again only when the lease must be renewed."],
  ["Eight homes behind one splitter lost 8 dB since yesterday. Where do you look?", "At the cable to this splitter", "In each of the eight homes", "At the AAA", "At the OLT's fan", "Compare neighbours first."],
  ["A home passed costs 10,000 rupees, and 25 percent buy. What does one customer cost, before the ONT and the installation?", "40,000 rupees", "10,000 rupees", "2,500 rupees", "12,500 rupees", "10,000 divided by 0.25."]
]);
TRACES.push(
{ g: "WiFi and fibre for experts", t: "Silence at each corner", les: 40, say: "Nurses use WiFi phones. At each corner the call is silent for a second. The signal is good everywhere.", key: 1, tr: [
  ["10:12:04.000", "AP 1", "Phone", "802.11v: please move", "Candidate: AP 2", "The network helps the phone. That's fine."],
  ["10:12:04.120", "Phone", "AP 2", "Reassociation Request", "802.1X, no fast transition, no key from before", ""],
  ["10:12:04.150", "AP 2", "Phone", "EAP Identity Request", "", "So the full login begins. It's the result of the line before."],
  ["10:12:04.190", "AP 2", "AAA", "Access-Request", "First of 9 rounds, about 95 ms each", "The AAA is far away. Each round costs time."],
  ["10:12:05.110", "AAA", "AP 2", "Access-Accept", "", "Almost a second later. The nurse has asked three times: are you still there?"]],
  why: "The phone comes to the new access point without a key that could be used there. So each change needs the full login with a far AAA.",
  q: ["Each change needs a full new login", "The access points use too little power", "The call has no priority on the air"],
  fix: "Turn on 802.11r in the network and in the phones, and put all access points of the building into one mobility domain. If the phones can't do it, use key caching over the controller, and an AAA near the hospital.",
  code: "After a change, look for EAP messages. If there are any, it wasn't a fast change." },
{ t: "The day pass that ends at lunch", les: 41, say: "Guests buy a pass for 24 hours. Some must log in again after a few hours, and complain. The AAA has no errors.", key: 3, tr: [
  ["09:10:00", "Gateway", "AAA", "Access-Request", "Calling-Station-Id 3E-11-08-5C-20-A7", "The first visit in the morning."],
  ["09:12:30", "AAA", "Gateway", "CoA", "Pass: 24 hours, for 3E-11-08-5C-20-A7", "The pass was bought. It's tied to this address."],
  ["12:40:00", "Gateway", "AAA", "Accounting-Stop", "Reason: user left. 3E-11-08-5C-20-A7", "The guest goes to lunch. Normal."],
  ["13:35:00", "Gateway", "AAA", "Access-Request", "Calling-Station-Id D6-4B-90-13-7E-02. Same phone, says the guest", ""],
  ["13:35:00", "AAA", "Gateway", "Access-Accept", "Rule: portal only", "For the AAA this is a new device. It does what it should."]],
  why: "The pass belongs to a MAC address, and the phone now shows another one. Both are random addresses: the second characters are E and 6. Most phones keep the address longer. But some take a new one when they reconnect and the old one is more than a day old, or when the guest has deleted the network. That's why it hits only some guests.",
  q: ["The phone came back with a new random address", "The AAA deletes passes after a few hours", "The gateway sends the wrong stop reason"],
  fix: "Tie the pass to an account or a code that the guest can enter again on any device. Better for regular guests: a Passpoint profile. Tell the front desk about it, so that nobody pays twice.",
  code: "Second character 2, 6, A or E: a random MAC. Never tie money to it." },
{ t: "Eight homes, one evening", les: 42, say: "Several homes in one street have a slow or broken connection since yesterday evening. Two technicians have already changed routers.", key: 2, tr: [
  ["08:00:00", "OLT", "NOC", "Port 0/3", "61 of 64 ONTs in operation", "Most work. So the port and the main fibre are fine."],
  ["08:00:10", "OLT", "NOC", "Light at ONTs 1 to 24", "−19 to −21 dBm, as last week", "These homes have what they should have."],
  ["08:00:20", "OLT", "NOC", "Light at ONTs 25 to 32", "−28 to −29 dBm. Last week −20 to −21", ""],
  ["08:00:30", "OLT", "NOC", "Light at ONTs 33 to 64", "−19 to −22 dBm, as last week", "Also fine."],
  ["08:01:00", "Inventory", "NOC", "ONTs 25 to 32", "All behind splitter S4, in the box at house 12", "It helps to find the place. But the proof is the light."]],
  why: "Exactly the homes behind one splitter have lost about 8 dB at the same time. So the damage is in the common piece, at this splitter or just before it, not in the homes.",
  q: ["The fibre to splitter S4 is bent or dirty", "Eight routers broke on the same evening", "The laser of the OLT port is too weak"],
  fix: "Send one technician to the box at house 12, with an OTDR and cleaning tools, and stop the visits to the homes. Then add a rule: if several homes behind one splitter lose more than 3 dB together, make one ticket.",
  code: "Compare the light with last week and with the neighbours. A common loss has a common place." },
{ t: "The match freezes after four minutes", les: 43, say: "After a new switch was installed, live TV freezes about four minutes after each channel change. Changing the channel helps, for four minutes.", key: 3, tr: [
  ["20:00:00", "TV box", "Switch", "IGMP Join", "Channel 5", "The box asks for the channel. Normal."],
  ["20:00:00", "Switch", "TV box", "Stream", "Channel 5, 8 Mbps", "The picture is there at once. So the way is right."],
  ["20:02:05", "Router", "Switch", "Log", "IGMP query: off on this network", "Here a setting is missing. What it does shows a bit later."],
  ["20:04:20", "Switch", "Log", "Group removed", "Channel 5: no report for 260 seconds", ""],
  ["20:04:21", "TV box", "Customer", "Picture", "Frozen", "The stream has stopped. The box is still waiting."]],
  also: 2, why: "Nobody asks: are you still watching? So the box doesn't answer, and after 260 seconds the switch believes that nobody is there.",
  q: ["Nobody sends the regular IGMP question", "The TV stream is too large for the line", "The box has lost its IP address"],
  fix: "Turn on the IGMP querier in this network, normally on the router. In the acceptance test of TV, watch one channel for at least ten minutes, not one.",
  code: "Freezes after a fixed time, about 260 seconds: look for the missing IGMP query." }
);
WORDS.push(...`DFS|Rule in the 5 GHz band: leave the channel when radar is there.
Air time|The time a device uses the channel. The real currency of WiFi.
OFDMA|Several devices share one turn on the channel. New in WiFi 6.
MLO|One WiFi 7 connection over several bands.
802.11k / v / r|Help for moving: neighbour list, suggestion, fast login.
SAE|The password login of WPA3. No guessing from a recording.
OWE|Encryption for open networks, without a password.
4-way handshake|Four messages that make the fresh keys between phone and access point.
Captive portal|Login page that appears before a guest gets internet.
Walled garden|Addresses that are open before the login.
OpenRoaming|Large group of WiFi networks and providers with automatic login.
RadSec|RADIUS inside TLS, for the way through the internet.
XGS-PON|Fibre access with 10 Gbps in both directions on one PON.
Light budget|Loss that is allowed between OLT and ONT, in dB.
T-CONT|Queue group in the ONT that gets sending time.
GEM port|Label for one kind of traffic on a PON.
DBA|Method of the OLT to share the upstream time.
QinQ|Two VLAN tags, one inside the other.
IGMP|How a TV box joins and leaves a multicast channel.
OTDR|Tool that finds cuts and losses in a fibre by the echo of light.
Homes passed / take rate|Homes that could buy, and the share that does.`.split("\n").map(l => l.split("|")));
// Voice deep dive (lessons 44 to 47)
LESSONS.push(
{ ph: 3, g: "Voice deep dive: from the SIM to the last word", t: "IMS: signing in for voice", s: "SIP, the CSCFs, Cx and the two registrations", flow: "imsreg", parts: [
  part("Why does voice need its own core?", "A road brings you to the wedding hall. But the road doesn't know who is invited, where you sit and when the music starts. For this you need someone in the hall.",
    line(["Phone", "4G core", "*IMS"], "", "APN ims"),
    p("The 4G core carries packets. It doesn't know what a call is. <b>IMS</b> is the voice core behind it: it knows numbers, finds the other person, and gives services such as call forwarding.") + tb("Question|Answered by", "Is the phone allowed in the network?|MME, HSS", "Does the voice have a good lane?|PCRF, PGW", "Who is called, and where is this person?|IMS", "What does the call cost?|TAS with the OCS") + p("The phone opens a second session for it, with the APN <b>ims</b>, beside the internet session. Its signalling uses <b>QCI 5</b>, the voice itself <b>QCI 1</b>."),
    "4G carries, IMS connects. Two logins, two places to look for a fault.", { fail: "Data works, so the team says: the network is fine. But the second session was never built, and nobody can call." }),
  part("Four desks in one hall", "At the hotel, the doorman lets you in, the reception looks up your booking, your personal host knows your wishes, and the kitchen does the special things.",
    line(["*P: door", "I: lookup", "S: host", "TAS"]),
    tb("Node|Job|Talks to", "P-CSCF|The phone's only contact. Protects SIP, asks for the voice lane|PCRF, over Rx", "I-CSCF|Finds the right S-CSCF|HSS, over Cx", "S-CSCF|Keeps the registration, follows the filters of the profile|HSS over Cx, TAS over ISC", "TAS|Services: forwarding, waiting, conference, charging|HSS over Sh, OCS over Ro") + p("In products, several of these often run in one box, and the P-CSCF is often part of an <b>SBC</b>, the border guard for voice."),
    "P is the door, I looks up, S is the host, TAS does the services."),
  part("SIP: letters that people can read", "Unlike Diameter, SIP looks like an email: who from, who to, which subject. You can read it without a dictionary.",
    fan("SIP answer", "1xx: working on it", "*2xx: yes", "4xx 5xx 6xx: no"),
    tb("Request|Meaning", "REGISTER|I'm here", "INVITE|I'd like to talk", "UPDATE, PRACK|Small steps before the call is up. UPDATE also checks later if it still lives", "BYE|I hang up", "CANCEL|I've changed my mind before you answered") + tb("Header|Question", "From, To|Who, to whom? Can be faked", "P-Asserted-Identity|The number that the network has checked", "Call-ID|Which call is it? Follow this one", "Via|Which way does the answer take back?", "P-Access-Network-Info|From 4G, 5G or WiFi, and which cell?") + p("The <b>SDP</b> is the attachment: codecs, addresses and ports for the voice."),
    "Follow the Call-ID. Trust P-Asserted-Identity, not From.", { fail: "A server in the middle starts a second call with its own Call-ID. You filter by the first one and believe that the call ends there." }),
  part("Why is the first answer a no?", "You knock. A voice says: what's the secret word for today's question? You answer, and the door opens. The first no was part of the plan.",
    { h: 170, n: { p: [55, 85, "Phone"], a: [230, 30, "401 + question"], b: [230, 85, "Answer of the SIM"], c: [230, 140, "200 OK", "h"] }, l: [["p", "a"], ["p", "b"], ["p", "c"]] },
    p("The first REGISTER brings a <b>401</b> with a challenge. The SIM calculates the answer, as you know it from the attach (AKA). The second REGISTER carries it. Then comes 200 OK.") + tb("Name|What it is", "IMPI|The private name, for the login. Like the IMSI", "IMPU|The public name: a number or a SIP address. A person can have several", "ISIM|An own application on the SIM for this. If it's missing, the names are made from the IMSI"),
    "One 401 for each sign-in is healthy. If 401 comes again and again and no 200 follows, look for a fault.", { fail: "The alarm says: 50 percent of all REGISTER messages fail. It counts each first 401 as an error." }),
  part("Cx: your Diameter skills in voice", "The reception doesn't know the guests by heart. It asks the office: is this person booked, who takes care of them, what did they order?",
    line(["I / S-CSCF", "*HSS", "Profile"], "Cx"),
    tb("Message|Who asks|Question", "UAR / UAA|I-CSCF|May this person register? Which S-CSCF?", "MAR / MAA|S-CSCF|Give me the keys for a challenge", "SAR / SAA|S-CSCF|I serve this person now. Give me the profile", "LIR / LIA|I-CSCF|Somebody calls this number. Which S-CSCF has it?", "RTR, PPR|HSS|Throw this person out. The profile has changed") + p("You know the pattern from S6a: ask for keys, report who serves, get the profile. Only the names are different."),
    "UAR and LIR come from the I-CSCF, MAR and SAR from the S-CSCF.", { fail: "Everyone can call, nobody can be called. Look at LIR: only incoming calls need it.", arch: "Some operators use the same HSS for data and voice, others have two. In a migration, ask this first: a new SIM must then be created in both." }),
  part("Staying signed in", "A library card is valid for a year. If you don't renew it, your name disappears from the list, although you still think that you're a member.",
    line(["*Registered", "Renew", "Ended"]),
    p("The registration has an end. The phone renews it before. In between, the S-CSCF tells the TAS about it (<b>third-party registration</b>), so the services know that you're there.") + ul("Phone switched off properly: it signs out", "Battery empty: the network finds out only at the next call, or when the time has run out", "S-CSCF loses its memory: the phone believes that it's registered, the network doesn't"),
    "The phone and the network each have their own opinion. The registration time brings them together.", { fail: "An S-CSCF restarts empty. Outgoing calls repair themselves, because the phone hears an error and registers again. Incoming calls stay dead until then.", arch: "A long registration time saves load, a short one shortens such faults. Ask if S-CSCF data are copied, or can be restored from the HSS." })
] },
{ ph: 3, t: "A call, from the first digit to the bill", s: "Offer, lane, ringing, charging, other operators", flow: "call", parts: [
  part("Two halves of one call", "When you send a parcel, your post office checks if you've paid. The post office of the other side checks if the receiver is at home or has moved.",
    line(["*A's side", "HSS: where?", "*B's side"]),
    p("Each call has two halves, also when both people have the same operator:") + tb("Half|Services", "Originating: the caller|Is it allowed? Is there balance? Hide the number?", "Terminating: the called one|Forward? Busy? Voicemail? Which device?") + p("Between the halves, someone must find the number: in the own network with <b>LIR</b>, otherwise with a number database (often <b>ENUM</b>, or a query for moved numbers)."),
    "First ask: which half is broken? The caller's or the called one's?", { fail: "The complaint says: I can't call my brother. Half an hour later you find that nobody can call the brother." }),
  part("Agreeing on a language", "Two people meet. One says: I speak Gujarati, Hindi and English. The other says: Hindi is good. From then on nobody discusses it.",
    fan("Offer", "AMR: narrow, old", "*AMR-WB: HD voice", "EVS: best"),
    p("The INVITE carries an <b>offer</b> with codecs, the answer picks from it.") + tb("Codec|Sound|Rate", "AMR (narrowband)|Like an old phone|up to 12.2 kbps", "AMR-WB|HD voice|often 12.65 or 23.85", "EVS|Better, also with lost packets|often 9.6 to 24.4") + p("Every 20 ms one packet leaves, so 50 a second. With all headers over IPv6, a call needs about 38 kbps in each direction at 12.65, and about 49 at 23.85. On the radio the headers are packed small."),
    "Offer, answer, done. No common codec means: someone must translate, or there's no call.", { fail: "Calls to one partner sound dull. A translator in the middle changes HD voice to the old codec and back. Nobody noticed, because the calls work." }),
  part("First the lane, then the ringing", "A good waiter doesn't call you to the table before it's laid. Otherwise you sit there and look at an empty plate.",
    line(["183", "*Lane ready", "180 rings"]),
    p("The phone of the called person gets the INVITE, but it doesn't ring yet. It answers with <b>183</b>: I agree on this codec, let's prepare. Then both sides build their QCI 1 lane.") + ul("<b>P-CSCF to PCRF</b>: AAR with codec and ports, for each side", "<b>PCRF to PGW</b>: RAR with the rule", "<b>UPDATE</b>: my lane is ready", "Only now: <b>180 Ringing</b>") + p("This is called <b>preconditions</b>. Some networks leave it out, to be faster."),
    "183 prepares, 180 rings, 200 is picked up.", { fail: "Calls take eight seconds until they ring. SIP looks clean, but between AAR and the lane there are five seconds.", arch: "Voice setup is a chain of six systems. Give each one a time budget. Good networks ring in 2 to 4 seconds from VoLTE to VoLTE." }),
  part("When does the money start?", "In a taxi the meter starts when you get in, not when you call the taxi. And if you wait in front of the door for ten minutes?",
    line(["180", "*200 OK", "BYE"], "free", "paid"),
    p("Normally charging begins with <b>200 OK</b> for the INVITE: someone has picked up. Before that, a message or ringing tone may be heard (<b>early media</b>), and it's free.") + p("For prepaid, the TAS asks the OCS for time over <b>Ro</b>, the same family as Gy: reserve 60 seconds, report, reserve again. When the balance ends, it plays a message and ends the call.") + p("The data core should <b>not</b> charge these packets: the ims APN is normally free there, or the customer pays twice."),
    "Voice is counted in the TAS by seconds, not in the PGW by bytes.", { fail: "A new plan charges all data, also on the APN ims. Customers pay for minutes and for megabytes of the same call." }),
  part("How a call ends, and what the number says", "Behind a closed door there can be many reasons: nobody at home, already has a guest, doesn't like you, or the bell is broken.",
    fan("No call", "486: busy", "480: not there", "*503: network"),
    tb("Code|Meaning|Whose problem?", "486|Busy|Normal", "480|Not reachable at the moment|Phone off, or registration lost", "487|The caller gave up|Normal, but ask: after how long?", "404|Number unknown|Number data, HSS", "403|Not allowed|Barring, profile", "408, 504|Someone didn't answer|Look one step further on", "500, 503|Server fault or overload|Network, act now") + p("In reports, never add them all up. 486 and 487 aren't network faults."),
    "Codes say who refused, not always why. Look for the node that sent it first.", { fail: "The success rate falls to 60 percent on New Year's Eve. All lines were busy: 486, not a fault." }),
  part("Leaving your own network", "At the border your letter gets a new envelope. The guard also checks what's inside, and hides which room of the ministry it came from.",
    line(["S-CSCF", "*Border", "Partner"]),
    tb("Partner|Way|Node", "Another operator with IP|SIP to SIP|IBCF, usually an SBC", "Old network|SIP to ISUP, voice is changed too|MGCF and media gateway", "Moved number|First ask the number database|ENUM or MNP query") + p("At the border, codecs, number formats and headers often don't match. Most voice projects between operators are about these three, not about capacity."),
    "At the border: formats, codecs, addresses. In this order.", { fail: "One side sends +91 98…, the other expects 098…. All calls in one direction fail with 404.", arch: "In a tender for interconnect, ask for a test list with 30 calls: forwarding, hidden number, long calls over 30 minutes, tones, fax if needed. Simple calls always work." })
] },
{ ph: 3, t: "Voice over WiFi, 5G and abroad", s: "VoWiFi, VoNR, emergency calls, SMS, roaming", flow: "vowifi", parts: [
  part("Calls through a foreign house", "You walk through a stranger's garden to your office. The garden isn't yours, so you go through a closed tunnel. At the end you show your badge, as always.",
    line(["Phone", "WiFi", "*ePDG", "IMS"], "", "IPsec"),
    p("With <b>VoWiFi</b> the phone builds a tunnel to the <b>ePDG</b>. The SIM proves itself with EAP-AKA to the AAA. Behind the tunnel stands the usual PGW, and the phone registers in the same IMS.") + tb("Interface|Between|You know it as", "SWu|Phone and ePDG|IPsec", "SWm|ePDG and AAA|Diameter with EAP", "SWx|AAA and HSS|Keys and profile", "S2b|ePDG and PGW|GTP", "S6b|PGW and AAA|Stores which PGW is used") + p("The IMS sees nearly the same call. Only P-Access-Network-Info says: WiFi."),
    "Three of these five interfaces end at your AAA: SWm, SWx and S6b.", { arch: "There's no QCI 1 in a home router. You can promise a good setup, but not the sound. Write this sentence into each VoWiFi offer." }),
  part("Out of the door during a call", "You talk on the phone and change from the house to the car. Nobody hears it, because the other side still holds the same end of the line.",
    { h: 170, n: { p: [50, 85, "Phone"], w: [170, 35, "WiFi, ePDG"], l: [170, 135, "4G"], g: [290, 85, "Same PGW", "h"] }, l: [["p", "w"], ["p", "l"], ["w", "g"], ["l", "g"]] },
    p("The trick is the <b>same PGW</b>. The phone attaches over 4G and says: this is a handover. The MME gets the PGW's name from the HSS and goes to it. So the IP address stays, and SIP doesn't notice.") + ul("The phone decides when to change, by its own limits", "The voice lane must be built again in 4G: QCI 1", "In the other direction it's the same, through the ePDG"),
    "Same PGW, same address, same call.", { fail: "The HSS doesn't know the PGW, so the MME refuses the handover (cause 54). The phone starts again as new. New address, dead call.", arch: "Compare the limits for changing. If WiFi is left too late, each call at the front door is bad for ten seconds, and customers turn WiFi calling off." }),
  part("5G: talk here, or step outside?", "In the new office there's no phone yet. When it rings, you quickly walk to the old office. It works, but everyone waits for a moment.",
    fan("Call on 5G", "*VoNR: stay", "EPS fallback: to 4G", "Data then: 4G speed"),
    tb("|VoNR|EPS fallback", "Voice on|5G, with 5QI 1|4G, with QCI 1", "Extra time for setup|Little|About 1 to 3 seconds", "Data during the call|5G|4G", "Needs|Dense 5G, good neighbours to 4G|N26, or another prepared way to 4G") + p("Most networks begin with EPS fallback and turn on VoNR later, area by area. Both use the same IMS."),
    "Fallback is the safe start. VoNR is the goal when 5G has no holes.", { fail: "VoNR is turned on in the whole city on one day. At the edge of the 5G cells, the calls drop: the way back to 4G was never tuned." }),
  part("The call that must always work", "In the hospital, the emergency entrance has no reception. First you get help. The name comes later.",
    line(["112", "*E-CSCF", "Police"]),
    p("Emergency calls have their own rules:") + ul("The phone uses any network it finds, also without a valid SIM where the law allows it", "An own session for emergency, with high priority (ARP)", "The <b>E-CSCF</b> finds the right centre by <b>location</b>, not by number", "The location is sent along: cell, or better, GPS of the phone") + p("On WiFi, the phone first tries a mobile network. WiFi often doesn't say exactly where the person is. Rules differ by country."),
    "For emergency calls: no balance, no barring, no login that can fail. And the location.", { fail: "After the 3G switch-off, the network was tested with the operator's own phones. An old phone of a guest had no VoLTE emergency call.", arch: "Emergency calls belong in the first chapter of each voice design, with a test plan and a signature. Here a fault can cost a life." }),
  part("SMS lives in three worlds", "A postcard can go by train, by bus or by bicycle. The reader doesn't care. But if the bank's code doesn't arrive, they care very much.",
    fan("SMS", "*Over IMS: SIP", "Over MME: SGs", "5G: SMSF, NAS"),
    tb("Way|Used when", "SMS over IMS|The phone is registered for voice, also over WiFi", "SMS over SGs|4G phone, old MSC still there", "SMS in MME (SGd)|4G phone, no MSC needed. SGd is Diameter", "SMS over NAS with the SMSF|5G phone without SMS over IMS") + p("The SMS centre must know which way works at the moment. It asks the HSS or UDM. If the answer is old, the SMS waits until the phone shows up again."),
    "SMS looks small, but it carries bank codes. Treat it like an important service.", { fail: "The MSC is switched off, SGs with it, and nobody built SGd. Phones without IMS still have data, but no codes from the bank.", arch: "Before you switch off an MSC, count for one week which SMS take which way. The surprise is usually in machines and old phones." }),
  part("Calls from another country", "In a foreign city you can eat at the hotel of your own chain: the food is as at home, but it comes from far. Or you eat locally, and the two kitchens settle the bill.",
    { h: 170, n: { p: [50, 85, "Guest"], v: [165, 85, "Visited 4G"], h: [287, 85, "Home IMS", "h"] }, l: [["p", "v"], ["v", "h", "S8"]] },
    p("The usual way today is <b>S8 home routing</b> (S8HR): the visited network only carries the packets. PGW, PCRF, IMS and services are at home.") + ul("Good: quick to start with a new partner, all services as at home", "The visited network must allow QCI 1 and QCI 5 for guests", "Delay: the voice travels home and back", "Emergency calls are still handled locally", "Local laws, for example on interception, need their own solution") + p("When 2G and 3G are gone, a guest without VoLTE roaming has no voice at all."),
    "S8HR: voice is made at home. The guest network is only a good road.", { fail: "Data roaming works with 200 partners, VoLTE roaming with 30. In a country without 3G, your customers can surf but not call.", arch: "Make a list by country: 3G end date, VoLTE roaming yes or no, number of your travellers. Sort it. That's your work plan." })
] },
{ ph: 3, t: "Voice quality and faults", s: "What you hear, what you measure, where to look", flow: "drop", parts: [
  part("What makes a voice bad?", "A song on the radio: some crackling is fine, a gap in the word isn't. And if the answer comes a second later, both people talk at the same time.",
    fan("Bad voice", "Delay: both talk", "*Loss: words missing", "Jitter: robot"),
    tb("Fault|Good|You hear", "Delay, mouth to ear|Under 150 ms. Up to 400 is possible|Interrupting each other", "Lost packets|Under 1 percent|Holes, metal sound", "Jitter|A buffer hides 20 to 60 ms|Robot, or more delay") + p("The <b>MOS</b> puts it into one number from 1 (bad) to 5. HD voice reaches a bit over 4. Most systems calculate it from loss, delay and codec. Nobody has really listened."),
    "Loss makes holes, delay makes people interrupt, jitter becomes one of the two.", { fail: "The average MOS is 4.1, and all are happy. But one cell with 2.0 hides in it. Look at the worst five percent, not at the average." }),
  part("Five numbers for the morning", "A doctor doesn't measure everything. Temperature, pulse, pressure: three numbers, and you know who needs help first.",
    fan("Each morning", "*Registered?", "Set up? How fast?", "Dropped? Clear?"),
    tb("Number|Good value, roughly|If it's bad", "Registration success|Over 99 percent, without the first 401|HSS, S-CSCF, P-CSCF", "Call setup success|Over 99 percent, without busy|Bearer, partner, TAS", "Setup time|2 to 4 seconds|PCRF, fallback, number query", "Drop rate|Under 0.5 percent|Radio, handover", "Silent calls|Under 0.5 percent|Bearer, SBC, addresses") + p("Always split them: by cell, phone model, access (4G, 5G, WiFi) and partner. One phone model after a software update explains many mysteries."),
    "Registered, set up, fast, held, heard. In this order.", { arch: "When you sell a voice core, agree on these five with their exact formula before the contract. Two suppliers count success in two ways, and both are right." }),
  part("Silence: who doesn't hear whom?", "Two people stand at a wall with two pipes, one for each direction. If one pipe is blocked, one talks and the other says: hello, hello?",
    { h: 170, n: { a: [55, 85, "A"], x: [170, 85, "SBC", "h"], b: [285, 85, "B"] }, l: [["a", "x", "RTP"], ["x", "b", "RTP"]] },
    tb("What happens|Look at", "Nobody hears anything|Voice lane, codec, SBC", "One side hears nothing|Address in the SDP, filters, firewall", "Silence after some time|Handover, NAT timer", "Call ends after a fixed time|Session timer", "Silence at the start only|Lane comes late", "Echo|The other person's phone or headset") + p("First question: do voice packets (<b>RTP</b>) arrive at the SBC from both sides? The SBC counts them. Within a minute you know which of the four pieces is guilty."),
    "Count RTP at the SBC: from A, to B, from B, to A.", { fail: "Everyone looks at SIP for two days. SIP is perfect: it has built the call correctly, to the wrong address." }),
  part("One call, many traces", "Six cameras saw the same car. Each has its own time and picture. The number plate brings them together.",
    fan("One call", "SIP: Call-ID", "*Rx, Gx: IP address", "Bills: ICID"),
    p("To follow a call over all nodes, you need a bridge between the numbers:") + tb("From|To|With", "SIP|Rx|IP address of the phone, ports in the SDP", "Rx|Gx|The PCRF binds both by IP address", "SIP on both sides of a server|One call|ICID in P-Charging-Vector", "IMS|TAS and bill|ICID in the record") + p("That's close to your daily work: Rx and Gx are your field, SIP is only the first part of the way."),
    "Call-ID for one piece, ICID for the whole call, IP address for Rx and Gx.", { arch: "In a tender for monitoring, ask: show me one call over SIP, Rx, Gx, radio and bill on one page. Few can, and it halves the time for each fault." }),
  part("When everyone calls at once", "After a power cut, the whole street turns on the lights in the same second. The fuse blows again, and it starts from the beginning.",
    line(["Failure", "*Register wave", "Limit it"]),
    p("A P-CSCF with 10 lakh phones fails. All register again:") + ul("10 lakh phones in 10 minutes: about 1,700 a second", "Each one needs two REGISTER, about four Cx questions, and a message to the TAS", "So the HSS gets about 7,000 requests a second, only for voice") + p("Protection: <b>503 with Retry-After</b> (come back in 5 minutes), a random waiting time in the phone, and a limit in the P-CSCF. Emergency calls always pass."),
    "Protect the HSS. It's needed for data, voice and SMS at the same time.", { fail: "The voice core is back after two minutes. The HSS isn't, because of the wave. Now data fails too.", arch: "The same thought as with the BNG and your AAA. If you can calculate one, you can calculate the other." }),
  part("Fraud: calls that cost money", "Somebody rings once and hangs up. You call back out of politeness, and pay five dollars a minute to an island.",
    fan("Voice fraud", "*Call-back trap", "Hacked office PBX", "False number"),
    tb("Trick|How it works|What helps", "Wangiri|Rings once, waits for the call back|Block number ranges, warn", "Hacked PBX|At night, thousands of calls to expensive numbers|Limits by customer and hour, alarm", "False caller number|Pretends to be your bank|Check P-Asserted-Identity at the border, national rules", "SIM box|Foreign calls appear as local ones|Look for SIM cards that only call and never move") + p("The SBC protects the door: it hides your inner addresses, limits calls and drops broken messages."),
    "Fraud happens at night and on holidays. Limits must work without people.", { fail: "The alarm for expensive calls arrives by email on Friday evening. On Monday the bill is higher than the customer's yearly revenue.", arch: "You can build a good limit with things you know: OCS, a spending limit, and a rule that doesn't need anyone awake." })
] });
Object.assign(FLOWS, {
imsreg: { t: "A phone signs in for voice", s: "Two rounds: first the question, then the answer. The ims session is already there", n: ["Phone", "P-CSCF", "I-CSCF", "S-CSCF", "HSS", "TAS"], st: [
  [0, 1, "REGISTER", "SIP", "The phone knows the P-CSCF from its ims session.", "The session came without a P-CSCF address: the phone doesn't know where to register."],
  [1, 2, "REGISTER on", "SIP", "The P-CSCF finds the home network by the name in the message."],
  [2, 4, "UAR: allowed?", "Cx", "May this person register, and with which S-CSCF?"],
  [4, 2, "UAA", "Cx", "Yes. Nobody serves this person yet, so choose one.", "5001: the customer isn't created for IMS. Data works, voice doesn't."],
  [2, 3, "REGISTER to host", "SIP", "The I-CSCF has chosen an S-CSCF."],
  [3, 4, "MAR: keys?", "Cx", "The S-CSCF needs a challenge for this SIM."],
  [4, 3, "MAA", "Cx", "Random number, network proof, expected answer and two keys."],
  [3, 1, "401 + question", "SIP", "Back over the I-CSCF. The P-CSCF takes out the two keys and keeps them."],
  [1, 0, "401", "SIP", "The phone gets only the question, not the keys."],
  [0, 0, "SIM calculates", "in the SIM", "The same method as in the attach."],
  [0, 1, "REGISTER + answer", "SIP in IPsec", "Phone and P-CSCF now protect their messages.", "The phone doesn't accept the chosen protection, or IPsec is blocked on the way: no second REGISTER arrives."],
  [1, 3, "REGISTER on", "SIP", "Over the I-CSCF, which asks the HSS again. Left out here."],
  [3, 4, "SAR: I serve", "Cx", "The answer was right. The HSS now marks the person as registered at this S-CSCF."],
  [4, 3, "SAA + profile", "Cx", "Public numbers and filters.", "One number is missing in the set: the customer can't be called on it."],
  [3, 0, "200 OK", "SIP", "Registered. The phone also learns for how long, and all its numbers."],
  [3, 5, "He's here", "ISC", "The filter says: tell the voice server.", "The TAS doesn't answer: the filter decides if the phone stays registered without services, or is signed out."] ] },
call: { t: "A VoLTE call, from INVITE to BYE", s: "Both people have the same operator. Some small messages are left out", n: ["Phone A", "P-CSCF", "S-CSCF", "TAS", "Phone B", "PCRF"], st: [
  [0, 1, "INVITE + offer", "SIP", "I'd like to talk to this number. I can do these codecs."],
  [1, 2, "INVITE", "SIP", "The P-CSCF adds the checked number of the caller."],
  [2, 3, "INVITE", "ISC", "The filter says: first to the voice server.", "The TAS doesn't answer: the filter decides if the call goes on without it or ends."],
  [3, 2, "Go on", "ISC", "Allowed, and enough balance."],
  [2, 1, "To B's side", "SIP", "LIR has shown where B is registered. B's services are checked too.", "The registration of B is lost: 480."],
  [1, 4, "INVITE", "SIP", "B's phone gets the call. It doesn't ring yet."],
  [4, 1, "183 + answer", "SIP", "This codec, these ports. I'm waiting for my lane."],
  [1, 5, "AAR, both sides", "Rx", "In reality one for each phone. Codec, speed and ports."],
  [1, 0, "183 + answer", "SIP", "Now A knows the codec too."],
  [5, 1, "Lanes are up", "Rx", "The PCRF has sent the rules over Gx, and the PGW reports that it worked.", "The cell is full: no lane. The call is refused, or starts without a guarantee."],
  [0, 4, "UPDATE: ready", "SIP", "My lane is ready. Is yours? B confirms."],
  [4, 0, "180 Ringing", "SIP", "Now it rings for B, and A hears the tone."],
  [4, 0, "200 OK", "SIP", "B has picked up."],
  [0, 4, "ACK", "SIP", "Understood. The setup is finished."],
  [3, 3, "Clock starts", "in the TAS", "The 200 OK came through here. From now on the call costs money."],
  [0, 4, "Voice", "RTP, QCI 1", "50 packets a second in each direction. It doesn't go through the CSCFs."],
  [0, 4, "BYE", "SIP", "A hangs up. The clock stops."],
  [1, 5, "STR", "Rx", "The lanes aren't needed any more.", "This message is lost: a voice lane stays without a call and holds radio room."] ] },
vowifi: { t: "WiFi calling is getting ready", s: "From the DNS question to the registration in IMS", n: ["Phone", "DNS", "ePDG", "AAA", "HSS", "PGW", "IMS"], st: [
  [0, 1, "Where's the ePDG?", "DNS", "The name is made from country and network code."],
  [1, 0, "Address", "DNS", "One or more addresses.", "No answer: no new WiFi calling, although all nodes are healthy."],
  [0, 2, "Start the tunnel", "IKEv2", "Agree on methods and keys, UDP 500.", "The hotel's firewall closes UDP 500 and 4500."],
  [0, 2, "Who I am", "IKEv2", "Name from the IMSI, and the wish: APN ims."],
  [2, 3, "EAP: this SIM", "SWm", "The ePDG passes the login on."],
  [3, 4, "MAR: keys?", "SWx", "The AAA asks for a challenge."],
  [4, 3, "MAA", "SWx", "The same method as in 4G."],
  [3, 0, "Question", "EAP-AKA", "Through the ePDG to the SIM."],
  [0, 3, "Answer", "EAP-AKA", "The SIM has calculated it."],
  [3, 4, "SAR", "SWx", "The AAA serves this person now."],
  [4, 3, "SAA + profile", "SWx", "Which APNs, and is WiFi access allowed?", "WiFi access is barred in the profile: refused here. No WiFi subscription at all: refused already in the MAA."],
  [3, 2, "Success + key", "SWm", "The key finishes the tunnel."],
  [2, 5, "Create Session", "S2b", "RAT type WLAN, APN ims."],
  [5, 2, "Address, P-CSCF", "S2b", "The PGW also tells the AAA its name, so that a later change to 4G finds it."],
  [2, 0, "Tunnel is up", "IKEv2", "With the inner address and the P-CSCF."],
  [0, 6, "REGISTER", "SIP", "As in 4G, but with the remark: I'm on WiFi."],
  [6, 0, "200 OK", "SIP", "After the usual 401 round. Now the phone shows WiFi calling."] ] },
drop: { t: "A call breaks in the tunnel", s: "How the network learns that one side is gone", n: ["Phone A", "eNB", "MME", "PGW", "PCRF", "P-CSCF", "Phone B"], st: [
  [0, 1, "Voice", "radio", "Everything is normal. The train goes into the tunnel."],
  [1, 1, "No signal", "in the eNB", "The eNB doesn't hear the phone any more."],
  [0, 1, "Can I return?", "radio", "The phone looks for a cell for a short time. Here it finds none.", "With a good neighbour cell in the tunnel, the call would go on here."],
  [1, 2, "Phone is lost", "S1", "Release request: radio connection lost."],
  [2, 3, "Voice lane is lost", "S11, S5", "Lanes with a guarantee don't survive this. The default lane stays."],
  [3, 4, "CCR-U: lost", "Gx", "The voice rule is inactive: loss of bearer."],
  [4, 3, "CCA-U", "Gx", "Received."],
  [4, 5, "ASR: voice lost", "Rx", "All flows of this call are gone, so the PCRF ends the Rx session. If only the video were lost, it would send RAR.", "It didn't ask: B talks to nobody, and the clock runs on."],
  [5, 4, "ASA", "Rx", "Received."],
  [5, 6, "BYE", "SIP", "The P-CSCF ends the call for the lost phone. On the way, the TAS stops the clock."],
  [6, 5, "200 OK", "SIP", "B's phone shows: call ended."],
  [5, 4, "STR", "Rx", "Close the Rx session for this call."],
  [4, 5, "STA", "Rx", "Done. Nothing is left over."] ] }
});
Object.assign(NEED, {
imsreg: ["This is the start: the phone says that it's here.", "The P-CSCF passes on only what it gets.", "The I-CSCF asks only when someone wants to register.", "The HSS answers only a question.", "The I-CSCF needs the answer before it can choose a host.", "The S-CSCF asks for keys only for a person who has arrived.", "The HSS answers only a question.", "The S-CSCF needs the challenge from the HSS first.", "The P-CSCF must get the 401 first.", "The SIM needs the question first.", "The phone needs the SIM's answer first.", "The P-CSCF passes on only what it gets.", "The S-CSCF reports only after the right answer.", "The HSS sends the profile only after the report.", "The S-CSCF needs the profile before it says yes.", "The filters come with the profile."],
call: ["This is the start: A dials.", "The P-CSCF passes on only what it gets.", "The S-CSCF needs the call before it can follow a filter.", "The TAS decides only when it has the call.", "The S-CSCF goes on only after the TAS.", "The call must first reach B's side.", "B can answer only an offer that it has.", "The codec and ports are known only after B's answer.", "A gets the answer only after B has given it.", "The PCRF must be asked first.", "A can say ready only when its lane is up.", "B rings only when both lanes are ready.", "B can pick up only when it rings.", "A confirms only a call that was picked up.", "The clock starts only with the 200 OK.", "They talk only after the setup.", "You can hang up only a call that exists.", "The lanes go only when the call is over."],
vowifi: ["This is the start: the phone needs an address.", "The DNS answers only a question.", "The phone needs the ePDG's address first.", "The name is sent only after the first keys are agreed.", "The ePDG must first know who is calling.", "The AAA asks only after the login has begun.", "The HSS answers only a question.", "The AAA needs the keys before it can ask the SIM.", "The SIM answers only a question.", "The AAA reports only after the right answer.", "The HSS sends the profile only after the report.", "The AAA must see the profile first.", "The ePDG builds the session only for an accepted phone.", "The PGW answers only a request.", "The ePDG needs the inner address first.", "The phone needs the tunnel and the P-CSCF address first.", "The IMS answers only a REGISTER."],
drop: ["This is the start: a normal call.", "The signal must be there before it can be lost.", "The phone looks for a new cell only after the loss.", "The eNB gives up only after some time.", "The MME hears it from the eNB.", "The PGW must first learn that the lane is gone.", "The PCRF answers only a report.", "The PCRF must know it before it can tell others.", "The P-CSCF answers only a message.", "The P-CSCF ends the call only after the news.", "B answers only the BYE.", "The P-CSCF closes the Rx session only after the PCRF's message.", "The PCRF answers only the request."]
});
Object.assign(EITHER, { imsreg: [[14, 15]], call: [[7, 8], [8, 9], [13, 14], [14, 15]], drop: [[6, 7], [6, 8], [6, 9], [6, 10], [6, 11], [8, 9], [8, 10], [9, 11], [9, 12], [10, 11], [10, 12]] });
QUIZ.push([
  ["Data works, but the phone can't call. What do you check first?", "The ims session and the registration", "The speed of the internet plan", "The number of antennas", "The quota in the OCS for data", "Voice has a second session and a second login."],
  ["What does the first 401 to a REGISTER mean?", "It's the normal question to the SIM", "The customer is blocked", "The HSS is down", "The password has expired", "The second REGISTER carries the answer."],
  ["Which header shows the number that the network has checked?", "P-Asserted-Identity", "From", "Contact", "Via", "From can be written by anyone."],
  ["Which Cx question is needed only for incoming calls?", "LIR", "MAR", "SAR", "UAR", "It asks which S-CSCF serves the called number."],
  ["What does the S-CSCF get with SAA?", "Public numbers and filters", "The voice packets", "The price of a minute", "The address of the ePDG", "The filters decide which calls go to the TAS."],
  ["An S-CSCF restarts with an empty memory. Who notices it last?", "People who are being called", "People who make a call", "The monitoring of the S-CSCF", "People who switch on their phone", "An outgoing call gets an error, and the phone registers again. An incoming one only fails."]
], [
  ["What is agreed with offer and answer?", "Codec, addresses and ports", "The price of the call", "The number of the S-CSCF", "The length of the call", "They travel in the SDP."],
  ["Why doesn't B's phone ring at once?", "The voice lanes are prepared first", "The HSS counts the balance", "B's phone is looking for WiFi", "The TAS plays a message to B", "With preconditions, 180 comes only when both lanes are ready."],
  ["When does charging for a call normally begin?", "With 200 OK for the INVITE", "With the INVITE", "With 180 Ringing", "With the AAR on Rx", "Somebody has picked up."],
  ["Which code isn't a network fault?", "486", "503", "500", "504", "Busy is normal. Don't count it as a failure."],
  ["All calls to one partner fail with 404, in one direction. What do you suspect?", "The number format", "The radio", "The codec", "The quota", "For example +91 against 0 at the start."],
  ["Customers pay for minutes and also for data of the same call. What's wrong?", "The APN ims is charged in the data core", "The TAS starts the clock too early", "The codec is too large", "The partner sends double records", "This APN is normally free in the PGW."]
], [
  ["Why does a call survive the change from WiFi to 4G?", "The same PGW keeps the IP address", "The phone calls again quickly", "The ePDG goes with the phone", "The WiFi router tells the eNB", "The MME gets the PGW's name from the HSS."],
  ["What does EPS fallback do?", "It moves the phone to 4G for the call", "It sends the voice over WiFi", "It lowers the codec", "It ends data for the customer", "The setup takes one to three seconds longer."],
  ["How does the network choose the right emergency centre?", "By location", "By the price plan", "By the caller's home address in the CRM", "By the free lines of the TAS", "That's the job of the E-CSCF."],
  ["The MSC and SGs are switched off, and the MME has no SGd. Which phones lose their SMS?", "4G phones without SMS over IMS", "All 5G phones", "Phones on WiFi calling", "None, because SMS uses data", "They have no other way."],
  ["What does the visited network do in S8 home routing?", "It carries packets with the right QoS", "It runs the voice services", "It charges the customer directly", "It stores the profile for ever", "PGW and IMS are at home. Emergency calls are the exception."],
  ["What can you not promise with WiFi calling?", "The sound quality on a foreign WiFi", "A login with the SIM", "Encryption up to the ePDG", "The same phone number", "There's no guaranteed lane in a home router."]
], [
  ["Words are missing, and the voice sounds like metal. What do you suspect?", "Lost packets", "Too much balance", "A wrong number format", "A long registration time", "From about one percent people notice it."],
  ["Why isn't the average MOS enough?", "Bad cells hide in it", "It's only for video", "It's measured in seconds", "It counts only busy calls", "Look at the worst five percent."],
  ["A hears B, but B doesn't hear A. SIP is clean. What do you check?", "The way of A's voice packets, and the address in B's SDP", "The registration of A", "The balance of B", "The filters in the S-CSCF", "Count RTP at the SBC, for each direction."],
  ["What connects a call in SIP with your trace on Rx and Gx?", "The IP address of the phone", "The Call-ID", "The cell name", "The S-CSCF's name", "The PCRF binds Rx and Gx by it."],
  ["A P-CSCF fails, and 10 lakh phones register again. Who needs protection most?", "The HSS", "The WiFi", "The billing", "The media gateway", "Data, voice and SMS all need it."],
  ["What should stop a hacked office PBX at 3 am?", "An automatic limit by customer and hour", "An email to the sales team", "The monthly bill", "A longer registration", "Fraud happens when nobody looks."]
]);
TRACES.push(
{ g: "Voice for experts", t: "They can call, but nobody reaches them", les: 44, say: "Since 8:30, some customers can't be called: the caller hears that they aren't reachable. If they make a call themselves, everything is fine afterwards.", key: 1, also: 4, tr: [
  ["08:10:12", "S-CSCF 1", "Phone B", "200 OK for REGISTER", "Valid for 60 minutes", "B is registered until 9:10, and will renew only at about 9:00."],
  ["08:31:00", "S-CSCF 1", "Log", "Restart finished", "Registrations in memory: 0", ""],
  ["08:44:05", "I-CSCF", "HSS", "LIR", "Who serves number …8812?", "Somebody calls B. The usual question."],
  ["08:44:05", "HSS", "I-CSCF", "LIA", "S-CSCF 1", "For the HSS nothing has changed. Nobody told it about the restart."],
  ["08:44:06", "S-CSCF 1", "I-CSCF", "480", "No registration for this number", "The S-CSCF has forgotten B. It asked the HSS with SAR (left out here), but no contact data were stored there. So: 480."]],
  why: "The S-CSCF has lost all registrations in the restart. The HSS still sends calls to it, and the phones don't know that they must register again.",
  q: ["The S-CSCF forgot its registrations", "The HSS has stored the wrong number for phone B", "B's phone has no voice lane"],
  fix: "Use an S-CSCF with copied registrations, or let it restore them from the HSS. As a quick help now, end the ims sessions in the core: the phones build them again and register. Running calls are cut. For the future, a shorter registration time shortens such faults. Before planned work, move the customers to another S-CSCF.",
  code: "Can call, but can't be called: compare the phone's registration, the HSS and the S-CSCF. All three must agree." },
{ t: "A quarter of an hour, then silence", les: 45, say: "Calls to one other operator end after about 15 minutes. Always. Nobody has pressed a button.", key: 2, tr: [
  ["18:00:00", "Our SBC", "Partner", "INVITE", "Session-Expires: 1800, refresher: caller's side", "Both sides agree: every half hour at the latest, somebody must say that the call still lives."],
  ["18:00:07", "Partner", "Our SBC", "200 OK", "Session-Expires: 1800", "Agreed. The call runs, the voice is fine."],
  ["18:15:07", "Our SBC", "Partner", "UPDATE, sent 11 times", "No answer", ""],
  ["18:15:39", "Our SBC", "Partner", "BYE", "Sent by our side", "32 seconds without an answer: the check has failed. So our side ends the call."],
  ["18:15:40", "Partner", "Our SBC", "200 OK", "For the BYE", "The connection to the partner is alive. Only the UPDATE got no answer."]],
  why: "After half of the time, our side asks if the call still lives. The partner never answers this UPDATE, so our side ends the call half a minute later.",
  q: ["The partner doesn't answer the sign of life", "The customer's balance is used up", "The voice lane is lost in the radio after a quarter of an hour"],
  fix: "Ask the partner to allow and answer UPDATE inside a running call. Until then, use re-INVITE for the refresh with this partner. Add a call of 40 minutes to the test list for each interconnect.",
  code: "Calls that end after a fixed time: look for Session-Expires, then for the refresh without an answer." },
{ t: "Nine seconds until it rings", les: 46, say: "On 5G phones, calls take about nine seconds until they ring. On 4G phones it's three. Voice quality is fine.", key: 2, tr: [
  ["12:00:00.000", "Phone", "P-CSCF", "INVITE", "Over 5G", "The call begins."],
  ["12:00:00.450", "SMF", "gNB", "Add voice flow", "5QI 1", "The usual order for a voice lane. It came quickly, so policy isn't the problem."],
  ["12:00:00.520", "gNB", "Phone", "Release, go to 4G", "Target: 4G frequency 1850. This site's 4G uses 1300 and 3050", ""],
  ["12:00:06.300", "Phone", "MME", "TAU Request", "From 4G", "Almost six seconds later. The phone had to search all bands first."],
  ["12:00:07.100", "MME", "eNB", "Voice bearer", "QCI 1", "From here on it goes at the usual speed."]],
  why: "The gNB sends the phone to a 4G frequency that doesn't exist here. The phone finds nothing there and searches everywhere, and this takes most of the time.",
  q: ["The gNB names the wrong 4G frequency", "The PCF needs too long for the rule", "The 4G cell has no room for one more voice lane"],
  fix: "Correct the list of 4G frequencies in each 5G cell, so that the gNB names one that is really on air there. Better: a real handover over N26 with a measurement before. Then measure the setup time again.",
  code: "EPS fallback: look at the time between the order to go and the first message in 4G." },
{ t: "Hello? Hello?", les: 47, say: "On calls to a new partner, our customers hear the other side, but aren't heard. SIP shows no error.", key: 1, also: 3, tr: [
  ["15:20:00", "Our SBC", "Partner", "INVITE", "SDP: our address 203.0.113.20, port 30200", "We say where we want to hear the voice. This works: we hear the partner."],
  ["15:20:03", "Partner", "Our SBC", "200 OK", "SDP: address 10.44.3.9, port 41000", ""],
  ["15:20:04", "Partner", "Our SBC", "RTP", "From 198.51.100.7, 50 packets a second", "Their voice arrives. But look at the sender: it isn't the address from their SDP."],
  ["15:20:04", "Our SBC", "10.44.3.9", "RTP", "No route to this address", "Our voice goes to an address that we can't reach. It follows from the SDP."],
  ["15:21:10", "Customer", "Partner", "BYE", "After 67 seconds", "Hello? Hello? Then someone gives up."]],
  why: "The partner writes a private address into its SDP. Our SBC sends the voice exactly there, and it's lost.",
  q: ["The partner's SDP has a private address", "Our customers have no voice lane", "The two sides have no common codec"],
  fix: "The partner must put its public address into the SDP, normally in its SBC. As a quick help, our SBC can send the voice to the address from which the partner's voice arrives. Test both directions before each new interconnect goes live.",
  code: "One side is silent: compare the address in the SDP with the address from which RTP really comes." }
);
WORDS.push(...`IMS|The voice core behind 4G and 5G: finds people and connects calls.
SIP|Language for calls. Readable like an email.
SDP|Attachment of a SIP message: codecs, addresses and ports.
CSCF|The SIP servers of IMS: P is the door, I looks up, S is the host.
TAS|Voice server for services such as forwarding and charging.
SBC|Border guard for voice between networks.
Cx|Diameter interface between CSCFs and HSS.
IMPI / IMPU|Private name for the voice login, and public numbers or addresses.
P-Asserted-Identity|Caller number that the network has checked.
AMR-WB / EVS|Codecs for HD voice.
Preconditions|The phone rings only when the voice lanes are ready.
Early media|Sound before the call is picked up. Normally free.
ENUM|Database that turns a phone number into an address.
IBCF / MGCF|Border nodes to other IP networks and to old networks.
VoWiFi|Calls over WiFi through the ePDG.
E-CSCF|IMS node for emergency calls. Chooses the centre by location.
S8HR|Roaming for voice: the call is made at home, the visited network only carries it.
RTP|The voice packets themselves.
MOS|Voice quality in one number from 1 to 5.
ICID|Number that connects all parts of one call for charging.
Session-Expires|Time after which a SIP call ends without a sign of life.
Wangiri|Fraud: rings once and hopes for an expensive call back.`.split("\n").map(l => l.split("|")));
// VoLTE, WiFi calling and offload for experts (lessons 48 to 51)
LESSONS.push(
{ ph: 3, g: "VoLTE, WiFi calling and offload: for experts", t: "VoLTE for experts", s: "SDP to Rx, radio tricks, SRVCC, services, launch", flow: "srvcc", parts: [
  part("From the SDP to your Rx message", "A bride's family orders food: 200 people, no onions, at 8 pm. The kitchen turns it into plates, stoves and cooks. The order and the kitchen list say the same, in two languages.",
    line(["SDP", "*Rx: AAR", "Gx: rule"], "P-CSCF", "PCRF"),
    p("The P-CSCF reads the SDP of a call and writes an AAR. You know the right side. Here is the left one:") + tb("In the SDP|In the AAR|In the network", "m=audio 49120|Flow-Description, Media-Type audio|Filter for this port", "b=AS:49|Max-Requested-Bandwidth|GBR and MBR of the lane", "a=rtpmap:97 AMR-WB|Codec-Data|The PCRF can take the exact rate", "a=sendrecv|Flow-Status: enabled|Open in both directions", "a=curr:qos local none|No AVP of its own. At most as text in Codec-Data|My lane isn't ready yet") + p("On hold, the SDP says <b>sendonly</b> or <b>inactive</b>. Then a new AAR can close a direction, while the lane stays."),
    "Port, speed, codec, direction: four SDP lines decide your rule.", { fail: "The SDP says b=AS:49, but the PCRF has a fixed limit of 40 kbps for voice. The best codec is cut, only when both phones can do it.", arch: "Ask how the PCRF finds the speed: from the codec, from b=AS, or from a fixed value. Three suppliers, three answers, and the capacity of each cell depends on it." }),
  part("How does a call survive in a weak cell?", "You shout across a windy field. You speak slowly, say each word several times, and leave out the greeting.",
    fan("VoLTE radio", "ROHC: small header", "*Repeat at the edge", "Sleep in between"),
    tb("Trick|What it does|Why it matters", "ROHC|Packs the 60 bytes of IPv6, UDP and RTP headers into a few bytes|The header is larger than the voice itself", "TTI bundling|Sends the same uplink packet in four subframes in a row (4 ms)|The phone's small transmitter reaches further", "Semi-persistent scheduling|Reserves a regular place, so not each packet needs an order|Saves control channel when many people talk", "DRX|The phone sleeps between two packets|The battery lasts longer") + p("In a call the <b>uplink</b> is usually the weak side: the tower has 40 watts, the phone 0.2."),
    "Small header, repeat, reserve, sleep. The uplink is the weak side.", { fail: "After a software update, ROHC is off. Nobody sees an alarm. But at the edge of the cell the calls break earlier than last week." }),
  part("SRVCC: changing the train at full speed", "Two trains run side by side for a moment. You step over, and your friend on the phone doesn't notice. But both conductors must have agreed before.",
    { h: 170, n: { p: [45, 85, "Phone"], m: [165, 35, "4G: MME"], s: [165, 135, "2G: MSC"], i: [290, 85, "IMS", "h"] }, l: [["p", "m"], ["p", "s"], ["m", "s", "Sv"], ["s", "i"]] },
    p("Lesson 31 showed what SRVCC is for. Here is what must be ready:") + tb("Piece|Where|Without it", "STN-SR: number of the anchor in the IMS|HSS profile, sent to the MME|SRVCC isn't allowed for this customer", "C-MSISDN: the customer's number|HSS profile|The IMS can't match the two halves", "SRVCC possible|MME to eNB, at the start, if the phone can do it too|The eNB never asks for it", "2G or 3G neighbours|eNB|No target", "Sv|MME to MSC|No contact") + p("With <b>eSRVCC</b> the anchor (ATCF and ATGW) stands in the network where the phone is. The other side doesn't have to change its voice path, so the gap is short: the goal is under 0.3 seconds."),
    "STN-SR in the profile, permission in the eNB, Sv to the MSC. All three, or the call drops.", { arch: "Before you spend money on SRVCC, ask for the date when 2G and 3G end. With a good 4G network at 700 to 900 MHz, some operators leave it out completely." }),
  part("Forwarding, waiting, three people", "In the hotel you can tell the reception: send my calls to my wife's room. You tell it once, and it works also when you sleep.",
    line(["Phone", "*TAS", "HSS"], "Ut", "Sh"),
    p("These services live in the <b>TAS</b>, not in the phone. The set of them is called MMTel.") + tb("Service|What happens", "Call forwarding|TAS sends the call on: always, if busy, no answer, not reachable", "Call waiting|TAS lets a second call through, the phone beeps", "Hold|The SDP changes the direction, the lane stays", "Conference|TAS calls a media server that mixes the voices", "Hide the number|The number travels on, marked as private, and the network of the called person hides it. Only at an untrusted border does the IBCF remove it") + p("The phone changes the settings over <b>Ut</b>, with XCAP, a kind of small web page for settings. This needs its own login and its own way through the network, often its own APN."),
    "The call goes over SIP, its settings go over Ut. Two ways, two faults.", { fail: "Calls are perfect, but the menu for call forwarding shows an error. Ut has no route, or the APN for it is missing in the profile. The voice team finds nothing." }),
  part("Why isn't VoLTE on, although all is built?", "The new motorway is open, but the navigation doesn't know it. So everybody drives through the village.",
    fan("VoLTE is on", "Phone knows us", "*Network says yes", "HSS: ims APN"),
    p("Three sides must say yes:") + ul("<b>The phone</b> has settings for your network. For many brands the maker must release them, after tests. A phone from abroad often lacks them", "<b>The network</b> says at the attach: <i>IMS voice over PS supported</i>", "<b>The HSS</b> has the APN ims with QCI 5, and an IMS profile", "<b>The phone registers</b>. Only now it can use VoLTE") + p("For a call to a person, the HSS is also asked: does voice over 4G work where the phone is at the moment? (T-ADS). Otherwise the call goes to the old network."),
    "Phone, network, profile, registration: count your customers at each of the four steps.", { fail: "The project is finished, 90 percent of the phones can do VoLTE, and 35 percent use it. The biggest gap was a switch in the phone settings that was off by default.", arch: "Plan three months for tests with the phone makers. It's the longest line in a VoLTE project plan, and no money makes it shorter." }),
  part("Turning off 2G and 3G", "The old village well is closed. Nearly everyone has a tap at home. But the shepherd, the school garden and the fire brigade used the well.",
    line(["Count", "*Help", "Switch off"]),
    tb("Who still needs it|What helps", "Phones without VoLTE|A list, a letter, a cheap new phone", "Phones with VoLTE, but not in your network|Ask the maker for settings", "Emergency calls of guests|Test foreign phones over VoLTE", "Lifts, alarms, meters, card readers|A project with each company, 12 to 24 months", "SMS over SGs|SGd or SMS over IMS", "Roaming guests|VoLTE roaming with their operators") + p("Do it by area, not by date only: one region first, then wait for four weeks."),
    "The last three percent need more time than the first ninety-seven.", { fail: "The 3G switch-off runs well. Two weeks later, a hospital reports that the emergency phones in 14 lifts are silent.", arch: "This is a service that you can sell: find old devices from data that you already have, RAT type and IMEI in your AAA, CDR and HSS." })
] },
{ ph: 3, t: "VoWiFi for experts", s: "Finding the ePDG, IKEv2, switching, sizing, law", flow: "wifihand", parts: [
  part("Finding the door from anywhere", "You're in a foreign city and call home: which taxi company should I take? It depends on where you are, and some cities allow only their own taxis.",
    line(["SIM", "DNS name", "*ePDG"]),
    p("The phone makes the name from the SIM. For MCC 001 and MNC 01:") + p("<b>epdg.epc.mnc001.<wbr>mcc001.pub.<wbr>3gppnetwork.org</b>") + ul("The MNC always gets three digits: 01 becomes 001", "The DNS is <b>public</b>, because the phone asks from any WiFi", "The answer can depend on the place: the nearest ePDG", "Abroad, the phone can first ask if the country wants a <b>local</b> ePDG to be used") + p("Many operators simply let all phones come to the ePDG at home, also from abroad."),
    "The name comes from the SIM, the address from public DNS, the choice from the place.", { fail: "The ePDG gets a new address. The DNS answer may be kept for 24 hours. For a day, half of the customers knock at an empty house.", arch: "Before each move, make the DNS time short, for example 5 minutes, a day earlier. It costs nothing and saves the evening." }),
  part("IKEv2, message by message", "At the bank's safe: first you agree to speak quietly. Then you show your card. Then the bank shows its card too. Only then you get the key to your box.",
    { h: 170, n: { p: [50, 85, "Phone"], a: [215, 30, "SA_INIT: keys"], b: [215, 85, "AUTH: who, EAP", "h"], c: [215, 140, "AUTH: address"] }, l: [["p", "a"], ["p", "b"], ["p", "c"]] },
    tb("Message|What's inside", "IKE_SA_INIT, UDP 500|Methods, key exchange, is there a NAT?", "IKE_AUTH 1, UDP 4500|Name from the IMSI, wish: APN ims, please an address and a P-CSCF", "Answer|Certificate of the ePDG, and the SIM's question (EAP-AKA)", "IKE_AUTH 2, 3|Answer of the SIM, then the final proof", "Last answer|Inner address, P-CSCF, tunnel is up") + p("If it fails, the ePDG tells the reason in a <b>Notify</b>:") + tb("Number|Meaning", "9000|WiFi access isn't allowed for this customer", "9001|Customer unknown", "9002|No subscription for this APN", "10500|Fault in the network", "11011|Not allowed in this country or network"),
    "INIT: keys. AUTH: who. EAP: proof. End: address. The Notify number tells the reason.", { arch: "Ask that the ePDG writes the Notify number and the Diameter result of the AAA into one line of the log. Then the first level of support can solve half of the cases." }),
  part("A quiet tunnel dies", "The night guard asks every few minutes: are you still there? If you don't answer three times, he locks your room and gives it away.",
    line(["Phone", "*Router", "ePDG"], "NAT", "alive?"),
    tb("Sign of life|Who sends it|For what", "NAT keepalive: one byte, about every 20 seconds|Phone|The home router doesn't forget the way", "Dead peer detection (DPD)|Both can|Is the other side still there?", "New keys (rekey)|Both can|Safety, every few hours", "SIP registration|Phone|The IMS knows where to ring") + p("The phone walks out of the WiFi without a goodbye. The ePDG notices it only after some unanswered questions. Until then the PGW believes that the phone is on WiFi."),
    "Router, tunnel, SIP: three clocks. The shortest one decides if it rings.", { fail: "To save load, somebody sets DPD to 30 minutes. Phones that left the WiFi without a 4G signal seem reachable for half an hour: callers hear silence before the voicemail.", arch: "Each sign of life costs battery in the phone and load in the ePDG. 10 lakh phones with a question every 10 minutes are about 1,700 a second, without a single call." }),
  part("When should the phone switch?", "At the bus stop: you don't leave a sitting place for the first bus that comes. And you don't wait until your bus has broken down.",
    fan("Which way?", "Prefer WiFi", "*Prefer 4G", "Limits and gaps"),
    p("The phone decides, by the operator's settings in it. The network can hardly help.") + tb("Setting|Example|If it's wrong", "Preference|WiFi preferred, or mobile preferred|Good 4G is unused, or cellar calls fail", "Join WiFi for voice|better than −70 dBm|Too low: bad calls", "Leave WiFi|weaker than −80 dBm|Too low: the call is already broken", "Gap between both|10 dB|Too small: back and forth", "Quality check|loss, delay|Only strength: strong WiFi with a dead line looks good") + p("The values are examples. Each maker has its own names and its own logic, so test each important phone model."),
    "Join late, leave early, and keep a gap. Strength alone isn't quality.", { fail: "At the edge of the garden the phone changes six times in one call. Each change means a new lane, and each time half a second is missing.", arch: "For most operators with a good 4G network, mobile preferred is the quieter start. WiFi then helps where the signal ends, and that's what customers wanted." }),
  part("Small packets, big boxes", "The post office doesn't suffer from ten heavy parcels. It suffers from a million postcards.",
    line(["33 bytes", "+ headers", "*160 bytes"], "voice", "WiFi"),
    p("One voice packet of AMR-WB 12.65 has about 33 bytes. With RTP, UDP and IPv6 it has 93. In the IPsec tunnel it grows to about 160: some <b>64 kbps</b> in each direction, instead of 38.") + p("An example for the ePDG: 10 lakh phones on WiFi, 3 percent talk at the busiest moment:") + ul("30,000 calls × 100 packets = <b>30 lakh packets a second</b>", "30,000 × 64 kbps × 2 = <b>3.8 Gbps</b>", "10 lakh open tunnels, also without any call", "After a failure: all of them log in again, with EAP over your AAA") + p("In the WiFi itself, voice should be marked: <b>DSCP EF</b> for the wire, the voice class of WMM in the air. At home nobody can force this."),
    "Size the ePDG by tunnels, packets and logins. The gigabits are the smallest problem.", { fail: "The offer says: ePDG with 10 Gbps, enough for years. In the test with small packets it reaches 2.", arch: "Write into the tender: packets a second with 160 bytes, tunnels at the same time, new tunnels a second. Three numbers that a data sheet likes to hide." }),
  part("Where are you calling from?", "A letter without a sender's address arrives. The post is fast, but the police, the tax office and the ambulance want to know where it came from.",
    fan("Location", "*Emergency", "Law", "Price"),
    tb("Question|Common answer", "Emergency call on WiFi|Mobile network first. If there's none: over WiFi, with GPS or a saved address", "Is VoWiFi allowed abroad?|Some countries block it, and some operators too", "What does a call from a hotel in Dubai cost?|Often as at home. It's a decision of marketing, not of technology", "How do we know the place?|Address of the WiFi, last mobile cell, GPS of the phone. None of them is sure") + p("The network must treat the location from the phone as a <b>claim</b>, not as a proof."),
    "On WiFi, the place is a claim. Decide emergency, law and price before the launch.", { fail: "VoWiFi starts for all. In the first month, roaming income from three holiday countries falls by a third. Finance hears it from the report.", arch: "Put one page before the launch in front of legal, finance and the emergency authority. Three signatures, then the technology." })
] },
{ ph: 3, t: "WiFi offload: four ways to do it", s: "Local breakout, S2a, S2b, 5G, choosing, charging", flow: "offload", parts: [
  part("What does offload really take away?", "The road to the market is full on Saturday. A new path through the fields helps only if it begins where the people are, and only on Saturday.",
    line(["Full cell", "*WiFi", "Internet"], "move", ""),
    p("Offload means: data that would load a mobile cell goes over WiFi. But a large part of phone data already runs over WiFi at home. This never touched your cells, so you can't take it away again.") + tb("Whose WiFi|What the operator gains", "The customer's own, at home|Better indoor calls with VoWiFi, little relief for cells", "The operator's, in public places|Relief exactly there, and control", "A partner's: hotel, mall, airport|Relief without building, less control") + p("So the question isn't: how much data? It is: <b>which cells are full, at which hour, and are the people standing still there?</b> In cars and buses, WiFi doesn't help."),
    "Offload helps a full cell, at a full hour, with people who stand still.", { fail: "2,000 access points, and 40 terabytes a day on them. The board is happy. But the 50 full cells are as full as before: the access points stand elsewhere.", arch: "Begin with a list of cells over 70 percent in the busy hour. Lay it over a map of malls, stations and campuses. Often 5 percent of the places bring half of the benefit." }),
  part("Four ways from WiFi to the internet", "A guest wants to leave the house. Through the garden gate, he's on the street at once. Through the main door, the guard sees him, but he can also use the lift and the post box.",
    { h: 200, n: { w: [45, 100, "WiFi"], a: [185, 25, "Direct"], b: [185, 75, "TWAG: S2a", "h"], c: [185, 125, "ePDG: S2b"], d: [185, 175, "N3IWF: N2, N3"], g: [300, 100, "Core"] }, l: [["w", "a"], ["w", "b"], ["w", "c"], ["w", "d"], ["b", "g"], ["c", "g"], ["d", "g"]] },
    tb("Way|Who's needed|Good for|Not possible", "Direct (local breakout)|WiFi and AAA|Cheap internet offload|Operator services, keeping the address", "Trusted: S2a|TWAG, PGW|Own WiFi, all rules of the PGW|With a phone that does nothing special: keeping the address, choosing the APN. For that, the phone must support a newer mode", "Untrusted: S2b|ePDG, PGW|Any WiFi, voice|Cheap mass data: each packet is encrypted twice", "5G: N3IWF or TNGF|5G core, new phones|One core for both, ATSSS|Few phones can do it today") + p("Trusted isn't a property of the WiFi. The <b>home operator</b> decides it. In 4G the phone learns it from the AAA or from its settings, in 5G already from the ANQP list."),
    "Direct for cheap data, S2a for own WiFi, S2b for voice and foreign WiFi, N3IWF for the 5G future.", { arch: "In most real projects two ways live together: internet goes direct, voice goes over the ePDG. Don't send videos through your PGW just because it's possible: you'd pay for them twice." }),
  part("Knowing the door before you knock", "A sign at the hotel says: we accept these five credit cards. You see it from the street, and you don't have to go in and ask.",
    line(["Beacon", "*ANQP", "EAP"], "Passpoint?", "my SIM?"),
    p("Lesson 41 showed Passpoint for guests. For an operator's SIM the phone looks for one of three signs, before it connects:") + tb("Sign|Example|Used by", "3GPP network list|MCC 001, MNC 01|Phones with a SIM", "Realm|wlan.<wbr>mnc001.<wbr>mcc001.<wbr>3gppnetwork<wbr>.org, with EAP-AKA|SIM or profile", "Roaming consortium|A short number of a group, for example OpenRoaming|Groups of partners") + p("If one fits, the phone logs in with EAP-AKA or AKA'. The user sees nothing."),
    "List, realm or group number: one of the three must fit your SIM.", { fail: "A partner switches on 400 access points for you. Not one phone joins, and the AAA sees no failed login. The phones never knocked, because your network isn't on the sign." }),
  part("Who decides: go to WiFi?", "The parents, the child and the bus driver all have an idea how the child should go to school. At the end, the child holds the ticket.",
    fan("Who decides?", "User: own WiFi", "*Phone: its rules", "Network: a wish"),
    tb("Who|How|How strong", "User|Chooses a WiFi, or turns it off|Always wins", "Phone system|Own rules for quality, tests if the internet works|Very strong", "Operator settings in the phone|Preferred networks, limits|Good, but by maker and model", "ANDSF, a server with rules (4G)|S14|Nice in the standard, rare in life", "Radio: limits from the 4G cell (Rel-12)|SIB or RRC|Rare", "URSP and ATSSS rules (5G)|PCF|Beginning") + p("The WiFi can help too: refuse phones that are too weak (minimum speed), and tell a phone about a better access point (802.11k and v)."),
    "The network can wish, the phone decides, and the user wins.", { fail: "Business plan: 70 percent of the data moves to WiFi. It counted on a server that tells the phones when to go. Hardly any phone listens to it.", arch: "In each offload plan, ask: which phone models do it, tested by whom? If the answer is a standard's number, the plan has no ground." }),
  part("Who counts the bytes?", "In the restaurant, the waiter writes down what you eat. At the buffet at the back, nobody writes. That's fine if the buffet is included. Otherwise it's expensive for the house.",
    { h: 170, n: { w: [45, 85, "WiFi"], a: [170, 35, "AAA: RADIUS"], g: [170, 135, "PGW: Gy", "h"], o: [290, 85, "OCS"] }, l: [["w", "a"], ["w", "g"], ["a", "o"], ["g", "o"]] },
    tb("Way|Who counts|What you must build", "Direct|WiFi gateway, RADIUS accounting|Bridge from the AAA to the OCS, if it isn't free", "S2a, S2b|PGW, over Gy as always|A price for RAT type WLAN") + p("The <b>RAT type</b> is your switch. Be careful, there are two lists of numbers. In Gx, WLAN is 0 and 4G is 1004. In the 3GPP-RAT-Type for charging, WLAN is 3 and 4G is 6. With it, the PCRF gives another speed and the OCS another price.") + p("And the quota? With direct breakout, the PCRF knows nothing of the WiFi data. A customer with a used-up plan is slow on 4G and fast on WiFi. This can be a mistake, or a very good offer."),
    "Direct: RADIUS counts. S2a and S2b: the PGW counts. The RAT type makes the price.", { fail: "Marketing says: WiFi is free. The OCS has no rule for WLAN and takes the most expensive standard price. The first bills are in the newspaper." }),
  part("The name that everybody can hear", "At the counter, somebody calls loudly: Mr. Shah, room 212, please! Now the whole hall knows where he sleeps.",
    line(["Phone", "*First name", "Listener"], "EAP", ""),
    p("Before a WiFi is encrypted, the phone must say who it is. With EAP-AKA this can be the <b>IMSI</b>, readable for anyone nearby. Someone can follow people with it.") + tb("Protection|How|Limit", "Pseudonym|After the first login the AAA gives a short-lived name|The first login is still open", "IMSI encryption|The phone encrypts it with the operator's certificate|Phone and AAA must both support it", "SUCI in 5G|Encrypted from the start|Only with the 5G core") + p("You know the same thought from 4G and 5G. In WiFi, the solution sits in your <b>AAA</b>."),
    "The first EAP message is public. Pseudonyms help, encryption helps from the first moment.", { fail: "The AAA forgets its pseudonyms at each restart. All phones then have to say the real IMSI again, in every station at the same time.", arch: "Put three questions into the AAA tender: pseudonyms kept after a restart? Encrypted IMSI supported? How is the key changed? Some phones already warn users of networks without it." })
] },
{ ph: 3, t: "WiFi offload: planning and running it", s: "Take rate, ATSSS, partners, faults, the offer", flow: "steer", parts: [
  part("Does it pay? A small calculation", "Before you build a second kitchen, you count how many guests really come at 8 pm, and how many would eat there.",
    line(["333 Mbps", "− 133 WiFi", "*200 left"]),
    p("A shopping mall on Saturday, busiest hour:") + ul("3,000 visitors, 50 MB each: 150 GB in one hour", "150 GB × 8 ÷ 3,600 seconds = <b>333 Mbps</b> on average", "The three 4G cells there manage about 150 Mbps together", "40 percent join the WiFi: 133 Mbps are gone, <b>200 are left</b>", "The cells are still full") + p("At 55 percent, exactly 150 are left: the cells are still at their limit. For a load of 70 percent, about 69 percent must join. So the number of people who join decides, not the number of access points. And peaks are higher than the average."),
    "Load in the busy hour × share that joins = what you take away. Check if it's enough.", { fail: "The plan counts the data of a whole day. On paper WiFi takes 60 percent, but in the busiest hour of Saturday it's 25.", arch: "Always calculate the other way too: what would a new 4G or 5G layer at this place cost? With new spectrum, the cell is sometimes cheaper, and nobody has to change anything." }),
  part("Why don't they join?", "You invite 1,000 people to a wedding. Some didn't get the card, some have no car, some come and leave at once. If you only count the guests at 9 pm, you don't know why.",
    line(["1,000 there", "410 ready", "*240 stay"]),
    tb("Step|Example|If many are lost here", "Phones in the area|1,000|", "Can do Passpoint, WiFi is on|620|Old phones, WiFi turned off", "Have your profile or SIM settings|410|Send the profile, ask the makers", "Try to log in|300|Sign, signal, other WiFi preferred", "Logged in|285|AAA: read the rejects", "Stay longer than 5 minutes|240|Bad quality, weak signal") + p("Each step has its own owner: marketing, device team, radio team, and you with the AAA."),
    "Look at each step, not only at the end. The AAA sees only the last three.", { fail: "The AAA reports 95 percent success, so all are satisfied. But 700 of 1,000 phones never came to the AAA." }),
  part("5G: both ways at the same time", "Two people carry a sofa. If one gets tired, the other takes more. Nobody puts it down on the street to change.",
    fan("ATSSS rule", "*Smallest delay", "Active, standby", "Share the load"),
    p("Lesson 16 showed the idea of ATSSS. This is what you design:") + tb("Choice|Options", "Steering mode|Active-standby, smallest delay, load balancing, priority", "Method|MPTCP for TCP, or a lower layer for all traffic (ATSSS-LL)", "Who gives the rules|PCF, over the SMF, to phone and UPF", "Measuring|PMF: phone and UPF measure the delay of both ways and tell each other if one is gone", "Way for the WiFi|N3IWF, or TNGF for trusted WiFi") + p("One session, one address, one anchor in the UPF. The app doesn't notice the change."),
    "One session, two ways, one rule. PCF decides, PMF measures, the UPF joins it together.", { arch: "ATSSS is a good answer to the question where it goes. For a project that starts next year, first ask which phones on the shop shelf can do it. Then plan with Passpoint and the ePDG, and leave the door open." }),
  part("A partner's WiFi, your customers", "Your guest eats at the neighbour's restaurant and says: my hotel pays. The neighbour wants to know: how much, how do I get the money, and what if he breaks a plate?",
    line(["Partner WiFi", "*Hub", "Your AAA"], "RADIUS", ""),
    p("This is roaming, and it runs over your protocol:") + tb("Attribute|What it's for", "Operator-Name|Who has sent this login? Name of the WiFi owner", "Chargeable-User-Identity|A name for the bill without the IMSI, stable for example for one billing period. The partner must ask for it", "Class|A mark from your AAA that comes back in accounting", "Acct-Session-Id, octets, time|The base of the bill", "Session-Timeout, Idle-Timeout|Longest time for a session, and end after silence") + p("In the contract: price for a GB, a user or a year. Minimum quality. Who must give information to the police. Who helps the customer. Groups such as <b>OpenRoaming</b> also have a model without payment."),
    "Name of the owner, stable user name, clean accounting: then the bill is right.", { fail: "The partner's bill is three times your own count. Their controller starts a new session at each access point, and adds the old bytes again.", arch: "Compare both counts for a test week before the first bill. Agree on what's right if they differ by more than 3 percent." }),
  part("Four faults that you will meet", "The new path through the fields is ready. Now people fall into the mud, turn around, or stand before a locked gate at the end.",
    fan("On WiFi, unhappy", "*Line is full", "Sticks too long", "Back and forth"),
    tb("Customers say|Often it is|How you see it", "Full bars, nothing loads|The internet line of the WiFi is full, or DNS is dead|Line load, DNS answers. The radio is fine", "Bad at the exit of the mall|Phone holds on to a weak access point|Many phones under −80 dBm", "Always reconnecting|Limits too close, too many small cells|Logins for one phone in an hour", "Fast yesterday, slow today|Speed attribute missing in the Accept|Compare two Accepts") + p("When WiFi is bad, users turn it off, and often never on again. So one bad week costs you the take rate of a year."),
    "A bad WiFi is worse than none. Watch the line behind it, not only the radio.", { fail: "The access points can do 5 Gbps together. Behind them is a line with 200 Mbps, ordered in the first year." }),
  part("The offer on one page", "Nobody buys a second kitchen because of the oven. They buy it because on Saturday no guest has to wait any more.",
    line(["Full cells", "*Places", "Proof"]),
    p("If you offer offload, write these six lines:") + tb("Line|Example", "Need|12 malls, 31 cells over 80 percent on Saturday", "Way|Passpoint, SIM login, internet direct, voice over the ePDG", "Share that must join|69 percent, and how you'll reach it", "Alternative|New 4G layer: price and time beside it", "Proof|Cell load in the busy hour, before and after", "Not included|Phones without Passpoint, WiFi in cars") + p("And one sentence about the risk: phone makers decide what their phones do."),
    "Full cells, needed share, alternative, proof. With these four you're honest and strong.", { arch: "Offer a test in two malls for eight weeks. If the cells don't get emptier, the customer stops and pays only the test. This sentence wins more trust than ten pages about standards." })
] });
Object.assign(FLOWS, {
srvcc: { t: "A VoLTE call moves to 2G", s: "SRVCC: the phone leaves the 4G area in the middle of a sentence", n: ["Phone", "eNB", "MME", "MSC", "2G cell", "IMS"], st: [
  [0, 1, "4G is weak", "radio", "The call is running. The phone reports: 4G is bad, this 2G cell is good."],
  [1, 2, "Handover Required", "S1", "With the remark: SRVCC. At the start of the connection, the MME had told the eNB that it's possible.", "No STN-SR in the profile: the eNB never got the permission, and the call breaks."],
  [2, 3, "PS to CS Request", "Sv", "Take over this voice. With the anchor's number (STN-SR) and the customer's number."],
  [3, 4, "Channel, please", "A", "The MSC reserves a voice channel in the 2G cell.", "The 2G cell is full: the change is refused."],
  [4, 3, "Channel ready", "A", "The place is reserved for this phone."],
  [3, 5, "INVITE to STN-SR", "SIP", "The MSC calls the anchor: I take over the call of this customer.", "The IMS doesn't find the running call: the voice stays on the dead 4G side."],
  [5, 5, "Voice turns", "in the IMS", "From now on the other person's voice goes to the MSC."],
  [3, 2, "PS to CS Response", "Sv", "All is ready on our side."],
  [2, 1, "Handover Command", "S1", "The phone may go."],
  [1, 0, "Go to 2G", "radio", "On this channel, now.", "The order comes too late: the phone can't hear 4G any more."],
  [0, 4, "I'm here", "2G radio", "The phone has changed. The gap was a fraction of a second."],
  [4, 3, "Phone has arrived", "A", "The MSC now knows that the voice has reached its goal."],
  [3, 2, "PS to CS Complete", "Sv", "The MME removes the voice lane in 4G. A return to 4G comes after the call."] ] },
wifihand: { t: "A WiFi call goes out of the door", s: "From WiFi to 4G during a call. The login in 4G is left out", n: ["Phone", "ePDG", "MME", "HSS", "PGW", "PCRF"], st: [
  [0, 1, "Voice over WiFi", "SWu", "The call runs over the WiFi at home."],
  [0, 0, "WiFi gets weak", "in the phone", "Below its own limit, and 4G is good. The phone decides alone.", "The limit is too low: the voice breaks before 4G is ready."],
  [0, 2, "Attach: handover", "NAS", "I bring a session with me: APN ims, request type handover."],
  [2, 3, "ULR", "S6a", "Who is this, and what may this customer do?"],
  [3, 2, "ULA + PGW name", "S6a", "The profile, and the PGW that the AAA had stored.", "No PGW is stored: the MME refuses the handover with cause 54."],
  [2, 4, "Create Session", "S11, S5", "Over the SGW to the same PGW, marked as handover."],
  [4, 5, "CCR-U: now 4G", "Gx", "Other access, same session and same address."],
  [5, 4, "CCA-U + rules", "Gx", "The voice rule stays. In 4G it needs a lane with QCI 1."],
  [4, 2, "Same address", "S5, S11", "The answer brings the old IP address back."],
  [2, 0, "Lanes are ready", "NAS, radio", "The normal lane and the voice lane.", "The cell has no room for a voice lane: the call goes on without a guarantee, or ends."],
  [2, 4, "Switch now", "S11, S5", "The radio is ready. PGW, please send the packets here."],
  [4, 0, "Voice over 4G", "QCI 1", "Same address, so SIP and the other person notice nothing."],
  [4, 1, "Close S2b", "S2b", "The old way isn't needed any more."],
  [1, 0, "Close the tunnel", "IKEv2", "If the phone still hears the WiFi, it learns it here."] ] },
offload: { t: "A SIM joins the operator's WiFi", s: "Trusted WiFi with S2a. One common order, small answers left out", n: ["Phone", "WiFi", "TWAG", "AAA", "HSS", "PGW", "PCRF"], st: [
  [0, 1, "Who may log in?", "ANQP", "The phone asks before it connects."],
  [1, 0, "Your operator", "ANQP", "The list shows the network of this SIM.", "The network isn't on the list: the phone doesn't even try, and the AAA sees nothing."],
  [0, 1, "I'm this SIM", "EAP", "The first name can be the real IMSI. The radio isn't encrypted yet."],
  [1, 3, "Login passed on", "RADIUS, STa", "RADIUS to the AAA proxy of the trusted WiFi (TWAP, often in one box with the TWAG), then STa to the operator's AAA."],
  [3, 4, "MAR: keys?", "SWx", "The AAA needs a question for the SIM."],
  [4, 3, "MAA", "SWx", "Random number, expected answer, keys."],
  [3, 0, "Question", "EAP-AKA'", "Through the WiFi to the SIM. Here the AAA can also tell the phone: this WiFi counts as trusted."],
  [0, 3, "Answer", "EAP-AKA'", "Calculated in the SIM."],
  [3, 4, "SAR", "SWx", "This AAA serves the customer now."],
  [4, 3, "SAA + profile", "SWx", "Which APN, which speed, is WiFi allowed?", "WiFi access is barred in the profile: the login ends here."],
  [3, 1, "Accept + key", "STa, RADIUS", "The key for the radio is in it.", "The speed attribute is missing: the customer is in, but with a wrong speed."],
  [0, 1, "4 small messages", "WiFi", "Both prove that they have the key. Now the radio is encrypted."],
  [0, 2, "Address, please", "DHCP", "The phone behaves as in any WiFi."],
  [2, 5, "Create Session", "S2a", "APN for internet, RAT type WLAN. Many networks do this already right after the login."],
  [5, 6, "CCR-I", "Gx", "A new session, over WiFi."],
  [6, 5, "CCA-I + rules", "Gx", "With rules for WiFi, for example a higher speed.", "The PCRF has no rule for WLAN: standard rule, or a refusal."],
  [5, 2, "Address", "S2a", "From the pool of the PGW, as in 4G."],
  [2, 0, "Your address", "DHCP", "Now the phone is in the internet, and its data go through the PGW."] ] },
steer: { t: "A video meeting on two ways", s: "ATSSS: one session over 5G and WiFi. The phone is registered in 5G", n: ["Phone", "AMF", "SMF", "PCF", "N3IWF", "UPF"], st: [
  [0, 1, "MA session, please", "NAS over 5G", "I'd like a session that can use two ways."],
  [1, 2, "Create it", "N11", "With the remark: multi-access."],
  [2, 3, "Which rules?", "N7", "May this customer do it, and how?"],
  [3, 2, "Smallest delay", "N7", "The rule: always take the faster way.", "The plan doesn't allow it: the network can refuse, and the phone must ask again for a normal session."],
  [2, 5, "How to split", "N4", "The UPF gets the rule for the way down."],
  [2, 0, "Accept + rules", "NAS", "The phone gets the rule for the way up, and an address for measuring."],
  [0, 5, "Data over 5G", "N3", "The meeting begins. So far there's only one way."],
  [0, 4, "Tunnel over WiFi", "NWu", "The phone finds a WiFi and logs in through it, to the same AMF.", "The WiFi blocks UDP 500 and 4500: it stays with 5G only."],
  [0, 1, "Same session, WiFi", "NAS over NWu", "Please add this way to my session."],
  [2, 5, "Add the WiFi way", "N4", "One session, now with two tunnels."],
  [0, 5, "Which is faster?", "PMF", "Phone and UPF measure both ways."],
  [0, 5, "Data over WiFi", "NWu, N3", "It's faster at the moment. The address is the same."],
  [0, 0, "WiFi gets bad", "in the phone", "The user goes to the lift."],
  [0, 5, "WiFi is gone", "PMF over 5G", "So that the UPF doesn't send anything there any more.", "This message is missing: the packets for the phone go into an empty room for some seconds."],
  [0, 5, "Back to 5G", "N3", "Same address, and the meeting goes on."] ] }
});
Object.assign(NEED, {
srvcc: ["This is the start: the phone reports its signal.", "The eNB asks only after the phone's report.", "The MME must first hear from the eNB.", "The MSC reserves only after the MME's request.", "The 2G cell answers only a request.", "The MSC calls the anchor only when it has a channel.", "The IMS turns the voice only after the INVITE.", "The MSC says ready only when it has a channel.", "The MME gives the order only when the MSC is ready.", "The eNB passes on only what the MME orders.", "The phone changes only after the order.", "The 2G cell reports only a phone that has arrived.", "It's complete only when the phone has arrived."],
wifihand: ["This is the start: a call over WiFi.", "The WiFi must be there before it gets weak.", "The phone goes to 4G only after its own decision.", "The MME asks only when somebody attaches.", "The HSS answers only a question.", "The MME needs the PGW's name first.", "The PGW reports only after the new request.", "The PCRF answers only a report.", "The PGW answers the MME when it has the rules.", "The MME needs the address and the lanes from the PGW first.", "The switch comes only when the radio is ready.", "Voice comes over 4G only after the switch.", "The old way is closed only after the switch.", "The ePDG closes the tunnel only after the PGW's order."],
offload: ["This is the start: the phone reads the sign.", "The WiFi answers only a question.", "The phone logs in only when the list fits.", "The WiFi passes on only what it gets.", "The AAA asks only after the login has begun.", "The HSS answers only a question.", "The AAA needs the keys before it can ask the SIM.", "The SIM answers only a question.", "The AAA reports only after the right answer.", "The HSS sends the profile only after the report.", "The AAA must see the profile first.", "Both need the key from the Accept first.", "The phone asks for an address only on a ready radio.", "In this order, the phone's DHCP request wakes the TWAG. The standard also allows, and prefers, opening the session right after the login, before DHCP.", "The PGW asks only for a new session.", "The PCRF answers only a request.", "The PGW needs the rules first.", "The TWAG needs the address from the PGW first."],
steer: ["This is the start: the phone asks for a session.", "The AMF passes on only what it gets.", "The SMF asks only for a new session.", "The PCF answers only a question.", "The SMF needs the rule before it can tell the UPF.", "The SMF accepts only after the UPF is ready.", "Data flow only after the accept.", "Here the phone finds a WiFi only when the meeting has begun.", "The phone needs the tunnel first.", "The SMF adds the way only after the phone's wish.", "Measuring needs two ways.", "The faster way is known only after measuring.", "The WiFi must be in use before it gets bad.", "The phone reports the loss only after it.", "The return comes only after the loss."]
});
Object.assign(EITHER, { srvcc: [[5, 7], [6, 7], [5, 8], [6, 8], [5, 9], [6, 9]], wifihand: [[11, 12], [11, 13]], steer: [[13, 14]] });
QUIZ.push([
  ["Which SDP line helps the PCRF to choose the speed of the voice lane?", "b=AS", "a=sendrecv", "o=", "t=0 0", "It says how much bandwidth the voice needs. The codec line helps too."],
  ["Why is ROHC so useful for voice?", "The headers are larger than the voice", "It encrypts the voice between phone and tower", "It mixes two calls into one", "It makes the codec better", "60 bytes of headers for about 33 bytes of voice."],
  ["Where does the MME get the STN-SR from?", "From the HSS", "From the phone", "From the PCRF", "From the MSC", "It's part of the profile. If it's missing, SRVCC isn't possible."],
  ["Calls work, but the phone can't change its call forwarding. Where do you look?", "At Ut and its way to the TAS", "At the voice lane and the PCRF rule for it", "At the 2G neighbours", "At the codec", "Settings don't travel over SIP."],
  ["90 percent of phones can do VoLTE, 35 percent use it. What do you do first?", "Count the phones at each step up to the registration", "Buy more capacity for the TAS and for all three CSCFs", "Lower the price of voice", "Change the codec to EVS", "Phone settings, network, profile, registration: one step loses the most."],
  ["Which customers are found last before a 3G switch-off?", "Machines such as lifts and alarms", "Users of new phones", "Customers with VoWiFi in glass buildings", "Customers with large data plans", "They never complain, until somebody needs them."]
], [
  ["Why must the name of the ePDG be in the public DNS?", "The phone asks from any foreign WiFi", "The HSS and the MME have no DNS of their own", "The PGW needs it for charging", "The SIM can't store names", "It isn't inside the operator's network when it asks."],
  ["A phone gets Notify 9002 from the ePDG. What do you check?", "The APN in the customer's profile", "The certificate of the ePDG", "The signal of the WiFi", "The NAT table and the ports of the home router", "9002 means: no subscription for this APN."],
  ["What does the NAT keepalive do?", "It keeps the way open in the home router", "It renews the keys", "It checks the balance", "It measures the voice quality of the tunnel", "The router forgets quiet connections."],
  ["A phone changes six times between WiFi and 4G in one call. What's wrong?", "The limits are too close together", "The PGW has too few addresses in its pool", "The TAS is overloaded", "The SIM has no ISIM", "A gap between join and leave stops it."],
  ["Which number is most important for the size of an ePDG?", "Packets a second with small packets", "Gigabytes a month", "The number of access points", "The average length of the calls in the evening", "Voice is little data in very many packets. Tunnels and logins count too."],
  ["How should the network treat the location that a phone sends over WiFi?", "As a claim that may be wrong", "As a proof for the police", "As the price zone, always", "As the address in the contract", "The phone can be mistaken, or can be made to lie."]
], [
  ["Which cells profit most from WiFi offload?", "Full cells where people stay", "Cells along a motorway", "All cells, equally", "Cells with few customers", "People must stand still, at the full hour."],
  ["The way with direct internet: what does the customer lose?", "The same IP address when changing to 4G", "The login with the SIM, so that a password is needed", "Encryption on the radio", "The WiFi speed", "There's no common anchor in the core."],
  ["Who decides if a WiFi counts as trusted?", "The home operator", "The owner of the WiFi", "The phone maker", "The user", "The phone learns it from the AAA or from its settings."],
  ["A partner's WiFi is on, no phone joins, and the AAA shows no rejects. What do you suspect?", "Our network isn't in the ANQP list", "The HSS is slow", "The keys are wrong", "The OCS has no price for it", "The phones never tried."],
  ["With S2a, how does the OCS know that the data came over WiFi?", "From the RAT type", "From the Call-ID", "From the IMEI", "From the name of the access point only", "In 3GPP-RAT-Type, 3 is WLAN."],
  ["Why is the first EAP-AKA login a risk for privacy?", "The IMSI can be read nearby", "The voice isn't encrypted", "The SIM key is sent", "The password is short", "Pseudonyms help later, encryption of the IMSI from the start."]
], [
  ["A mall needs 333 Mbps, the cells manage 150. 40 percent join the WiFi. Is it enough?", "No, 200 Mbps are left", "Yes, 133 Mbps are left", "Yes, WiFi takes all peaks", "No, 300 Mbps are left", "333 minus 133. At least 55 percent must join."],
  ["The AAA reports 95 percent success. Why can offload still fail?", "Most phones may never reach the AAA", "The AAA counts only voice", "RADIUS has no success code", "95 percent is below the value in the standard", "Look at the steps before the login too."],
  ["What does PMF do in ATSSS?", "It measures both ways and reports a lost one", "It bills both ways", "It encrypts the WiFi", "It chooses which of the two gateways gives the address", "Phone and UPF use it together."],
  ["Which attribute gives a partner a stable user name without the IMSI?", "Chargeable-User-Identity", "Framed-IP-Address", "Session-Timeout", "NAS-Port", "With it, bill and count can be compared."],
  ["Full WiFi signal, but nothing loads. What do you check first?", "The line and DNS behind the access points", "The SIM", "The STN-SR in the profile of the customer in the HSS", "The number of beacons", "The radio is only the first part of the way."],
  ["Which proof shows that offload has worked?", "Lower load in the full cells at the busy hour", "Many terabytes over WiFi, with a new record each month", "Many access points", "Many downloads of the app", "Data over WiFi may never have been in your cells."]
]);
TRACES.push(
{ g: "VoLTE, WiFi calling and offload", t: "Every call ends at the city limit", les: 48, say: "A few customers lose each call when they drive out of the 4G area. Others beside them in the same car, with the same phone model, keep talking on 2G.", key: 1, tr: [
  ["17:20:01", "MME", "HSS", "ULR", "Customer …4417 attaches", "The usual question at the attach."],
  ["17:20:01", "HSS", "MME", "ULA", "Success. APN internet, APN ims, no STN-SR", ""],
  ["17:20:02", "MME", "eNB", "Initial Context Setup", "SRVCC operation possible: not sent", "The eNB doesn't get the permission. But why? The phone, the MME or the profile can be the reason. Look one line higher."],
  ["17:48:10", "Phone", "eNB", "Measurement report", "4G: -121 dBm, 2G neighbour: -76 dBm", "A good 2G cell is there. The eNB may not use it for this call."],
  ["17:48:16", "eNB", "MME", "UE Context Release Request", "Radio connection with UE lost", "Six seconds later 4G is gone, and the call with it."]],
  why: "The customer's profile in the HSS has no STN-SR. So the MME doesn't allow SRVCC, and the eNB never starts the change to 2G.",
  q: ["The STN-SR is missing in the profile", "The 2G cell at the city limit is overloaded", "The voice codec isn't known in 2G"],
  fix: "Add the STN-SR to the profile of these customers and compare all profiles: often one old batch of SIM cards or one tariff is affected. Then the phone must attach again, or the HSS sends the change with IDR.",
  code: "Calls drop at the edge only for some customers: compare two profiles before you look at the radio." },
{ t: "WiFi calling works everywhere, but not in the office", les: 49, say: "At home, in the café and in the hotel it works. In the office of one company, no phone gets WiFi calling. The IT says: UDP 500 and 4500 are open.", key: 3, tr: [
  ["09:00:00.0", "Phone", "ePDG", "IKE_SA_INIT", "UDP 500, 420 bytes", "The first message goes through. So the IT is right about the port."],
  ["09:00:00.1", "ePDG", "Phone", "IKE_SA_INIT", "NAT found, go on with UDP 4500", "Also fine. Both have keys now."],
  ["09:00:00.3", "ePDG", "Phone", "IKE_AUTH", "With certificate chain, 2,900 bytes in 2 IP pieces", "The answer is too large for one packet. That's allowed, but watch what happens to the pieces."],
  ["09:00:00.3", "Firewall", "Log", "1 packet dropped", "IP fragment, not allowed by policy", ""],
  ["09:00:02.3", "Phone", "ePDG", "IKE_AUTH", "Same message again, 4 times", "The phone never gets the complete answer. It asks again until it gives up."]],
  why: "The firewall drops IP fragments. The ePDG's answer with the certificates is too large for one packet, so it never arrives complete.",
  q: ["The firewall drops the second piece of a large answer", "The certificate of the ePDG has expired since the last change", "The company's WiFi has too little signal"],
  fix: "On the ePDG, turn on IKEv2 fragmentation (RFC 7383): then IKE itself cuts the message into small packets, if the phone supports it. A shorter certificate chain helps too. Or the company allows fragments for this address.",
  code: "Small messages pass, large ones don't: think of fragments and MTU." },
{ t: "Free WiFi for ten thousand rupees", les: 50, say: "The new plan says: data on our WiFi is free. After one weekend, prepaid customers complain that their balance is gone.", key: 3, tr: [
  ["14:00:01", "AAA", "TWAG", "Diameter success", "APN internet, trusted access", "The login worked as planned. Strictly, STa ends in the TWAP, here in the same box."],
  ["14:00:02", "TWAG", "PGW", "Create Session Request", "S2a, RAT type: WLAN", "The WiFi tells correctly what it is."],
  ["14:00:02", "PGW", "OCS", "CCR-I", "Rating-Group 10, 3GPP-RAT-Type: 3", "3 is WLAN. So the OCS has been told too."],
  ["14:00:02", "OCS", "Log", "Price search", "RAT 6: plan price. RAT 3: no entry, standard price used", ""],
  ["14:00:02", "OCS", "PGW", "CCA-I", "2001, 10 MB granted", "For the PGW all is fine. The price isn't visible here."]],
  why: "The OCS has no price for RAT type 3, WLAN. It doesn't refuse, but takes the standard price without a plan, the most expensive one.",
  q: ["The OCS has no price for WLAN", "The PGW sends a wrong RAT type", "The customers were on 4G and not on WiFi"],
  fix: "Add a free price for WLAN in the OCS and give the money back. Also change the standard: if no price is found, raise an alarm and don't charge silently. Test each new plan with each access: 4G, 5G, WiFi, roaming.",
  code: "Technically all green and the bill is wrong: look for the case without an entry, and for the standard price." },
{ t: "Four hundred access points, no visitors", les: 51, say: "A mall partner has switched on its WiFi for our customers. After a week, not one phone has joined. The AAA shows no error.", key: 2, also: 3, tr: [
  ["11:00:00", "WiFi", "All phones", "Beacon", "Passpoint: yes, internet: yes, -58 dBm", "Good signal, and the phone sees that it may ask."],
  ["11:00:01", "Phone", "WiFi", "ANQP query", "Which networks and realms?", "The phone with our SIM, 001-01, asks before it connects."],
  ["11:00:01", "WiFi", "Phone", "ANQP response", "3GPP networks: 001-02, 001-03. Realms: hotel.example", ""],
  ["11:00:01", "Phone", "Log", "No matching provider", "Stay on 4G", "The phone's decision. It shows the same fault from the other side."],
  ["11:59:59", "AAA", "Report", "Logins from this partner", "Accepted 0, rejected 0", "No rejects. So nobody was refused: nobody knocked."]],
  why: "The partner's WiFi doesn't announce our network. Our phones see no fitting name and never try to log in.",
  q: ["Our network is missing in the WiFi's list", "Our AAA refuses the partner's requests", "The signal in the mall is too weak"],
  fix: "The partner adds our network code, 001-01, and our realm with EAP-AKA to the ANQP settings. Then test with three phone models on site before the start, and set an alarm for zero logins.",
  code: "No joins and no rejects: the fault is before the AAA. Read the sign at the door." }
);
WORDS.push(...`ROHC|Packs the headers of voice packets small on the radio.
TTI bundling|The phone sends an uplink packet in four subframes in a row (4 ms), to reach further.
STN-SR|Number of the call anchor. Without it in the profile there's no SRVCC.
Sv|Interface between MME and MSC for SRVCC.
ATCF / ATGW|Anchor for signalling and voice in eSRVCC, near the phone.
Ut / XCAP|The way for call settings such as forwarding.
MMTel|The standard set of voice services in the TAS.
T-ADS|Question to the HSS: does voice over 4G work where the phone is now?
IKE_SA_INIT / IKE_AUTH|The two kinds of messages that build an IPsec tunnel.
NAT keepalive|One small byte that keeps the way open in a home router.
DPD|Dead peer detection: is the other side of the tunnel still there?
SWu|IPsec tunnel between phone and ePDG.
Offload|Data that would load a mobile cell goes over WiFi.
S2a|GTP between trusted WiFi gateway and PGW.
S2b|GTP between ePDG and PGW.
STa|Diameter between trusted WiFi and the AAA.
ANQP|The phone asks a WiFi about its partners before it connects.
ANDSF|Server with rules for choosing WiFi. Rarely used.
PMF|Measures both ways in ATSSS and reports a lost one.
Take rate|Share of people who really use an offer.
Chargeable-User-Identity|User name for billing between partners, without the IMSI. Stable for example for one billing period.
Operator-Name|RADIUS attribute that names the owner of the WiFi.`.split("\n").map(l => l.split("|")));
// Weeks with room for the new lessons
[[15, 32], [16, 33], [17, 34], [18, 35], [9, 36], [19, 37], [20, 38], [21, 39], [24, 42], [25, 43], [22, 44], [23, 45], [28, 46], [26, 48], [27, 49], [13, 50]].forEach(([w, l]) => PLAN[w - 1][1].push("l" + l, "t" + (l + 4)));
// Voice and offload, the inside (lessons 52 to 55)
LESSONS.push(
{ ph: 3, g: "Voice and offload, deeper: fields, 5G, AAA, design", t: "Inside the voice messages", s: "INVITE, end reasons, Rx, Ro and records, field by field", flow: "ropay", parts: [
  part("An INVITE, line by line", "A courier brings a parcel. On the label: for whom, from whom, by which way, how urgent, what's inside. You can judge the parcel without opening it.",
    line(["Who?", "What?", "*Which way?"]),
    tb("Line|What it tells you", "Request-URI: tel:+91…|Who is really called now. After a forwarding it's the new number", "To|Who was dialled at first. It doesn't change", "P-Preferred-Identity|The caller's wish: show this number", "P-Asserted-Identity|The number that the network has checked. It takes the place of the wish", "Accept-Contact: …ims.icsi.mmtel|This is a voice service, not a message", "Supported: 100rel, precondition|I can do safe small steps, and I wait for the lane", "P-Access-Network-Info|Access and cell, written by the phone. The P-CSCF can add a checked one: network-provided", "Route, Record-Route|Which servers are passed, and which want to stay in the way") + p("Two lines look similar and are often mixed up: <b>To</b> is the first wish, the <b>Request-URI</b> is the next goal."),
    "Request-URI: where now? To: where at first? P-Asserted-Identity: who, checked?", { fail: "A call is forwarded and goes to the wrong voicemail. The voicemail reads the To line in place of the forwarding information (History-Info or Diversion)." }),
  part("Why did the call end?", "At the hospital, the form says: patient has left. But did he go home healthy, or did he run away? The second line on the form tells it.",
    fan("End or error", "Reason: SIP", "*Reason: Q.850", "Warning (error)"),
    p("The code says what happened. The header <b>Reason</b> says why:") + tb("Q.850 cause|Meaning|Normal?", "16|Normal end|Yes", "17|Busy|Yes", "18, 19|No answer from the phone, or from the person|Mostly", "31|Normal, not specified|Often hides something", "34|No free channel|No, capacity", "38, 41|Network fault, temporary fault|No", "102|A timer has run out|No, somebody was silent") + p("A CANCEL with <i>cause=200, Call completed elsewhere</i> isn't a missed call: another device of the same person picked up. And <b>Retry-After</b> tells the sender when to come back."),
    "Status code: what. Reason: why. Always read both.", { fail: "Tablet and phone ring together. The customer answers on the phone, and the tablet shows a missed call each time. The Reason is lost on the way.", arch: "Ask in each voice tender: does your monitoring show the Reason header beside the code? Without it, every drop looks the same." }),
  part("Rx, opened up", "The kitchen order isn't only: food for two. It says: table 5, starter and main course, no nuts, bill to the company, and call me if something runs out.",
    { h: 170, n: { a: [60, 85, "AAR", "h"], b: [230, 30, "Media 1: audio"], c: [230, 85, "Sub: RTP, RTCP"], d: [230, 140, "Tell me if…"] }, l: [["a", "b"], ["a", "c"], ["a", "d"]] },
    tb("AVP|What it carries", "Framed-IP-Address or IPv6-Prefix|The phone. The PCRF finds the Gx session with it", "Media-Component-Description|One for audio, one for video", "Media-Sub-Component|One for each flow: filter, status, is it RTCP?", "Service-Info-Status|Preliminary (offer only) or final (answer is there)", "Specific-Action|What I want to hear: lane lost, no resources, access changed", "AF-Charging-Identifier|The ICID, the bridge to the bill", "Service-URN|Emergency call. It opens doors that stay closed for others") + tb("Refused with|Meaning", "5061|The media information is wrong", "5063|This service isn't allowed for the customer", "5065|I have no session for this address"),
    "Address finds the session, media make the rule, Specific-Action brings the news.", { fail: "The AAR leaves out the wish to hear about a lost lane. All tests are fine. In real life, people in tunnels talk to nobody for minutes.", arch: "Compare the list of Specific-Actions of two P-CSCF suppliers. It's the shortest way to see how carefully they work." }),
  part("Ro: money for seconds", "At the parking meter you pay for an hour. If you come back earlier, you get the rest back. If you're late, you must pay again before the time is up.",
    line(["Reserve", "*200 OK: count", "Report"]),
    p("You know this from Gy. The differences for voice:") + tb("|Gy, data|Ro, voice", "Who asks|PGW|TAS", "Unit|Bytes, or time|Mostly time: CC-Time", "Service|PS-Information|IMS-Information: who, whom, ICID, role", "Count begins|With the first packet|With 200 OK. Ringing is free", "At the end of the money|Redirect or stop|Short message to the caller, then BYE") + p("<b>Role-Of-Node</b> says which half of the call asks: caller or called one. Usually only the caller pays. With roaming or toll-free numbers it can be the other one."),
    "Reserve before it rings, count from 200 OK, give back the rest.", { fail: "Both halves ask the OCS, and the filter for the called side was forgotten. Each call inside the network costs twice.", arch: "Design the message before the end with marketing: when, how loud, in which language, and can the customer top up during the call? That's where a prepaid customer stays or leaves." }),
  part("Records: the call seen by five nodes", "After a wedding, everybody tells the same evening: the cook, the musician, the driver. To know what really happened, you put the stories side by side, by time.",
    fan("One ICID", "P- and S-CSCF", "*TAS", "Border: IBCF"),
    p("For postpaid, the nodes send <b>ACR</b> over <b>Rf</b>: Start at 200 OK, Interim during long calls, Stop at BYE. An Event is for things without a length, such as a failed call.") + tb("Compare|What it shows", "TAS and IBCF|Did the partner bill the same seconds?", "Caller side and called side|Two records for one call: which one makes the bill?", "Stop is missing|The node died, or the network lost it. Interim saves most of it", "Time zones|A night plan needs the time where the customer is") + p("The <b>ICID</b> is the key. For calls to other networks, the operators' names are added (Inter-Operator-Identifier)."),
    "Choose one node that makes the bill. The others are witnesses.", { fail: "A node restarts, and 3,000 calls have a Start but no Stop. The billing system throws them away. Nobody notices, because no customer complains about a missing bill." }),
  part("The registration speaks too", "At the hotel reception you get more than a key: the list of your rooms, the way to breakfast, and the time when you must leave.",
    { h: 170, n: { a: [70, 85, "200 OK", "h"], b: [235, 30, "Your numbers"], c: [235, 85, "Your way"], d: [235, 140, "Until when"] }, l: [["a", "b"], ["a", "c"], ["a", "d"]] },
    tb("Header|What the phone learns", "P-Associated-URI|All public numbers. The first one is the standard for calls", "Service-Route|Send your calls to this S-CSCF", "Path (stored in the network)|Reach this phone over this P-CSCF", "Expires|Until when. The standard suggests 600,000 seconds, almost 7 days. Many networks take an hour") + p("Then the phone subscribes to its own state (<b>reg event</b>). So the network can say: you're signed out, please come again. Without this, the phone believes for hours that all is fine."),
    "Numbers, way, time, news: four gifts of a registration.", { fail: "A second number is added in the HSS, but the HSS doesn't push the change to the S-CSCF (PPR on Cx). For the S-CSCF this number isn't signed in, so it doesn't ring. The phone renews only in five days.", arch: "Before each planned work: can the network sign out phones in small groups? With this one function, you move a million customers without a wave." })
] },
{ ph: 3, t: "Voice in 5G, in depth", s: "N5, 5QI, two fallbacks, phone decisions, new services", flow: "vonr", parts: [
  part("What stays, what changes?", "You move to a new house. The furniture is the same, but the sockets are different. So you need adapters, and some old lamps go.",
    line(["Same IMS", "*N5 or Rx", "PCF"], "", ""),
    tb("4G|5G|What it means for you", "APN ims|DNN ims, on a slice|The slice must allow voice", "QCI 5, 1, 2|5QI 5, 1, 2|Same numbers, same goals", "Rx to the PCRF|N5 to the PCF, or Rx as before|Many keep Rx for years, the PCF can do both", "DRA finds the PCRF|BSF finds the PCF|A new place for the binding fault", "Gx, RAR|N7, UpdateNotify|Same thought: rule with a guarantee", "Dedicated bearer|QoS flow in the same session|No new address, no new tunnel to the UPF") + p("So your knowledge of Rx and Gx stays useful. You learn new names and one new helper, the <b>BSF</b>."),
    "IMS stays. Rx may stay. The bearer becomes a flow, the DRA table becomes a BSF.", { arch: "In a 5G voice project, first ask: does the P-CSCF speak N5, or does the PCF speak Rx? With both answers yes, you can choose. With both no, the project has a new line in the price." }),
  part("Can the 5G radio carry a voice?", "In the new hall with high windows, you hear the speaker well. But when you ask something from the last row, he doesn't hear you.",
    fan("Voice on 5G", "3.5 GHz: short up", "*700 MHz: far", "Way back to 4G"),
    p("Data can be slow for a second, a call can't. So these questions decide:") + tb("Question|Why", "How far does the uplink reach?|At 3.5 GHz the phone is the weak side. A low band helps", "Can the phone repeat packets?|In NR it's called PUSCH repetition, the brother of TTI bundling", "Are there holes between the 5G cells?|Each hole means a handover to 4G during a call", "Is the handover to 4G prepared?|Neighbours, limits, N26") + p("When a VoNR call leaves the 5G area, it goes on as VoLTE by handover. The IMS notices only that the access has changed."),
    "VoNR needs a closed 5G area, a strong uplink and a good way out to 4G.", { fail: "On the 5G map all is green, so VoNR is turned on. The map was made for downloads. Inside houses the uplink ends ten metres behind the window." }),
  part("Two kinds of fallback", "There's no phone in the new office. You can go to the old house across the street. Or to the old wing of the same house, if it has one.",
    { h: 170, n: { a: [60, 85, "5G: call"], b: [230, 40, "EPS: 4G + EPC", "h"], c: [230, 130, "RAT: 4G + 5GC"] }, l: [["a", "b"], ["a", "c"]] },
    tb("|EPS fallback|RAT fallback", "Radio after it|4G|4G", "Core after it|EPC|Stays 5GC", "Who uses it|Nearly all|Very few networks") + p("How it starts: the SMF asks for a voice flow. The gNB answers: <i>not here</i>, with the cause <b>IMS voice EPS fallback or RAT fallback triggered</b>. That's not an error, but a plan. Then it moves the phone:") + ul("By <b>handover</b> over N26: faster, the target is prepared", "By <b>release with a direction</b>: simpler, the phone must find the cell itself") + p("After the call, the phone should come back to 5G soon. If nobody sets this up, it stays on 4G for minutes, and the customer sees it."),
    "The gNB's no is a planned no. After the call, bring the phone back.", { fail: "The alarm system counts each fallback as a failed 5G session. On the first morning there are 40,000 red alarms, and all calls were fine." }),
  part("The phone also decides", "Your grandmother says: I only go to places with a telephone. If there's none, she turns around at the door, even if the food is good.",
    line(["AMF: yes?", "*Phone rule", "5G or 4G"]),
    p("In the registration answer, the AMF says: <b>IMS voice over PS supported</b>, or not. The phone has a rule in it:") + tb("Phone is|If 5G says: no voice", "Voice centric (nearly all phones)|It leaves 5G and goes to 4G", "Data centric (modems, tablets)|It stays in 5G") + p("Important: a network with EPS fallback says <b>yes</b> here. Voice is possible, only by a detour. And the answer can be different for each customer, area and roaming partner."),
    "The AMF's yes keeps the phone in 5G. EPS fallback also means yes.", { fail: "After an AMF update, all 5G phones show 4G. Radio, core, SIM: all fine. The new version says no to voice, so each phone leaves politely.", arch: "Write this flag into the test list for each AMF update, for own customers and for guests. It's one bit, and it can empty your 5G network." }),
  part("What can a call do that it couldn't before?", "On the phone you explain to the plumber where it leaks. How much easier if he could see it, and you could tap on a time for his visit.",
    fan("New in calls", "*Data channel", "Better sound: IVAS", "Name and picture"),
    tb("New|What it is|How far", "IMS data channel|A channel beside the voice: menu, form, map, shared screen|In the standard. Large in China, only starting elsewhere", "IVAS codec|Sound with direction, as if you were in the room|Standard ready, few phones", "Caller with name, logo, reason|The company is shown as checked|Several countries and suppliers, not one common way") + p("The idea: a bank or a doctor doesn't need an app. The call itself shows the form."),
    "The data channel makes a small app out of each call, without installing anything.", { arch: "For presales it's a good door opener with banks and hospitals. But say clearly: it needs phones, IMS and the company together. Offer a trial, not a promise with a date." }),
  part("Turning on VoNR, area by area", "A new swimming pool: first the staff swims, then one school class, then all. And the lifeguard counts heads, not litres of water.",
    line(["Test area", "*Compare", "Next area"]),
    tb("Before the start|During|Stop if", "Is 5G really closed there? Measured, also indoors|Setup time: VoNR against fallback|Drops are higher than with VoLTE", "Neighbours to 4G, both ways|Share of calls that stay in 5G|Silent calls at the border", "Phone models released for it|Drops at the border of the area|Complaints from one phone model") + p("VoNR saves one to two seconds at setup, and data stay fast during the call. If drops rise for it, it wasn't worth it."),
    "VoLTE is the measure. VoNR may start only where it's at least as good.", { arch: "In the offer: price for each area, with an exit. The customer pays when the numbers are as good as VoLTE for four weeks. This shows that you know the risk." })
] },
{ ph: 3, t: "Inside the WiFi AAA", s: "SWm, STa, SWx, fast logins, changes, one log line", flow: "kick", parts: [
  part("One login, three languages", "At the border, the same passport is read by the guard, typed by the officer and checked by the capital. Three forms, one person.",
    line(["Phone", "*WiFi", "AAA", "HSS"], "EAP", "RADIUS", "SWx"),
    p("You know both worlds. This table puts them side by side:") + tb("Meaning|RADIUS|Diameter (SWm, STa)", "The EAP letter|EAP-Message|EAP-Payload", "Key for the radio or tunnel|MS-MPPE-Send and Recv-Key|EAP-Master-Session-Key", "Which conversation|State|Session-Id", "Longest time|Session-Timeout|Session-Timeout", "Who|User-Name|User-Name, later Mobile-Node-Identifier", "Yes, no, go on|Accept, Reject, Challenge|Result-Code 2001, an error, 1001") + p("The Diameter applications have their own numbers: STa 16777250, SWm 16777264, SWx 16777265, S6b 16777272. If a DRA doesn't know one of them, it answers 3007 or 3002."),
    "The EAP letter stays the same. Only its envelope changes at each border.", { fail: "A new DRA passes S6a perfectly. SWx was forgotten in its list: 4G runs, and all WiFi logins fail." }),
  part("What does the AAA give back?", "The guard doesn't only say: come in. He gives you a badge: these floors, until 6 pm, visitor, and call extension 12 if there's a problem.",
    { h: 170, n: { a: [60, 85, "DEA 2001", "h"], b: [230, 30, "Keys, name"], c: [230, 85, "APN profile"], d: [230, 140, "Trust, time"] }, l: [["a", "b"], ["a", "c"], ["a", "d"]] },
    tb("In the answer|Used for", "EAP-Master-Session-Key|Radio key, or the last proof in the tunnel", "APN-Configuration|APN, QoS, fixed PGW or a free choice", "Subscription-ID|The phone number. The PGW needs it for the bill", "3GPP-Charging-Characteristics|Prepaid or postpaid way", "AN-Trusted (STa)|Trusted or untrusted", "Session-Timeout|When a new login is needed") + p("On <b>S6b</b> the PGW reports itself to the same AAA, and the AAA writes it into the HSS over SWx. That's the note that makes the change from WiFi to 4G possible."),
    "Key, APN, number, trust, time. If one is missing, the fault shows itself two nodes later.", { fail: "The number is missing in the answer. The login works, the tunnel works, calls work. Only the bill doesn't find its owner, if billing searches by phone number." }),
  part("SWx: like S6a, but with one owner", "The doctor's file can only be with one doctor at a time. If a second one asks, the office says: Dr. Mehta has it, please talk to her.",
    line(["AAA 1", "*HSS", "AAA 2"], "", "who has it?"),
    tb("Message|Meaning|You know it as", "MAR / MAA|Keys for this SIM|AIR / AIA", "SAR / SAA|I serve this customer. Or: store this PGW. Or: I'm finished|ULR, NOR, PUR", "PPR / PPA|HSS: the profile has changed|IDR", "RTR / RTA|HSS: throw the customer out|CLR") + p("The HSS remembers <b>one</b> AAA for each customer. If a second one asks, the HSS answers 5005 (already registered) and the name of the first one. The second AAA then sends the ePDG there, with a redirect (3006)."),
    "One customer, one AAA. A second AAA must share the memory or pass the login on.", { fail: "Two AAA servers without shared memory behind a load balancer. The phone goes sometimes to one, sometimes to the other: half of the logins fail, without any pattern by place or phone.", arch: "Ask for three things: shared session store, how it reacts to 5005, and what's left when one site is gone. Two servers alone aren't redundancy." }),
  part("Not every login must go to the HSS", "The guard who has seen you this morning doesn't call the capital again. He asks for the short word that you agreed on.",
    fan("Login again", "Full: HSS, SIM", "*Fast: AAA only", "Roam: WiFi only"),
    tb("Kind|Who works|How long", "Full EAP-AKA|SIM, AAA, HSS|Longest: several rounds and the HSS", "Fast re-authentication|Phone and AAA, with keys from the last time|Shorter, no HSS", "PMK caching, 802.11r|Phone and access points|Shortest, no AAA") + p("A calculation: 10 lakh phones, each one logs in once an hour. That's <b>278 logins a second</b>. With two questions for each login, the HSS gets 556 a second. If 80 percent use the fast way, 111 are left."),
    "Full proves the SIM, fast saves the HSS, 802.11r saves the AAA.", { fail: "After a software change, fast re-authentication is off. WiFi users notice nothing. But the HSS has five times the load, and in the evening 4G attaches become slow.", arch: "Show the HSS team how your WiFi plan changes their load, before they see it. It costs one table and wins an ally." }),
  part("Changing a session that is running", "The guest is already in the room, and his card has expired. Do you call him, knock at the door, or change the lock?",
    fan("From the AAA", "*RAR: ask again", "ASR: end it", "CoA: change it"),
    tb("Wish|RADIUS side|Diameter side", "New speed or profile|CoA-Request|RAR, then the gateway asks again (AAR)", "Out, now|Disconnect-Request|ASR", "Log in again soon|Session-Timeout is short|STa: RAR with a new login. SWm: only a new check of the rights", "The HSS starts it|–|PPR or RTR on SWx, then the AAA acts") + p("CoA goes to UDP port 3799, <b>from</b> the AAA <b>to</b> the WiFi. This is the opposite direction, and firewalls often forget it."),
    "PPR tells the AAA, RAR and ASR tell the gateway, CoA tells the WiFi.", { fail: "A customer buys more speed. The payment is done, the profile is new, and the speed is the old one until midnight. The CoA stands in front of a closed firewall." }),
  part("One log line that solves cases", "In a good hospital, one page has all: name, time, what hurts, who looked, what was found. In a bad one, you call five departments.",
    line(["Who, where", "*Step, code", "How long"]),
    p("For each login, one line with these fields:") + tb("Field|Why", "Masked SIM name and MAC|Find the customer, without storing more than needed", "WiFi owner, access point|Is it one place?", "APN and kind of login|Voice or internet, full or fast", "Last step|Identity, keys, SIM's answer, profile, gateway", "Result and Experimental-Result|5001 unknown, 5003 barred, 5450 no WiFi subscription, 5451 APN not in it, 5452 access type not allowed", "Milliseconds: AAA, HSS, phone|Who is slow?") + p("Two more words for the SIM's answer: <b>synchronization failure</b> is healed by itself with new keys. A <b>wrong MAC</b> means that SIM and HSS have different secrets."),
    "Who, where, which step, which code, how long. One line, no detective work.", { arch: "Bring a page with ten real lines (invented customers) to the presales meeting and find a fault in them live. It says more about your AAA than any slide." })
] },
{ ph: 3, t: "Designing a voice core, and voice for companies", s: "Sizing, two sites, SBC, trunks, trust, replacing", flow: "geo", parts: [
  part("How large must it be?", "A taxi firm doesn't count its customers. It counts how many call at 6 pm, and how long a ride takes.",
    line(["Customers", "*Calls now", "New calls"]),
    p("The unit is the <b>Erlang</b>: one line, busy all the time. A mobile customer has about 20 thousandths (mE) in the busiest hour. An example with 10 lakh customers:") + ul("10 lakh × 0.020 = <b>20,000 calls at the same time</b>", "20,000 ÷ 90 seconds = <b>222 new calls a second</b>", "6 Rx messages for each call: 1,333 a second at the PCRF", "Renewing each hour: 278 REGISTER a second, also at night") + p("The SBC carries the voice of both sides: 20,000 × 2 = 40,000 phones, each with 50 packets a second in each direction. That's 40 lakh packets a second. The calculator <b>Voice core</b> does it with your numbers."),
    "Erlang gives calls at the same time. Divide by the length: calls a second.", { fail: "The size was right for a normal evening. At New Year, everyone calls at 0:00, for 30 seconds. The number of calls at the same time is as usual, but new calls a second are three times higher." }),
  part("Two sites, and what a failure sounds like", "Two bakeries belong together. If one burns down, the other must bake for all. It can only do that if its oven was half empty until now.",
    { h: 170, n: { p: [50, 85, "Phones"], a: [185, 35, "Site 1"], b: [185, 135, "Site 2", "h"], h: [290, 85, "HSS"] }, l: [["p", "a"], ["p", "b"], ["a", "h"], ["b", "h"]] },
    tb("What is lost?|What the customer hears|What helps", "Calls that are running|Silence, then the end|Copied calls in one site. Between sites it's rare", "Registration|Can't be called until the phone comes back|Copied, or restored from the HSS", "New calls|A few seconds of delay|Phone knows two P-CSCF addresses", "Settings in the TAS|Forwarding is gone|Data in both sites") + p("Each site may be only half full, at most <b>45 percent</b>. Then one can carry all, with a little air for the wave."),
    "Ask for each item: lost, copied or restored? And how full is each site today?", { arch: "Ask for a test in the contract: pull the plug on one site, on a Tuesday at 11 am, with real phones. A supplier who hesitates has answered already." }),
  part("SBC: the most expensive guard", "The guard at the gate checks bags, translates for foreign guests, hides the names of the residents and stops people who push. If he also has to translate each sentence, he needs many colleagues.",
    fan("SBC", "Phones: access", "*Partners: borders", "Translate codecs"),
    tb("Job|Costs|Can you avoid it?", "Protection, limits|Little|No", "Hide inner addresses|Little|No", "Pass on the voice|Packets a second|Partly: send voice directly inside the network", "Listen and record by law|Some|No, plan it early", "Translate codecs|A lot, own cards or many processors|Yes, if both sides agree on a codec") + p("Prices are often by calls at the same time, and again for each translated call."),
    "Protect always, translate rarely. Codecs are agreed in the contract, not in the SBC.", { fail: "The new partner accepts only the old codec. 8,000 calls must be translated, planned were 500. The SBC refuses new calls, also those to the police." }),
  part("Voice for companies", "A company doesn't buy telephones. It buys: the customer reaches us, always, also when the receptionist is ill.",
    fan("Company voice", "SIP trunk", "*Cloud PBX", "Mobile in Teams"),
    tb("Product|For whom|Ask first", "SIP trunk: line to their own PBX|Large companies, call centres|How many calls at the same time? Second way if it fails?", "Cloud PBX: all from you|Small and middle ones|Is the internet line good enough?", "Number in Teams or a similar tool|Office workers|Who is responsible for emergency calls and support?", "Mobile number as office number|Sales, drivers, sites|Is the private number separate?") + p("How many channels? 200 people, each 3 minutes on the phone in the busiest hour: 200 × 3 ÷ 60 = <b>10 Erlang</b>. For 1 lost call in 100 you need <b>18 channels</b>, not 10 and not 200."),
    "Channels come from calls at the same time. 10 Erlang need 18 channels, not 10.", { fail: "A forwarded call comes in and goes out again: two channels. The boss forwards all calls to mobiles on Friday, and at 11 am nobody gets through.", arch: "Voice for companies fits well beside internet and mobile. In the meeting ask: what does it cost you if nobody reaches you for one hour? Then you don't talk about the price for a channel." }),
  part("Who's calling? The trust problem", "Someone at the door says: I'm from the bank. The jacket is right, the badge too. How can you know?",
    line(["Caller", "*Checked?", "On screen"]),
    tb("Idea|How|Limit", "Rules at the border|A call from abroad with a home number is stopped or marked|Own customers abroad must still get through", "Signature: STIR/SHAKEN|The first network signs the number, the last one checks it|Works only over IP all the way. Used in the USA, Canada, France and Brazil", "Show the registered name|A database gives the name to the number|Correct data, privacy, all networks", "Checked company call|Logo and reason for the call|Not one common standard") + p("Rules differ by country and change quickly. Check the regulator's site before each offer."),
    "Mark at the border, sign at the start, show it on the phone. None of them is enough alone.", { fail: "The rule against false numbers is switched on. On the first evening, 12,000 own customers on holiday can't call home. Their calls came from abroad with a home number." }),
  part("Replacing a voice core", "You change the engine of a bus while it's driving, with 40 lakh people in it. So you take a second bus, drive beside it, and let them change in groups.",
    line(["Copy", "*Move groups", "Turn off"]),
    ul("<b>List what's really used:</b> each service, each number range, each special line. There's always one that nobody knew", "<b>Test list with 50 calls:</b> forwarding, waiting, conference, short numbers, emergency, abroad, long calls", "<b>Groups:</b> staff, 1,000 friendly customers, 1 percent, then in steps", "<b>Way back:</b> change one entry in the HSS, and the group is on the old side again", "<b>Partners last:</b> each interconnect alone, at a quiet hour") + p("The group moves when its phones register again. So the registration time decides how fast you can go, and how fast you can go back."),
    "Small groups, a way back in minutes, partners last. The registration time is your clock.", { arch: "Put the unknown services into the offer as an open risk, with a price for each. Customers know that old systems have secrets. They trust the one who says it." })
] });
{ const cross = (a, b) => a.flatMap(x => b.map(y => [x, y]));
Object.assign(FLOWS, {
ropay: { t: "A prepaid call until the money ends", s: "The TAS counts seconds. The way to the other person is shortened", n: ["Caller", "S-CSCF", "TAS", "OCS", "Called"], st: [
  [0, 1, "INVITE", "SIP", "The caller has a small balance."],
  [1, 2, "INVITE", "ISC", "The filter says: the voice server first."],
  [2, 3, "CCR-I: some time?", "Ro", "Who calls whom, and please reserve time.", "No answer from the OCS: the rule in the TAS decides if the call is free or refused."],
  [3, 2, "CCA-I: 60 seconds", "Ro", "Reserved, not yet used."],
  [2, 1, "Go on", "ISC", "There's money, so the call may go."],
  [1, 4, "INVITE", "SIP", "It rings at the other side. Still free."],
  [4, 2, "200 OK", "SIP", "Picked up. The TAS stands in the way and sees it."],
  [2, 2, "Clock starts", "in the TAS", "From now on seconds are counted.", "The clock starts with the INVITE by mistake: customers pay for ringing."],
  [2, 3, "CCR-U: more?", "Ro", "At 55 seconds, before the 60 are over, so that the call has no gap. 55 are reported as used."],
  [3, 2, "CCA-U: last 25 s", "Ro", "The 5 unused seconds go back, and 25 are granted anew, with the mark: final."],
  [2, 0, "Short message", "voice", "Your balance is nearly used up."],
  [2, 2, "Time is up", "in the TAS", "The last 25 seconds are over."],
  [2, 0, "BYE", "SIP", "The TAS ends the caller's side."],
  [2, 4, "BYE", "SIP", "And the other side too.", "It's sent to one side only: the other person sits in a silent call."],
  [2, 3, "CCR-T", "Ro", "Final report: 25 more seconds used, 80 in all."],
  [3, 2, "CCA-T", "Ro", "Booked and closed."] ] },
vonr: { t: "A call stays in 5G", s: "VoNR: the voice flow is built. N4 to the UPF and small SIP messages are left out", n: ["Phone", "gNB", "AMF", "SMF", "PCF", "P-CSCF"], st: [
  [0, 5, "INVITE", "SIP, 5QI 5", "Over the ims session, as in 4G."],
  [5, 0, "183 + answer", "SIP", "The other phone has agreed on a codec."],
  [5, 4, "Voice, please", "N5 or Rx", "Codec, ports and speed. The BSF has shown which PCF is right.", "The BSF has an old entry: the wrong PCF is asked, and there's no lane."],
  [4, 3, "Rule: 5QI 1", "N7", "With a guarantee, for these two ports."],
  [3, 2, "Add voice flow", "N11", "For the radio and for the phone."],
  [2, 1, "Add voice flow", "N2", "Same session, one more flow."],
  [1, 1, "Can I do voice?", "in the gNB", "VoNR is on here, and there's room.", "VoNR is off here: the gNB says no with the cause EPS fallback, and moves the phone to 4G."],
  [1, 0, "Voice lane", "radio", "A radio lane for the new flow."],
  [0, 1, "Lane is ready", "radio", "The phone has set it up."],
  [1, 2, "Flow is ready", "N2", "With the number of the flow, QFI."],
  [2, 3, "Flow is ready", "N11", "The SMF knows it now."],
  [3, 4, "It worked", "N7", "The PCF had asked to hear this."],
  [4, 5, "Lane is up", "N5 or Rx", "The P-CSCF had asked too."],
  [0, 5, "UPDATE: ready", "SIP", "My lane is ready."],
  [5, 0, "180 Ringing", "SIP", "It rings at the other side."],
  [0, 1, "Voice", "RTP, 5QI 1", "From the gNB it goes on to the UPF. Data stay on 5G beside it."] ] },
kick: { t: "WiFi calling is taken away", s: "A change in the CRM reaches a phone that is connected", n: ["BSS", "HSS", "AAA", "ePDG", "PGW", "Phone"], st: [
  [0, 1, "Plan changed", "provisioning", "The new plan has no WiFi access."],
  [1, 2, "PPR: new profile", "SWx", "The HSS knows which AAA serves this customer.", "The HSS stores an old AAA name: the message goes to the wrong one, and the phone stays in."],
  [2, 1, "PPA", "SWx", "Received."],
  [2, 3, "ASR: end it", "SWm", "The new profile has no WiFi access any more, so this session must go. By the book, the AAA first sends RAR and then says no to the AAR. Some end it directly, as here."],
  [3, 2, "ASA", "SWm", "I'll do it."],
  [3, 5, "Close the tunnel", "IKEv2", "A short message in the tunnel."],
  [5, 3, "Closed", "IKEv2", "The phone looks for 4G now."],
  [3, 4, "Delete Session", "S2b", "The PGW gives the address free."],
  [4, 3, "Deleted", "S2b", "The Gx session is closed too. Left out here."],
  [4, 2, "STR", "S6b", "The PGW signs off at the AAA.", "It's missing: the AAA keeps a dead session and counts it against the licence."],
  [2, 4, "STA", "S6b", "Done."],
  [3, 2, "STR", "SWm", "The ePDG signs off too, if the AAA wants it."],
  [2, 3, "STA", "SWm", "Done."],
  [2, 1, "SAR: I'm finished", "SWx", "Nobody is left here for this customer."],
  [1, 2, "SAA", "SWx", "The HSS removes the name of the AAA."],
  [5, 3, "Try again", "IKEv2", "The phone doesn't know why, and tries the WiFi once more."],
  [3, 5, "Notify 9000", "IKEv2", "Not allowed. A good phone now stops until it's restarted or gets another SIM.", "The wrong Notify is sent: the phone tries again every minute, for days."] ] },
geo: { t: "A voice site fails", s: "One phone finds its way to site 2. Its S-CSCF was in site 1", n: ["Phone", "Site 1", "P, I-CSCF 2", "S-CSCF 2", "HSS", "TAS 2"], st: [
  [1, 1, "No power", "in the site", "P-CSCF, S-CSCF and TAS of site 1 are gone. The HSS lives elsewhere."],
  [0, 1, "INVITE", "SIP", "The customer wants to call and knows nothing of it."],
  [0, 0, "No answer", "in the phone", "The phone repeats, then its timer runs out.", "The phone knows only one address: it must build the ims session again, and that takes longer."],
  [0, 2, "REGISTER", "SIP", "To the second address that it got at the start."],
  [2, 4, "UAR: who has him?", "Cx", "May he register, and with whom?"],
  [4, 2, "UAA: S-CSCF 1", "Cx", "The HSS still has the old name. It can't know better."],
  [2, 1, "REGISTER", "SIP", "To the S-CSCF of site 1. Nobody answers.", "The timer is set to 30 seconds: each phone waits half a minute here."],
  [2, 3, "REGISTER", "SIP", "After the timeout and a second question to the HSS, a new S-CSCF is chosen."],
  [3, 4, "MAR: keys?", "Cx", "S-CSCF 2 takes over and is stored in the HSS."],
  [4, 3, "MAA", "Cx", "Keys for the usual question.", "Hundreds of thousands ask at once: the HSS is the next to fall, without a limit."],
  [3, 0, "401 + question", "SIP", "As at each sign-in."],
  [0, 3, "REGISTER + answer", "SIP", "Calculated in the SIM."],
  [3, 4, "SAR: I serve", "Cx", "From now on, incoming calls find him again."],
  [4, 3, "SAA + profile", "Cx", "Numbers and filters."],
  [3, 0, "200 OK", "SIP", "Signed in at site 2."],
  [3, 5, "He's here", "ISC", "The TAS of site 2 has the same settings, if they were copied.", "They weren't copied: calls work, but call forwarding is gone."],
  [0, 2, "INVITE again", "SIP", "The customer tries once more, and it works."] ] }
});
Object.assign(NEED, {
ropay: ["This is the start: somebody calls.", "The S-CSCF needs the call before it can follow a filter.", "The TAS asks for money only when it has a call.", "The OCS answers only a question.", "The TAS lets the call go only when time is reserved.", "The S-CSCF goes on only after the TAS.", "Somebody can pick up only when it rings.", "The clock starts only when somebody has picked up.", "More time is asked for only when some is used.", "The OCS answers only a question.", "The message comes only when the OCS says: this is the last part.", "Time is up only after the last part.", "The BYE comes only when the time is up.", "The BYE comes only when the time is up.", "The final report comes only at the end.", "The OCS answers only a report."],
vonr: ["This is the start: the phone calls.", "The answer comes only after the offer.", "Ports and codec are complete only after the answer.", "The PCF makes the rule only after the request.", "The SMF asks for a flow only when it has the rule.", "The AMF passes on only what it gets.", "The gNB decides only when it's asked.", "The lane is built only when the gNB has said yes.", "The phone answers only an order.", "The gNB reports only a lane that is ready.", "The AMF passes on only what it gets.", "The SMF reports only what has worked.", "The PCF must know it before it can tell others.", "The phone says ready only when its lane is up.", "It rings only when the lanes are ready.", "They talk only after the setup."],
kick: ["This is the start: a change in the BSS.", "The HSS reports only a change that it has.", "The AAA confirms only what it got.", "The AAA acts only when it knows the new profile.", "The ePDG confirms only an order.", "The ePDG closes only after the order.", "The phone confirms only a closing.", "The ePDG gives the session back only after the order.", "The PGW answers only a request.", "The PGW signs off only when its session is deleted.", "The AAA answers only a request.", "The ePDG signs off only after the order to end.", "The AAA answers only a request.", "The AAA is finished only when the ePDG and the PGW have signed off.", "The HSS answers only a report.", "The phone tries again only after it was thrown out.", "The refusal comes only after a new try."],
geo: ["This is the start: the power fails.", "Here the customer calls after the failure.", "The timer runs only after a message without an answer.", "The phone takes the second address only when the first one is silent.", "The I-CSCF asks only when somebody registers.", "The HSS answers only a question.", "The I-CSCF needs the name first.", "A new one is chosen only when the old one doesn't answer.", "S-CSCF 2 asks for keys only for a person who has arrived.", "The HSS answers only a question.", "The question needs the keys first.", "The phone needs the question first.", "The S-CSCF reports only after the right answer.", "The HSS sends the profile only after the report.", "The yes comes only with the profile.", "The filters come with the profile.", "The phone calls again only when it's signed in."]
});
Object.assign(EITHER, { ropay: [[12, 13], [12, 14], [13, 14], [12, 15], [13, 15]], vonr: [[1, 2], ...cross([9, 10, 11, 12], [13])], kick: [[2, 3], [2, 4], [4, 5], [4, 7], ...cross([5, 6], [7, 8, 9, 10, 11, 12]), ...cross([7, 8, 9, 10], [11, 12]), ...cross([13, 14], [15, 16]), ...cross([7, 8, 9, 10, 11, 12], [15])], geo: [[14, 15], [15, 16]] });
}
QUIZ.push([
  ["A call was forwarded. Which line shows where it goes now?", "The Request-URI", "The To line, because it always changes", "The Call-ID of the first call", "The From line of the caller", "To keeps the number that was dialled at first."],
  ["The tablet stops ringing with CANCEL, cause 200, completed elsewhere. What happened?", "The person answered on another device", "The caller gave up after a short time", "The tablet lost its registration in the network", "The network had a fault in the voice lane", "So the tablet shouldn't show a missed call."],
  ["The PCRF answers an AAR with 5065. What does it say?", "I have no session for this address", "The codec isn't allowed for the customer", "The customer has no money left in the OCS", "The cell has no room for a voice lane", "Compare the address in the AAR with the one in Gx."],
  ["What does Specific-Action in the AAR do?", "It says which news the P-CSCF wants to hear", "It names the codec for the voice", "It orders the PCRF to end the data session", "It tells the OCS the price of the call", "For example: tell me if the lane is lost."],
  ["Each call inside the network costs twice. What do you suspect?", "Both halves of the call ask the OCS", "The codec needs twice the bandwidth", "The P-CSCF sends each AAR to two PCRF servers", "The caller has two numbers in one registration", "Role-Of-Node shows which half has asked."],
  ["Why do you send Interim records in long calls?", "Most of the call is saved if the Stop is lost", "The voice quality becomes better", "The OCS needs them to reserve more time", "The partner can't bill without them", "A restart then costs minutes and not the whole call."]
], [
  ["Which part of voice stays the same when you go from 4G to 5G?", "The IMS", "The eNB and its neighbours", "The MME with its Sv interface", "The dedicated bearer with its own tunnel", "Rx can stay too, if the PCF speaks it."],
  ["Which side is weak for voice on 3.5 GHz?", "The uplink from the phone", "The downlink from the tower to the phone", "The link between AMF and SMF", "The link from the PCF to the BSF", "The phone sends with little power, and high bands don't reach far."],
  ["The gNB answers: IMS voice EPS fallback or RAT fallback triggered. What is it?", "A planned way to 4G", "A broken radio unit in this cell", "A missing voice plan of the customer", "An error in the codec of the phone", "Don't count it as a failed session."],
  ["After an AMF update, all phones show 4G. What do you check?", "Does the AMF still say that voice is supported?", "Is the UPF full, so that data are slow?", "Is the voice codec still in the SDP of the phones?", "Does the OCS have a price for 5G voice calls?", "Voice centric phones leave a network without voice."],
  ["What does the IMS data channel add to a call?", "A menu, a form or a shared screen", "A second SIM in the same phone", "A cheaper price for a minute abroad", "A stronger signal at the edge of the cell", "The phone, the IMS and the company must all support it."],
  ["When may VoNR start in an area?", "When it's at least as good as VoLTE there", "When the map for downloads is green", "When half of the phones can use it", "When the last 4G cell has been turned off", "Compare drops, silent calls and setup time."]
], [
  ["What is MS-MPPE-Recv-Key in RADIUS, seen from Diameter?", "Part of the EAP-Master-Session-Key", "The Session-Id of the login", "The APN-Configuration of the customer", "The Result-Code of the last answer", "It's the key for the radio."],
  ["4G works, all WiFi logins fail since the new DRA. What do you check?", "Does the DRA know the SWx application?", "Does each phone still have its SIM key?", "Is the radio channel of the access points free?", "Has the MME stored a new tracking area?", "S6a and SWx have different application numbers."],
  ["Why does the HSS answer a MAR with 5005?", "Another AAA already serves this customer", "The SIM card was reported as stolen", "The customer has used up the quota in the OCS", "The phone has sent a wrong MAC address", "It means already registered, and it names the other AAA."],
  ["What does fast re-authentication save?", "The question to the HSS", "The encryption of the radio", "The accounting at the end of the session", "The certificate of the access point", "Phone and AAA use keys from the last full login."],
  ["A customer bought more speed, but nothing changes until midnight. What do you suspect?", "The CoA doesn't reach the WiFi", "The SIM has a wrong secret inside", "The phone uses a private MAC address", "The HSS has no room for more profiles", "It goes to UDP 3799, from the AAA to the WiFi."],
  ["The SIM reports a wrong MAC. What does it mean?", "SIM and HSS have different secrets", "The phone has changed its WiFi address", "The sequence number is only a little too old", "The access point is on a blocked channel", "A synchronization failure is another thing, and heals itself."]
], [
  ["10 lakh customers with 20 mE each: how many calls at the same time?", "20,000", "2,000", "200,000", "50,000", "10 lakh × 0.020."],
  ["Each of two sites is 70 percent full. What happens if one fails?", "The other can't carry all", "Nothing, because there are two", "Only incoming calls are lost for a second", "The HSS takes over the rest of the calls", "At most about 45 percent each, with air for the wave."],
  ["What makes an SBC expensive?", "Translating codecs", "Hiding the inner addresses", "Limiting the number of calls a second", "Checking the format of SIP messages", "So agree on a common codec in the contract."],
  ["10 Erlang, 1 lost call in 100. How many channels?", "18", "10", "100", "12", "Calls don't come evenly, so you need more than 10."],
  ["Own customers abroad can't call home after a new rule against false numbers. Why?", "Their calls come from abroad with a home number", "Their phones have no codec for foreign networks", "Their balance isn't valid in other countries", "Their SIM is blocked by the visited network", "The rule needs a check: is this customer really roaming?"],
  ["What decides how fast a group of customers moves to a new voice core?", "The registration time", "The number of access points", "The length of the phone numbers", "The price for a minute in the new system", "Phones move when they register again."]
]);
TRACES.push(
{ g: "Voice and offload, deeper", t: "Good calls at night, bad ones at noon", les: 52, say: "Since the new SBC, all calls connect. But in busy cells the voice breaks up. The PCRF team says: we don't have a single voice rule from this SBC.", key: 2, tr: [
  ["12:10:00", "PGW", "PCRF", "CCR-I", "APN ims, Framed-IP-Address 10.20.3.7", "The ims session of the phone. Keep this address in mind."],
  ["12:15:30", "Phone", "SBC", "INVITE", "Contact: 10.20.3.7:5060", "The phone uses the same address. So the fault comes later."],
  ["12:15:31", "SBC", "PCRF", "AAR", "Framed-IP-Address 192.0.2.40, audio, preliminary", ""],
  ["12:15:31", "PCRF", "SBC", "AAA", "5065, IP-CAN session not available", "The PCRF is right: it has no session for this address. Ask where the address comes from."],
  ["12:15:32", "SBC", "Phone", "183 Session Progress", "Setting: go on without Rx", "The call goes on without a lane. That's why nobody noticed it in the quiet test."]],
  why: "The new SBC writes its own address into the AAR, and not the address of the phone. So the PCRF doesn't find the session and can't make a voice rule.",
  q: ["The SBC sends a wrong address in the AAR", "The PCRF has lost its ims sessions in a restart", "The cells have too little room for voice lanes"],
  fix: "In the SBC, take the phone's own address for Rx. Then decide what should happen if Rx fails: go on, but with an alarm. Add a test in a full cell to each acceptance test.",
  code: "5065 on Rx: put the address of the AAR beside the address of the CCR-I." },
{ t: "One street falls back to 4G", les: 53, say: "VoNR runs in the whole district. In one street, 5G phones still change to 4G for each call. Data on 5G are fine there. It happens even right beside the mast, with a strong signal.", key: 2, tr: [
  ["16:00:01", "SMF", "AMF", "Add voice flow", "5QI 1, for gNB 114", "The rule and the request are there. So PCF and SMF do their job."],
  ["16:00:01", "AMF", "gNB 114", "PDU Session Modify", "QFI 2, 5QI 1, guarantee 49 kbps", "The gNB gets a normal request, the same as its neighbours."],
  ["16:00:01", "gNB 114", "AMF", "Modify Response", "QFI 2 failed: IMS voice EPS fallback or RAT fallback triggered", ""],
  ["16:00:03", "Phone", "MME", "TAU Request", "From 4G", "The phone has done what it was told."],
  ["16:20:10", "gNB 115", "AMF", "Modify Response", "Same phone, QFI 2: success", "Two streets on, the same phone gets VoNR. So phone and plan are fine."]],
  why: "gNB 114 refuses the voice flow on purpose and chooses EPS fallback. The signal is strong, and the neighbour accepts the same phone. So it's the setting: VoNR isn't turned on in this one gNB.",
  q: ["VoNR is turned off in this gNB", "The customer's plan doesn't include VoNR", "The PCF makes no rule for this street"],
  fix: "Compare the settings of gNB 114 and 115 and turn on VoNR. Then look for others: count the share of fallback for each gNB, once a day. One that stands out is a forgotten setting.",
  code: "This cause means: planned. The question is only if somebody planned it here." },
{ t: "Every second login", les: 54, say: "Since the AAA has a second server, about half of the WiFi calling logins fail. The next try often works. There's no pattern by place or phone.", key: 3, tr: [
  ["10:00:00", "ePDG", "AAA 1", "DER", "Customer …2290", "In the morning the load balancer takes server 1."],
  ["10:00:01", "AAA 1", "HSS", "SAR", "Server assignment: registration", "The HSS stored the name AAA 1 already when it was asked for keys. Now the customer is registered there."],
  ["11:30:00", "ePDG", "AAA 2", "DER", "Customer …2290", "After a change of WiFi, a new login. This time server 2 gets it. That's allowed."],
  ["11:30:00", "HSS", "AAA 2", "MAA", "5005 Already registered, server name: aaa1", ""],
  ["11:30:00", "AAA 2", "ePDG", "DEA", "5012 Unable to comply", "Server 2 can't do anything with the answer and gives up. The reason is one line higher."]],
  why: "The HSS remembers one AAA for each customer. It tells server 2 the name of server 1. Server 2 should answer the ePDG with a redirect (3006), but it gives up, and both don't share their memory.",
  q: ["Server 2 doesn't send the login on to server 1", "The HSS has the wrong keys for these SIM cards", "The ePDG sends its requests to a server that is down"],
  fix: "Let both servers appear under one name with a shared session store. Or let server 2 send the ePDG to server 1 with 3006, if the ePDG can follow it. As a quick help, let the load balancer send each customer always to the same server.",
  code: "Half of all fail, without a pattern: count the servers, then look for memory that they don't share." },
{ t: "Eighteen lines, nine calls", les: 55, say: "A company says: on Fridays between 10 and 12 our customers hear the busy tone. But only nine of our people are on the phone.", key: 3, tr: [
  ["11:02:10", "Caller", "SBC", "INVITE", "To the company's main number", "A normal call comes in."],
  ["11:02:10", "SBC", "PBX", "INVITE", "Channel 17 of 18", "It goes to the company's PBX. There's still room."],
  ["11:02:11", "PBX", "SBC", "INVITE", "To mobile number …3345, new Call-ID", "The PBX makes a second call to the outside. Why does it do this? Look at the sum."],
  ["11:02:40", "SBC", "Report", "Trunk full", "18 of 18: 9 calls in, 9 calls forwarded to mobiles", ""],
  ["11:03:05", "SBC", "Caller 2", "486 Busy Here", "Limit of the trunk reached", "The next customer hears the busy tone. It's the result."]],
  why: "On Fridays, the staff forwards its calls to mobiles. Each forwarded call uses two channels: one in, one out. So nine calls fill eighteen channels.",
  q: ["Each forwarded call uses two channels", "The PBX holds old calls that have ended long ago", "The SBC counts the calls of another company too"],
  fix: "Let the forwarding happen in your network and not in the PBX, for example with a 302 answer or REFER, if both sides support it. Or sell more channels for this use. Best for the customer: mobile numbers as part of the office system.",
  code: "Trunk full and few people on the phone: count calls in and calls out separately." }
);
{ const pct = x => x / 100;
SIZE.push(
{ k: "voice", t: "Voice core", s: "Calls at the same time, calls a second, SBC, Rx, after a failure", in: [
  ["cust", "Customers with voice in the IMS", 1000000, "", "VoLTE, VoNR and VoWiFi together"],
  ["erl", "Traffic for each customer", 20, "mE", "In the busiest hour. Often 15 to 30. Count a call between two own customers once"],
  ["len", "Length of a call", 90, "seconds", "Average, from your records"],
  ["rx", "Rx messages for each call", 6, "", "Both sides: request, report, end. Count it in a trace"],
  ["reg", "Phones renew every", 60, "minutes", "Setting in the S-CSCF"],
  ["kb", "One voice stream with headers", 49, "kbps", "38 or 49 for HD voice over IPv6"],
  ["min", "After a failure, all back within", 10, "minutes", "Set by your limit"],
  ["head", "Headroom", 30, "%", "Holidays need more", 10000, 1]],
  out: v => { const s = v.cust * v.erl / 1000, c = s / v.len, h = 1 + pct(v.head); return [
    ["Calls at the same time", s, "", "customers × mE ÷ 1,000"],
    ["New calls", c, "a second", "calls at the same time ÷ length"],
    ["Plan the core for", c * h, "new calls a second", "with headroom", "h"],
    ["Rx messages", c * v.rx, "a second", "new calls × messages. PCRF or PCF"],
    ["REGISTER in normal times", v.cust / (v.reg * 60), "a second", "customers ÷ time between two renewals"],
    ["Voice through the SBC", s * 2 * v.kb / 1e6, "Gbps", "both phones of each call, for each direction"],
    ["Packets through the SBC", s * 2 * 50 * 2, "a second", "both phones, 50 packets a second, both directions", "h"],
    ["REGISTER after a failure", v.cust * 2 / (v.min * 60), "a second", "two for each phone, spread over your time"],
    ["Cx questions after a failure", v.cust * 4 / (v.min * 60), "a second", "about four for each phone. Protect the HSS", "h"]]; },
  tip: "Three different numbers decide: calls at the same time for the SBC, new calls a second for the servers, and sign-ins after a failure for the HSS. A supplier who shows only one of them has left out the two that hurt." },
{ k: "off", t: "WiFi offload", s: "Is it enough? Share that must join, and the line behind the WiFi", in: [
  ["ppl", "People in the busiest hour", 3000, "", "In the area of these cells"],
  ["mb", "Data for each person", 50, "MB", "In this hour, on your network"],
  ["cell", "The cells there can carry", 150, "Mbps", "All together, measured and not from the data sheet"],
  ["goal", "Wanted load of the cells", 70, "%", "Above 70 to 80 percent people feel it", 100],
  ["join", "People who join the WiFi", 40, "%", "From a test. Plans are often too high", 100, 1],
  ["peak", "Peak against average", 2, "times", "For the line behind the WiFi"]],
  out: v => { const a = v.ppl * v.mb * 8 / 3600, t = a * pct(v.join), l = a - t, g = v.cell * pct(v.goal), n = Math.max(0, 1 - g / a) * 100; return [
    ["Load today", a, "Mbps", "people × MB × 8 ÷ 3,600"],
    ["WiFi takes", t, "Mbps", "load × share that joins"],
    ["Left for the cells", l, "Mbps", "load − WiFi"],
    ["Load of the cells", l / v.cell * 100, "%", "over 100 means: slow for all", "h"],
    ["Is it enough?", l <= g ? "Yes" : "No: more people must join, or more cells", "", "compared with the wanted load", "h"],
    ["Share that must join", n ? n : "None: the cells are fine", n ? "%" : "", "1 − wanted load ÷ load today", "h"],
    ["Line behind the WiFi", a * Math.max(pct(v.join), n / 100) * v.peak, "Mbps", "the larger of both shares × peak"]]; },
  tip: "If more than about 60 percent must join, be careful: few places reach it. Then compare with a new 4G or 5G layer, or do both. And order the line behind the WiFi for the goal, not for the first month." }
);
}
WORDS.push(...`Request-URI|The next goal of a SIP message. It changes when a call is forwarded.
Reason header|Says why a call has ended, beside the code.
Q.850 cause|Number for the end of a call: 16 is normal, 17 busy, 34 no channel.
Specific-Action|List in the AAR: tell me if the lane is lost.
Ro|Diameter for prepaid voice, between TAS and OCS. The brother of Gy.
Rf|Diameter for records of postpaid services.
Role-Of-Node|Shows which half of a call asks for money: caller or called one.
P-Associated-URI|List of all public numbers that a registration has activated.
Reg event|The phone's subscription to its own registration state.
N5|5G interface for voice requests to the PCF. Successor of Rx.
RAT fallback|For a call, the phone goes to 4G radio but stays in the 5G core.
Voice centric|A phone that leaves a network without voice.
IMS data channel|A channel beside the voice, for menus, forms and screens.
IVAS|New codec with sound from all directions.
SWm|Diameter between ePDG and AAA.
Fast re-authentication|New EAP login with keys from the last one, without the HSS.
Erlang|One line that is busy all the time. The unit for voice traffic.
SIP trunk|Voice line over IP to a company's own PBX.
STIR/SHAKEN|The first network signs the caller's number, the last one checks it.`.split("\n").map(l => l.split("|")));
// Two extra weeks after the 36
PLAN.push(
["Extra: voice, deeper", ["l52", "t56", "l53", "t57", [60, "Take one voice trace from your work, or a public example. Mark Request-URI, P-Asserted-Identity, codec and Reason."], [60, "Fill the calculator Voice core with numbers of a network that you know. Write three sentences about what surprised you."]]],
["Extra: offload and design, deeper", ["l54", "t58", "l55", "t59", [60, "Write ten log lines of an AAA with invented customers, and hide one fault in them. Use them in your next presales meeting."], [60, "Fill the calculator WiFi offload for a place near you. Compare it with a new 4G or 5G layer."]]]
);
// BNG deep dive (lessons 56 to 59)
LESSONS.push(
{ ph: 3, g: "BNG for experts: sessions, AAA, speed, design", t: "How a home gets online, message by message", s: "PPPoE, IPoE, IPv6, packet size, and where it stops", flow: "pppoe", parts: [
  part("What is a BNG, really?", "At the gate of a housing society, one desk does everything: checks who you are, gives you a flat number, notes when you come and go, and decides how wide your road is.",
    line(["OLT", "*BNG", "Internet"]),
    tb("Job of the BNG|What it means", "Find the line|Which home is this? From VLAN, line ID, MAC or name", "Ask the AAA|Allowed? Which plan?", "Give addresses|IPv4, and a whole block of IPv6", "Apply the plan|Speed, queues, filters", "Count|Start, interim, stop", "Route|Tell the network: this home is behind me") + p("Inside it has two halves. The <b>control part</b> handles logins and is slow but clever. The <b>forwarding part</b> moves packets and is fast but simple. Many faults hit only one half: running homes are fine, but nobody new gets in, or the other way round."),
    "One box, two halves: logins and packets. First ask which half is ill.", { fail: "The processor of the control part is at 100 percent. All graphs for traffic look normal, so nobody reacts. But each router that restarts stays offline.", arch: "In each tender ask for two numbers: sessions in total, and new sessions a second. The second one decides the morning after a power cut." }),
  part("PPPoE: four letters, then a contract", "You call into a market hall: who sells rice? One trader answers. You say: I'll take you. He gives you a number, and from now on you talk only with this number.",
    line(["PADI", "PADO", "PADR", "*PADS"]),
    tb("Step|What happens", "PADI|Router calls to all: is there a BNG?", "PADO|BNG: here I am", "PADR|Router: I'll take you", "PADS|BNG: your session number is 1734", "LCP|Both agree: packet size, kind of login", "PAP or CHAP|Name and password", "IPCP, IPv6CP|Address for IPv4, interface ID for IPv6", "PADT|The end, from either side") + p("The four messages at the start and PADT use Ethernet type 8863, all the rest 8864. If a new login shows only 8863, the fault is before the login.") + p("<b>PAP or CHAP</b> matters for your AAA: with CHAP, it must know the readable password to check the answer. A store with only one-way hashes can't do CHAP."),
    "PADI calls, PADS gives a number, LCP agrees, CHAP checks, IPCP gives the address.", { fail: "A security project changes all stored passwords into one-way hashes. The next morning, every router with CHAP is rejected, and those with PAP work." }),
  part("IPoE: the line is the password", "In a small hotel nobody asks for your name at breakfast. You come out of room 12, so it's booked on room 12.",
    line(["Router", "*OLT adds", "BNG", "AAA"]),
    p("The router only asks for an address with DHCP. The proof is the line, written by the OLT into <b>option 82</b>:") + ul("<b>Circuit ID:</b> OLT, slot, port, ONT", "<b>Remote ID:</b> often a customer or ONT number", "The BNG makes a user name of it and asks the AAA before it answers the home") + tb("BNG as|Who has the addresses?|Good to know", "Local server|The BNG itself, from its pool|Simple. Pools are spread over many boxes", "Relay|A central DHCP server|The server sees each home", "Proxy|A central server, but the BNG answers in its own name|Short lease to the home, long one to the server") + p("After half of the lease, the router asks again directly. After 87.5 percent it asks everyone. These two moments show the router that a BNG is new or dead."),
    "Option 82 is the identity. The lease is the heartbeat.", { fail: "The BNG trusts option 82 from any port. A customer writes the line ID of the neighbour into his own DHCP message and surfs on his bill.", arch: "The OLT must remove or replace an option 82 that comes from the home. Write it as a test case into the acceptance list." }),
  part("IPv6: a street, not a house number", "For IPv4 the society gives you one flat number. For IPv6 you get a whole street, and you number the houses yourself.",
    { h: 170, n: { a: [60, 85, "BNG", "h"], b: [230, 30, "/64 for the line"], c: [230, 85, "or one address"], d: [230, 140, "/56 for the home"] }, l: [["a", "b"], ["a", "c"], ["a", "d"]] },
    tb("What|How|RADIUS attribute", "Address of the router, made by itself|Router Advertisement|Framed-IPv6-Prefix", "Address of the router, given|DHCPv6, IA_NA|Framed-IPv6-Address", "Block for the home|DHCPv6, IA_PD|Delegated-IPv6-Prefix") + p("With a <b>/56</b> a home has 256 networks: family, guests, cameras. With only a /64 it has one. In PPPoE, IPv6CP gives no usable address, only the last part of the local one. Router Advertisement and DHCPv6 come after it, just as in IPoE."),
    "One for the line, one block for the home. Without IA_PD, the living room has no IPv6.", { fail: "The router shows an IPv6 address, so the ticket is closed. But the phones in the home have none: the block was never given.", arch: "Decide early: is the block the same for years, or new at each login? Cameras and servers love a fixed one. Fixed blocks need a plan for moving homes to another BNG." }),
  part("Eight bytes that break pages", "A cupboard fits through the door exactly. Then someone nails a strip of eight millimetres to the frame. Small boxes pass, the cupboard gets stuck.",
    line(["1,500", "*− 8 PPPoE", "1,492"]),
    p("PPPoE needs 8 bytes, so only 1,492 are left. A server that sends 1,500 bytes should get a message: too big. Many firewalls throw this message away. Then the connection opens, but the big answer never comes.") + ul("<b>MSS clamping:</b> the BNG or router writes a smaller number into the first TCP packet: 1,452 for IPv4, 1,432 for IPv6", "<b>Bigger frames</b> on the access: then PPPoE can carry 1,500 again (RFC 4638). OLT, switches, BNG and router must all allow it", "<b>IPoE:</b> no problem, 1,500 fit") + p("The typical sign: ping works, small pages work, big pages and downloads hang."),
    "Small works, big hangs: think of packet size first.", { fail: "Clamping is set for IPv4 only. When IPv6 is switched on, exactly the big sites hang, because they are the first ones that use it." }),
  part("Where does it stop?", "A relay race: if the baton doesn't arrive, you don't ask all runners. You look who had it last.",
    line(["Line?", "Login?", "*Address?", "Traffic?"]),
    tb("Last thing you see|Look at", "Nothing at all from the home|ONT, VLAN, router setting", "PADI, no PADO|VLAN on the BNG, limit for new sessions, BNG full", "PADS, then LCP starts again and again|Packet size, wrong login type, bad line", "Discover, no Offer|AAA said no or was silent, pool is empty, no option 82", "Accept, but no Start|Pool, wrong attribute, wrong profile name", "Start, but no traffic|Route back, filter, CGNAT") + p("The BNG can answer most of it with two commands: show me this line, and show me why the last session ended. The end reason also stands in the <b>Acct-Terminate-Cause</b>: user request, lost carrier, idle timeout, admin reset, NAS error."),
    "Find the last message that arrived. The fault is at the next door.", { arch: "Give care one page with these six rows, filled automatically for the customer who is calling. This saves more technician visits than any new test device." })
] },
{ ph: 3, t: "BNG and AAA: every attribute", s: "Request, Accept, accounting, CoA, dead servers", flow: "garden", parts: [
  part("What the BNG asks", "The guard calls the office: a man in a blue shirt, at gate 3, car number 4411, says his name is Mehta. The more he says, the better the office can decide.",
    line(["BNG", "*Request", "AAA"]),
    tb("Attribute|What it carries", "User-Name|PPPoE name, or built from line or MAC", "User-Password, or CHAP-Password|With IPoE often one fixed word for all", "NAS-IP-Address, NAS-Identifier|Which BNG is asking", "NAS-Port-Id|Port and VLANs, as a text", "Agent-Circuit-Id, Agent-Remote-Id|Line, from OLT. Under the vendor number 3561, the Broadband Forum", "Calling-Station-Id|MAC or line, each supplier in its own way", "Acct-Session-Id|The number of this session. Useful already here, for a later CoA") + p("The safest key is the line ID from the OLT. The name can be copied, and the MAC changes with each new router."),
    "Who, which line, which BNG, which session. The line is the best witness.", { fail: "The new BNG writes NAS-Port-Id with a slash, the old one with a colon. The rule in the AAA compares texts. Every home on the new BNG is unknown.", arch: "Put a small translation layer into the AAA: each supplier's format becomes one own format. Then a new BNG brand is a table and not a project." }),
  part("What the AAA gives back", "The office answers: let him in, flat 1204, wide road, visitor until Friday, and write this number on each note about him.",
    fan("Accept", "Addresses", "*Plan, filters", "Time, notes"),
    tb("Attribute|Use", "Framed-IP-Address or Framed-Pool|Fixed address, or the name of a pool", "Framed-IPv6-Prefix, Delegated-IPv6-Prefix|IPv6 for the line and the home", "Framed-Route|Business: this network is behind the router", "Session-Timeout, Idle-Timeout|Latest end, end when silent", "Acct-Interim-Interval|Report every so many seconds", "Class|Comes back in each accounting message, unchanged") + p("The speed has no common attribute. Each supplier has its own:") + tb("Supplier|Typical name", "Cisco|sub-qos-policy-in and -out in a Cisco-AVPair", "Juniper|ERX-Service-Activate", "Nokia|Alc-Subsc-Prof-Str and Alc-SLA-Prof-Str", "Huawei|HW-Input- and HW-Output-Committed-Information-Rate, in older lists Average-Rate"),
    "Addresses are standard. Speed is the supplier's own dialect.", { fail: "The AAA sends the profile FIBER_300, on the BNG it's called Fiber_300. One BNG brand rejects the customer, another lets him in without any limit. The second one is worse, because nobody calls.", arch: "Send the name of a plan and not single numbers. The BNG holds the details. Then a new queue setting needs no change in the AAA." }),
  part("Accounting: the water meter with four digits", "An old water meter shows only 0 to 9,999, then starts at 0 again. If you don't count the rounds, the bill of the big hotel is tiny.",
    line(["Start", "Interim", "*Stop"]),
    ul("<b>Octets</b> have 32 bits: after 4.29 GB they start at 0 again. At 100 Mbps this takes less than 6 minutes", "<b>Gigawords</b> count the rounds. Total = gigawords × 4,294,967,296 + octets", "<b>Input</b> means: into the BNG from the home, so it's the upload. This is confused in every second project", "Interim numbers are totals since the start, not what is new since the last report", "<b>Acct-Delay-Time</b> tells how long the message has waited in the BNG") + p("Two protocols in one session: ask how the BNG counts IPv4 and IPv6. Together, separately, or both ways at once?"),
    "Octets plus gigawords. Input is upload. Interim is a total.", { fail: "The mediation adds up all interim messages. A customer who used 30 GB gets 400 GB on the usage page. The right way: newest minus the one before.", arch: "Interim every 5 minutes or every hour? Shorter means fresher usage and safer data, but more load. With 200,000 homes, 15 minutes give about 220 messages a second." }),
  part("CoA: changing a live session", "The guest is asleep in the room. You want to change his breakfast, not wake him up.",
    line(["AAA", "*CoA", "BNG"]),
    p("A CoA needs two parts: <b>which session</b> and <b>what to change</b>. Best key: Acct-Session-Id. With more than one key, all of them must fit.") + tb("Error-Cause in the NAK|Meaning|What to do", "401|I don't know this attribute|Dictionary, or software of the BNG", "403|This isn't for me|Wrong BNG address or name", "404|Badly formed or not allowed so|Check the format", "501|Forbidden here|Permission for CoA on the BNG", "503|I don't have this session|Old session number, or another BNG", "506|I have no resources for it|No queue left, table full", "508|More than one session fits|Send the Acct-Session-Id") + p("No answer at all is another case: firewall on UDP 3799, or the AAA isn't in the list of CoA clients."),
    "ACK: done. NAK: read the number. Silence: network or client list.", { fail: "The CoA has only the name of the customer. He has two sessions, an old one and a new one. By the standard, the BNG must change both or answer NAK 508. This one changes only the first that it finds, and the customer still sees the old speed." }),
  part("Walled garden: closed, but not dark", "The shop hasn't been paid. The owner doesn't lock the door with a chain. He leaves one door open: the one to the cash desk.",
    fan("Unpaid home", "*Payment page", "Help, bank", "All else: no"),
    p("Two things are needed on the BNG: a <b>filter</b> that lets only a few addresses through, and a <b>redirect</b> that sends web requests to the payment page.") + ul("The redirect works only with plain http. With https the browser shows a warning, because the BNG isn't the real site", "Phones and laptops test the line with a small http page. That's why the login window appears by itself", "DNS must stay open", "The page of the bank and its helpers must be on the list, or nobody can pay") + p("<b>Better than an Access-Reject:</b> a rejected router tries again and again, day and night. A home in the walled garden is quiet, and can pay by itself."),
    "Let in, close off, show the way to pay. A reject only makes noise.", { fail: "30,000 homes with unpaid bills are rejected. Each router tries every 30 seconds. These homes make 1,000 requests a second, more than all paying customers together.", arch: "This is a good story for a CFO: fewer calls to care, money comes in at night, and the AAA is quiet. It costs one profile and one page." }),
  part("When the AAA is silent", "The office doesn't pick up. Should the guard let everyone in, send everyone away, or let in those he knows from yesterday?",
    line(["AAA 1", "*Silent?", "AAA 2"]),
    tb("Setting|Too small|Too large", "Timeout for each try|AAA is only slow, and gets each question twice|The router gives up first", "Number of tries|One lost packet is a failure|Homes wait too long", "Dead time|BNG goes back to the ill server at once|It stays on the spare for hours", "Load balancing|–|Request and accounting land on different servers") + p("An example: 5 seconds, 3 tries, 2 servers. The home waits up to <b>30 seconds</b>. Many routers have already started again by then, so the queue gets longer.") + p("And if both are silent? Some BNGs can let homes in with a <b>local emergency profile</b>: for example, 10 Mbps for one hour."),
    "Timeout × tries × servers must be shorter than the patience of the router.", { fail: "The AAA answers, but in 20 seconds because its database is slow. The BNG waits 3 times 5 seconds, then gives up on this server. All answers come too late, and the health check says: green.", arch: "Decide with the business, before the first failure: open or closed? Most say: open with low speed, except for blocked customers. Put it into writing." })
] },
{ ph: 3, t: "BNG: speed, queues and protection", s: "HQoS, shaper and policer, IPTV, spoofing, storms", flow: "ipoe", parts: [
  part("Policer or shaper?", "A narrow gate. One guard sends back everyone who's too much. The other one lets them wait in a short line.",
    fan("Too fast?", "Policer: drop", "*Shaper: wait"),
    tb("|Policer|Shaper", "What it does|Drops what is over the limit|Keeps it for a moment and sends it later", "Costs|Little|Memory and a queue for each home", "Delay|None|Some, when the line is full", "Usual place|Upload|Download") + p("A policer needs the right <b>burst</b>: how much may pass at once. If it's too small, a download never reaches its speed, though the limit is right. A rule of thumb: speed × round trip time. For 100 Mbps and 50 ms these are <b>625 kB</b>."),
    "Policer drops, shaper waits. A small burst makes a right limit slow.", { fail: "A 300 Mbps customer measures 180. The profile is right, and the line is free. The burst was copied from the 20 Mbps plan of 2014." }),
  part("HQoS: a tree of queues", "A family has one road to the city. On it, the ambulance goes first. But the whole village shares the bridge, and there too someone must decide.",
    { h: 190, n: { a: [60, 95, "BNG port", "h"], b: [170, 95, "PON"], c: [285, 35, "Home 1"], d: [285, 95, "Home 2"], e: [285, 155, "Home 3"] }, l: [["a", "b"], ["b", "c"], ["b", "d"], ["b", "e"]] },
    tb("Level|Limit|Why", "Service in the home|Voice first, TV next, internet last|A download mustn't disturb a call", "Home|The speed of the plan|This is what the customer bought", "PON or OLT|What really fits: about 2.4 Gbps (GPON) or 8.5 (XGS-PON), less what goes around the BNG|So that nothing is lost in the OLT", "Port|10 or 100 Gbps|The cable itself") + p("Why must the BNG know the PON? If the BNG sends too much, the <b>OLT</b> drops. A simple OLT drops anything, also voice. If the BNG slows down first, it drops the right thing.") + p("For this the BNG must know which home is on which PON. The line ID tells it, or one outer VLAN for each PON."),
    "Lose packets where you know what they are: in the BNG and not in the OLT.", { fail: "Homes are moved to another PON at night. The BNG still counts them on the old one. It slows down an empty PON and floods the full one.", arch: "HQoS is what makes BNG cards expensive. Ask first: are the PONs full at all? With few homes and 10 Gbps, a simple limit for each home may be enough." }),
  part("What counts as 100 Mbps?", "You buy one kilo of sweets. Is the box weighed too? Each shop does it in its own way, and each customer thinks his own way is right.",
    line(["Data", "+ headers", "*On the line"]),
    p("The BNG may count only the IP packet, or the Ethernet frame too, or also the gaps on the cable. For big packets, the difference is small. For small ones, it's large:") + tb("IP packet|Frame on the cable|More", "1,500 bytes|1,538 bytes|2.5 percent", "200 bytes|238 bytes|19 percent", "46 bytes|84 bytes|83 percent") + p("So set the limit a bit above the plan, for example 5 to 10 percent. This costs almost nothing, and the speed test shows the number from the advertisement."),
    "Ask each box: which bytes do you count? Then add a few percent.", { fail: "BNG and OLT both limit to exactly 100 Mbps, but count differently. The OLT is the stricter one and drops without knowing voice or data. Calls crackle only while someone downloads." }),
  part("TV: once is enough", "A teacher reads the timetable aloud once. She doesn't whisper it into 400 ears.",
    line(["TV source", "*BNG or OLT", "Homes"]),
    p("The home joins a channel with <b>IGMP</b> (IPv4) or <b>MLD</b> (IPv6). The network brings the channel only once, with <b>PIM</b>, and copies it as late as possible.") + tb("Copy where?|Good|Watch", "In the OLT|One stream for each PON|The BNG doesn't see it, so its limit for the home doesn't count it", "In the BNG|Everything in one place|The same channel goes many times to the same OLT") + p("If the OLT copies, the BNG must subtract the TV from the home's speed. Some can do it: they hear the IGMP and lower the limit (QoS adjust).") + p("With PPPoE there's a catch: a stream inside a session belongs to one home. So TV usually runs beside it, in its own VLAN with IPoE."),
    "Copy late. And whoever copies must tell the one who limits.", { arch: "Before you design multicast, ask how much TV is still live. With mostly video on demand, a cache close to the BNG brings more." }),
  part("Trust nobody behind the line", "Letters with a false sender are stopped at the post office. After that, nobody can find out where they came from.",
    fan("From the home", "Own address?", "*Not too many", "Not neighbours"),
    tb("Danger|Protection on the BNG", "Home sends with a foreign address|Check the source for each session (uRPF or anti-spoofing). The best place in the whole network", "Two homes with the same address or MAC|Limit for each line, no takeover of a live session", "Fake DHCP server in a home|The OLT lets offers only come from above", "Thousands of new MACs|Limit of sessions for each line", "Attack on the BNG itself|Own small queues for ARP, DHCP, PPPoE and BGP (control plane policing)", "Homes attack each other|Separate them in the OLT, and pass their traffic over the BNG") + p("A false address stopped here can't take part in the big attacks where the sender is forged."),
    "Own address, few sessions, small doors to the brain.", { fail: "One queue for all control packets. One broken router sends 5,000 DHCP messages a second. BGP gets no place any more, and 40,000 homes lose the internet because of one device.", arch: "For the security part of a tender, this table is half of the answer. Add for each row: how do you test it?" }),
  part("The storm after the power cut", "The power comes back in the whole district. At the same second, 40,000 people press the button of the lift.",
    line(["All at once", "*In groups", "All in"]),
    ul("<b>Limit new sessions a second</b> on the BNG, a little below what the AAA can really do", "<b>Drop early:</b> a PADI that isn't answered costs nothing. A login that fails after the AAA costs everything twice", "<b>Per card or per OLT:</b> so that one district doesn't take the places of all", "<b>Longer waits:</b> after each failed login, the same line must wait longer", "<b>Accounting apart:</b> starts and stops have their own queue, so that logins don't wait for them") + p("Then measure: how long until the last home is back? The calculator <b>After a BNG failure</b> shows it."),
    "Drop the first message and not the last one. Slow and steady is faster.", { fail: "Without a limit, the AAA gets 8,000 requests a second and can do 1,000. It answers old questions whose askers have gone. After one hour, still nobody is online." })
] },
{ ph: 3, t: "Designing BNG networks", s: "Place, redundancy, CUPS, wholesale, sizing, moving homes", flow: "dbng", parts: [
  part("One large, or many small ones?", "One big hospital in the capital, or a small one in each town? The big one has all the experts. The small one is near when you need it.",
    fan("BNG place", "Central: few", "*Regional", "Edge: many"),
    tb("|Central|At the edge", "Boxes|Few, large|Many, small", "A failure hits|Very many homes|Few homes", "Way to video caches|Long, all traffic crosses the network|Short", "Address pools|Few, well used|Many, some empty, some full", "Work|Simple|Only with automation") + p("Three questions decide: how much traffic stays local (video caches), how many homes may be dark at once, and how good is your automation?") + p("A usual way: regional pairs for about 50,000 to 100,000 homes. Later smaller boxes, when traffic grows faster than the number of homes."),
    "Traffic pulls the BNG outward, work pulls it inward.", { arch: "Draw two maps for the customer: today's traffic, and in five years with twice as much for each home. Often the second map decides, without any discussion." }),
  part("Redundancy: who holds the session?", "Two receptionists. If one falls ill, does the other one have the same guest book? Or must all guests come down and sign again?",
    { h: 170, n: { o: [55, 85, "OLT"], a: [180, 35, "BNG A", "h"], b: [180, 135, "BNG B"], i: [290, 85, "Internet"] }, l: [["o", "a"], ["o", "b"], ["a", "i"], ["b", "i"], ["a", "b", "copy"]] },
    tb("Way|What the home sees|Price", "Cold: B is free|Everyone logs in again, minutes|Only capacity", "Hot: sessions are copied|About a second or less|Same brand, often same software, both in step", "Shared: A and B each carry half|Half of the homes notice a failure|Each may be only half full") + p("For a hot change, B needs <b>everything the home knows</b>: the same gateway address and MAC, the same session number with PPPoE, the same rest of the lease. And the network must learn: the homes are now behind B."),
    "Copied session, same MAC, and the route moves too. Two of three aren't enough.", { fail: "The link from A to the OLT breaks, B takes over. But A is alive and still tells the network: these addresses are with me. All answers go to A and die there.", arch: "Tie the address pool to the active side: only the active BNG announces it. Smaller pools for each group of OLTs make this possible, so plan pools and groups together." }),
  part("CUPS: one brain, many hands", "A chain of restaurants had a head chef in each kitchen. Now one team writes the menu for all, and the kitchens only cook.",
    { h: 170, n: { c: [170, 30, "Control part", "h"], a: [60, 130, "UP 1"], b: [170, 130, "UP 2"], d: [280, 130, "UP 3"] }, l: [["c", "a"], ["c", "b"], ["c", "d"]] },
    tb("Interface (TR-459)|Protocol|What for", "Session control|PFCP, as on N4 and Sx|Rules for each home", "Control packets|GTP-U|DHCP and PPPoE messages go up to the brain and back", "Management|NETCONF with YANG|Settings of the user parts: ports, routing, filters") + p("You know PFCP from the 5G core: it's the same thought with other fields. A different way comes from China: S-CUSP (RFC 8772).") + p("<b>What you gain:</b> one place to the AAA, one pool for many boxes, a spare box for several others, and new functions once instead of 60 times. <b>What it costs:</b> the brain is now very important, and mixing suppliers is still rare."),
    "The user part sends logins up, the control part sends rules down.", { fail: "The control part is lost, and there's no second site. Running homes go on for a while. Then leases end, and nobody can renew.", arch: "Ask the supplier: how long do homes stay online without the control part? Then ask for a live test with a mixed pair of suppliers. The second answer is usually very short." }),
  part("Wholesale: another company's customers", "You own the road. Another company sells the bus tickets. Where exactly do you hand over the passengers?",
    fan("Hand over", "Ethernet (L2)", "*PPP: L2TP", "IP (L3)"),
    tb("Way|Who does login and address?|Who sees what", "L2 bitstream|The partner, on its own BNG|You see only VLANs", "L2TP|Your BNG looks at the name after the @ and opens a tunnel. The partner checks the login and gives the address|You see sessions", "L3, one VRF for each partner|Your BNG does it, but asks the partner's AAA|You see all, and are responsible for more") + p("With <b>L2TP</b> your BNG is the <b>LAC</b> and the partner's box the <b>LNS</b>. The tunnel data come from your AAA: Tunnel-Type, Tunnel-Server-Endpoint, Tunnel-Password. L2TP takes more bytes, so check packet size again.") + p("For L3, your AAA works as a proxy: it sends the question on, and checks that the answer has only allowed attributes."),
    "L2: they do all. L2TP: they do login and address. L3: you do it for them.", { fail: "The partner's AAA answers with a pool name that also exists in your network. Its customers get your addresses, and your invoices get its traffic.", arch: "In the contract: who limits the speed, who keeps the logs for the police, and who picks up the phone at night? Technology is the easier half of wholesale." }),
  part("How many do you need?", "For a wedding you don't count only the guests. You also ask how many eat at the same time, and what happens if one cook is ill.",
    line(["Sessions", "Traffic", "*Failure"]),
    p("An example with 200,000 homes, 95 percent online, 3 Mbps for each home in the evening. One BNG can do 64,000 sessions and 400 Gbps, and may be half full:") + ul("190,000 sessions ÷ 32,000 = 5.9, so <b>6</b>", "600 Gbps ÷ 200 = <b>3</b>", "The larger number wins: <b>6 BNGs</b>, in three pairs", "Interim every 15 minutes: 211 messages a second") + p("Also count the small tables: queues for each home, IPv6 blocks, filters, multicast. The data sheet shows each maximum alone. All at the same time is less.") + p("The calculator <b>BNG network</b> does this with your numbers."),
    "Sessions, traffic, queues: the first full table is your limit.", { fail: "The BNG can do 128,000 sessions, says the data sheet. With HQoS and IPv6 for each home, it's 48,000. The line about this is on page 31.", arch: "Write into the tender: numbers with our plan, IPv4 and IPv6, HQoS, filters and accounting, all switched on together. Then the data sheets become comparable." }),
  part("Moving homes to a new BNG", "You move a school to a new building. Not everyone on Monday at 8. First one class, with a way back, and with the bus driver informed.",
    line(["Copy", "*One OLT", "All"]),
    ul("<b>Before:</b> list all special cases: fixed addresses, business routes, TV, telephony, wholesale", "<b>Lower the lease time</b> some days before, so that routers ask again soon", "<b>Move one OLT at a time:</b> the VLAN goes to the new BNG", "<b>PPPoE:</b> the router notices the loss and calls again. <b>IPoE:</b> it may notice nothing until its lease is half over, or even almost over. A short break of the line helps", "<b>Way back:</b> put the VLAN back. The homes must log in once more, so keep the old settings and pools", "<b>After:</b> compare sessions, traffic and calls to care with the same day last week") + p("From PPPoE to IPoE: let the BNG accept both for a time. Then change routers in groups by remote management, and close PPPoE at the end."),
    "One OLT, one night, one way back. Short leases before you start.", { fail: "Fixed addresses belonged to the old BNG. After the move, 600 business customers have the right address, but the network sends their traffic to the old box.", arch: "Put the number of nights into the offer, with homes for each night and a stop rule. Customers trust a plan that says when it will be stopped." })
] });
{ const cross = (a, b) => a.flatMap(x => b.map(y => [x, y]));
Object.assign(FLOWS, {
pppoe: { t: "PPPoE, message by message", s: "From the first call to the first packet, with CHAP. IPv6 is left out", n: ["Router", "OLT", "BNG", "AAA"], st: [
  [0, 1, "PADI", "Ethernet 8863", "To all: is there a BNG?"],
  [1, 2, "PADI + line ID", "Ethernet 8863", "The OLT adds OLT, port and ONT.", "The OLT doesn't add it: the AAA can't check on which line the name is used."],
  [2, 0, "PADO", "Ethernet 8863", "Here I am, with my name.", "It doesn't come: wrong VLAN, or the BNG is limiting new sessions."],
  [0, 2, "PADR", "Ethernet 8863", "I'll take you. The OLT adds the line here too."],
  [2, 0, "PADS: number", "Ethernet 8863", "Your session has this number."],
  [0, 2, "LCP: terms", "Ethernet 8864", "Largest packet 1,492, kind of login. Both sides ask and confirm. Shown as one step.", "They can't agree: the session starts again every few seconds."],
  [2, 0, "CHAP Challenge", "PPP", "A random number."],
  [0, 2, "CHAP Response", "PPP", "Calculated with the password. The password itself stays at home."],
  [2, 3, "Access-Request", "RADIUS", "Name, challenge, answer, line, BNG.", "No answer from the AAA: the BNG asks again, then takes the second server."],
  [3, 2, "Access-Accept", "RADIUS", "Plan, pool, interval for reports."],
  [2, 0, "CHAP Success", "PPP", "Your login is fine."],
  [0, 2, "IPCP: 0.0.0.0", "PPP", "I have no address. Please give me one."],
  [2, 0, "IPCP Nak: address", "PPP", "Not this one, take 100.64.7.21.", "The pool is empty: login fine, but the session ends here."],
  [0, 2, "IPCP: this one", "PPP", "The router asks again, now with this address."],
  [2, 0, "IPCP Ack", "PPP", "Agreed."],
  [2, 3, "Accounting Start", "RADIUS", "Session number, address, line."],
  [0, 2, "First packets", "PPPoE", "The home is online, with the speed of its plan."] ] },
ipoe: { t: "IPoE with IPv4 and IPv6", s: "The line is the identity. Here IPv4 comes first", n: ["Router", "OLT", "BNG", "AAA"], st: [
  [0, 1, "DHCP Discover", "DHCP", "I need an address."],
  [1, 2, "+ option 82", "DHCP", "The OLT writes the line into it.", "The format has changed after an update: the AAA doesn't know any line."],
  [2, 3, "Access-Request", "RADIUS", "The user name is made from the line."],
  [3, 2, "Access-Accept", "RADIUS", "Plan, IPv4 pool, IPv6 pools.", "The pool for the home's IPv6 block is missing: the router has IPv6, the phones behind it don't."],
  [2, 0, "DHCP Offer", "DHCP", "You can have this address."],
  [0, 2, "DHCP Request", "DHCP", "I'll take it."],
  [2, 0, "DHCP Ack", "DHCP", "Yours for 30 minutes. Ask again after 15.", "The lease is a day long: after a BNG failure the home stays dark for hours."],
  [2, 3, "Accounting Start", "RADIUS", "IPv4 is running."],
  [0, 2, "Router Solicit", "ICMPv6", "Is there an IPv6 router?"],
  [2, 0, "Router Advert", "ICMPv6", "It's me. Ask with DHCPv6 for the rest."],
  [0, 2, "Solicit: IA_PD", "DHCPv6", "I need a block for my home.", "The router doesn't ask for a block: a setting in the router."],
  [2, 0, "Advertise", "DHCPv6", "I have a /56 for you."],
  [0, 2, "Request", "DHCPv6", "I'll take it."],
  [2, 0, "Reply: /56", "DHCPv6", "It's yours. The BNG also sets a route to the home.", "The route is missing: the phones send, but no answer comes back."],
  [0, 0, "/64 to the WiFi", "in the home", "The router cuts a network out of the block, and phones make their own addresses."] ] },
garden: { t: "Unpaid, paid, open again", s: "Walled garden with CoA. The bank is left out", n: ["Home", "BNG", "AAA", "Portal", "BSS"], st: [
  [4, 2, "Line unpaid", "API", "The date has passed and the reminders too."],
  [2, 1, "CoA: garden", "RADIUS 3799", "This session gets the garden profile.", "NAK 503: the BNG doesn't know this session. The home surfs on for free."],
  [1, 2, "CoA-ACK", "RADIUS", "Done, without a new login."],
  [0, 1, "Opens a page", "http", "A phone tests the line with a small http page."],
  [1, 0, "302: go to portal", "http", "The BNG answers in place of the site."],
  [0, 3, "Opens the portal", "https", "This address is on the free list."],
  [3, 4, "How much?", "API", "The portal knows the line from the address of the home."],
  [4, 3, "Amount", "API", "With the invoice number."],
  [0, 3, "Pays", "https", "Over the bank's page.", "The bank's page isn't on the free list: the customer wants to pay and can't."],
  [3, 4, "Paid", "API", "With the bank's receipt number."],
  [4, 2, "Open the line", "API", "The BSS decides, the AAA does it."],
  [2, 1, "CoA: normal", "RADIUS 3799", "Back to the plan.", "Nobody checks the answer: paid, but still closed. The angriest call of the day."],
  [1, 2, "CoA-ACK", "RADIUS", "Done. It took seconds."],
  [0, 1, "Internet", "IP", "Everything works again, without a restart."] ] },
dbng: { t: "A login with BNG CUPS", s: "User part in the town, control part in the data centre. IPv4 only", n: ["Router", "User part", "Control part", "AAA"], st: [
  [1, 2, "Association", "PFCP", "The user part reports for duty."],
  [2, 1, "Accepted", "PFCP", "Now they know each other."],
  [2, 1, "Logins to me", "PFCP", "Rule for all lines: send DHCP and PPPoE up to me.", "The rule is missing: the first message of each home is dropped in the town."],
  [0, 1, "DHCP Discover", "DHCP", "A home asks for an address."],
  [1, 2, "Discover, packed", "GTP-U", "With a note: from this port and VLAN."],
  [2, 3, "Access-Request", "RADIUS", "The AAA sees only one BNG, though there are many boxes."],
  [3, 2, "Access-Accept", "RADIUS", "Plan and pool."],
  [2, 1, "Offer, packed", "GTP-U", "Please give this to that home."],
  [1, 0, "DHCP Offer", "DHCP", "The home doesn't notice the long way."],
  [0, 1, "DHCP Request", "DHCP", "I'll take it."],
  [1, 2, "Request, packed", "GTP-U", "Up to the brain again."],
  [2, 1, "Rules for home", "PFCP", "Address, speed, counting: a session of its own. Many set it already before the Offer.", "The user part has no free queue: it refuses, and the control part must not say yes to the home."],
  [1, 2, "Rules are set", "PFCP", "Ready for traffic."],
  [2, 1, "Ack, packed", "GTP-U", "Only now the home gets its yes."],
  [1, 0, "DHCP Ack", "DHCP", "The address is yours."],
  [0, 1, "Traffic", "IP", "It stays in the town. The control part never sees it."],
  [1, 2, "Usage report", "PFCP", "So many bytes, up and down."],
  [2, 3, "Interim", "RADIUS", "The control part makes accounting out of it.", "The line to the town is broken: homes surf on, but no usage arrives."] ] }
});
Object.assign(NEED, {
pppoe: ["This is the start: the router calls.", "The OLT can add the line only to a message that it has.", "The BNG answers only a call.", "The router chooses only after an offer.", "The number comes only after the choice.", "The terms are agreed only inside a session with a number.", "The question comes only after both have agreed on CHAP.", "The answer needs the question.", "The BNG asks the AAA only when it has the answer.", "The AAA answers only a request.", "Success comes only after the Accept.", "The address is asked for only after the login.", "The BNG names an address only when it's asked.", "The router asks for this address only when it knows it.", "The BNG agrees only to a request.", "The start comes only after the Accept. Many BNGs also wait until the address is agreed.", "Packets flow only when there's an address."],
ipoe: ["This is the start: the router asks.", "The OLT can add the line only to a message that it has.", "The BNG needs the line to ask the AAA.", "The AAA answers only a request.", "The BNG offers only after the yes of the AAA.", "The router takes only what was offered.", "The BNG confirms only a request.", "Accounting starts only when the address is given.", "IPv6 starts with this question.", "In this flow, the BNG answers the question of the router.", "The router asks for a block after the Advert told it to use DHCPv6.", "The BNG offers only what was asked for.", "The router takes only what was offered.", "The BNG gives only after the request.", "The router can cut only a block that it has."],
garden: ["This is the start: the bill isn't paid.", "The AAA changes the session only after the order from the BSS.", "The BNG confirms only an order.", "Here the customer opens a page after the change.", "The BNG redirects only a request.", "The home goes to the portal only after the redirect.", "The portal asks only when somebody is there.", "The BSS answers only a question.", "The customer pays only when the amount is known.", "The portal reports only a payment that was made.", "The BSS opens only after the payment.", "The AAA acts only after the order.", "The BNG confirms only an order.", "Everything works only after the normal profile is back."],
dbng: ["This is the start: the two parts must know each other.", "The control part accepts only a report.", "Rules can be sent only after the association.", "Logins arrive only when the rule for them is there.", "The user part can pack only what has arrived.", "The control part asks only when it has the Discover.", "The AAA answers only a request.", "The offer comes only after the yes.", "The user part unpacks only what it gets.", "The router takes only what was offered.", "The user part can pack only what has arrived.", "In this flow, rules for the home are set after its request.", "The user part confirms only rules that it has.", "The yes to the home comes only when the rules are set.", "The user part unpacks only what it gets.", "Traffic flows only when the home has its address.", "Usage can be reported only when there's traffic.", "Accounting needs the numbers of the user part."]
});
Object.assign(EITHER, { pppoe: [[13, 15], [14, 15], [15, 16]], ipoe: [...cross([1, 2, 3, 4, 5, 6, 7], [8])], garden: [[2, 3], [12, 13]], dbng: [] });
}
QUIZ.push([
  ["Running homes are fine, but no router that restarts gets online. Which part is ill?", "The control part of the BNG", "The forwarding part of the BNG", "The upstream link to the internet", "The fibre between OLT and home", "Logins and packets are handled by different halves."],
  ["You see only Ethernet type 8863 in the trace. How far did PPPoE get?", "Before LCP and login", "After the login, before the address", "Until the first accounting message", "It's complete, only DNS is missing", "8863 is discovery, 8864 is the session."],
  ["Why can't an AAA with one-way hashes check CHAP?", "It needs the readable password", "CHAP sends no user name to the AAA", "The BNG hides the challenge from the AAA", "CHAP works only with a certificate", "The AAA must do the same calculation as the router."],
  ["Who writes option 82?", "The OLT", "The router of the customer", "The AAA in its answer", "The DHCP server in the data centre", "And it must replace one that comes from the home."],
  ["The router has an IPv6 address, the phones behind it have none. What's missing?", "The delegated prefix", "The IPv4 address from CGNAT", "The CHAP answer of the router", "The accounting start for IPv6", "The home needs a block, by IA_PD."],
  ["Ping works, small pages work, big ones hang. What do you check first?", "Packet size and MSS", "The password in the router", "The light level of the fibre", "The interim interval of the BNG", "PPPoE leaves 1,492 bytes."]
], [
  ["Which key is the best proof for a fibre home?", "The line ID from the OLT", "The MAC address of the router", "The user name that the customer types", "The IP address of the last session", "Names can be copied, and MACs change with each router."],
  ["A session has 2 gigawords and 1,000,000,000 octets. How much is it?", "About 9.6 GB", "About 2 GB", "About 3 GB", "About 1 GB", "2 × 4.29 GB + 1 GB."],
  ["What does Acct-Input-Octets count for a home?", "The upload", "The download", "Both directions together", "Only the control messages", "Input means: into the BNG."],
  ["The BNG answers a CoA with 503. What does it say?", "I don't have this session", "I don't know this attribute", "I have no free queue for this home", "You aren't allowed to send me a CoA", "Look for an old session number, or another BNG."],
  ["Why is a walled garden better than a reject for unpaid homes?", "The router is quiet, and the customer can pay", "The BNG needs no session for this home", "The AAA can delete the customer at once", "The redirect also works for each https page", "A rejected router tries again day and night."],
  ["5 seconds, 3 tries, 2 servers. How long can a home wait?", "30 seconds", "5 seconds", "10 seconds", "15 seconds", "5 × 3 × 2. Many routers have given up before."]
], [
  ["What does a shaper do that a policer doesn't?", "It lets packets wait", "It counts the packets for the bill", "It drops everything over the limit at once", "It checks the source address of the home", "This needs memory and a queue for each home."],
  ["The limit is right, but a download reaches only 60 percent. What do you suspect?", "The burst is too small", "The lease time is too short", "The line ID has a wrong format", "The home has two IPv6 blocks", "Speed × round trip time is a rule of thumb."],
  ["Why should the BNG know which PON a home is on?", "To drop the right packets before the OLT does", "To give each PON its own RADIUS secret", "To choose the wavelength of the ONT", "To count how many homes have paid", "A simple OLT doesn't know which packets are voice."],
  ["The OLT copies the TV channel. What must the BNG do?", "Take the TV off the home's speed", "Send the channel once more for safety", "End the internet session while TV runs", "Give the TV box a public address", "Otherwise both together are more than the line allows."],
  ["Where is the best place to stop packets with a false sender?", "At the session on the BNG", "At the border to other networks", "In the server that is attacked", "In the AAA, before the login", "Only here you know exactly which address is right."],
  ["After a power cut, where should you drop when it's too much?", "At the first message", "After the AAA has said yes", "At the accounting start", "When the address is given", "An unanswered PADI costs almost nothing."]
], [
  ["What pulls the BNG closer to the homes?", "Growing traffic", "A small team without automation", "Better use of the address pools", "The wish for few boxes", "Video caches near the home save long lines."],
  ["BNG B has taken over, but answers from the internet don't arrive. Why?", "A still announces the addresses", "B has another user name for the homes", "The AAA hasn't got a new password", "The OLT sends the TV channel twice", "The route must move together with the session."],
  ["Which protocol sets the rules for a home in BNG CUPS?", "PFCP", "GTP-U", "NETCONF", "L2TP", "GTP-U carries the packed logins, NETCONF the settings."],
  ["In L2TP wholesale, who gives the address to the home?", "The partner's LNS", "Your BNG, the LAC", "The OLT of the network owner", "Your own AAA from a shared pool", "Your BNG only opens the tunnel."],
  ["190,000 sessions, 64,000 for each BNG, half full at most. How many BNGs?", "6", "3", "4", "12", "190,000 ÷ 32,000 = 5.9."],
  ["Why do you shorten the lease some days before a move?", "Routers ask again soon after it", "The AAA then needs fewer requests", "The homes then get a faster line", "The old BNG can then keep the sessions", "The new lease time must first reach every router."]
]);
TRACES.push(
{ g: "BNG for experts", t: "The bank page never opens", les: 56, say: "Since the change to a new BNG, search and chat work, but some large sites hang. All customers use PPPoE.", key: 2, tr: [
  ["19:02:10", "Router", "BNG", "LCP Configure", "MRU 1492", "Normal for PPPoE. Remember the number."],
  ["19:02:31", "Home", "Bank", "TCP SYN", "MSS 1460", "The PC doesn't know about PPPoE and wants the usual size. Somebody on the way should correct this."],
  ["19:02:31", "BNG", "Internet", "TCP SYN, sent on", "MSS 1460, unchanged", ""],
  ["19:02:32", "Bank", "BNG", "Data", "1,500 bytes, may not be cut", "The bank does what it was told. The packet is 8 bytes too big for the session."],
  ["19:02:32", "BNG", "Bank", "ICMP: too big", "Next size 1492. No reaction from the bank", "The BNG does its duty. The bank's firewall drops the message, and you can't change that."]],
  why: "The PC offers 1,460 bytes, but only 1,452 fit through PPPoE. The new BNG passes this on without correcting it. The bank's big packets then don't fit, and its firewall drops the warning.",
  q: ["The new BNG doesn't correct the MSS", "The bank blocks the addresses of the new BNG", "The line loses packets because of bad light"],
  fix: "Turn on MSS clamping on the BNG: 1,452 for IPv4 and 1,432 for IPv6. Add a test with a full-size packet to the list for each new BNG.",
  code: "Small works, big hangs: look at MSS in the first TCP packet, before and after the BNG." },
{ t: "The heaviest user has used almost nothing", les: 57, say: "The report says: customer 4471 downloads all day and has used 2 GB. The other systems look fine.", key: 2, tr: [
  ["10:00:00", "BNG", "AAA", "Interim", "Output-Octets 3,900,000,000, Output-Gigawords 0", "3.9 GB so far. Close to a limit of 32 bits."],
  ["10:15:00", "BNG", "AAA", "Interim", "Output-Octets 1,205,032,704, Output-Gigawords 2", "The octets are lower than before. The gigawords explain it: two rounds are full."],
  ["10:15:01", "AAA", "Mediation", "Usage record", "Fields: session, time, input_octets, output_octets", ""],
  ["10:15:02", "Mediation", "Report", "Usage 4471", "1.2 GB", "The mediation calculates correctly with what it has. Something didn't reach it."],
  ["10:30:00", "BNG", "AAA", "Interim", "Output-Octets 2,010,065,408, Output-Gigawords 4", "The BNG counts properly: about 19 GB by now."]],
  why: "The counter has 32 bits and starts again after 4.29 GB. The BNG reports the rounds as gigawords, but the AAA doesn't pass this field on. So each full round is lost.",
  q: ["The AAA leaves out the gigawords", "The BNG resets its counters at each interim", "The customer has a second session on another BNG"],
  fix: "Add input and output gigawords to the record, and calculate gigawords × 4,294,967,296 + octets. Then calculate the last months again from the raw messages, before somebody makes a bill from them.",
  code: "Usage goes down inside one session: that's never usage, it's a counter that started again." },
{ t: "IPv6 on the router, none on the phones", les: 58, say: "IPv6 was switched on in one town. The routers show an IPv6 address, but phones and laptops in the homes have none.", key: 3, tr: [
  ["08:10:00", "BNG", "AAA", "Access-Request", "Line olt7/1/4/22", "The usual question. The line is known."],
  ["08:10:00", "AAA", "BNG", "Access-Accept", "Framed-Pool v4-res, Stateful-IPv6-Address-Pool wan6", "IPv4 is there, and a pool for the router's address. Compare it with what the router will ask for."],
  ["08:10:04", "Router", "BNG", "DHCPv6 Solicit", "IA_NA and IA_PD", "The router asks for both: one address and one block. So the router is fine."],
  ["08:10:04", "BNG", "Router", "DHCPv6 Advertise", "IA_NA: 2001:db8:7::21. IA_PD: NoPrefixAvail", ""],
  ["08:10:09", "Router", "Home", "Router Advert", "No prefix", "The router has nothing that it could give to the phones."]],
  why: "The router asks for an address and a block. The BNG gives the address, but has no block for this home. NoPrefixAvail alone could also mean that a pool is used up. But the Accept shows that no pool for blocks was named at all.",
  q: ["No prefix pool is set for the homes", "The routers don't ask for a block", "The phones are too old for IPv6"],
  fix: "Send Delegated-IPv6-Prefix-Pool or a fixed Delegated-IPv6-Prefix in the Accept, and create this pool on the BNG, with a /56 for each home. Then check from a phone and not from the router.",
  code: "IPv6 is finished only when a phone in the living room has it." },
{ t: "The spare took over, and still nothing works", les: 59, say: "A fibre between BNG A and one OLT was cut. BNG B took over in one second, as planned. But all homes on this OLT are offline.", key: 3, tr: [
  ["14:20:00", "BNG A", "Alarm", "Port down", "To OLT 12. BNG A itself is running", "The cause of the change. Note: A is alive."],
  ["14:20:01", "BNG B", "OLT 12", "Now active", "Same gateway MAC, 914 sessions copied", "On the side of the homes everything is right."],
  ["14:20:05", "Home", "BNG B", "Packets", "From 100.64.12.9, sent on to the internet", "The way out works too. So look at the way back."],
  ["14:20:06", "Core router", "Log", "Route 100.64.12.0/22", "Next hop BNG A. From BNG B: nothing", ""],
  ["14:20:06", "BNG A", "Counter", "Dropped packets", "No active session on this side: rising fast", "This is where the answers end. It's the result."]],
  why: "The sessions moved to B, but the route didn't. BNG A is alive and still announces the addresses of these homes. The answers go to A, and it can't deliver them.",
  q: ["The addresses are still announced by A", "BNG B didn't get the sessions from A", "The OLT sends the homes to the wrong MAC"],
  fix: "Tie the announcement to the active role: whoever is active for this group of OLTs announces its pool, the other withdraws it. For this, each group needs its own pool. In the test, cut only the fibre and not the power of A.",
  code: "Way out is fine, way back is dead: ask the core router who has these addresses." }
);
{ const pct = x => x / 100;
SIZE.push(
{ k: "bngs", t: "BNG network", s: "How many BNGs, traffic, uplinks, accounting", in: [
  ["homes", "Homes", 200000, "", "In the whole region"],
  ["on", "Of them online", 95, "%", "Most routers are always on", 100],
  ["per", "Sessions for each home", 1, "", "2 if TV or voice has its own session. IPv4 and IPv6 together are usually one", 10],
  ["mb", "Traffic for each home in the evening", 3, "Mbps", "Average over all homes in the busiest hour. Measure it"],
  ["ses", "One BNG can carry", 64000, "sessions", "With IPv4, IPv6, HQoS and filters all switched on"],
  ["gb", "One BNG can move", 400, "Gbps", "Download, with your services on"],
  ["fill", "It may be full up to", 50, "%", "50 if a partner must be able to take over", 100],
  ["up", "Size of one uplink", 100, "Gbps", "To the core"],
  ["int", "Interim accounting every", 15, "minutes", "Shorter: fresher usage, more load"]],
  out: v => { const s = v.homes * pct(v.on) * v.per, t = v.homes * v.mb / 1000, a = Math.ceil(s / (v.ses * pct(v.fill)) - 1e-9), b = Math.ceil(t / (v.gb * pct(v.fill)) - 1e-9), n = 2 * Math.ceil(Math.max(a, b) / 2); return [
    ["Sessions", s, "", "homes × share online × sessions for each home"],
    ["Traffic in the evening", t, "Gbps", "homes × Mbps ÷ 1,000"],
    ["BNGs needed for sessions", a, "", "sessions ÷ (sessions for each BNG × fill), rounded up"],
    ["BNGs needed for traffic", b, "", "traffic ÷ (Gbps for each BNG × fill), rounded up"],
    ["BNGs to plan", n, "", "the larger number, made even for pairs", "h"],
    ["Homes on one BNG", v.homes / n, "", "so many are dark if there's no partner", "h"],
    ["Uplinks for each BNG", Math.ceil(t / n * 2 / (v.up * .7) - 1e-9), "", "must also carry the partner's homes, at 70 percent load"],
    ["Interim messages", s / (v.int * 60), "a second", "sessions ÷ interval, to all AAA servers together"]]; },
  tip: "Look at which of the two numbers is larger. If it's sessions, simpler queues or smaller tables may help. If it's traffic, smaller BNGs near the homes and video caches help more than bigger boxes." }
);
}
WORDS.push(...`PADI / PADO / PADR / PADS|The four messages that open a PPPoE session.
PADT|Ends a PPPoE session, from either side.
LCP|First talk inside PPP: packet size and kind of login.
IPCP|Part of PPP that gives the IPv4 address.
CHAP|Login where the password isn't sent. The AAA must know it in readable form.
Option 82|Line ID that the OLT writes into a DHCP message.
IA_NA / IA_PD|DHCPv6: one address for the router, and a block for the home.
Delegated prefix|IPv6 block for a whole home, for example a /56.
MSS clamping|The BNG writes a smaller size into the first TCP packet.
Gigawords|Counts how often a 32-bit byte counter has started again.
Error-Cause|Number in a CoA-NAK that says why it was refused.
HQoS|Tree of queues: service, home, PON, port.
Policer / shaper|Too fast: one drops, the other lets packets wait.
Anti-spoofing|The BNG drops packets with an address that isn't the home's own.
Control plane policing|Small queues that protect the brain of a router.
LAC / LNS|The two ends of an L2TP tunnel: network owner and partner.
TR-459|Broadband Forum standard for a BNG with separate control and user parts.
Subscriber redundancy|Two BNGs hold the same sessions, so that nobody logs in again.`.split("\n").map(l => l.split("|")));
PLAN.push(
["Extra: BNG, sessions and AAA", ["l56", "t60", "l57", "t61", [60, "Take a PPPoE or DHCP trace from your work or a public example. Mark line ID, packet size, address and the first accounting message."], [60, "Write the list of attributes that your AAA sends to one BNG brand. Add for each: standard or supplier's own?"]]],
["Extra: BNG, speed and design", ["l58", "t62", "l59", "t63", [60, "Fill the calculator BNG network with numbers of a network that you know. Which is the first limit: sessions or traffic?"], [60, "Write ten questions for a BNG supplier. Three of them must ask for a live test."]]]
);
PLAN[28][1].push("l47"); PLAN[32][1].push("t51"); PLAN[0][1].push("l28", "t32"); PLAN[1][1].push("l31", "t35"); PLAN[6][1].push("l26", "t30"); PLAN[3][1].push("l41"); PLAN[4][1].push("t45"); PLAN[9][1].push("l40"); PLAN[11][1].push("t44"); PLAN[31][1].push("l51"); PLAN[35][1].push("t55");
}

// Calculators for lessons 32 to 43. A 7th value in an input means: 0 is allowed. A result may be a word in place of a number
{
const LINES = [1, 2.5, 5, 10, 25, 50, 100, 200, 400], lineFor = g => LINES.find(x => x >= g);
SIZE.push(
{ k: "nat", t: "CGNAT", s: "Public addresses, throughput, logs", in: [
  ["cust", "Customers", 1000000, "", "Phones or homes that get IPv4 through CGNAT"],
  ["on", "Online in the busy hour", 60, "%", "Phones: 50 to 80. Home routers: 90 and more", 100],
  ["port", "Ports in one block", 500, "", "500 to 2,000 are common", 64512],
  ["blk", "Blocks for each customer, on average", 1.5, "", "1 at the start, more for busy homes", 20],
  ["mb", "Busy-hour traffic for each one online", 1, "Mbps", "Phones: often under 1. Homes: 2 to 4"],
  ["v6", "Traffic that already uses IPv6", 40, "%", "It doesn't touch the CGNAT", 100, 1],
  ["log", "New blocks for each customer, a day", 8, "", "Each gives two log lines: start and end"],
  ["con", "Connections for each customer, a day", 5000, "", "Only for the comparison of the logs"],
  ["byte", "Size of one log line", 200, "bytes", "Before compression"],
  ["mon", "Keep logs for", 12, "months", "The law of the country decides"],
  ["head", "Headroom", 20, "%", "For growth and big evenings", 1e4, 1]],
  out: v => { const s = v.cust * pc(v.on), H = 1 + pc(v.head), each = Math.max(1, Math.floor(64512 / (v.port * v.blk))), a = Math.ceil(s * H / each), d = 30 * v.mon * v.byte / 1e12; return [
    ["Customers online", s, "", "customers × share online"],
    ["Customers on one address", each, "", "64,512 usable ports ÷ ports in use for each customer"],
    ["Public addresses needed", a, "", "(customers online + headroom) ÷ customers on one address", "h"],
    ["As one range", "/" + Math.max(0, 32 - Math.ceil(Math.log2(a))), "", "the smallest single range that holds them. Several smaller ones also work"],
    ["Plan the CGNAT for", s * v.mb / 1000 * (1 - pc(v.v6)) * H, "Gbps", "online × Mbps × share that is still IPv4 + headroom", "h"],
    ["Logs, one line for each block", v.cust * v.log * 2 * d, "TB", "customers × blocks × 2 × size × days"],
    ["Logs, one line for each connection", v.cust * v.con * d, "TB", "customers × connections × size × days. This is why blocks are better, where the law allows them"]]; },
  tip: "Ask the supplier for the number of connections too: it's often reached before the Gbps. If one of two boxes fails, the other needs its addresses and its load. And check the law first: some countries want more in the log than address, port and time." },
{ k: "pon", t: "Light budget for fibre", s: "Loss, reserve and longest distance on a PON", in: [
  ["bud", "Budget of the class", 28, "dB", "GPON B+: 28, C+: 32. XGS-PON N1: 29, N2: 31"],
  ["spl", "Splitter: homes on one port", 64, "", "Two splitters in a row: multiply, 1:4 and 1:16 make 64", 256],
  ["km", "Fibre from OLT to the farthest home", 10, "km", "The cable's way, not the straight line"],
  ["fl", "Loss for each km", 0.35, "dB", "GPON: 0.35 at 1310 nm, the harder direction. XGS-PON: about 0.4 at 1270 nm"],
  ["con", "Connectors", 4, "", "OLT, cabinet, home", 1e3, 1],
  ["cl", "Loss for each connector", 0.5, "dB", "0.3 when clean, 0.5 to be careful", 10, 1],
  ["spc", "Splices", 5, "", "Two for each closure on the way", 1e3, 1],
  ["sl", "Loss for each splice", 0.1, "dB", "", 10, 1],
  ["fil", "Filter for GPON and XGS-PON together", 0, "dB", "0 without one, about 1 to 1.5 with one", 10, 1],
  ["res", "Reserve that you want", 3, "dB", "For repairs, bends and age", 20, 1],
  ["tx", "The OLT sends", 3, "dBm", "GPON B+: 1.5 to 5, C+: 3 to 7. XGS-PON N1: 2 to 5, N2: 4 to 7", 20, 1]],
  out: v => { const s = v.spl > 1 ? 3.4 * Math.log2(v.spl) + .1 : 0, o = v.con * v.cl + v.spc * v.sl + v.fil, all = s + v.km * v.fl + o, left = v.bud - all, r = x => Math.round(x * 10) / 10; return [
    ["Loss of the splitter", r(s), "dB", "a typical value: about 3.4 dB each time the homes double"],
    ["Loss of the fibre", r(v.km * v.fl), "dB", "km × loss for each km"],
    ["Connectors, splices, filter", r(o), "dB", "number × loss, added up"],
    ["All losses", r(all), "dB", "the three lines together"],
    ["Reserve that is left", r(left), "dB", "budget − all losses", "h"],
    ["What it means", r(left) < 0 ? "It doesn't work" : r(left) < v.res ? "Too tight: works today, fails after repairs" : v.km > 20 ? "Enough light, but over 20 km: ask the supplier" : v.tx - all > -8 ? "Too much light: add a damper" : "Good", "", "compared with the reserve that you want. Above about −8 dBm, the light is too strong. Nearer homes get more light than the farthest one, so check them too", "h"],
    ["Light at the farthest home", r(v.tx - all), "dBm", "what the OLT sends − all losses. In reality a little better, because 1490 nm loses less"],
    ["Longest distance with your reserve", r(Math.max(0, Math.min(20, (v.bud - v.res - s - o) / v.fl))), "km", "budget − reserve − all other losses, ÷ loss for each km. Never more than 20 km here"]]; },
  tip: "Take the real values from the data sheets of splitter and optics. Measure the light at the first ten homes and compare. If it's 3 dB worse than calculated, look for a dirty connector before you change the design. Too much light is a fault too: near homes with a small splitter may need a damper." },
{ k: "haul", t: "Line for radio sites", s: "Backhaul today and in some years", in: [
  ["n", "Sites on this line", 10, "", "All that share the last piece to the core"],
  ["pk", "Peak of one site", 3000, "Mbps", "One phone near the mast, all bands together"],
  ["av", "Average of one site in the busy hour", 500, "Mbps", "From your own measurements, 4G and 5G together"],
  ["tun", "Extra for tunnels", 10, "%", "Large packets: GTP about 5, with IPsec 10 to 15. The NGMN guideline plans 10 and 25", 100, 1],
  ["gr", "Traffic growth in a year", 30, "%", "Ask for the last three years", 500, 1],
  ["yr", "The line must last", 3, "years", "As long as the contract", 15],
  ["km", "Length of the fibre", 40, "km", "Its real way", 20000]],
  out: v => { const T = 1 + pc(v.tun), now = Math.max(v.pk, v.n * v.av) * T / 1000, then = Math.max(v.pk, v.n * v.av * (1 + pc(v.gr)) ** v.yr) * T / 1000, L = lineFor(then); return [
    ["All averages together", v.n * v.av / 1000, "Gbps", "sites × average"],
    ["Needed today", now, "Gbps", "the larger one: one peak, or all averages. Plus tunnels"],
    ["Needed at the end", then, "Gbps", "the same, with the averages grown each year", "h"],
    ["Line to order", L || "More than one line of 400", L ? "Gbps" : "", "the next common size. If it's more than 80 percent full at the end, take the one after it", "h"],
    ["How full it is today", L ? now / L * 100 : now / 400 * 100, "%", "needed today ÷ line" + (L ? "" : " of 400 Gbps")],
    ["If you added all peaks", v.n * v.pk * T / 1000, "Gbps", "the common mistake. It makes the offer too expensive"],
    ["Delay of the fibre, one way", v.km * .005, "ms", "5 microseconds for each km, without the devices on the way"]]; },
  tip: "A second line on another way must carry everything alone. For TDD, ask how the exact time gets to the sites. For microwave, use the speed in heavy rain, not the one on the data sheet." },
{ k: "bng", t: "After a BNG failure", s: "Logins, a safe limit, time until all are back", in: [
  ["homes", "Homes on this BNG", 40000, "", "All that must log in again"],
  ["on", "Of them online", 90, "%", "Most home routers are always on", 100],
  ["try", "Each router tries again every", 30, "seconds", "Look at your own router models"],
  ["msg", "AAA requests for each login", 2, "", "Login and accounting start. More with proxies"],
  ["cap", "The AAA can handle", 1000, "requests a second", "From a test, with your own rules in it"],
  ["nor", "It already carries", 100, "requests a second", "Normal load from all other BNGs", 1e10, 1],
  ["min", "All must be back within", 5, "minutes", "Ask the business"],
  ["head", "Headroom", 30, "%", "Attempts are never spread evenly", 1e4, 1]],
  out: v => { const s = v.homes * pc(v.on), free = Math.max(0, v.cap - v.nor), lim = Math.floor(free / v.msg / (1 + pc(v.head))), back = s / lim / 60, need = s / (v.min * 60) * v.msg * (1 + pc(v.head)) + v.nor; return [
    ["Homes that come back", s, "", "homes × share online"],
    ["Attempts without a limit", s / v.try, "logins a second", "homes ÷ time between two attempts. An average: the first wave is higher"],
    ["Free in the AAA", free, "requests a second", "what it can handle − what it already carries"],
    ["Limit to set on the BNG", lim || "None possible: the AAA is full", lim ? "logins a second" : "", "free requests ÷ requests for each login, less headroom", "h"],
    ["All homes back after", lim ? back : "Not with this AAA", lim ? "minutes" : "", "homes ÷ limit"],
    ["Fast enough?", lim && back <= v.min ? "Yes" : "No: a larger AAA, or fewer homes on one BNG", "", "compared with the time that you want", "h"],
    ["AAA needed for your time", need, "requests a second", "logins in this time × requests, with headroom, + normal load"]]; },
  tip: "The limit is the most useful setting here, and it costs nothing. Without it, the AAA answers late, the BNG asks again, and the wave feeds itself. Best of all is a BNG pair with copied sessions: then nobody logs in. Test the wave with a tool before the real one comes." }
);
}

// Customers for lessons 32 to 43
DESK.push(
{ g: "IP, cloud, WiFi and fibre customers", t: "Ten lakh phones, no addresses left", who: "Harish, head of network planning", les: 32,
  brief: "We have 8,192 public addresses for ten lakh phones, and customers say that half of the internet is broken in the evening. Buy me more addresses, please.",
  facts: ["10 lakh phones online in the evening", "8,192 public IPv4 addresses", "Each phone gets a fixed block of 1,000 ports", "More than half of the traffic goes to sites that also have IPv6", "The police ask about 40 addresses a month", "The lawyer has confirmed: address, port and time are enough in this country"],
  d: [
    ["What do you do first?", [["Turn on IPv6 beside IPv4", 2, "The big video and social sites leave the CGNAT, and the need for ports goes down. It takes work, but no new addresses."], ["Buy another 8,192 addresses on the market", 1, "It helps, and quickly. But with 1,000 ports each, it's just enough for today, and next year you buy again."], ["Move some of the customers to a second CGNAT box", 0, "The boxes aren't full. The addresses are, and a new box brings none."]]],
    ["How do you share the ports?", [["Small blocks of 250, up to four for each", 2, "8,192 addresses give about 21 lakh blocks. A quiet phone uses one, a busy one gets more."], ["A fixed block of 500 for everyone", 1, "It just fits: about 10.5 lakh blocks. But busy phones hit the wall, while quiet ones waste theirs."], ["No blocks, everyone takes what is free", 0, "One infected phone can take thousands. And you must log each single connection."]]],
    ["What do you write into the log?", [["Each block with customer and time", 2, "Small, and enough to answer the police if they bring the port. Nobody's visited sites are stored. Check it for each country: India's official log format, for example, also has fields for the destination."], ["Each connection with its destination", 1, "Precise. But it's many hundred times larger, and it records what customers visit. Only do it if the law wants it."], ["Which address was in use on which day", 0, "More than a hundred phones share each address. This answers nothing."]]],
    ["A shop has a camera that must be reached from outside. What do you offer?", [["A public address, as a paid option", 2, "Clear, simple, and it earns money. A few thousand of these are no problem."], ["A cloud camera service that calls out by itself", 1, "It works behind CGNAT. But the shop must buy new cameras or a new service."], ["The advice to use another provider", 0, "Honest, but you lose a business customer over one address."]]]
  ],
  later: { t: "A new video app opens 400 connections on every fifth phone", by: 1, r: ["Busy phones take a second block. The report shows it, and you have weeks to react.", "Phones with many open apps have broken pages again. Care gets calls, but only from some customers.", "The ports run short in one evening. New connections fail for anyone, also for people who only want to pay a bill."] },
  ask: ["The CFO asks: addresses can be bought. Why do you want a project in place of a purchase?", "Because the purchase solves this year, and the project solves the reason. Today each phone needs a share of an address for all its traffic. With IPv6, more than half of it doesn't need one at all. I'd do both in a small way: change the port blocks this month, which costs nothing, turn on IPv6 this year, and buy only what is still missing after that. I'll show you the number of customers at their port limit each month, so you see that it works.", ["I didn't say that buying is wrong", "I named one step that costs nothing", "I used simple words for IPv6", "I offered a number to follow"]] },
{ t: "Two hundred branches, half the price", who: "Nalini, IT head of a bank", les: 34,
  brief: "Our MPLS is too expensive. I want SD-WAN in all 200 branches this year, over normal internet, at half the price.",
  facts: ["200 branches: 20 large, 120 normal, 60 small", "MPLS contracts: 120 end this year, 80 run for two more years", "Core banking is in two own data centres, mail and office are in the cloud", "Many buildings have only one cable duct"],
  d: [
    ["What does the target look like?", [["Three branch types, SD-WAN over all", 2, "Large: MPLS and internet. Normal: two internet lines. Small: internet and 5G. Money goes where an outage hurts."], ["Two internet lines everywhere, no MPLS", 1, "Cheap and equal for all. But the 20 large branches lose the only line with a promise in the contract."], ["The same MPLS, but negotiate a better price", 0, "Perhaps cheaper. But the cloud traffic still takes the long way, and new branches still wait for weeks."]]],
    ["How do you choose the second line?", [["One that enters the building another way", 2, "5G or a cable from the other street. One digger then can't take both."], ["A second provider, whoever is cheapest", 1, "Two contracts are good. But both may use the same duct, and nobody told you."], ["The same line with double speed, so there's enough", 0, "Faster until it breaks. Then the branch is offline at double speed."]]],
    ["In which order do you change?", [["Ten pilots, then by contract end", 2, "You learn with ten, and nobody pays for two networks longer than needed."], ["Region by region, to save travel", 1, "Easy to organise. But some branches pay the old contract for two more years."], ["All branches in one long weekend, so it's over quickly", 0, "The first surprise hits 200 branches on Monday morning."]]],
    ["How do branches reach the internet?", [["Cloud apps directly, through a security service", 2, "Short way for the office apps, one set of rules, and someone who watches the 200 new doors."], ["Everything through the two data centres", 1, "Safe, and known to the auditors. But the cloud is slow, and the data centre lines must grow."], ["Directly, with the standard settings of the box", 0, "Two hundred doors, and nobody has asked who guards them."]]]
  ],
  later: { t: "Salary day: a digger cuts the cable in front of 14 branches", by: 1, r: ["The boxes move to 5G within seconds. The cashiers notice nothing. You get a report and a coffee.", "Nine branches go on. In five, both providers used the same duct, and people stand in line outside.", "Fourteen branches are closed on the busiest day of the month. It's in the evening news."] },
  ask: ["The bank's CEO asks: another company promises half the price for all branches. Why should I choose you?", "Half the price is possible for most of your branches, and we offer it there. For the 20 large ones I advise against it, because an outage hurts most there. Let's put its cost for one hour next to the saving. Please also ask the other offer three questions: how does the second line enter each building, who pays for the 80 old contracts, and who guards 200 new internet doors? If the answers are good, it's a fair offer. We've put ours in writing.", ["I agreed where the CEO was right", "I named the branches that are different", "I gave questions, not bad words about others", "I didn't promise what I can't keep"]] },
{ t: "The core that heals itself", who: "Farhan, CTO of a regional operator", les: 39,
  brief: "The supplier offers a 5G core that heals itself. One large cluster over our two sites, so we save servers. My team can learn Kubernetes along the way.",
  facts: ["15 lakh customers", "Two sites, 30 km apart", "Core team of 12, none has run Kubernetes", "The supplier brings a new version every three months"],
  d: [
    ["How many clusters?", [["Two, one on each site", 2, "A mistake or a bad update stays on one site. The core shares the load between them."], ["One over both sites, with a third small place for the vote", 1, "It survives a site. But one wrong command still hits everything."], ["One over both sites, as offered", 0, "One of the two sites has the majority. If this one fails, the other can't repair anything."]]],
    ["Who runs the platform under the core?", [["The core supplier, with platform and support", 2, "One number to call at 3 am, and tested versions. For a team of 12 without experience that's worth the lower freedom."], ["A platform partner, separate from the core supplier", 1, "More open, better price. But at 3 am each says that it's the other one."], ["Your team, with free software and an online course", 0, "The first real failure is then also the first lesson."]]],
    ["How do updates come in?", [["Site A with 5 percent, then all, then site B", 2, "Each step can go back, and one site is always on the known version."], ["Both sites in the same night, with a backup", 1, "Fast, and the versions are equal. But if the fault shows on Friday evening, both have it."], ["Only when something is broken", 0, "After two years, nobody dares to update, and the support has ended."]]],
    ["What must happen before you accept the system?", [["Pull the plug of a server, then of a site, under load", 2, "You see what customers would see. It's the only proof of the word heals."], ["Watch the same test at the supplier", 1, "Useful. But it's their network, their load and their people."], ["Read the availability figure in the contract", 0, "99.999 percent on paper has never restarted a pod."]]]
  ],
  later: { t: "Tuesday, 11 am: someone deletes the wrong namespace", by: 0, r: ["Site A is empty, site B carries everyone. The team restores A from Git by the afternoon.", "Both sites lose the core in the same minute. The third place voted correctly, for the deletion.", "Both sites are empty. The backup is complete, but nobody has ever restored it."] },
  ask: ["Farhan asks: the supplier says self healing. Why do I need two of everything?", "Self healing means that a lost copy is replaced after some minutes. It's good, but in these minutes somebody must carry the customers, so other copies must already run. And it doesn't protect you from a wrong command: the system then heals towards the wrong state, very reliably. Two independent sites cost more servers, yes. But each one can carry all 15 lakh customers, so you can also do your updates during the day.", ["I said what self healing really does", "I gave an example that isn't a hardware failure", "I admitted the extra cost", "I named a daily advantage, not only the bad day"]] },
{ t: "Sixty sites before the rain", who: "Pooja, rollout head in a hill district", les: 35,
  brief: "The 5G antennas are here. I want them on all 60 sites in three months. The transport is fine: 4G has never complained.",
  facts: ["Microwave chains: five sites share a last link of 400 Mbps", "Each site will need about 300 Mbps on average in the busy hour, with a peak of 1.2 Gbps", "The band is TDD, and the old routers don't support PTP", "22 sites are less than 2 km from a fibre", "The rainy season starts in four months"],
  d: [
    ["How large must the last link of a chain with five sites be?", [["About 2 Gbps", 2, "All averages: 1.5 Gbps. One peak: 1.2. The larger one counts, plus tunnels and some growth."], ["About 6 Gbps, all five peaks together", 1, "It works, but you pay for a moment that never comes. Maybe 20 sites are then left without money."], ["The present 400 Mbps, as it's enough for 4G", 0, "The new antennas would send into a straw. The speed test on the first day makes the newspaper."]]],
    ["How do the sites get the exact time?", [["Satellite receivers, PTP where the routers can", 2, "Ready in days for each site. The receiver needs a clear sky, and an alarm when it's lost."], ["New routers everywhere, then PTP only", 1, "A clean solution, and the right one in the long run. But not in three months."], ["As today: the old network gives the frequency", 0, "Enough for 4G in FDD. TDD needs the time of day, or the sites disturb each other."]]],
    ["Which sites go first?", [["The 22 near a fibre", 2, "Short fibre or an 80 GHz link. Good speed from the first day, and a good story for the next budget."], ["All 60, each with a new microwave", 1, "Equal for all. But 60 projects at once with one team, just before the rain."], ["All 60 with the old links, and improve later", 0, "Everyone sees 5G on the phone and feels 4G. The second first impression doesn't exist."]]],
    ["How do you plan for the rain?", [["With the speed in heavy rain, voice first", 2, "The link gets slower, but it stays. Calls and emergency calls go first, videos wait."], ["With fallback: in rain only 4G is on", 1, "Better than a dead site. But the rain lasts for months here."], ["With the speed that was measured at installation", 0, "It was a sunny day in January."]]]
  ],
  later: { t: "The first week of the monsoon", by: 3, r: ["Links slow down at 5 pm each day. Voice is clear, videos start a bit later, nobody writes a letter.", "The sites live, but for weeks there's no 5G. People ask what they pay for.", "Eleven links fail in one evening. Two villages can't even make emergency calls."] },
  ask: ["The CEO asks: the press release says 60 sites. Why do you bring me 22?", "Because these 22 will really be fast, and the other 38 would only show the sign. Their link carries 400 Mbps for five sites, and one 5G site alone can use more. If we switch them on now, the first thing people do is a speed test. I propose: 22 sites in three months, with fibre. For the others a plan with dates and a price for each chain. The press release can say: 5G for the main towns before the rain, the hills follow.", ["I explained it with one simple picture or number", "I said what can be done by the date", "I gave a plan for the rest", "I helped with the sentence for the public"]] },
{ t: "WiFi 7 in every corridor", who: "Rhea, operations director of a hotel group", les: 41,
  brief: "Guests complain about the WiFi. Buy WiFi 7 for all 12 hotels, at the same places, so we don't touch the ceilings twice. The login with room number stays.",
  facts: ["12 hotels, 2,400 rooms", "Access points in the corridors, one for eight rooms, behind fire doors and bathrooms", "Switches with 1 Gbps and little power for access points", "Most guest devices have WiFi 5 or 6", "40 percent of the nights are regular guests"],
  d: [
    ["What do you do first?", [["Measure two hotels, then plan the places", 2, "The signal has to pass a fire door and a tiled bathroom. The place is probably the fault, not the age."], ["New access points at the same places", 1, "A bit better, because they're new. But the walls stay the same."], ["More power on the present access points", 0, "The guest's phone hears them, but they don't hear the phone. And they disturb each other more."]]],
    ["Which generation do you offer?", [["WiFi 6 in rooms, WiFi 7 in halls", 2, "A room has few devices, and most have no WiFi 7. In the halls the crowd uses it first."], ["WiFi 7 everywhere, with new switches", 1, "Technically fine, and good for many years. But switches and power are a large part of the price: say it now."], ["WiFi 5, as most guests have it anyway", 0, "Cheap today, and old in two years. A ceiling is opened once in seven years."]]],
    ["How do regular guests log in?", [["Once, with a Passpoint profile in the hotel app", 2, "Then their phone joins by itself in all 12 hotels, encrypted. Others use the portal."], ["With the portal, and the hotel remembers the phone for a year", 1, "Nice idea. But phones change their WiFi address, and guests are asked again without a reason."], ["With one password, printed on the key card", 0, "By next week it's on the internet, and you don't know who is in your network."]]],
    ["How do you prove that it's better?", [["Connection quality in each room, and complaints", 2, "Before and after, room by room. This is what guests feel."], ["Speed tests by the staff in the lobby", 1, "Easy, and a nice number. But nobody sleeps in the lobby."], ["The number of new access points", 0, "It shows what you've bought, not what the guest got."]]]
  ],
  later: { t: "A wedding: 600 guests in the hall, and all rooms are full", by: 1, r: ["The hall carries the videos on several bands, and the rooms don't notice the party.", "It works well. But the bill for switches came as a surprise, and three hotels must wait for next year.", "The hall is slow at 8 pm. The bride's brother is a journalist."] },
  ask: ["Rhea asks: another company offers WiFi 7 for all hotels at the same price as your WiFi 6. Why not take it?", "Please ask where they put the access points and which switches they need. If they stay in the corridor, your guests get the newest technology behind the same fire door. We've measured two hotels: in the rooms at the end, the signal is too weak, and no new standard changes a wall. With our plan each room has a good connection. If you'd like WiFi 7 everywhere, we can do it at the right places, and I'll show you the full price with switches and power.", ["I asked about the place, not about the brand", "I used the measurement as proof", "I didn't talk badly about WiFi 7", "I left the choice to the customer, with the full price"]] },
{ t: "Two gigabits for the whole town", who: "Joseph, CEO of a fibre company", les: 42,
  brief: "Our competitor prints 2 Gbps on each poster. I want XGS-PON for the whole town this year. Every customer, every street.",
  facts: ["24,000 homes passed, 9,600 customers, 375 GPON ports", "A port carries about 100 Mbps on average in the evening", "Perhaps 5 percent would pay for more than 1 Gbps", "On 40 ports the last homes have only 1 to 2 dB of reserve"],
  d: [
    ["Where do you bring XGS-PON?", [["To the ports where somebody buys it", 2, "Prepare the OLTs, then switch on port by port. The money follows the orders."], ["To all 375 ports, old ONTs stay", 1, "Simple to sell: it's available everywhere. But on many ports it will wait, and you pay for all of them today."], ["To all customers, with 9,600 new ONTs", 0, "9,600 visits, for a port that is 4 percent full."]]],
    ["What about the 40 ports with little reserve?", [["Repair the light first, then combo ports", 2, "Clean, fix bends, change bad splices. A combo port needs no extra filter, so nothing is lost again."], ["Fewer homes on one splitter there", 1, "It gives about 3 dB. But somebody has to rebuild cabinets, and you need more ports."], ["The same filter as everywhere, it's only 1.5 dB", 0, "That's exactly what they have left. They go dark on the day of the improvement."]]],
    ["What do you print on the poster?", [["2 Gbps by cable, and what WiFi really gives", 2, "Honest, and it sells: you can add a good router and a visit. Care will thank you."], ["The fastest internet in town, without a number", 1, "Safe for a week. Then the competitor asks for proof, and the customer for the number."], ["2 Gbps in each room of your home", 0, "The first phone behind two walls shows 180. The regulator reads posters too."]]],
    ["There's money left. Where does it go?", [["To win homes that are already passed", 2, "14,400 homes have your fibre at the door and don't buy. From 40 to 50 percent, and the cost of the network for each customer falls by a fifth."], ["To new streets at the edge of the town", 1, "Growth, but each new street begins with a take rate of zero."], ["To a free WiFi 7 router for everyone", 0, "Nice, and expensive. Most of these homes have no device that can use it."]]]
  ],
  later: { t: "300 customers order 2 Gbps. Eleven of them live at the end of a weak line", by: 1, r: ["The eleven wait one week longer, because the line is repaired first. Then all 300 are online.", "The 289 are happy. The eleven wait two months for a cabinet, and four of them cancel.", "Eleven streets lose their internet on the day of the change, also the customers who ordered nothing."] },
  ask: ["Joseph asks: the competitor has 2 Gbps everywhere. Do you want me to look small?", "No. From next month you can print 2 Gbps too, for the whole town, because we can switch on most ports within days after an order. Only on 40 weak ports we repair the line first, which takes a week longer. You only don't pay for 375 ports today when perhaps 200 will be used in the first year. Your evening traffic is 4 percent of a port, so nobody is slow because of GPON. I'd use the difference for the 14,400 homes that have our fibre at the door and don't buy yet. That hurts the competitor more than a bigger number.", ["I gave the CEO the poster", "I showed with one number that it isn't urgent", "I turned the saving into an attack", "I promised only what we can deliver in time"]] }
);
DESK.push(
{ g: "Voice over WiFi and offload", t: "Calls from the cellar, in eight weeks", who: "Leela, product head of a mobile operator", les: 49,
  brief: "Our customers complain about calls indoors. Start WiFi calling for all 40 lakh customers in eight weeks. Marketing has booked the posters.",
  facts: ["40 lakh customers, VoLTE for 60 percent of them", "IMS and AAA are there, no ePDG yet", "4G is good outdoors, weak in cellars and new glass buildings", "12 phone models make up half of all phones", "The country's rules ask for a location in emergency calls"],
  d: [
    ["How do you start?", [["Own staff first, then two cities, then all", 2, "Three waves show faults while they're small. The posters can hang in two cities."], ["For all, but only with the 12 most used models", 1, "Fewer surprises with phones. But an ePDG fault hits everybody at once."], ["For all customers on the day of the posters", 0, "The ePDG, the AAA and the help desk learn at the same moment, with 40 lakh teachers."]]],
    ["Which setting do the phones get?", [["Mobile preferred, WiFi when 4G is weak", 2, "It helps in the cellar and leaves good calls alone. Few changes in the middle of a call."], ["WiFi preferred, with strict limits", 1, "Works well at home. But each bad café WiFi becomes your fault."], ["WiFi preferred, whenever a WiFi is connected", 0, "Strong signal and a dead line: customers lose calls that worked before."]]],
    ["How do you choose the size of the ePDG?", [["Tunnels, small packets a second, logins after a failure", 2, "These are the three limits that are reached first. Test them with 160 bytes."], ["Two boxes with 10 Gbps, each for all", 1, "Two is right, and the gigabits are plenty. But nobody asked about small packets and logins."], ["By the monthly voice minutes", 0, "Minutes say nothing about the evening when all tunnels are built again."]]],
    ["What about emergency calls?", [["Mobile first, WiFi only without any signal, agreed with the authority", 2, "The mobile network knows the place better. And you have the agreement on paper before the start."], ["Always mobile, never over WiFi", 1, "Clear and simple. But in the cellar without a signal, nobody can call for help. Ask if the rules allow it."], ["As a normal call over WiFi", 0, "It may reach the wrong centre, without a place. This isn't a risk that you can take."]]]
  ],
  later: { t: "A software fault: all ePDG tunnels are lost at 8 pm", by: 2, r: ["The AAA gets a wave, but it was in the plan: a limit lets the phones in over ten minutes.", "The second box takes over the traffic, but the logins are too many. WiFi calling is back at 9 pm.", "The AAA breaks down under the logins, and then normal WiFi customers can't log in either."] },
  ask: ["Leela asks: the competitor started for everyone in one day. Why do we need three waves?", "Because our customers call from the cellar, and there they have no second way. If something fails for 40 lakh people, it's in the newspaper. If it fails for two cities, it's in our report. The start stays in eight weeks: staff in week five, two cities in week seven with your posters, all others four weeks later. I'll show you three numbers each Monday: how many are registered on WiFi, how many calls work, and how many break when people leave the house.", ["I kept the date that matters to Leela", "I named the difference in risk with a picture", "I offered numbers for each week", "I said clearly what comes later"]] },
{ t: "WiFi in 300 stations", who: "Imran, network director of a mobile operator", les: 51,
  brief: "Our 4G is full. Build WiFi in all 300 metro and railway stations, and send everything through our PGW, so that we control it.",
  facts: ["300 stations, but 28 of them have cells over 80 percent", "People stay 6 minutes on average, in the 28 large ones 14 minutes", "7 of 10 phones support Passpoint, 4 of 10 have our settings", "The PGW is at 75 percent in the busy hour", "New 4G spectrum will be free in 18 months"],
  d: [
    ["Where do you build?", [["In the 28 full stations, first in six", 2, "There the cells are full and people stay long enough. Six show if the plan is right."], ["In the 28 full stations, all at once", 1, "The right places. But if the phones don't join, you learn it 28 times."], ["In all 300, for a common brand", 0, "In 272 stations no cell gets better, but each one needs lines, power and repair."]]],
    ["Which way does the data take?", [["Internet direct, voice over the ePDG", 2, "The PGW is nearly full. Videos don't need it, voice does."], ["All over S2a to the PGW, after an extension", 1, "Then rules and prices are the same as in 4G. But you pay for the PGW to carry videos."], ["All over the ePDG, because it's the safest", 0, "Each video is encrypted twice, the ePDG becomes the new full cell."]]],
    ["How do the phones get in?", [["SIM login with Passpoint, settings sent before the start", 2, "Nobody has to type. And with the settings, 7 of 10 can join and not only 4."], ["SIM login with Passpoint, with the settings there today", 1, "It works at once, for 4 of 10. That won't be enough to empty a cell."], ["A portal with number and code", 0, "The train comes in six minutes. Nobody types a code for that."]]],
    ["How do you show that it helps?", [["Load of the full cells in the busy hour, before and after", 2, "That was the need. All else is only a sign that people use the WiFi."], ["Share of phones that join, each week", 1, "Very useful to become better. But it doesn't prove that the cell is emptier."], ["Terabytes over WiFi", 0, "A big number for the board. The cell can still be full."]]]
  ],
  later: { t: "A festival: twice as many people in the stations", by: 1, r: ["WiFi carries the videos on its own lines. The PGW has its usual evening.", "It works, but the PGW reaches 95 percent. The team stays awake all night.", "The ePDG fails at 7 pm. The videos stop, and WiFi calling for the whole country with them."] },
  ask: ["Imran asks: in 18 months we have new spectrum. Why should I build WiFi at all?", "Perhaps you shouldn't, except in the 28 stations that can't wait for 18 months. I'd start with six. If the cells there fall below 70 percent on Friday evening, we build the other 22. If not, we stop, and you've paid for six and not for 300. Later the new spectrum gives you room outdoors, and WiFi stays useful deep underground, where a new frequency alone doesn't solve it. I'll put both prices side by side, so that you can decide with numbers.", ["I took the question seriously and didn't defend WiFi at any price", "I gave a clear point to stop", "I named the number that decides", "I put the alternative beside it"]] }
);
// Weeks with room for these cases
[[23, 13], [34, 14], [21, 15], [33, 16], [16, 17], [31, 18], [30, 19], [36, 20]].forEach(([w, n]) => PLAN[w - 1][1].push("c" + n));

// Skill map: every lesson belongs to one topic
const SKILL = [
  { t: "4G core and policy", s: "Attach, bearers, Gx, Gy, Rx, security, radio", les: [1, 2, 3, 28, 29, 30, 31] },
  { t: "5G core", s: "SBA, registration, sessions, slices, every node", les: [5, 6, 7, 8, 19, 20, 21] },
  { t: "5G in depth", s: "Moving, roaming, messages, QoS, keys, radio", les: [22, 23, 24, 25, 26, 27] },
  { t: "Voice", s: "IMS, VoLTE, WiFi calling, voice quality", les: [44, 45, 46, 47, 48, 49, 52, 53, 55] },
  { t: "WiFi, fibre and offload", s: "RADIUS, guest login, WiFi 7, offload, PON, IPTV", les: [4, 40, 41, 42, 43, 50, 51, 54] },
  { t: "Charging and BSS", s: "OCS, billing, orders, partners", les: [9, 10, 11, 12] },
  { t: "OSS and automation", s: "Inventory, alarms, from complaint to cause", les: [13, 14, 15] },
  { t: "IP and transport", s: "IPv6, CGNAT, BGP, MPLS, SD-WAN, backhaul", les: [32, 33, 34, 35] },
  { t: "Telco cloud", s: "Containers, Kubernetes, updates, failures", les: [36, 37, 38, 39] },
  { t: "Solution design", s: "Convergence, sizing, proposals", les: [16, 17, 18] },
  { t: "BNG", s: "Sessions, AAA, speed, design", les: [56, 57, 58, 59] }
];
// Left out of the skill check: they need the lesson's own example, or the wording gives the answer away
const NOCHECK = "2-4 3-2 3-7 7-2 10-5 12-4 12-6 13-3 13-6 14-4 14-6 16-2 17-4 18-2 18-4 18-6 35-2 35-3 38-3 47-1 47-6".split(" ");

if (typeof module !== "undefined") module.exports = { NOCHECK, SKILL, LESSONS, FLOWS, BREAK, QUIZ, WORDS, PHASES, LAB, NEED, EITHER, REPEATS, DESK, TRACES, NODES, MATCH, PLAN, FIVE, MEET, REPLY, RFP, SIZE, OBJ, PITCH };
