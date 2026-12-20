---
title: "Sorting patient comments with AI? Ask it as multiple choice"
description: "Asked AI to sort feedback and got paragraphs back? One fix from Google's official prompting guide gives short answers you can count in a spreadsheet."
pubDate: 2026-12-21
category: "AI Tools"
draft: false
---

Patient experience teams and unit managers often sort comment cards and portal messages into a few buckets: facilities, wait times, staff communication, billing. It looks like a job for an AI tool. The trouble is that the answers often come back as a paragraph per comment, or the tool invents a new bucket that was never on your list. Then someone has to clean it up before it goes into a spreadsheet.

## What the official guide says

Google's official prompt design guide for Gemini has a section on prompt iteration strategies. One of them: if the model is not following your instructions, switch to an analogous task that reaches the same result. In the guide's example, the model was asked which category a book belongs to, with the options listed, and it answered with a full sentence that went beyond the options. When the same question was framed as a multiple choice problem, the model answered with just one of the options.

The same guide also explains that a prompt can include constraints: what the model should and should not do.

## A version for patient comments

The wording below is **this site's adaptation for hospital work**, not text from the guide. Replace only what is in parentheses.

> This is a multiple choice problem. For each comment below, choose exactly one option from (facilities, wait times, staff communication, billing, other). Do not create categories that are not in the list. Answer one line per comment in the form "number: category". Comments: (paste here)

Three small habits help:

1. **Include "other."** Comments that fit nowhere are less likely to be forced into the wrong bucket.
2. **Keep the same list every month.** Changing bucket names makes month-to-month counts hard to compare.
3. **Number each comment.** A "number: category" answer is easy to match back to the original text.

## Limits to keep in mind

- The guide's example is written for Gemini models. Results in other AI tools may differ.
- A short answer is not necessarily a correct one. Before counting, check a sample against the original comments yourself, especially the ones marked "other."
- Comments often contain names, phone numbers or health details. Remove them first, and follow your organization's privacy and information security policy before using any AI service.
- Sorting helps with counting. Decisions about follow-up on each complaint stay with staff.

## Key takeaways

- Google's guide suggests replacing a task the model does not follow well with an analogous one, such as a multiple choice problem.
- For patient comments, give a fixed list, forbid new categories and ask for one-line answers.
- Spot-check results by hand and keep personal details out of the prompt.
- This is general information, not legal or professional advice.

*Sources: [Google, "Prompt design strategies"](https://aistudio.google.com/docs/prompting-strategies), sections "Prompt iteration strategies" and "Constraints." Read December 21, 2026.*

---

*This site's content is for general information, research and education. It does not replace medical diagnosis or advice for any specific patient.*
