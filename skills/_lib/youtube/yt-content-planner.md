<!-- Sumber: https://github.com/sergebulaev/youtube-skills/tree/main/skills/yt-content-planner · Lisensi MIT (lihat LICENSE di folder ini) · disalin apa adanya; berkas references/ digabung di bawah -->

---
name: yt-content-planner
description: "Build a weekly YouTube upload plan: long-form vs YouTube Shorts mix, posting cadence, per-slot title and thumbnail pairing, hook angle, community-tab posts between uploads, and a goal balance across CTR, retention, and subscribes. Maps Shorts as top-of-funnel that points at long-form, and long-form as the loyalty and watch-time engine. Use to plan a week or a content calendar instead of shipping ad hoc. Not for writing a single title, description, or hook (use the dedicated yt skills)."
---

# YouTube Content Planner

Turns a channel theme, an audience, and content pillars into a structured week:
what to upload, when, in which format, and how the title and thumbnail pair on
each slot. It plans; the dedicated skills write each piece.

## Before you start

These files are part of this skill, not background. Read them before the
first draft (paths are from this skill's folder; in a Claude Code plugin the
bundle root is `${CLAUDE_PLUGIN_ROOT}`):

- `../../references/voice-rules.md`: the voice rules every draft follows.
- `../../references/operating-rules.md`: the approval flow, how to run the
  bundle's code, known gotchas.

## When to use

- User says "plan my week of YouTube content" or "build me a content calendar"
- User wants a long-form vs Shorts mix and a cadence they can hold
- User wants each slot pre-paired (format, title angle, thumbnail angle, hook)
- User wants the community-tab posts scheduled between uploads

## What it produces

- A **weekly grid**: each slot has a format (long-form or Short), a working title
  angle, a thumbnail angle, the hook formula, the pillar, and a posting window.
- A **long-form vs Shorts ratio** sized to the channel's stage and capacity.
- **Community posts** placed on the non-upload days to keep the channel warm.
- A **goal balance check**: across the week, are you spread across CTR-first,
  retention-first, and subscribe-first pieces, not all one note.

## Steps

1. **Gather inputs.** The channel theme/niche, the audience, 3 to 5 content
   pillars, the target audience timezone, how many videos per week the user can
   realistically make, and the current stage (new channel vs established). If a
   channel URL is given, parse it with `lib/url_parser.py` and ask the user to
   paste their recent titles and rough view counts.
2. **Set the mix.** Size the long-form vs Shorts ratio to capacity and stage. A
   common growing-channel rhythm is 1 long-form per week plus 3 to 5 Shorts, but
   consistency over 12 weeks beats volume. Confirm a cadence the user can hold.
3. **Assign pillars to slots** so the week is varied, not five takes on one
   topic.
4. **Pair each slot.** For every upload, set:
   - format (long-form or Short)
   - working title angle (which Y1-Y6 formula)
   - thumbnail angle (what it carries that the title does not)
   - opening hook formula (Y7-Y10), matched via the pairing table
   - primary goal (CTR / retention / subscribes)
   - posting window in the audience timezone
5. **Place community posts** on the non-upload days (a poll, a tease, a question).
6. **Run the goal balance check.** If every slot is CTR-bait or every slot is a
   deep tutorial, rebalance. Shorts skew top-of-funnel reach; long-form skews
   watch-time and loyalty. Make sure both jobs are covered.
7. **Hand each slot to the right skill.** The planner does not write the final
   title, description, hook, or thumbnail; it routes each slot to
   `yt-title-optimizer`, `yt-description-writer`, `yt-hook-scripter`, and
   `yt-thumbnail-brief`.
8. **Optional approval + schedule.** If the user has videos ready, each one
   publishes through its own skill via `lib.publish(...)`; the planner only sets
   the calendar.

## Hard rules

Global voice rules: `../../references/voice-rules.md`. Additional skill-specific
rules:

- Cadence must be one the user can hold for at least 12 weeks. Sustainable beats
  ambitious.
- Every upload slot is pre-paired: format, title angle, thumbnail angle, hook,
  goal, and time. No naked "post a video" slots.
- Shorts and long-form must have a through-line (Shorts point at the library),
  not two disconnected audiences.
- Spread the week across CTR, retention, and subscribe goals. Not all one note.
- Measure long-form watch-time and returning viewers separately from Shorts
  views. Do not let Shorts reach inflate the read on growth.

## Anti-patterns (skill will refuse)

- An over-ambitious cadence the user cannot sustain (daily long-form for a solo
  creator).
- Five slots that are all the same pillar and the same goal.
- Shorts with no connection to the long-form library.
- "Post more" as a plan, with no per-slot pairing.
- Em dashes above the cap (about one per 100 words) in any drafted title or hook line.

## Resources

- `../../references/algorithm-heuristics.md` - long-form vs Shorts strategy, timing, signals
- `../../references/hook-formulas.md` - title and hook formulas to assign per slot
- `references/pillars-framework.md` - turning a niche into pillars and a balanced mix
- `references/example-week.md` - a fully worked weekly grid

## Related skills

- `yt-title-optimizer` - write the title for each planned slot
- `yt-thumbnail-brief` - brief the thumbnail for each planned slot
- `yt-hook-scripter` - script the opening for each planned slot
- `yt-description-writer` - write the description for each planned slot
- `yt-community-post-writer` - the between-uploads community posts


<!-- Lampiran berkas: references/example-week.md -->

# Example Week

A fully worked weekly grid for a growing solo build-in-public channel (around
3k subscribers, audience in US Eastern). The creator can make 1 long-form and
3 Shorts a week. This is an illustration, not a prescription.

## Inputs

- **Theme:** building an AI side project in public
- **Audience:** indie devs and early founders, US Eastern
- **Pillars:** Build logs, Tool teardowns, Mistakes and lessons, Quick tips
- **Capacity:** 1 long-form + 3 Shorts per week
- **Stage:** growing (1k to 50k)

## The grid

| Day | Slot | Format | Pillar | Title angle (formula) | Thumbnail angle | Hook (formula) | Goal | Window (ET) |
|---|---|---|---|---|---|---|---|---|
| Mon | Short | Quick tips | one setting that 2x'd a metric (Y4 Mistake) | the setting toggled, big arrow | 3-sec frame-one (Y10) | CTR / reach | 12:00 PM |
| Tue | Long-form | Build logs | "How I shipped X in 5 days" (Y3 How-I) | exhausted face + the live product | cold-open payoff (Y8) | retention | 4:00 PM |
| Wed | Community | - | poll: which feature next | - | - | engagement | 1:00 PM |
| Thu | Short | Tool teardowns | "this free tool beats the $200 one" (Y6 Versus) | two logos, one crossed out | 3-sec frame-one (Y10) | CTR / reach | 12:00 PM |
| Fri | Short | Mistakes | "I almost shipped this bug" (Y1 Curiosity) | the error on screen + face | 3-sec frame-one (Y10) | CTR / reach | 5:00 PM |
| Sat | Community | - | question: worst deploy story | - | - | engagement | 10:00 AM |
| Sun | (rest / batch) | - | - | - | - | - | - | - |

## Why this balances

- **Format mix:** 1 long-form (the watch-time engine) + 3 Shorts (top of funnel),
  matched to the creator's real capacity.
- **Through-line:** all three Shorts excerpt or tease the build-log long-form, so
  the reach they earn points at the library.
- **Goal spread:** the long-form is retention-first; the Shorts are CTR-first;
  the community posts drive engagement that seeds the next video. Not all one
  note.
- **Pillar variety:** four different pillars across the week, so the channel does
  not feel like one repeated topic.
- **Timing:** the long-form publishes Tuesday afternoon ET, a few hours before
  the indie-dev evening viewing peak, so the browse feed has data when it tests.

## How each slot gets built

The planner stops here. Each slot is then handed to the dedicated skill:

1. `yt-title-optimizer` writes 3 to 5 title variants for the slot's angle.
2. `yt-thumbnail-brief` writes 2 to 3 thumbnail concepts for the slot.
3. `yt-hook-scripter` scripts the first 30 seconds (or 3 for a Short).
4. `yt-description-writer` writes the description, chapters, and links.
5. `yt-community-post-writer` writes the Wednesday poll and the Saturday question.

## Holding the cadence

- Batch on Sunday: record the Shorts in one session, plan the long-form.
- If a week slips, drop a Short, never the long-form. The long-form is the engine.
- Re-evaluate the mix every 4 weeks against long-form watch-time and returning
  viewers, measured separately from Shorts views.


<!-- Lampiran berkas: references/pillars-framework.md -->

# Pillars Framework

How to turn a niche into 3 to 5 content pillars and a balanced long-form vs
Shorts mix.

## What a pillar is

A pillar is a recurring topic lane your channel owns. 3 to 5 is the right number:
fewer and the channel feels thin, more and the audience cannot predict what you
do. Each video lives in exactly one pillar.

## Finding your pillars

| Source | Question |
|---|---|
| Expertise | what can you teach that most of your audience cannot? |
| Demand | what do people in your niche search for and click? |
| Differentiation | what angle is yours that competitors do not own? |
| Sustainability | what can you make every week without burning out? |

Pick the 3 to 5 lanes that sit where all four overlap.

## Example pillar sets

**A solo dev / build-in-public channel:**
- Build logs (shipping a real product on camera)
- Tool teardowns (a deep look at one tool)
- Mistakes and lessons (what broke and why)
- Quick tips (Shorts territory)

**An editing / creator-education channel:**
- Tutorials (how to do a specific technique)
- Gear and software comparisons
- Channel audits / teardowns
- 60-second technique Shorts

## Long-form vs Shorts: the two jobs

| Format | Job | What it earns | Measure with |
|---|---|---|---|
| **Long-form** | depth, loyalty, watch-time, revenue | returning viewers, session time, subscribes that stick | average view duration, returning viewers |
| **Shorts** | reach, discovery, top-of-funnel | new eyeballs, swipe-throughs, channel visits | views, swipe-away rate, loop rate |

Shorts bring people in; long-form keeps them. A Shorts-only channel grows
subscribers that watch little. A long-form-only channel grows slowly. Use both,
with a through-line: Shorts tease or excerpt the long-form library.

## Sizing the mix by stage

| Stage | Suggested weekly mix | Note |
|---|---|---|
| **New (0 to 1k subs)** | 1 long-form + 4 to 5 Shorts | Shorts for discovery while you find your packaging |
| **Growing (1k to 50k)** | 1 long-form + 3 Shorts | long-form starts to compound; keep Shorts feeding it |
| **Established (50k+)** | 1 to 2 long-form + 2 to 3 Shorts | long-form is the engine; Shorts top up reach |

These are starting points. The real rule: pick a cadence you can hold for 12
weeks. Consistency trains both the audience and the algorithm.

## The through-line

Every Short should have a reason to exist relative to the library:

- A 60-second excerpt of a long-form's best moment, ending "full breakdown on the
  channel".
- A standalone tip that proves you are worth subscribing to for the long-form.
- A tease of an upcoming long-form.

A Short with no through-line earns views that never convert to watch-time.

## Goal balance across the week

Tag each slot with its primary goal and make sure the week is not all one note:

- **CTR-first** pieces (broad, curiosity-driven) bring new viewers.
- **Retention-first** pieces (deep, satisfying) build watch-time and loyalty.
- **Subscribe-first** pieces (a clear "more like this is coming" payoff) convert.

A healthy week has all three. All CTR-bait grows shallow; all deep tutorials grow
slow.
