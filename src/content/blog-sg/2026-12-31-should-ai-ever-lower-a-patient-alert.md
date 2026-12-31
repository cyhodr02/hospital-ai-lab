---
title: "Should an AI tool ever lower a patient alert?"
description: "One AIHGle 2.0 case study has AI that can raise alerts but never downgrade them. Four questions to ask before a tool touches ward alerts."
pubDate: 2026-12-31
category: "AI Tools"
draft: false
series: governance-and-data
---

A ward already has alerts it relies on. Then a vendor offers a tool that re-ranks them, with a promise of less noise. Before anyone says yes, settle one question: which way is the tool allowed to move an alert?

## One example from the national guidelines

The Artificial Intelligence in Healthcare Guidelines (AIHGle) 2.0, published in March 2026 by the Ministry of Health and the Health Sciences Authority, includes a short case study from the MOH Office for Healthcare Transformation.

To ensure safety, the office deploys AI models that may only escalate cases to clinicians and can never lower the severity of existing alerts. The document says this sets a robust minimal standard of care, while AI can raise additional cases for clinician review.

This is one organisation’s approach, described as a case study. It is not a rule that every hospital must follow.

## What the guidelines ask more generally

Section 6.2.1 says organisations must make sure healthcare professionals remain in charge of patient care outcomes, and should match deployment and governance to the assessed risk. Section 6.2.3 suggests starting with less critical situations, and says that in Clinical and Clinical-Ops settings, autonomous AI should not be deployed without human oversight.

Section 6.3.1 adds that the implementing organisation usually does its own testing in its own context and workflows, and that for higher-risk solutions it may consider a pilot phase first.

## Four questions for the vendor and the ward

These are our suggestions.

1. **Which way can it move an alert?** Raise, lower, hide, delay or reorder? Ask for each one in writing.
2. **What does the nurse still see?** If an alert is ranked lower, is it still visible, and where?
3. **Who checks the misses?** Name who compares the tool’s output with what actually happened during a pilot, and how often.
4. **How do we switch it off?** Section 6.7.1 says contingency plans should include shutting down the AI solution and switching to contingency protocols. Practise that with the night shift too.

A tool that only adds flags can still add noise. If you choose that design, count the extra alerts as well, and ask the ward whether they can keep up.

## Key takeaways

- One AIHGle 2.0 case study describes AI that can escalate but never downgrade existing alerts.
- Healthcare professionals should remain in charge, with human oversight in clinical settings.
- Ask exactly what a tool may do to an alert, and test it locally before relying on it.
- This is general information, not legal or clinical advice; check with your clinical governance lead.

*Source: [Ministry of Health and HSA, Artificial Intelligence in Healthcare Guidelines (AIHGle) 2.0](https://isomer-user-content.by.gov.sg/3/6636a140-7986-43f6-9861-096333138d59/AIHGle_2.0.pdf) (published March 2026; sections 6.2.1, 6.2.3, 6.3.1, 6.7.1 and Case Study 4). Read on 31 December 2026.*
