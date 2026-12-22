---
title: "When an AI tool's data feed breaks: an issue log for wards"
description: "A lab feed stops reaching an AI alert tool. See how Abu Dhabi's data-sharing standard tiers such issues, and how to start a register."
pubDate: 2026-12-22
category: "AI Tools"
draft: false
series: data-devices-incidents
---

An AI early-warning tool on a ward depends on data flowing in from other systems: lab results, observations, admissions. One morning a nurse notices the tool's scores have not changed since midnight. Is that an IT ticket, a patient safety issue, or both? Who decides how fast it must be fixed?

The Department of Health – Abu Dhabi (DoH) Data Sharing, Integration and Interoperability Standard (version 1, published December 2025, effective April 2026) gives a frame for this. It applies to entities in the Abu Dhabi healthcare ecosystem, and its section 2.6 is about issue and risk management for data sharing and interoperability.

## What section 2.6 asks for

- **Tiers.** Section 2.6.1 says entities shall set up an issue management framework with a tiered classification. Issues are high, medium or low priority, each with its own response protocol.
- **High priority.** Section 2.6.2 gives examples such as a data breach or a critical system failure. The entity shall take immediate and decisive action, and resolution shall be expedited to prevent significant impact on healthcare services.
- **Medium priority.** Section 2.6.3 gives data inconsistencies and integration challenges as examples, to be resolved in a systematic and timely way.
- **Low priority.** Section 2.6.4 says these are addressed within a reasonable timeframe, with enough attention to prevent escalation.
- **A register.** Section 2.6.6 says the Data and Digital Governance Office (DDGO), or its equivalent, shall document and track all data-related issues and resolutions in a governance register.

The standard also says, in section 2.5.4, that pipelines, system interfaces and integration points should be audited regularly. Section 2.4.4 says APIs used for real-time exchange must be monitored for security breaches or unauthorised access.

## Turning it into a ward-level card

The standard does not say which tier a stalled AI feed belongs to. That is a local decision. These are our suggestions:

1. **List the feeds each AI tool depends on.** Ask the vendor and your integration team for the inputs, and who owns each one.
2. **Agree tiers in advance with nursing, IT and the DDGO.** For example, a tool used for deterioration alerts may need a different tier from a scheduling tool.
3. **Give nurses one sign to look for**, such as scores not updating or a missing timestamp, and one number to call.
4. **Agree what staff do meanwhile.** If the tool is unreliable, the ward goes back to its usual checks.
5. **Log every event in the register**, including near misses, with the fix and the time taken.
6. **Review the log** at your regular audit of integration points.

## Key takeaways

- The DoH standard asks for high, medium and low tiers for data-sharing and interoperability issues, with a response protocol for each.
- A breach or critical system failure is the standard's example of a high-priority issue; data inconsistencies and integration challenges are its medium examples.
- Issues and resolutions go into a governance register kept by the DDGO or equivalent.
- Which tier an AI feed failure gets is a local decision; agree it before it happens.
- This is general information, not legal advice. Confirm details with your compliance team.

*Source: [DoH Abu Dhabi — Data Sharing, Integration and Interoperability Standard, V1](https://www.doh.gov.ae/-/media/Feature/Resources/Standards/2026/Data-Sharing-Integration-and-Interoperability-Standard.ashx), sections 1.4, 2.4.4, 2.5.4 and 2.6; read 22 December 2026.*
