---
title: "Who opened that chart? Audit logs for hospital AI tools"
description: "Before a new AI tool goes live, ask where its activity is recorded and who reads it. What the HIPAA Security Rule requires for audit controls."
pubDate: 2026-12-13
category: "AI Tools"
draft: false
series: data-and-ethics
---

A new AI tool often arrives with a demonstration of what it can summarize or predict. Far less time goes to a plainer question: if someone asks next month who looked at a patient's information through this tool, can your hospital answer?

## What the Security Rule says

Under the HIPAA Security Rule, a covered entity or business associate must meet technical safeguards in 45 CFR 164.312. Two parts matter for this question, based on the eCFR text dated December 1, 2026.

- **Audit controls (164.312(b)).** The rule says to implement hardware, software, and/or procedural mechanisms that record and examine activity in information systems that contain or use electronic protected health information (ePHI).
- **Unique user identification (164.312(a)(2)(i)).** The rule says to assign a unique name and/or number for identifying and tracking user identity.

A related administrative requirement, in 164.308(a)(1)(ii)(D), is called information system activity review. It says to implement procedures to regularly review records of information system activity, such as audit logs, access reports, and security incident tracking reports.

The rule does not name AI tools. We are applying general wording to a new kind of system, so ask your compliance officer how your organization reads it.

## Where AI tools complicate the picture

A record that says "the AI service accessed the chart" is not the same as a record of which staff member triggered it. Shared logins, service accounts and background integrations can hide the person. These are our suggestions for what to look at, not wording from the rule.

1. **Who can see the tool's output?** List the roles, not only the vendor's administrators.
2. **Is there one account per person?** Ask whether staff sign in with their own identity or through a shared account.
3. **What does the log capture?** Ask the vendor in writing: which user, which patient record, what time, what action.
4. **Where does the log live, and for how long?** Your own systems may keep logs while the vendor keeps different ones.
5. **Who reads the logs, and how often?** The review requirement is about people actually looking, not only about storage.
6. **How do you get logs when something goes wrong?** Agree the request route and the response time before go-live.

## A small test before go-live

Pick a test patient record with invented details. Have one nurse and one administrator use the tool on it. Then ask your IT or privacy team to produce, from the logs alone, a list of who did what and when. If they cannot, that gap is better found now than during an inquiry.

## Key takeaways

- The HIPAA Security Rule requires mechanisms that record and examine activity in systems that use ePHI, and regular review of that activity.
- Unique user identification supports that goal; shared logins work against it.
- Ask the AI vendor what its logs contain and how you can get them.
- A dry run with a test record shows whether the logs can answer a real question.
- This is general information, not legal advice. Confirm with your privacy or compliance officer.

*Sources: [eCFR, 45 CFR 164.312, Technical safeguards](https://www.ecfr.gov/current/title-45/subtitle-A/subchapter-C/part-164/subpart-C/section-164.312) and [45 CFR 164.308, Administrative safeguards](https://www.ecfr.gov/current/title-45/subtitle-A/subchapter-C/part-164/subpart-C/section-164.308), text for December 1, 2026, read December 13, 2026.*
