To track used phone inventory well, use the IMEI as the one unique key for every phone, scan it every time the phone moves or changes state and store it as text, never as a number. Give each IMEI a status, a bin and a received date, and you can answer "where is it, what state is it in and how old is it" for any unit in a few seconds.

A lot of shops start with a spreadsheet and that is fine for a while. The trouble starts when the spreadsheet changes the IMEIs without telling you. This guide covers the setup that works, the statuses most teams need and the Excel traps that cost real money.

## Why the IMEI is the right key

The IMEI is 15 decimal digits long. The first 8 digits are the Type Allocation Code, which identifies the device type, the next 6 are a serial number and the last digit is a check digit. GSMA says the IMEI "shall uniquely identify each individual unit" and should not be changed after it is programmed at the factory. That makes it a better key than a model and color, or a sticker number you print yourself.

The check digit is calculated with the Luhn formula. This means software can reject a lot of typing mistakes before they reach your records. Our guide on [IMEI explained](/learn/imei-explained) covers the format in more detail.

A few practical rules:

- **Read the IMEI from the device.** Supplier lists and box labels can be wrong. On iPhone it is in Settings > General > About. Apple also shows it behind the Info button on the "Hello" screen before setup.
- **Plan for two IMEIs.** Phones with two SIMs or an eSIM often show two. Pick one as the key, store the other in a second field and make a scan of either one find the same record.
- **Use the serial number when there is no IMEI.** Wi-Fi only tablets, laptops and most watches have a manufacturer serial number instead. Treat it the same way.

## The receiving workflow

Receiving is where clean data starts or where it breaks. Do it the same way every time.

1. **Check the count against the manifest or purchase order.**
2. **Scan every IMEI.** Use a barcode scanner on the box label or tray where you can, and read Settings for anything without a label.
3. **Match each scan to the supplier's IMEI list.** Flag units missing from the box and units in the box that were not on the list. Our [wholesale lot guide](/learn/buy-wholesale-phone-lots) covers what to do with them.
4. **Create one record per IMEI** with supplier, purchase cost, received date and the supplier's grade.
5. **Print your own label** with the IMEI as a barcode and stick it on the device or its bag, so every later step is one scan.
6. **Put the unit in a receiving bin** and scan the bin.

If the IMEI is already in your system, do not create a second record. Reopen the existing one. A repeat IMEI usually means a returned unit, an RMA coming back or a data mistake, and you want the full history in one place.

## Statuses most teams need

Keep the list short enough that staff use it correctly. This set covers most buyback, wholesale and refurbishing flows.

| Status | Means | Scan when |
|---|---|---|
| Received | In the building, counted, not tested | Unit is checked in |
| On hold | Held for a police hold period or a dispute | Hold starts and ends |
| Tested | Function, lock and blacklist checks done | Test run finishes |
| In repair | Waiting for or getting a repair | Repair ticket opens |
| Graded | Cosmetic grade assigned | Grade is saved |
| Erased | Data erased with a record per IMEI | Erasure finishes |
| Listed | For sale on a channel | Listing goes live |
| Sold | Order placed | Order is picked |
| Shipped | Left the building | Label is scanned |
| RMA | Returned by a buyer or going back to a supplier | Return arrives or leaves |
| For parts / recycle | Not resellable as a device | Decision is made |

Two rules help. A unit only moves forward when someone scans it, and every status change saves who did it and when. That history is what lets you answer a buyer, a supplier or a police request later. Erasure records belong on the same record, which our [certificate of erasure](/learn/certificate-of-erasure) guide explains. Hold periods depend on your state, see secondhand dealer laws by state.

## Bins and locations

A status says what state the phone is in and a bin says where it is, so you need both.

- Name bins so a person can find them: building, zone, shelf, bin. For example "WH1-B-03-12."
- Scan the bin label every time a unit goes in or comes out.
- Use separate bins for on hold, RMA and for parts, so those units never get picked for an order by mistake.
- When you move stock between locations, scan it out of one and into the other. A transfer that is not scanned is how units go missing.

## Aging

Used phones lose value while they sit. Counterpoint Research reported that the global average selling price of refurbished smartphones fell from $445 in 2023 to $394 in 2024. Swappa says a drop in marketplace prices can lower trade-in offers within a week or two. So the received date on each record is worth as much as the cost.

Track age in days from received, and look at it in buckets such as 0 to 30, 31 to 60, 61 to 90 and over 90 days. Review the oldest bucket every week. Units usually get stuck for a reason: a lock, a missing part, a grade nobody wants on the channel you list on. Fixing that reason, or moving the unit to another channel, is usually better than waiting. Our [marketplace condition rules](/learn/marketplace-condition-rules) guide covers what each channel accepts.

## The spreadsheet traps

If you track IMEIs in Excel, or receive IMEI lists from suppliers as spreadsheets or CSV files, these traps will hit you sooner or later. Microsoft documents the behavior behind each one on its support page "Keeping leading zeros and large numbers."

### Scientific notation

Microsoft says Excel converts large numbers to scientific notation, such as 1.23E+15. A 15-digit IMEI typed or pasted into a General column can show up looking like 3.56E+14. The full value may still be in the cell, but anyone who retypes what they see, or reads it off a printed sheet, gets a shortened number that matches nothing.

### Digits past 15 become zeros

Microsoft says Excel has a maximum precision of 15 significant digits, and any digits past the 15th are rounded down to zero. A plain IMEI is exactly 15 digits, so it fits. But not every ID is. GSMA defines the IMEISV as the first 14 digits of the IMEI plus a 2-digit software version number, which makes 16 digits. Enter that as a number and the last digit becomes a zero. The same happens to any other ID with 16 or more digits.

### Leading zeros disappear

Microsoft says Excel automatically removes leading zeros. In GSMA's list of reporting bodies, the first two digits "01" belong to CTIA in North America. An IMEI that starts with 01 loses its first zero when Excel treats it as a number, which turns a 15-digit IMEI into 14 digits. That record no longer matches the device, the supplier's list or a blacklist check.

### Formatting after the fact does not fix it

Microsoft notes that formatting cells as Text does not change numbers that were already entered, and that a custom number format will not restore leading zeros that were already removed. If the zero is gone, you have to get the IMEI again from the source.

### Duplicates and near-duplicates

A duplicate IMEI in a spreadsheet can be a real second receipt, a copy-paste mistake, or two different IMEIs that became the same after Excel rounded them. Spreadsheets do not stop duplicates on their own. Use a duplicate check every time you import.

### How to set up a spreadsheet safely

If you stay on spreadsheets for now:

1. **Format the IMEI column as Text before you enter or paste anything.** Microsoft's steps are Ctrl+1, then Text on the Number tab.
2. **Import CSV files instead of opening them.** Microsoft suggests using Get & Transform (Power Query) and setting the column's data type to Text before loading.
3. **Use an apostrophe for one-off entries.** Microsoft says a leading apostrophe makes Excel treat the entry as text.
4. **Check length.** Add a column that flags any IMEI that is not exactly 15 characters.
5. **Check the Luhn digit** if your tools allow it, to catch typos.
6. **Ask suppliers for IMEI lists as text.** Tell them about the leading zero problem. A lot of the damaged lists you receive were damaged on their side.

## When a spreadsheet stops working

Most teams outgrow the spreadsheet when one of these happens. Two people edit the same file and one overwrites the other. A unit is sold twice. Nobody can say who moved a phone to a bin. A police hold request needs the history of one IMEI and it takes an hour to find.

At that point you want a system that treats each IMEI as one record with a history. inphox keeps one record per device from intake to sale with the full scan history, along with locations and shelves, transfers between locations and days in stock on every device.

inphox Diagnostics runs the IMEI, carrier, blacklist, Find My and MDM checks in one pass and keeps them on one record per device. [See inphox Diagnostics](/diagnostics); the Always Free plan includes 25 device checks a month.

## FAQ

### Why does Excel show my IMEI as 3.56E+14?

Excel converts long numbers to scientific notation when the column is formatted as General. Format the column as Text before you paste or type the IMEIs, or import the file with Power Query and set the column to Text. Microsoft documents this on its "Keeping leading zeros and large numbers" support page.

### Why did my IMEI lose its first zero?

Excel removes leading zeros from numbers. IMEIs whose first two digits are 01, which GSMA assigns to CTIA in North America, lose the zero and become 14 digits. Formatting the cell as Text afterwards does not bring the zero back, so you need to re-enter the IMEI from the device or the original list.

### Does Excel lose digits in a 15-digit IMEI?

Not by itself, because Excel keeps up to 15 significant digits and an IMEI is 15 digits. The risk comes from scientific notation hiding digits on screen, from leading zeros being dropped, and from longer IDs such as the 16-digit IMEISV, where digits past the 15th become zeros.

### What is the best way to track serialized phone inventory?

Use the IMEI as the unique key, scan it at every step, and give each unit a status, a bin and a received date. Keep one record per IMEI and reopen it when a unit comes back instead of creating a new one. Review aging every week.

### Should I track by IMEI or serial number?

Use the IMEI for phones and cellular tablets, because carriers and blacklist checks use it. Use the manufacturer serial number for devices with no IMEI, such as Wi-Fi only tablets and laptops. Store both when you have both.


## Sources

- Keeping leading zeros and large numbers, Microsoft Support, updated 2026-11-26. https://support.microsoft.com/en-us/excel/keeping-leading-zeros-and-large-numbers
- TS.06 IMEI Allocation and Approval Process v27.0, GSMA, 2025-01-06. https://imeidb.gsma.com/imei/resources/documents/TS.06%20v27.0.pdf
- RFC 7254, A Uniform Resource Name Namespace for the GSMA and the IMEI, IETF, 2014-05. https://www.rfc-editor.org/rfc/rfc7254.html
- Find the serial number or IMEI on your iPhone, iPad, or iPod touch, Apple Support, 2026-05-12. https://support.apple.com/en-us/108037
- Apple Reaches New High in Global Refurbished Market in 2024, But Supply Remains a Challenge, Counterpoint Research, 2025-02-24. https://counterpointresearch.com/en/insights/apple-reaches-new-high-in-global-refurbished-market-in-2024-but-supply-remains-a-challenge
- How is my trade-in quote calculated?, Swappa, retrieved 2026-12. https://swappa.com/faq/answer/how-is-my-trade-in-quote-calculated
