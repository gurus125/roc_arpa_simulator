# Certification document set

ROC / ARPA radar simulator, version 0.7.0, 30 Nov 2026. All documents are **DRAFTS FOR REVIEW**.
Training simulator, not type approved, not for navigation. Nothing here is a certificate or an approval.

Prepared for a DNV-ST-0033 (April 2025) Class S (NAV) statement of compliance, scope radar and ARPA only
(STCW A-II/1.3), and for the question to DG Shipping. The documents were drafted against version 0.6.0;
what version 0.7.0 added (move own ship, practice from a replay moment, voice messages, the chart importer,
the own-ship trial and booklet tools, the warning acknowledgement fix) is noted in the text where it matters.
Version 0.8.0 (14 Dec 2026) added support for a ship control unit (wheel, engine telegraph, course knob,
whistle): documents 02, 17 (M137) and 19 (Part H) are updated for it.

| No. | Document | DNV-ST-0033 | Needs from the institute |
|-----|----------|-------------|--------------------------|
| 01 | [Simulation philosophy](01-SIMULATION-PHILOSOPHY.md) | 1.8.2.2 | Review |
| 02 | [Equipment list](02-EQUIPMENT-LIST.md) | 1.8.2.4 | PC figures after the Windows test |
| 03 | [Alarms and messages](03-ALARMS-AND-MESSAGES.md) | 1.8.2.3 e | Review |
| 04 | [Technical description](04-TECHNICAL-DESCRIPTION.md) | 1.8.2.5 | Review |
| 05 | [Capabilities and limitations](05-CAPABILITIES-AND-LIMITATIONS.md) | 1.8.3.2 | Review |
| 06 | [Variety of conditions](06-VARIETY-OF-CONDITIONS.md) | 1.8.3.3 | Review |
| 07 | [Link protocol](07-LINK-PROTOCOL.md) | 1.8.3.4 | Review |
| 08 | [Test programme](08-TEST-PROGRAMME.md) | 1.8.4, 1.9 | Run on the institute's PCs |
| 09 | [Annual test procedure](09-ANNUAL-TEST-PROCEDURE.md) | 1.9.3 | Adopt and run yearly |
| 12 | [A.823(19) scenario 2 note](12-A823-SCENARIO-2-NOTE.md) | 2.1.1.2 | Check the A.823 Appendix 3 figures against the IMO text |
| 13 | [Letter to DNV](13-LETTER-DNV.md) | scope | Fill in, sign, send |
| 14 | [Letter to DG Shipping](14-LETTER-DGS.md) | — | Fill in, sign, send |
| 15 | [Own-ship models](15-OWN-SHIP-MODELS.md), [data template](15-SHIP-DATA-TEMPLATE.json) | 2.1.4, App. A | A real ship's manoeuvring booklet |
| 16 | [Instructor review workbook](16-INSTRUCTOR-REVIEW-WORKBOOK.md) | 2.1.1.1-3, 2.1.9 | A qualified radar instructor to work through and sign |
| 17 | [Marking scheme form](17-MARKING-SCHEME-FORM.md) | 2.2.1.5 | The institute's own tolerances and pass marks |
| 18 | [Exercise areas case](18-EXERCISE-AREAS-CASE.md), [chart import](18-CHART-IMPORT.md) | 2.1.8, 3.1.20, 3.1.21 | Licensed chart data, or DNV's agreement to the case |
| 19 | [Windows test sheet](19-WINDOWS-TEST-SHEET.md) | 2.1.1.6 | Run on Windows 10 and 11 PCs |

The DNV standard itself is not in this repository: the copy read is licensed to one person.
