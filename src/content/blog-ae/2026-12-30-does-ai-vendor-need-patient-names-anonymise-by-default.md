---
title: "Does your AI vendor really need patient names?"
description: "Abu Dhabi’s data sharing standard says anonymise by default. Five checks to run before a file of patient data goes to an AI supplier."
pubDate: 2026-12-30
category: "AI Tools"
draft: false
series: data-devices-incidents
---

A vendor asks for a sample of records to set up or test an AI tool. The easiest thing is to export the report as it is, names and file numbers included. In Abu Dhabi, the starting point is meant to be the opposite.

## Anonymised unless identity is essential

The Department of Health (DoH) Data Sharing, Integration and Interoperability Standard (version 1, published December 2025, effective April 2026) says personal data must be anonymised by default. The exception is when an identifiable form is essential for the specific purpose of the sharing (section 2.1.11). The standard defines anonymised data as data that can no longer be linked to any individual, by a process that cannot be reversed. So replacing names with codes that someone can look up does not meet that definition.

Where identifiable data must be shared, the standard asks for safeguards such as encryption, access restrictions and defined retention periods. It also limits the circumstances in which personally identifiable information can be shared, such as explicit consent or a legal obligation, and otherwise requires DoH approval.

## Extra limits for sensitive data

Approvals depend on the data classification. For data classified as sensitive, sharing outside the organisation, including with data processors, is not allowed unless DoH authorises it (section 2.1.4.3.2). Data labelled under the classification standard must not be processed outside the UAE without a specific DoH exemption (section 2.1.6). Ask your data governance office which class your export falls into.

## Five checks before the file leaves

These steps are our suggestions for ward and administration teams.

1. **Ask why identity is needed.** Have the vendor write it down in one or two sentences.
2. **Cut the columns.** Remove anything the stated purpose does not use.
3. **Look at free text.** Nursing notes can hold names, phone numbers and family details even after the name column is gone.
4. **Name the approval.** Record the data class, who approved, and whether a data sharing agreement is in place.
5. **Set an end date.** Agree when the vendor deletes the copy and how they confirm it.

## Key takeaways

- Anonymised is the default; identifiable data needs a specific reason.
- Coded data that can be reversed is not anonymised under the standard’s definition.
- Sensitive data has extra limits on leaving the organisation.
- This is general information, not legal advice; confirm with your compliance and data governance leads.

*Sources: [DoH Data Sharing, Integration and Interoperability Standard](https://www.doh.gov.ae/-/media/Feature/Resources/Standards/2026/Data-Sharing-Integration-and-Interoperability-Standard.ashx), definition 2.2 and sections 2.1.4, 2.1.6 and 2.1.11; read 30 December 2026.*
