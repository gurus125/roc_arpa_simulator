# Software Licence Agreement: ROC / ARPA radar simulator

> **DRAFT FOR LEGAL REVIEW — not legal advice; to be checked by a lawyer qualified in Indian law before use.**
>
> This draft was prepared from the project's technical documents. It has not been reviewed by a lawyer. Every
> square-bracketed item is for the Supplier or its lawyer to fill in or decide. Notes in *italics* headed
> "Drafting note" are for the reviewer and must be deleted before the agreement is offered to a customer.

| | |
|---|---|
| Title | Software Licence Agreement (end-user licence) for the ROC / ARPA radar simulator |
| Institute | [Institute name] (the Supplier) |
| Document no. | RSIM-LA-09 (proposed; replace with the QMS number) |
| Version | draft 1 |
| Date | 4 Dec 2026 |
| Status | DRAFT |
| Simulator | ROC / ARPA radar simulator v0.7.0 — training simulator, not type approved (approval pending) |

---

**THIS AGREEMENT** is made on [date] at [city]

**BETWEEN**

**[Institute name]**, a [public trust / society / section 8 company — state the legal form] registered under
[registration details], having its registered office at [address] (the **"Supplier"**, which expression shall,
unless repugnant to the context, include its successors and permitted assigns);

**AND**

**[Licensee name]**, a [legal form] registered under [registration details], having its registered office at
[address] (the **"Licensee"**, which expression shall, unless repugnant to the context, include its successors
and permitted assigns).

The Supplier and the Licensee are each a **"Party"** and together the **"Parties"**.

**WHEREAS**

A. The Supplier has developed a radar and ARPA training simulator for Radar Observation and Plotting (ROC) and
   ARPA courses, and owns the copyright in it.

B. The Licensee is a maritime training institute and wishes to use the simulator for training on its own
   premises.

C. The Supplier is willing to grant the Licensee a licence on the terms of this Agreement.

**NOW THEREFORE** the Parties agree as follows.

---

## 1. Definitions and interpretation

1.1 In this Agreement:

- **"Agreement"** means this agreement, its Schedules, and any document expressly incorporated into it.
- **"Classroom Server"** means the server component of the Software (the program `server/server.mjs` and its
  modules) which the Licensee runs on a computer on its own premises to serve the Software to Displays, relay
  messages between stations, and keep Records, backups and the audit log.
- **"Display"** means one trainee display (one own-ship station) or the instructor station running the
  Software at one time. The licence file counts a Display as working while it has reported its status to the
  Classroom Server within the preceding three minutes.
- **"Documentation"** means the user manual, instructor manual, installation guide and other documents
  supplied by the Supplier with the Software.
- **"Effective Date"** means the date stated in Schedule A.
- **"Intellectual Property Rights"** means copyright, rights in software and databases, trade marks, and all
  similar rights anywhere in the world, whether registered or not.
- **"Licence File"** means the file signed electronically by the Supplier for the Licensee, which states the
  Licensee's name, the number of Displays that may work at the same time, the date of issue and the last day
  on which it is valid, and which the Licensee places on the Classroom Server.
- **"Licensed Premises"** means the Licensee's premises stated in Schedule A.
- **"Maintenance and Support"** means the services described in Schedule B, if purchased.
- **"Records"** means the data created by the Licensee's use of the Software, including trainee and
  instructor accounts, batches, exercise records and replays, scores, assessors' decisions, debrief notes,
  reports, backups and the audit log.
- **"Release"** means a version of the Software identified by a version number (for example 0.7.0) and
  recorded in the Supplier's change log.
- **"Software"** means the ROC / ARPA radar simulator in object or script form, as delivered by the Supplier,
  including the simulator page (`radar-simulator.html`), the Classroom Server, the install scripts, the
  record-check tool, the exercises and scenarios supplied with it, any Updates supplied under this Agreement,
  and the Documentation. It does not include Third-Party Data or the Licensee's own data.
- **"Term"** means the period stated in clause 2.6.
- **"Third-Party Data"** means data owned by others and included in or used with the Software, as listed in
  clause 7.
- **"Updates"** means corrections, patches and new Releases of the Software that the Supplier makes
  generally available to licensees with current Maintenance and Support.

1.2 Headings are for convenience only. Words in the singular include the plural and the reverse. "Including"
means "including without limitation".

1.3 If there is a conflict between the clauses and a Schedule, the clauses prevail unless the Schedule
expressly says otherwise.

## 2. Grant of licence

2.1 **Grant.** Subject to the Licensee paying the fees in Schedule A and complying with this Agreement, the
Supplier grants the Licensee a **non-exclusive, non-transferable, non-sublicensable** licence during the Term
to install and use the Software **at the Licensed Premises only**, for the purpose in clause 4.

2.2 **Per institute.** The licence is granted to the Licensee as one institute. It does not extend to any
other institute, campus, branch, affiliate, trust or company, even one under common management, unless
Schedule A names it.

2.3 **Number of Displays.** The Licensee may have no more Displays working at the same time than the number
stated in the Licence File and in Schedule A. If the two differ, the lower number applies until the Supplier
issues a corrected Licence File.

2.4 **Classroom Server.** The licence includes the use of [one] Classroom Server at the Licensed Premises,
with the Licence File placed on it. The Licensee may keep [one] additional installation of the Classroom
Server for backup and restore testing only, which shall not be used to serve Displays for training while the
main Classroom Server is in use.

2.5 **Single-file version.** The Software can also be opened as a single file without the Classroom Server.
In that form it performs no licence check. Any such use counts towards the number of Displays in clause 2.3 and
is subject to every other term of this Agreement.

2.6 **Term and renewal.** The licence begins on the Effective Date and ends on the last day of validity
stated in the Licence File and Schedule A, unless terminated earlier under clause 15. It may be renewed for
further periods of [period] on the Supplier's then-current terms and fees, by the Supplier issuing a new
Licence File. [Drafting note: decide whether the licence is a fixed-term subscription, or perpetual with
annual maintenance. The Software's licence file always carries an expiry date; for a perpetual licence the
Supplier would issue files with a distant expiry date.]

2.7 **Licence File.** The Licensee shall not alter the Licence File. The Licence File and its signature are
the Supplier's confidential and proprietary information. The Licensee acknowledges that:

(a) the Software shows on screen, and on every printed report, the name of the licensed institute, and shows a
warning when the Licence File is missing, altered, expired, issued to another institute, or exceeded;

(b) at the date of this Agreement the Software warns only and does not stop a class in progress, but use
outside the licence is a breach of this Agreement whether or not the Software detects or prevents it; and

(c) the Supplier may, in a later Release, make the Software refuse to start new exercises after the Licence
File has expired, after a period of grace of [number] days. [Drafting note: this is an open commercial
decision recorded in the project's licensing document. Decide it before signing.]

2.8 **Reservation of rights.** The Software is licensed, not sold. The Supplier and its licensors keep all
Intellectual Property Rights in the Software. No right is granted except as expressly stated in this
Agreement.

## 3. Restrictions

3.1 The Licensee shall not, and shall not allow any person to:

(a) copy the Software, except for installation on the Licensee's own computers within the licensed number of
Displays and the Classroom Server, and for reasonable backup copies kept at the Licensed Premises;

(b) modify, adapt, translate or create derivative works of the Software, except configuration through the
institute profile, scoring settings, scenario editor and other means the Documentation describes;

(c) decompile, disassemble or reverse engineer the Software, or attempt to remove or bypass the licence check,
**except to the extent that applicable law expressly permits it notwithstanding this restriction**;

(d) remove, alter or obscure any copyright notice, licence notice, version stamp, Third-Party Data credit, or
the statements "not type approved" and "not for navigation" in the Software, its screens, reports or
Documentation;

(e) sell, rent, lease, lend, sublicense, distribute, host for third parties, or otherwise make the Software
available to anyone other than the Licensee's own staff and trainees at the Licensed Premises;

(f) use the Software to provide training or services to another institute, or to run courses at any premises
other than the Licensed Premises;

(g) use the Software, or any data output from it, **for navigation**, for the control of any real vessel, or
for any purpose where reliance on it could affect the safety of life, property or the environment; or

(h) represent the Software as type approved, certified or approved by any authority or classification society
except as the Supplier has stated in writing under clause 4.3.

3.2 The Licensee shall ensure that its staff and trainees comply with this clause 3.

## 4. Training use only; approvals; marking

4.1 **Purpose.** The Software is a training tool for radar observation, plotting and ARPA training. The
Licensee shall use it only for training, assessment and demonstration at the Licensed Premises.

4.2 **Not for navigation.** The Software, its coastlines, depths, sea marks, land heights and all other data in
it are not charts and are **not for navigation**. Nothing in the Software or the Documentation may be used to
plan or conduct a real passage.

4.3 **Not type approved.** At the date of this Agreement **the Software is not type approved, certified or
accepted by the Directorate General of Shipping (India), by any classification society, or by any other
authority**, and holds no statement of compliance under any simulator standard. The Supplier may be seeking such
an approval or statement. The Software shall not be treated as type approved, certified or accepted unless and
until the Supplier states so in writing, naming the approval, the body that issued it, its scope, the Release
it covers, and its validity.

4.4 **No warranty of approval.** The Supplier does not warrant or represent that:

(a) the Directorate General of Shipping, its Mercantile Marine Department, any inspector, or any
classification society will accept or approve the Software, the Licensee's simulator room, or any course run
with it;

(b) the Software meets any specific course guideline, circular, order or standard, beyond what the Supplier
states in writing in the Documentation; or

(c) any approval, if obtained, will cover a Release other than the one approved, or an installation not made
in accordance with the Documentation.

4.5 **The Licensee's approvals.** Approval of the Licensee as an institute, and of each course it runs, is the
Licensee's own responsibility. The Licensee is responsible for its premises, cubicles, staffing, faculty
qualifications, course manuals, timetables, examinations, certificates, quality system and returns to the
authorities.

4.6 **Marking scheme.** The Software is delivered with **placeholder** tolerances, points and pass marks which
are not recommended values. The Licensee is solely responsible for setting its own marking scheme (through the
institute profile and scoring settings), for its approval by the relevant authority where required, and for
every assessment decision. Scores produced by the Software are a guide to the assessor; the assessor's
decision is the prime criterion. The Supplier is not responsible for any pass, fail, certificate or
qualification awarded by the Licensee.

4.7 **Instructors.** The Licensee shall ensure that the Software is operated and assessments are made by
instructors and assessors qualified under the requirements that apply to the Licensee.

## 5. Delivery and installation

5.1 The Supplier shall deliver the Release stated in Schedule A, with its Documentation, a list of file
checksums, and the Licence File, by [electronic delivery / physical media] within [number] days of the
Effective Date.

5.2 Installation is by the Licensee in accordance with the Documentation, unless installation services are
purchased under Schedule B.

5.3 The computers, monitors, control panels, network, operating systems, browsers and Node.js runtime on which
the Software runs are supplied by the Licensee or a hardware supplier it chooses. They are not part of the
Software and are not covered by this Agreement. [Drafting note: if the Supplier also supplies hardware, that
needs a separate supply contract.]

## 6. Data and records

6.1 **Controller.** The Records, including the personal data of trainees and instructors, are kept on the
Classroom Server and other computers of the Licensee at the Licensed Premises. **The Licensee is the controller
of the Records** and is solely responsible for complying with the data protection, privacy and record-keeping
law and authority requirements that apply to it, including obtaining any consent and giving any notice to
trainees and staff. [Drafting note: the lawyer should align the word "controller" and this clause with the
terminology and duties of the data protection law in force in India at the time of signing.]

6.2 **No access by the Supplier.** The Software does not send Records to the Supplier. The Supplier has **no
access** to the Records and will not seek it, except when the Licensee invites the Supplier to provide support
and gives access for that purpose. In that case the Supplier shall:

(a) access only the Records needed for the support requested, and only for as long as needed;

(b) not copy, keep, disclose or use the Records for any other purpose;

(c) follow the Licensee's reasonable written instructions and security rules; and

(d) treat the Records as Confidential Information under clause 12.

6.3 **Security and retention.** The Licensee acknowledges that the Records and backups are stored unencrypted
on the Classroom Server, that the Software provides a tamper-evident audit log and a record-check tool but not
encryption, and that the Licensee is responsible for physical and network security of its computers, access
control, backups, and keeping Records for as long as the authorities require (at least twelve months for
assessment records under the requirements the Licensee is subject to, or longer if the Licensee's rules say
so).

6.4 **Licensee's data.** As between the Parties, the Licensee owns the Records, its institute profile, its
marking scheme, and any scenarios or exercises it creates with the Software's editor. The Licensee grants the
Supplier no rights in them, except a licence to use any scenario or fault report the Licensee chooses to send
to the Supplier for the purpose of support and improving the Software.

## 7. Third-party data and notices

7.1 The Software includes the following Third-Party Data, each subject to its own licence or terms. The
Licensee shall comply with those terms and shall keep the credits shown in the Software and Documentation:

| Data | Used for | Source and terms (as stated in the Software) |
|---|---|---|
| Coastlines | Real coastlines of the exercise areas (Mumbai, Goa, Kochi, Gulf of Kutch) | Made from OpenStreetMap data. © OpenStreetMap contributors, Open Database Licence (ODbL) 1.0 |
| Land and water mask | Land in the radar picture | OpenStreetMap data. © OpenStreetMap contributors, ODbL 1.0 |
| Buoys, beacons and lights | Sea marks in the real exercise areas | © OpenStreetMap contributors, ODbL 1.0, as mapped there (some missing or changed) |
| Land heights | Radar shadow and land returns | Copernicus DEM GLO-90, © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved |
| Depths | Approximate depths in the real exercise areas | ETOPO 2022 15 Arc-Second Global Relief Model, NOAA National Centers for Environmental Information, doi:10.25921/fd45-gt74 |

7.2 None of the Third-Party Data is a chart, and none of it is fit for navigation. The Supplier gives no
warranty for Third-Party Data beyond what its licensors give.

7.3 **Charts the Licensee imports.** The Software includes a tool by which the Licensee may import electronic
chart data, tide data or tidal stream data that it has licensed from a hydrographic office or distributor. No
chart data is included in the Software. Any data the Licensee imports **remains under the Licensee's own
licence** from its provider. The Licensee is solely responsible for holding a licence that permits use in a
simulator and copying into the simulator's files, and for not passing that data on beyond what its licence
allows. The Supplier shall not be liable for the Licensee's use of such data.

7.4 [Open-source software components, if any, included in a Release are listed with their licences in a
notices file supplied with that Release. Those licences apply to those components and prevail over this
Agreement for them to the extent they require.] [Drafting note: the Supplier should prepare a notices file for
each Release; none is in the project at present.]

## 8. Support and updates

8.1 Maintenance and Support, including Updates, is provided only if the Licensee purchases it, on the terms and
fees in **Schedule B**, which forms a separate annual maintenance arrangement.

8.2 Each Release is identified by its version number, shown on screen and stored in every exercise record and
report. The Supplier keeps a change log of every Release.

8.3 The Licensee acknowledges that installing a new Release may change the Software's behaviour and that, if
the Software or the Licensee's installation is ever certified or approved, a new Release may need to be
notified to, or accepted by, the certifying body before use in approved courses. The Supplier shall state in
the change log of each Release whether, in the Supplier's view, it alters simulator performance. Notifying any
body of a change to the Licensee's installation is the Licensee's responsibility unless Schedule B states
otherwise.

8.4 The Supplier is not obliged to support any Release other than the current Release and the Release immediately before it,
or any installation modified by anyone other than the Supplier.

## 9. Limited warranty

9.1 The Supplier warrants to the Licensee that, for a period of **[warranty period]** from delivery (the
**"Warranty Period"**), the Software, when installed and used in accordance with the Documentation on
equipment that meets the Documentation's requirements, will perform substantially as described in the
Documentation.

9.2 If the Licensee notifies the Supplier in writing during the Warranty Period of a failure to meet clause 9.1,
with enough detail to reproduce it, the Supplier shall, at its option, correct the failure, provide a
work-around, or replace the Software. If the Supplier cannot do any of these within a reasonable time, either
Party may terminate this Agreement and the Supplier shall refund [the licence fee paid / a pro-rata part of it].
This is the Licensee's sole remedy for breach of clause 9.1.

9.3 The warranty does not apply to failures caused by: use other than in accordance with the Documentation or
this Agreement; changes to the Software by anyone other than the Supplier; the Licensee's hardware, network,
operating system, browser or other software; Third-Party Data; data the Licensee imports; or accident, misuse
or power failure.

## 10. Disclaimers

10.1 Except as expressly stated in clause 9, and to the fullest extent permitted by law, the Software,
Third-Party Data and Documentation are provided "as is". The Supplier excludes all other warranties,
conditions and representations, express or implied, including those of merchantability, fitness for a
particular purpose, accuracy, and uninterrupted or error-free operation.

10.2 Without limiting clause 10.1, the Supplier does not warrant:

(a) that the Software's simulation of radar, ARPA, ship behaviour, targets, weather, land or sea reproduces any
real equipment or real conditions exactly; the Documentation states the Software's known limitations and
estimated figures;

(b) that the Software is type approved, certified or accepted by any authority, except as stated under
clause 4.3;

(c) that the Software's placeholder scoring settings are suitable for any examination; or

(d) that the licence check prevents unlicensed use, or that the Software's record-integrity features prevent
loss or alteration of Records.

## 11. Limitation of liability

11.1 Nothing in this Agreement limits liability that cannot be limited under applicable law, including for
fraud.

11.2 Subject to clause 11.1, neither Party is liable to the other, whether in contract, tort (including
negligence) or otherwise, for any loss of profit, revenue, business, goodwill, approval, accreditation or
anticipated savings, or for any indirect, special or consequential loss.

11.3 Subject to clauses 11.1 and 11.4, the Supplier's total liability under or in connection with this
Agreement in any [contract year / for all claims] shall not exceed **[cap: for example, the fees paid by the
Licensee in the twelve months before the claim]**.

11.4 The limits in clauses 11.2 and 11.3 do not apply to [the Licensee's liability for breach of clause 3, use
outside the licence, or infringement of the Supplier's Intellectual Property Rights; and either Party's liability
under clause 13 (Indemnity) or clause 12 (Confidentiality)]. [Drafting note: decide these carve-outs.]

11.5 The Licensee acknowledges that the fees reflect the allocation of risk in this clause 11.

## 12. Confidentiality

12.1 **"Confidential Information"** means information disclosed by one Party to the other that is marked
confidential or would reasonably be understood to be confidential, including the Software's source code (if
any is disclosed), the Licence File and its signature, the pricing in the Schedules, and the Records.

12.2 Each Party shall keep the other's Confidential Information confidential, use it only for the purposes of
this Agreement, and disclose it only to its employees, advisers and contractors who need to know it and are
bound by duties of confidence no less strict than these.

12.3 Clause 12.2 does not apply to information that is or becomes public other than through breach; was
lawfully known to the receiving Party before disclosure; is independently developed; or must be disclosed by
law, by a court, or to the Directorate General of Shipping or another authority, in which case the receiving
Party shall, where lawful, tell the other Party first.

12.4 The Licensee may show the Software, the Documentation and the Records to inspectors and auditors of the
Directorate General of Shipping, its Mercantile Marine Department, a classification society, or its own
quality-system auditors, for the purposes of approval, inspection and audit.

12.5 This clause 12 survives termination for [number] years, and indefinitely for source code and the Records.

## 13. Indemnity

13.1 **By the Supplier.** The Supplier shall defend the Licensee against any claim by a third party that the
Software, used in accordance with this Agreement, infringes that third party's copyright in India, and shall
pay the damages and costs finally awarded against the Licensee or agreed in a settlement approved by the
Supplier, provided that the Licensee promptly notifies the Supplier of the claim, gives the Supplier sole
control of the defence and settlement, and gives reasonable help at the Supplier's cost.

13.2 If such a claim is made or likely, the Supplier may obtain the right for the Licensee to continue using the
Software, modify it to be non-infringing, or terminate the licence and refund [a pro-rata part of the fees].

13.3 Clause 13.1 does not apply to claims arising from Third-Party Data, data imported by the Licensee,
modification of the Software by anyone other than the Supplier, or combination with items not supplied by the
Supplier.

13.4 **By the Licensee.** The Licensee shall indemnify the Supplier against claims, losses and costs arising
from: use of the Software in breach of clauses 3 or 4, including any use for navigation; the Licensee's
courses, assessments and certificates; the Licensee's processing of the Records; and data the Licensee imports
in breach of its own licence.

## 14. Fees and taxes

14.1 The Licensee shall pay the fees in Schedule A and, if purchased, Schedule B, within [number] days of
invoice.

14.2 Fees are exclusive of goods and services tax and other applicable taxes, which the Licensee shall pay in
addition. [Drafting note: the lawyer or accountant should check tax and withholding treatment.]

14.3 [Late payment interest, suspension of support for non-payment: to be decided.]

## 15. Termination

15.1 Either Party may terminate this Agreement by written notice if the other Party:

(a) commits a material breach which is not capable of remedy, or which is not remedied within [30] days of
written notice requiring it; or

(b) becomes insolvent, is wound up, has a receiver or administrator appointed, or ceases to carry on business.

15.2 The Supplier may terminate this Agreement on written notice if the Licensee breaches clause 3 or uses the
Software for navigation.

15.3 This Agreement ends automatically at the end of the Term unless renewed.

15.4 **On termination or expiry:**

(a) the licence in clause 2 ends, and the Licensee shall stop using the Software for training and assessment;

(b) **the Records remain the Licensee's.** The Licensee may, for a period of **[period: at least long enough
to meet its record-retention duties]** after termination (the **"Records Period"**), keep one installation of
the Software and the Classroom Server for the sole purpose of reading, printing, exporting (as CSV, JSON or
printable reports), verifying and showing the Records to inspectors and auditors, and not for running any
exercise or course;

(c) before the end of the Records Period, the Licensee shall export the Records it must keep, and then
uninstall and destroy all copies of the Software, the Licence File and the Documentation in its possession,
and confirm this in writing if the Supplier asks;

(d) the Supplier shall not delete, retain or take any Records, and has no duty to keep them;

(e) any fees due remain payable, and fees paid are not refundable except as stated in clauses 9.2 and 13.2; and

(f) clauses 1, 3, 4.4, 4.6, 6, 7, 10, 11, 12, 13, 15.4, 17, 20 and 21 survive.

[Drafting note: the Software's export formats are open (CSV, JSON, printable report), so the Licensee can keep
its Records without the Software. Decide whether a read-only Records Period is offered free.]

## 16. Force majeure

16.1 Neither Party is liable for delay or failure to perform its obligations (other than payment) caused by
events beyond its reasonable control, including natural disaster, epidemic, war, riot, act of government,
failure of public power or communications networks, fire or flood (a **"Force Majeure Event"**), provided it
notifies the other Party promptly and uses reasonable efforts to reduce the effect.

16.2 If a Force Majeure Event continues for more than [number] days, either Party may terminate this Agreement
by written notice.

## 17. Notices

17.1 Notices under this Agreement shall be in writing and delivered by hand, by registered post or speed post
with acknowledgement due, or by e-mail with a copy by one of the other methods, to the addresses in Schedule A
(or another address a Party notifies).

17.2 A notice is received: by hand, on delivery; by registered or speed post, [number] days after posting; by
e-mail, when sent, provided no failure message is received, and the copy is sent as above.

## 18. Assignment and subcontracting

18.1 The Licensee shall not assign, transfer or sublicense this Agreement or the licence without the
Supplier's prior written consent.

18.2 The Supplier may subcontract support services, remaining responsible for them, and may assign this
Agreement to a successor to its simulator business on written notice.

## 19. Compliance with law; audit

19.1 Each Party shall comply with the laws that apply to it in performing this Agreement.

19.2 On [number] days' written notice, not more than once a year, the Licensee shall confirm in writing the
number of Displays in use and the Release installed. [Drafting note: decide whether the Supplier wants an
on-site audit right; it would need to be limited so that the Supplier does not see the Records.]

## 20. Entire agreement; general

20.1 This Agreement, with its Schedules, is the entire agreement between the Parties about its subject and
supersedes all earlier proposals, representations and agreements about it. Each Party acknowledges that it has
not relied on any statement not set out in this Agreement, but nothing in this clause limits liability for
fraud.

20.2 No variation of this Agreement is effective unless in writing and signed by both Parties.

20.3 No failure or delay in exercising a right is a waiver of it.

20.4 If any provision is held invalid or unenforceable, the rest of the Agreement remains in force, and the
Parties shall negotiate in good faith a valid provision closest to the original intent.

20.5 Nothing in this Agreement creates a partnership, agency or employment between the Parties.

20.6 This Agreement may be signed in counterparts, each of which is an original. [Stamp duty: to be paid as
applicable in the State of execution.] [Drafting note: the lawyer should confirm stamp duty and the validity of
electronic signature if used.]

## 21. Governing law and jurisdiction

21.1 This Agreement is governed by the laws of India, including the Indian Contract Act, 1872, and the
Licensee's use of the Software is subject to the Copyright Act, 1957.

21.2 [Dispute resolution: the Parties shall first try to settle any dispute by discussion between senior
representatives within [number] days. Drafting note: decide whether disputes then go to arbitration (seat
[city]) or to the courts.]

21.3 Subject to clause 21.2, the courts at **[city]** have exclusive jurisdiction.

---

## Signatures

Signed for and on behalf of **[Institute name]** (Supplier)

| | |
|---|---|
| Signature | |
| Name | [Name] |
| Designation | [Designation] |
| Date | [Date] |
| Place | [Place] |
| Witness: name, address and signature | |

Signed for and on behalf of **[Licensee name]** (Licensee)

| | |
|---|---|
| Signature | |
| Name | [Name] |
| Designation | [Designation] |
| Date | [Date] |
| Place | [Place] |
| Witness: name, address and signature | |

---

## Schedule A: Licence details

| Item | Details |
|---|---|
| Licensee's full legal name (must match the institute profile and the Licence File, letter for letter apart from capitals) | [Licensee name] |
| Licensee's address for notices; e-mail | [Address]; [E-mail] |
| Supplier's address for notices; e-mail | [Address]; [E-mail] |
| Licensed Premises | [Full address of the simulator room] |
| Other campuses or institutes covered | [None / list] |
| Release delivered | 0.7.0 (proposed; or the later Release current at delivery) |
| Number of Displays working at the same time (trainee displays and instructor station) | [number] |
| Classroom Servers | [1] main, [1] backup or test installation |
| Licence File identifier | [id from the Licence File] |
| Effective Date | [date] |
| Last day of validity (expiry) | [date] |
| Term and renewal | [fixed term of [period], renewable / perpetual with annual Licence File] |
| Licence fee | [amount], [payment terms] |
| Taxes | Extra as applicable |
| Delivery method | [download link / media] |
| Installation services | [included / not included / Schedule B] |
| Grace period after expiry, if any (clause 2.7(c)) | [days / none] |

## Schedule B: Maintenance and Support terms

| Item | Details |
|---|---|
| Support period | [12 months from [date]], renewable annually |
| Annual maintenance fee | [amount], payable [in advance] |
| What is included | [Updates (new Releases and corrections); help by telephone and e-mail; remote help by invitation only; [number] on-site visits] |
| Support hours | [days and hours, Indian Standard Time] |
| How to report a fault | [e-mail / telephone], with the version shown at the foot of the screen and the steps to reproduce |
| Response times by severity | [Severity 1, simulator cannot run a class: [time]] / [Severity 2, a function fails: [time]] / [Severity 3, other: [time]] |
| Supported Releases | Current Release and the Release immediately before it |
| Remote access to the Licensee's computers | Only when the Licensee invites it, under clause 6.2 |
| Annual test | [Supplier attends / Supplier supplies the procedure only]; the Licensee runs its own annual test procedure |
| Change notifications | [Supplier states in the change log whether each Release alters performance; Licensee notifies any certifying body / Supplier assists] |
| Training of the Licensee's instructors on the Software | [included / priced separately: [amount]] |
| Excluded | Hardware, operating system, network, browser, Third-Party Data, data the Licensee imports, faults caused by changes not made by the Supplier |
| Fees for work outside this Schedule | [rate] |
| Termination of support | [notice period]; support ends with the licence |
