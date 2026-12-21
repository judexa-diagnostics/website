A certificate of erasure for a phone should name the exact device (IMEI, serial number, make and model), the method and standard used, the tool and its version, the verification result, who did the work and who checked it, and when and where it happened. NIST SP 800-88 Rev 2 says a certificate should be completed for every device that is sanitized, and R2v3 says hand-typed spreadsheets do not count as an acceptable record.

Below is the full field list, a sample with fake values and how to store and share certificates with buyers and auditors.

## Why one certificate per device

A batch report that says "48 phones wiped" does not prove anything about phone number 17. NIST SP 800-88 Rev 2, published in September 2025, says "a certificate of sanitization should be completed for each ISM that has been sanitized." ISM is NIST's term for any information storage media, phones included.

This matters a lot for corporate sellers. When a company trades in a fleet, the phones leave its control and it cannot check them again, so the certificate is the only evidence it keeps.

## The fields NIST lists

Section 4.6 of NIST SP 800-88 Rev 2 lists what a certificate of sanitization should record. The table keeps NIST's order and says what each field means for a phone.

| NIST field | What to record for a phone |
|---|---|
| Manufacturer | Apple, Samsung, Google and so on |
| Model | Marketing name plus model number, such as the A-number on an iPhone |
| Serial number | The device serial. For phones, add the IMEI (and the second IMEI on dual-SIM phones) |
| Organizationally assigned media or property number | The customer's asset tag, if they gave one |
| Media type | Information storage media (ISM), not hard copy |
| Media source | Where it came from, such as the customer, the user or the trade-in batch |
| Pre-sanitization confidentiality categorization | Optional. Low, moderate or high, if the customer told you |
| Sanitization method | Clear, Purge or Destroy |
| Sanitization technique | Such as cryptographic erase (CE), overwrite, block erase |
| Tool used, including version | The erase software name and exact version |
| Verification method | How you confirmed the result |
| People who verified and validated | Name, position or title, date, location, contact information and signature |

NIST splits the last step into verification (checking the erase completed with no errors) and validation (someone approving the result). Our [NIST 800-88 Rev 2 guide](/learn/nist-800-88-rev-2-phones) explains both.

## The fields R2v3 adds

R2v3 is the electronics reuse and recycling standard run by SERI. Its Formal Interpretation on data sanitization software, effective November 29, 2022, recommends a record per device modeled on NIST's certificate fields. It adds some details that matter for phones.

- The serial number should be "preferably read by the software and not manually entered."
- The unique identifier should preferably be scanned from a label.
- Capacity should be recorded.
- Date and time should be system-recorded, for both the person who sanitized and the person who verified.
- If a manufacturer reset was used, "the version or date of the instructions used should be recorded in the sanitization record of each device."

The same interpretation says "simple operator created records on a spreadsheet, for example, are not considered acceptable records" of software sanitization. If your proof of erasure today is a Google Sheet a tech fills in by hand, an R2 auditor will likely flag it.

## Fields we add for phones

The NIST and R2 lists were written for every kind of storage. Phones have a few extra things a buyer or auditor will ask about. These are our recommendations, not requirements from either document.

- **OS and version at the time of erase.** It tells the reader which encryption scheme was in place. Android devices launching with Android 10 and higher must use file-based encryption, for example.
- **Storage capacity.** Also helps match the certificate to the right unit in a lot.
- **Lock status after erase.** Activation Lock off, Google Factory Reset Protection off, no remote management profile. A clean erase on a locked phone still leaves a phone nobody can use.
- **Result.** Pass or fail in one word, so a reader does not have to interpret the log.
- **Certificate ID.** A unique number so you can find it again and so a buyer can confirm it with you.
- **Customer or order reference.** Ties the certificate to the purchase order or trade-in.

## Sample certificate of erasure

This sample uses fake values only. Do not copy the numbers.

| Field | Example value |
|---|---|
| Certificate ID | CERT-EXAMPLE-000123 |
| Customer reference | PO EXAMPLE-4471 |
| Manufacturer | Apple |
| Model | iPhone (example model, A0000) |
| Serial number | EXAMPLESERIAL01 (read by software) |
| IMEI | 000000000000000 (example only) |
| Asset tag | ACME-EXAMPLE-0099 |
| Storage capacity | 128 GB |
| OS version at erase | iOS (example version) |
| Media type | Information storage media |
| Media source | Corporate trade-in, Example Co. |
| Confidentiality category | Moderate (as stated by customer) |
| Sanitization method | Purge |
| Sanitization technique | Cryptographic erase |
| Standard | NIST SP 800-88 Rev 2 |
| Tool and version | Example Erase Tool v0.0.0 |
| Verification method | Tool completion status with no errors, device booted to setup screen, no user accounts present |
| Verification result | Pass |
| Lock status after erase | Activation Lock off, no remote management |
| Sanitized by | A. Example, Technician, 2026-01-15 10:42 (system time), Example City |
| Verified by | A. Example, Technician, 2026-01-15 10:47 (system time) |
| Validated by | B. Example, Operations Lead, 2026-01-15 16:05, contact on file |
| Signature | Digital signature of validator |

If a phone fails, issue a record anyway with the result "Fail" and what happened next, such as a second erase or destruction. Keep failures in the log. A log with zero failures across thousands of phones looks less believable than one with a few handled properly.

## How to fill it in without slowing the bench

A lot of you already scan the IMEI at intake. The trick is to never type it again.

1. **Scan the IMEI and serial once at intake.** Store them in one record per device. Our guide to [tracking used phone inventory by IMEI](/learn/track-used-phone-inventory-by-imei) covers the setup.
2. **Let the erase tool write the technical fields.** Method, technique, tool version, timestamps and result should come from the software, which is what R2 asks for.
3. **Record verification at the bench.** The tech confirms the result and their name is stamped by the system, not typed.
4. **Validate in batches.** A lead reviews failures and approves the rest. Their name and the time go on every certificate in the batch.
5. **Generate the certificate as a PDF.** One file per device, named with the certificate ID or IMEI.

## How to store certificates

NIST Rev 2 does not set a retention period for private companies. It notes that federal records follow 44 U.S.C. Chapter 33. In practice, your retention period comes from three places: your customer contract, your certification (R2 auditors will look for records), and any state secondhand dealer rules that require you to keep transaction records. Washington, for example, requires secondhand dealers to keep transaction records for three years under RCW 19.60.020.

Practical rules that hold up well:

- Store the PDF on the device record, not in someone's inbox.
- Keep the underlying log next to it, so the certificate can be traced back to the tool output.
- Make certificates read-only once validated. If you correct something, issue a new version with a note.
- Back them up off-site.
- Keep them at least as long as your longest contract or legal record period. If you do not know, ask the customer what they need and put it in the contract.

## How to hand certificates to buyers and auditors

**Corporate sellers** usually want one PDF per device plus a summary list with every IMEI, serial number and certificate ID for the batch. Send both. The summary lets their IT team match against their asset register.

**Wholesale buyers** want to know the phones were erased and are not locked. A short line on the packing list ("all units erased to NIST SP 800-88 Rev 2, certificates available by IMEI") answers most questions. Send certificates on request.

**Auditors** want to pick a device at random and follow it from intake to certificate. Make sure you can pull up any IMEI and show the intake scan, the erase log, the certificate and where the phone went.

**Marketplace buyers** rarely ask, but a certificate ID on the listing or invoice is a simple trust signal.

## R2v3 Appendix B record points

If you hold R2v3 and do logical sanitization, SERI says you "MUST be certified to Appendix B." These are the parts that touch certificates and records.

- **Core Requirement 7.** Every R2 facility needs a Data Sanitization Plan that defines device types, the data to sanitize and the method for each. SERI's guidance labels the plan's items A through M, with (a)(1)(L) covering verification.
- **Appendix B(10), records.** Records must meet B(10). SERI's interpretation lists the per-device fields shown above and rejects hand-built spreadsheets.
- **Appendix B(11), software.** Software that automates, controls and records sanitization for each unique identifier must be the primary method where it exists. The workflow should fail the process if the erase is disrupted. Software must be kept patched.
- **Manual resets.** Allowed only when no software can fully automate, control and record the erase for that device, and the version or date of the instructions must be recorded.
- **Broken devices.** The interpretation does not let a facility use manual resets on a broken device just to skip software that could work. Repair may be needed first.
- **Appendix B(9).** Physical destruction requires video recordings of the process.

Our guide to [R2v3, e-Stewards, NAID AAA and ADISA](/learn/r2-e-stewards-naid-adisa) covers who needs which certification.

## Should the certificate come from independent software?

People in IT forums ask whether a certificate should come from software that is independent of the company doing the wipe. Neither NIST Rev 2 nor the SERI interpretation we cite says the tool must come from a third party. SERI says hand-built spreadsheet records are not acceptable for software sanitization. NIST asks for the tool version and the names and signatures of the people who verified and validated. A certificate that meets those points is much harder to fake than a typed one.


inphox Diagnostics runs the IMEI, carrier, blacklist, Find My and MDM checks in one pass and keeps them on one record per device. [See inphox Diagnostics](/diagnostics); the Always Free plan includes 25 device checks a month.

## FAQ

### What must a certificate of data destruction include for a phone?
NIST SP 800-88 Rev 2 lists manufacturer, model, serial number, any asset number, media type and source, the method (Clear, Purge or Destroy), the technique, the tool and its version, the verification method, and the name, title, date, location, contact details and signature of the people who verified and validated. For phones, add the IMEI. A result line (pass or fail) and lock status make it easier to read.

### How do we show compliance in an audit if we got no proof the devices were wiped?
You need a record per device that ties the identifier to the erase. Ask your vendor for a certificate per IMEI or serial, plus a summary list for the batch. If they cannot produce one, you cannot prove the wipe after the fact, so put certificates in the contract before the next pickup.

### Is a spreadsheet good enough as proof of erasure?
Not for R2v3. SERI's formal interpretation on data sanitization software says simple operator-created spreadsheet records are not acceptable records of software sanitization. It recommends that serial numbers be read by the software and that dates and times be system-recorded.

### Does the certificate need to come from independent software?
Neither NIST Rev 2 nor the SERI interpretation says the tool must come from a third party. SERI asks that software record the results. NIST asks for the tool name and version, and who verified and who validated. That makes a certificate hard to fake.

### How long should we keep erasure certificates?
NIST Rev 2 does not set a period for private companies. Use the longest of your customer contract term, your certification's record rules and any state secondhand dealer record rule (Washington requires three years for transaction records, for example).

### Do we issue a certificate when the erase fails?
Yes. Record the failure, then what you did next, such as a second erase or physical destruction. NIST's validation step exists so someone can reject a result.

## Sources
- NIST SP 800-88r2 full text (PDF), section 4.6 and Appendix C, NIST, September 2025. https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-88r2.pdf
- SP 800-88 Rev. 2, Guidelines for Media Sanitization, NIST CSRC, September 26, 2025. https://csrc.nist.gov/pubs/sp/800/88/r2/final
- R2v3 Formal Interpretation 1.0: Data Sanitization Software (PDF), SERI, effective November 29, 2022. https://sustainableelectronics.org/wp-content/uploads/R2v3-Formal-Interpretation-1.0-Data-Sanitization-Software.pdf
- Difference between Data Security vs Data Sanitization Requirements, SERI, October 28, 2021. https://sustainableelectronics.org/knowledge-base/difference-between-data-security-vs-data-sanitization-requirements/
- Episode 3: Writing Your Data Sanitization Plan, SERI, accessed December 2026. https://sustainableelectronics.org/knowledge-base/episode-3-writing-your-data-sanitization-plan/
- File-based encryption, Android Open Source Project, accessed December 2026. https://source.android.com/docs/security/features/encryption/file-based
- RCW Chapter 19.60, Pawnbrokers and Secondhand Dealers, Washington State Legislature, accessed December 2026. https://app.leg.wa.gov/RCW/default.aspx?cite=19.60&full=true
