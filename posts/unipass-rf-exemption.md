---
title: Ten dev boards, stuck at customs
date: 2026-08-19
summary: How a radio-equipment exemption filing got them released — the whole UNI-PASS process, screen by screen.
tags: [customs, radio-act, uni-pass, esp32]
cover: media/2026-unipass-en-cover.png
lang: en
---

> **[1 Cor 10:13, WEB]** No temptation has taken you except what is common to man. God is faithful, who will not allow you to be tempted above what you are able, but will with the temptation also make the way of escape, that you may be able to endure it.

I believe that verse a little more firmly now. Here is the customs story behind it.

## It started with a Raspberry Pi shortage

I could not get a Raspberry Pi Zero 2W. Whether it was the ImagenCam wave or something else, every shop was either out of stock or charging whatever it felt like.

So I went looking for a substitute. My requirements were clear:

- has to work with a camera
- enough memory
- can write to external storage
- networking, since it has to call an AI API

Waveshare had a board that ticked all four — an ESP32-S3 with a touch LCD on it. I had a lot to test, so I ordered ten.

I buy electronic parts on AliExpress fairly often, so I didn't think twice. That was the mistake.

## "You may import one unit"

A few days later my customs broker called. The short version:

Under the Radio Waves Act, an individual may bring in one unit of a given piece of radio equipment. Ten is not allowed. For an individual, assembling the required certification paperwork is effectively impossible. The options were to destroy nine of them or ship the whole lot back.

My mind went blank. Roughly 300,000 won about to evaporate in front of me.

**What saved me was that the broker had paused the import declaration.** That turned out to matter enormously. Had the declaration already gone in, unwinding it would have been far messier.

## There is such a thing as an exemption

Before giving up I did some searching, and found a scheme called **conformity assessment exemption**. The Enforcement Decree of the Radio Waves Act lists categories of equipment that qualify, and one of them is **research and technology development**.

However I looked at it, my case fit. I was about to experiment with capturing video on a low-power edge device and handing it to a generative AI API. Not for sale, not for exhibition — plainly personal research.

The open question was whether an individual could even apply. I called the National Radio Research Agency (RRA) directly at 031-633-7533. **Yes, individuals can apply.**

The category list and the forms are here:

- [RRA — exemption guide (Korean)](https://www.rra.go.kr/ko/popup/popup_100430.jsp)

You pick the code that matches your situation and file under it.

| Code | Purpose | Limit |
| --- | --- | --- |
| 101 | Testing for conformity assessment; quality and performance inspection | 10 units |
| **102** | **Research and development of products and broadcasting/telecom services** | **1,500 units** |
| 105 | Samples for domestic market research | 3 units |

Code 101 caps out at ten units, which looked like a perfect fit — but that one is for a manufacturer testing its own product on the way to certification. Different purpose. I went with **102**, where the 1,500-unit ceiling made quantity a non-issue.

## Filing on UNI-PASS

The path:

```
Korea Customs UNI-PASS → Single Window (통관단일창구) → Requirement filing (요건신청)
→ New application (신청서작성) → 적합성평가 면제 확인(신청)서
```

![UNI-PASS top menu — Single Window, then Requirement filing, then New application](media/2026-unipass-en-1-menu.png)

Searching the form list for 적합성 returns two entries. The lower one, **적합성평가 면제 확인(신청)서**, is the exemption form. The upper one is for *receiving* a conformity assessment rather than being exempted from it — easy to grab the wrong one.

![Searching the application list for 적합성 and picking the exemption form](media/2026-unipass-en-2-form.png)

There are three tabs: common details, item details, attachments.

Most of what goes in **item details** is already on the commercial invoice — HS code, equipment name, model, country of origin, manufacturer, quantity, total amount. But **the HS code and the amount have to match what the broker will actually declare.** If they diverge, clearance stalls.

**The model name matters most.** Review and post-approval oversight are both tracked by model, so it has to match the manufacturer's spelling character for character.

![Item details tab — HS code, equipment name, model, origin, manufacturer, quantity, total amount](media/2026-unipass-en-3-item.png)

The magnifier next to the HS code field opens a lookup. If a 10-digit code returns nothing, the notice tells you to retry with 7 or 8 digits.

![HS code lookup popup — enter the code, search, then click a row to fill the form](media/2026-unipass-en-4-hs.png)

**Attachments** is where the letter of explanation goes. The template is at the link above. It has two parts:

1. Equipment overview — name, model, quantity, exterior view (a product photo)
2. Substance — research purpose, research content, location and period, disposal method afterwards

![Attachments tab — proof of the exemption ground and proof of item name and quantity](media/2026-unipass-en-5-attach.png)

What I put the most care into was **justifying the quantity**. You have to explain why ten units are needed, in terms of test design. I broke it out like this:

- Concurrent multi-node operation — measuring transmission latency and throughput as node count scales
- Firmware configuration comparison — resolutions, compression ratios and transmit intervals compared side by side in one environment
- Long-run operation and thermal testing — continuously occupied, so unavailable for other tests
- AI API integration performance — response latency and failure rate
- Spares against damage

"I'm a maker, I need several" is not a reason. Every unit has to be accounted for.

Once submitted, you can re-open what you filed from the application status screen. This is what actually went across.

![Submitted application, item details — HS code 8517.62-1020, model ESP32-S3-LCD-2-C, 10 EA, 224.07 USD](media/2026-unipass-en-6-submitted.png)

![Submitted application, attachments — one letter of explanation PDF and one product photo](media/2026-unipass-en-7-files.png)

## The UI is unfriendly, but it isn't hard

UNI-PASS is not a welcoming interface. In several places the field label alone gives you no idea what belongs there. I worked through it by throwing screenshots at Claude and Gemini one at a time.

There was a side benefit. **I now actually understand what an HS code is and what the stages of customs clearance are.** All those years of buying from overseas, I watched the tracking bar and had no idea what was happening behind it.

## The turnaround is startling

The agency is required to return a pass/fail decision **within 24 hours** of submission.

Mine went like this:

| Time | Event |
| --- | --- |
| 12:50 | Application submitted |
| 19:01 | Approved (same day) |

Half a day, done.

**There is no notification, though.** No text, no email. You have to go back into UNI-PASS and check. I'd suggest looking the next day.

## What came after

I passed the approval number to the broker and asked them to proceed, noting that customs had it on file. Duties paid; now I'm waiting on the courier.

## One caveat — approval isn't the end

Because it is an exemption, **you have to use the equipment for the purpose you wrote down.** No selling, transferring or renting.

There is also a **completion reporting obligation**. When the research ends, you report the usage record and how the units were disposed of to the RRA. The oversight body can audit you, and using the equipment outside its stated purpose carries penalties under the relevant law.

So I'm keeping records from here on. Which board went into which test, what the measurements were, a few photos of each. When it's time to fill out the completion report, I'll attach them as they are.

## In short

1. An individual can freely import one unit of a given piece of radio equipment
2. For research and development, a conformity assessment exemption is available — and individuals can file it
3. You file it through the UNI-PASS Single Window, and the decision comes within 24 hours
4. Justifying the quantity is the crux. Explain it as test design
5. A completion reporting obligation follows the approval

If you're stuck the same way I was, importing several dev boards, check the exemption scheme before you agree to destroy or return anything.

---

There's plenty to do once the boards land. A security camera, an AI image-generation camera, multi-node experiments. Ten units is enough to run several of those at once.

Waiting.
