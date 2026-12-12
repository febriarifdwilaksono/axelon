<!-- Sumber: https://github.com/vyralcontent/content-skills/tree/main/skills/viral-tiktok-content/references · Lisensi MIT · disalin apa adanya, digabung -->


<!-- references/algorithm.md -->

# The TikTok algorithm

The For You Page is an interest graph, not a social graph. TikTok recommends
videos to a user based on a personalized prediction score, and the highest-
scoring videos surface on that user's feed. Follower count and past hits are
not direct ranking inputs. Every upload is re-tested on its own metadata,
sound, and early signals.

That single fact is why TikTok is harder to game than Instagram or YouTube,
and also why brand-new accounts can outperform established ones on the right
post. Plan content for the algorithm, not the audience you already have.

## The three named ranking categories

TikTok's own documentation groups the signals into three buckets. Optimize
across all three, not just the first.

1. **User interactions.** Likes, shares, comments, follows, completion,
   rewatches, saves, content the viewer creates. This is where retention and
   share-driven signals live, and the heaviest weights sit here.
2. **Video information.** Captions (first 100–150 characters do the heaviest
   lifting), sounds, hashtags, on-screen text, transcripts. This is how the
   algorithm understands what the video is about and who to test it on.
3. **Device and account settings.** Language, country, device type. Mostly
   used to filter the pool of candidate viewers, not to rank within it.

The implication for writing: every hook and every caption is doing double
duty. It has to grab a human in the first second, and it has to tell the
algorithm what kind of viewer to seed the video against.

## Test-then-expand distribution

New uploads do not get pushed to everyone at once. The pattern looks like
this:

1. **Seed cohort.** A small initial pool of viewers whose interests align
   with the video's metadata, sound, and early signals.
2. **Read the signals.** Completion rate, rewatches, saves, shares, comments,
   and follow-through (does the viewer click into the profile?) all feed the
   prediction score.
3. **Expand or park.** Strong signals push the video to progressively larger
   lookalike clusters. Weak signals park it.

TikTok has not published the exact seed sizes or the expansion thresholds.
The staircase shape is real, the specific numbers floating around in creator
guides are third-party estimates. Treat them as directional.

## Follower-first seeding

The seeding pool tends to include the creator's existing followers first
before pushing to lookalikes. This raises the bar on first-day engagement
velocity from people who already opted in: if your followers do not complete,
share, or save the video, the algorithm has fewer reasons to expand.

Practical consequence: a feed that trained itself on one kind of content
(say, GRWM clips) can quietly punish a creator who pivots format, because
the existing followers are not the right seed audience for the new thing.
If you change format, expect a few rough uploads while the algorithm reseeds.

## Stale uploads can re-enter testing

A dormant video can be re-tested months after upload if it picks up new
shares, related searches, or off-platform attention. Two consequences:

- **Do not delete underperformers.** A weak first-day video can light up
  later. Deleting forfeits that optionality.
- **A single share spike can revive a back-catalog video.** Worth pinning
  evergreen pieces and pushing them again on owned channels.

This delayed-virality mechanic is observed consistently across creator
analyses. TikTok has not published a name for it.

## What the algorithm rewards in practice

The signals that consistently correlate with expanded distribution:

- **Completion and watch time** outweigh likes. See `retention-math.md` for
  the benchmarks by length.
- **Saves and shares** outweigh likes too. Saves read as "future intent"
  (the viewer expects to need this again). Shares read as social proof and
  expand reach off-platform.
- **Rewatches and loops** are read as a direct quality signal. Designing
  the final frame to feel like the start of the video drives this.
- **Comments that drive replies** beat comments that sit alone. A thread
  reads as conversation; a list of one-liners does not.
- **Follow-through to profile** tells the algorithm the video bonded the
  viewer to the creator, not just the topic.

## What it does not reward (despite what people assume)

- **Like counts** in isolation. Likes are cheap and shallow.
- **Watch-time gimmicks** that pad seconds without earning them. Padding
  hurts completion rate, which matters more than raw seconds.
- **Hashtag stuffing.** 20+ broad hashtags is dead practice; 3–5 specific
  ones beats it. See `anti-patterns.md`.
- **Posting frequency for its own sake.** Repetitive low-effort posting is
  actively enforced against under "non-engaging content publishing" rules.

## The forked US algorithm

US TikTok now runs on retrained recommendation infrastructure under the US
entity, separate from the global model. The practical effect for creators:
global trends can surface more slowly in the US, domestic content can ride
faster, and cross-platform diversification (Reels, Shorts, owned channels)
is the standard hedge. Build for TikTok, but do not depend on it alone.

See also: `retention-math.md` for the completion benchmarks, `sounds.md`
for the metadata signal hidden in audio choice, `anti-patterns.md` for the
things that quietly demote.


<!-- references/anti-patterns.md -->

# Anti-patterns

These are the things TikTok quietly punishes. None of them get a clear
"your video was demoted" notice; they just stall in the seed cohort and
never expand. Strip every one of them before publishing.

## TikTok watermark on Reels or Shorts

Cross-posting from TikTok with the watermark still on the clip is
explicitly demoted on both Reels and Shorts, with observed reach
reductions up to ~40% on both platforms. Both Instagram and YouTube run
watermark detection.

Fix: strip the watermark before cross-posting (use a clean export from
your editor or a watermark remover), or better, re-export the source
natively for each platform with appropriate aspect ratio and audio.

The right answer for serious multi-platform creators is usually to keep
one source project file and export three versions, not to cross-post the
TikTok with the watermark baked in.

## Generic "follow for more" / "like and share" CTAs

Pattern-matched as engagement bait under TikTok's Integrity and
Authenticity policy. Suppresses distribution. The platform also enforces
against "repetitive non-engaging content publishing."

Why generic CTAs fail:

- The algorithm reads them as soliciting fake signals, not earning real
  ones.
- Viewers tune them out, so the comments fill with nothing useful, which
  hurts the conversation signal.
- They take up the most valuable real estate (the final 2–3 seconds)
  with content that does not drive the metrics the algorithm weights.

What works instead, because it drives metrics the algorithm reads:

- **"Save this for next time you …"** Triggers the save signal.
- **"Send to a friend who …"** Triggers the share signal.
- **"Comment X if you want the rest."** Triggers comment-reply threads
  and gives you content for follow-up posts.
- **No CTA at all.** Loop the final frame and let the rewatch carry it.

## Low-effort AI content

The AI label itself is not penalized. The algorithm does not systematically
demote disclosed AI content. What gets enforced:

- **Unlabeled synthetic media showing realistic people, places, or events.**
  Required disclosure. Tens of thousands of videos removed, accounts banned.
- **Repetitive low-effort AI content.** Mass-produced variant content that
  reads as filler. Enforcement tightened under updated Community Guidelines.

If you use AI in a video that shows a realistic person, place, or event,
toggle the AI-generated disclosure in the upload flow. Embedded C2PA
metadata from DALL-E or Midjourney triggers auto-labels too; assume the
label will appear and post accordingly.

The label is not the problem. Slop is the problem.

## Hashtag stuffing

The "20 broad hashtags" approach is dead. Current guidance from accounts
tracking actual reach data:

- **3–5 highly relevant hashtags**, mixing one broader and a few specific.
- **Captions, on-screen text, and transcripts are the real search surface.**
  TikTok indexes spoken audio and on-screen text more aggressively than
  generic hashtags.
- **Avoid #fyp, #foryou, #viral as the strategy.** They do not target a
  cohort and they signal "I am trying to manipulate distribution."

A specific niche tag (e.g. `#minimalistskincare`) tells the algorithm
who to seed against. A broad tag (`#beauty`) tells it almost nothing.

## Delayed-hook intros

The single biggest hook killer.

- **Logo or intro animation in frame 1.** Burns 1–2 seconds.
- **"Hey guys, welcome back to my channel."** Channel-format signal that
  the FYP does not reward. Loses the second-3 cliff.
- **"Today I'm going to talk about why X matters."** A setup sentence
  that is not the hook.
- **A musical sting before the first spoken line.** Silent dead air feels
  broken to a viewer mid-scroll.

Fix: open on the payoff or the stake. Cut everything before the first
interesting word.

## Business account for a creator who wants trending sounds

Locks you out of the licensed music library (you only get the Commercial
Music Library, which lags real trends by days or weeks) and out of
Creator Rewards monetization.

If you have commercial intent but want reach from trending audio, use a
Creator account. Switch in Settings → Account. You do not lose followers
or analytics.

## Deleting low-performing videos

TikTok can re-test stale uploads if external interest reignites. Deleting
forfeits that delayed-virality optionality.

Fix: archive instead of delete. If a video is genuinely embarrassing,
archive it; the analytics stay, the URL goes private. If it just
underperformed, leave it up.

## Engagement-baiting comments from the same account

Reply-from-the-creator threads work when the replies add information,
clarify, or extend the conversation. They fail when:

- **The creator drops 10 one-word replies** for the comment count.
- **The replies are obvious bot patterns** (same phrasing on every video).
- **Pinned comments asking for engagement** ("comment if you want part 2"
  on every post).

Reply to the comments that move the thread. Pin the one comment that
adds the most context.

## Pad-stretching to 60 seconds for Creator Rewards

Cuts longer than the substance warrants underperform on completion rate.
A 60-second cut that needs to be 35 seconds loses on the ~50% completion
gate, and the Creator Rewards payout depends on the video performing,
not just clearing the length minimum.

If the story is 30 seconds, post the 30-second cut for reach. Do not
stretch.

## Cross-posting without re-shooting the hook

Reels and Shorts hooks are not interchangeable with TikTok hooks. Reels
viewers often watch muted (on-screen text carries the hook). Shorts
viewers come from YouTube search behavior (longer hook arc is tolerated).

Fix: when cross-posting, re-export with platform-appropriate hook
emphasis. At minimum, change the on-screen text overlay for muted
viewers on Reels.

See also: `algorithm.md` for the ranking signals these patterns hurt,
`sounds.md` for the Creator vs Business account decision,
`retention-math.md` for why hook-delay blows the 3-second cliff.


<!-- references/native-features.md -->

# Native features

TikTok rewards content that uses its own features. Duets, stitches,
shoppable links, LIVE highlights, and the Symphony AI suite all sit
behind native UI that signals to the algorithm "this is a TikTok-shaped
video, not a cross-post." Use them when they earn their place, skip when
they do not.

## Duets

A duet pairs your video side-by-side with another creator's. The duet
shows up on the original video's page too, which gives you a discovery
channel into someone else's audience.

When duets help reach:

- **Reacting to a video with a strong reach trajectory.** You inherit
  some of its momentum, especially in the first 24 hours after the
  original posts.
- **Adding context, expertise, or a contrarian take.** A reaction that
  says something new beats a silent watch-along.
- **Niche-aligned content.** The original's audience overlaps yours, so
  the seed cohort the duet gets tested against is already warm.

When duets fail:

- **Reacting to a viral video outside your niche** for borrowed reach.
  The algorithm reads the misalignment and the seed cohort underperforms.
- **Silent reactions.** Add a line, an expression, a piece of context.
  A mute face on the right side of the screen rarely holds the cliff.
- **Reacting to a video without permission settings.** Some creators
  disable duets; check before you plan around it.

## Stitches

A stitch lets you clip 1–5 seconds of another creator's video and append
your own. The mechanic is more flexible than duets because the source
clip plays first and primes the viewer for your response.

Stitch shapes that work:

- **"You asked, I answered."** Clip a question from a comment-reply
  video, then deliver the answer.
- **"Here is what they got wrong."** Clip a claim, then disprove it
  with evidence. Drives saves and comments.
- **"And then this happened."** Clip a setup, then deliver an unexpected
  payoff.

Treat the clipped section as your hook. The viewer's second-3 cliff fires
on the source clip, not on your part. Pick a tight 2–3 second source
section that lands a clear question, claim, or cliffhanger.

## Shoppable video

Shoppable video adds product cards directly inside the post. Tap routes
to the product page in TikTok Shop or the creator's affiliate link.
Available to creators in the Affiliate program and to TikTok Shop sellers.

What works on shoppable video:

- **Problem-first framing.** Hook on the problem, product appears as the
  solution. See `shop-and-monetization.md`.
- **Product in frame by second 6.** TikTok's own ads playbook puts the
  product on screen inside the first six seconds for the strongest
  brand-affinity lift.
- **Real-use demo.** Watch the product solve the problem. Not a static
  product shot.
- **Soft close.** The link is the close. The verbal CTA can be light
  ("link's in the cart") because the visual UI is doing the work.

What fails:

- **Direct-response without trust.** A shoppable video that opens with
  "buy this" performs worse than the same product wrapped in a problem
  story. The surface reads ad-shaped and the swipe-away fires early.
- **Cross-posted shoppable content from a deck.** Polished ad creative
  rarely lands. Native-feeling, slightly raw beats high-production for
  shoppable.

## LIVE shopping and LIVE highlights

LIVE shopping is a separate format with its own mechanics, but the
relevant feature for short-form creators is **LIVE highlights**: TikTok
auto-clips compelling LIVE moments into shoppable videos that can run
on FYP after the stream ends.

Practical use:

- **Treat the LIVE itself as raw material.** Run a 30–60 minute LIVE
  with clear demo segments, knowing the highlights will become posts.
- **Mark the demo moments deliberately.** A clean product-in-frame
  segment with a strong line is the auto-highlight candidate.
- **Check Seller Center after the stream** for what got auto-clipped
  and post-edit if needed.

## Symphony AI tools

TikTok's Symphony AI suite covers Image-to-Video, Text-to-Video, Showcase
Products, AI Dubbing, and Digital Avatars. Available to advertisers and
to individual creators through the Symphony Creative Studio.

When to use Symphony:

- **AI Dubbing for cross-language reach.** Original English audio dubbed
  to other languages widens the seed cohort without re-shooting.
- **Image-to-Video for product B-roll.** Quick variants of product shots
  for the demo middle of a script, when you do not have time to film
  every angle.
- **Showcase Products for catalog-driven content.** Useful for TikTok
  Shop sellers with many SKUs who need fast variant content.

When to skip:

- **Realistic AI-generated people, places, or events.** Triggers the AI
  disclosure requirement and reads as low-effort to many viewers. See
  `anti-patterns.md`.
- **AI-generated hooks.** The hook is the most viewer-sensitive part of
  the video; AI voice or AI face in the first three seconds tends to
  collapse the second-3 hold.
- **Replacing the creator's face entirely.** The format-IP that drives
  parasocial bond depends on a real human in frame. Avatar-only formats
  rarely break out.

Disclosed AI content is not systematically demoted by the algorithm. The
underperformance comes from creative quality and viewer behavior, not
the label itself.

## Captions, on-screen text, hashtags

These are not features in the duet/stitch sense, but they are the metadata
surface the algorithm reads most directly.

- **First sentence of the caption** does the heaviest lifting for both
  algorithmic indexing and the user's "read more" decision. Captions can
  run up to ~4,000 characters; only the first ~100–150 show above the
  fold. Front-load.
- **On-screen text** is indexed and searchable. Use it to restate the
  hook in 3–5 words and to mark key beats. Reinforce the audio, do not
  duplicate every word.
- **Hashtags** are 3–5 specific tags, not 20 broad ones. See
  `anti-patterns.md`.

See also: `sounds.md` for the audio side of native, `anti-patterns.md`
for what to avoid, `shop-and-monetization.md` for the shoppable workflow.


<!-- references/retention-math.md -->

# Retention math by length

On TikTok, completion rate is the gate. Watch time and completion outweigh
likes. If the video does not clear the completion bar for its length tier,
distribution stalls regardless of how good the comments look. Pick a length
on purpose, then build to its math.

## Working benchmarks by length

These are working thresholds observed across multiple creator and platform
analyses. TikTok has not published an official "viral threshold." Treat
these as the bar, not a guarantee.

| Length     | Target completion | What it implies |
|------------|-------------------|-----------------|
| Under 15s  | >100%             | The video has to loop. Viewers replay before swiping. |
| 15–30s     | ~70%              | Most viewers watch to the end. The classic sweet spot. |
| 30–60s     | ~50%              | Half your seed cohort completes. Needs at least one mid-video re-hook. |
| 60s+       | ~40%              | Two retention resets and a payoff stack. Required for Creator Rewards. |

Below the gate for your tier, the algorithm tends to stop pushing. Above it,
you earn the next expansion.

## The 3-second cliff

The first three seconds decide whether anything else matters. Industry
analyses report:

- Videos holding 85%+ through second 3 tend to pull several times the total
  views of videos under 60%.
- Videos in the 70–85% band still pull roughly double.
- Videos under 60% rarely break out of the seed cohort.

Treat the multipliers as directional, not as TikTok-published metrics. The
mechanism is real: the algorithm reads the second-3 drop as the cleanest
signal that the hook landed.

Three things blow the cliff:

1. **A logo or intro animation in the opening frame.** Burns 1–2 seconds
   before the actual hook.
2. **"Hey guys, welcome back."** Adds nothing, signals creator-channel
   format on a platform that does not reward it.
3. **A setup sentence before the payoff.** "Today I'm going to talk about
   why coffee matters" loses to "Your coffee tastes worse because of this
   $400 thing."

See `tiktok-hooks.md` for the archetypes that survive the cliff.

## Loops and the under-15s tier

A video shorter than 15 seconds rarely "completes" in the way longer videos
do. To clear the bar, it has to loop. That means:

- The final frame should feel like the start. Same energy, same visual, or
  a line that resolves into the opening line.
- The audio should land cleanly at the loop point, not mid-syllable.
- Content density has to be high enough that the viewer is willing to
  rewatch to catch what they missed the first time.

Looped-end-to-beginning videos tend to average 15–30% higher completion
than non-looping equivalents of the same length.

## Rewatches and the save signal

A 20–30% rewatch rate on short clips reads as a strong quality signal.
Saves read as future intent ("I will need this later") and are weighted
especially heavily for educational and utility content. Both compound:
saves drive rewatches when the viewer comes back, and rewatches drive the
completion math the algorithm reads first.

Practical levers:

- **Build for "send this to a friend" or "save this for later."** A list of
  three things beats a single tip for both metrics.
- **Front-load value.** Survive the steep early drop-off by putting your
  second-strongest moment in seconds 3–8.
- **Tease the payoff in the hook.** A viewer who knows a payoff is coming
  is willing to sit through the middle.

## The short-for-reach vs 60s-for-pay trade-off

This is a real strategic choice, not a style preference.

- **21–34s clips** still produce the highest raw completion rates. Roughly
  62% completion on average in creator analyses, vs ~48% for 60s+. This is
  the tier for cold reach and follower growth.
- **60s+ clips** are the only tier eligible for Creator Rewards monetization.
  The math is harder (you need ~40% completion on a longer runway), but
  paid views land here.

The serious-account answer is usually: build the format short for reach,
then produce a longer cut of the strongest hits for monetization. Do not
publish the same clip in both lengths inside a few days.

## Diagnosing a draft against the math

When a user hands you a script or a posted video that underperformed:

1. **Time it out loud.** Length tier sets the bar. A 47-second cut needs
   ~50% completion, which means at least one re-hook around second 25.
2. **Find the second-3 cliff.** Read the first three seconds out loud.
   Does the hook land before second 2? If not, that is the failure mode.
3. **Find the sag.** Mark the point in the script where the energy
   plateaus. That is where the watcher swipes. Insert a re-hook line
   ("but here is the part nobody expects") and a visual reset.
4. **Check the loop or the payoff.** Under 15s, the final frame must loop.
   Over 30s, the payoff must be visible (a result, a number, a reveal),
   not just stated.

See also: `tiktok-hooks.md` for hook archetypes that hit the cliff,
`script-structure.md` for the loop and re-hook patterns by length.


<!-- references/script-structure.md -->

# Script structure by length

Every TikTok script is a chain: each beat has to earn the next second. The
spine is the same across lengths (hook, escalation, payoff, optional CTA),
but the shape changes by tier. Pick the length on purpose, then build to
its math.

For the completion targets per tier, see `retention-math.md`. For hook
archetypes, see `tiktok-hooks.md`.

## The spine

`Hook → Escalation → Payoff → (loop or CTA)`

- **Hook (0–3s):** open a loop, state a stake, or land a visual that stops
  the scroll. Anchor in `tiktok-hooks.md`.
- **Escalation:** raise tension, add specificity, advance the story.
  Connect beats with "but" or "therefore," not "and then." If two beats
  are joined by "and then," the second one probably is not earning its
  place.
- **Payoff:** deliver the hook's promise, visibly. Show the result, not
  just say it.
- **Loop or CTA:** either land the final frame so it reads as the start
  (drives rewatches) or land one specific ask ("save this for next time").
  Not both.

## 21–34 second shape (the sweet spot)

This is the default for cold reach and follower growth. Target completion
is ~70%. One re-hook is enough; the runway is short.

```
0–3s     HOOK              Lead with payoff or stake. Visual + spoken line.
3–8s     ESCALATION 1      Add specificity. The number, the named thing.
8–18s    ESCALATION 2      Raise the stakes or reveal context.
                           Insert one re-hook around second 12 if energy plateaus.
18–28s   PAYOFF            Show the result. Visible, concrete.
28–34s   LOOP / CTA        Final frame loops to the opening, or one clear ask.
```

Cut shot or angle every 2–3 seconds. No dead air at the start or end.

## 60-second shape (Creator Rewards eligible)

Target completion drops to ~50%, the runway is twice as long, and the
algorithm reads two retention resets as the difference between "people
finished it" and "people bailed at second 35."

```
0–3s     HOOK              Same rules as the short shape. No softening.
3–10s    PROMISE STACK     Tease the payoff explicitly. "Here is what you'll see."
10–25s   ESCALATION 1      First substantive beat. Open the first loop.
25–28s   RE-HOOK           "But here is the part nobody expects." Visual reset.
28–45s   ESCALATION 2      Second substantive beat. Close the first loop.
45–52s   PAYOFF            Show the result. The strongest visual lives here.
52–60s   LOOP              Land the final frame so it reads as the opening.
```

If you cannot honestly fill 60 seconds with substance, do not stretch a
shorter cut. Pad-stretched videos lose on completion rate.

## 90s+ shape (two retention resets, payoff stack)

For story-driven content and deep-dive demos. Target ~40% completion.
Three retention resets, two payoff beats, a clear arc.

```
0–3s     HOOK              Promise the payoff explicitly.
3–15s    SETUP             Set the stakes. One open loop.
15–18s   RE-HOOK 1         "What happens next is why I made this video."
18–45s   ACT 1             First substantive beat. Close one loop, open a new one.
45–50s   RE-HOOK 2         Visual reset. New angle, new pace.
50–75s   ACT 2             Second substantive beat. Build to the payoff.
75–85s   PAYOFF 1          Show the first result.
85–95s   PAYOFF 2          Show the second result, or the implication.
95s+     LOOP / CTA        Loop the final frame or land one specific ask.
```

Long-form on TikTok lives or dies on the re-hooks. Two of them, minimum.

## Pacing across all lengths

- **Cut every 2–3 seconds.** Shot, angle, framing, or on-screen text. The
  eye should never settle into "I have seen enough."
- **Front-load value.** Survive the steep early drop-off by putting your
  second-strongest moment near the top. Save the strongest for the payoff.
- **Pattern reset mid-video.** Switch audio genre or cut tempo to reset
  attention. Particularly effective at the 25–30% mark of any length.
- **No dead air at start or end.** Tighten to the bone. The first and last
  lines are usually the most over-written; cut them last.

## Loop techniques

The cheapest way to drive rewatches:

- **Final frame matches the opening visual.** Same angle, same prop in
  frame, same lighting.
- **Final line resolves into the opening line.** "And that is why I
  said…" cuts to the opening line.
- **Question loops to answer.** The hook asks; the final frame shows the
  setup that produces the answer, prompting a rewatch to catch the middle.

A clean loop drives completion above 100% on sub-15s clips, which is the
only way to clear that tier's gate.

## Save-bait patterns

If saves are the goal (most product, educational, or utility content):

- **List of 3 or 5.** Containers the viewer can come back to.
- **"Send this to a friend who…"** Specific viewer call-out.
- **"Save this for next time you…"** Future-intent framing.
- **Concrete payoff visible at end.** The viewer needs the result in frame
  to know what they are saving for.

## Dual narrative

Run two stories at once: voiceover says one thing, visuals show a
different but complementary thing. Eyes and ears each get fed, attention
deepens. Keep the two complementary, never contradictory.

Example: voiceover narrates the lesson, visuals show the demo. Or the
voiceover tells the story, the on-screen text lists the key facts.

## Critique mode (improving a draft)

When the user hands you a script to improve:

1. **Time it out loud.** Length tier sets the bar. Mark the second the
   hook lands and the second the payoff arrives.
2. **Find the second-3 cliff.** Read the first three seconds. Does the
   hook deliver, or is there setup?
3. **Find the sag.** Mark the exact line where the energy plateaus. That
   is where the re-hook goes.
4. **Check the loop or payoff.** Sub-15s, does the final frame loop?
   Over 30s, is the result visible, not just stated?
5. **Quote the weak lines.** Do not say "tighten the intro." Say "cut
   lines 1–2, open on line 3, it is your real hook."

See also: `retention-math.md` for the completion targets, `tiktok-hooks.md`
for the opener, `native-features.md` for shoppable and stitch shapes.


<!-- references/shop-and-monetization.md -->

# Shop and monetization

TikTok pays creators through two mostly-separate systems: the Creator
Rewards Program (for organic video reach) and TikTok Shop (for product
sales via affiliate or direct seller relationships). The mechanics, the
content shapes, and the math are different. Pick the one that fits the
goal, then build content to its rules.

## Creator Rewards Program

The successor to the Creator Fund. Pays per qualifying view on videos
that meet the eligibility criteria.

Eligibility (all required):

- **10,000 followers minimum.**
- **100,000 qualifying views in the trailing 30 days.**
- **18 or older.**
- **Account based in US, UK, Germany, France, Japan, or Brazil.**
- **Creator account** (Business accounts are not eligible).
- **Videos over 60 seconds.** Sub-60s clips do not earn under Creator
  Rewards.

The "60 seconds" rule is the binding constraint. A 35-second cut that
ranks brilliantly for reach earns zero from Creator Rewards. If
monetization is the goal, write to the 60s+ shape (see
`script-structure.md`).

RPM (revenue per 1,000 qualifying views) typically lands around
$0.20–$1.00 for standard content, $1–$6+ for finance, tech, and
education niches in US and Western European markets. Creator Rewards
pays multiple times what the legacy Creator Fund paid for equivalent
performance, but the gate (eligibility and 60s+ length) is harder to
clear.

## TikTok Shop

The product-sales surface. The biggest monetization story on the
platform by gross merchandise value. Two paths:

1. **TikTok Shop seller.** You run the storefront, list products,
   handle fulfillment. Direct sales through shoppable video, LIVE
   shopping, and the Shop tab.
2. **TikTok Shop affiliate.** You promote other sellers' products and
   earn commission on the sales you drive. The affiliate channel drives
   roughly 42% of US TikTok Shop GMV; creator-led selling is the
   dominant motion, not brand-direct advertising.

Commission ranges:

| Category    | Typical commission |
|-------------|--------------------|
| Electronics | ~5% |
| Home goods  | ~8–12% |
| Average US  | ~13% |
| Beauty      | ~15–30% |

The average rate is roughly 13% in the US. Beauty pays the highest;
electronics pays the lowest. Pick affiliate products with commission
that matches the work required to demo them well.

## Problem-first content

TikTok's own ads playbook frames the shoppable content shape as
hook → body → close. The hook has to land within six seconds, and ads
that show the product on screen drive roughly 65% higher brand affinity
than those that do not.

The shape that converts:

1. **Hook on the problem, not the product.** "My skin used to peel
   every time I exfoliated." Not "Check out this new serum."
2. **Product on screen by second 6.** Visible, in real use, not a
   static product shot.
3. **Demo the product solving the problem.** Watch it happen. The
   visual is the proof; the voiceover is the context.
4. **Soft close.** The link or product card is the close. The verbal
   CTA can be light because the UI is doing the work.

Direct-response without the problem framing underperforms because the
surface reads ad-shaped and the second-3 cliff fires early.

## The visibility-trust-conversion funnel

Single-video conversion is rare. The content pattern that compounds:

1. **Visibility content.** Wide-reach, problem-first, no product push.
   Builds the audience that will eventually convert.
2. **Trust content.** Founder, behind-the-scenes, demonstration of the
   product in real use (not in studio), customer voices. Builds
   credibility.
3. **Conversion content.** Shoppable video with the soft close. Lands
   harder because the viewer already trusts the source.

Direct-to-conversion without the trust layer typically converts at
1–2% of what a trust-layered funnel does. For new sellers, the trust
content has to come first.

## Shoppable video format

The native shoppable video format on TikTok adds product cards inside
the post. Available to TikTok Shop sellers and to creators in the
affiliate program.

Shape that works:

- **21–34 seconds** for cold reach with a shoppable card.
- **45–60 seconds** for trust-building demo with the card visible
  throughout.
- **Problem in the hook**, product in frame by second 6, real-use demo
  through the middle, soft close at the end.

See `assets/shop-video-template.md` for the fillable skeleton.

## LIVE shopping

A separate format with its own playbook (long-form, host-driven, real-
time Q&A). Out of scope for short-form, but two short-form-relevant
mechanics:

- **LIVE auto-highlights** clip compelling moments into shoppable videos
  that run on FYP after the stream ends. Treat the LIVE as raw material
  for short-form output.
- **Going LIVE drives short-form distribution** in the hours around the
  stream. If you post a short-form piece right before going LIVE, the
  short tends to ride some of the LIVE notification reach.

## The monetization tension

Short for reach, 60s+ for paid views.

- A 21–34s cut produces the highest raw completion rate (~62% average,
  vs ~48% for 60s+). Best for cold reach and follower growth, but earns
  nothing from Creator Rewards directly.
- A 60s+ cut earns Creator Rewards if it performs, but the completion
  math is harder (~40% gate).

For serious accounts, the working pattern is: build the format short
for reach, post the strongest hits as longer cuts for monetization, do
not publish the same content in both lengths inside a few days.

For TikTok Shop sellers, the math changes: the per-sale commission can
dwarf Creator Rewards RPM, so optimize for shoppable conversion shapes
(21–34s with a card) and let monetization come from sales, not RPM.

## Honest framing for clients and brand work

When you sell content services or brand deals on TikTok:

- **Do not promise FYP placement.** No one can. Promise the format and
  the shape; let performance speak.
- **Quote in views and saves, not just views.** Saves are the higher-
  intent signal and read better as a deliverable.
- **Set expectation that test-then-expand means slow start.** A great
  video can take 48–72 hours to break out of the seed cohort. Brands
  that read 24-hour numbers as failure tend to kill content too early.

See also: `algorithm.md` for the distribution mechanics,
`retention-math.md` for the completion gates that determine Creator
Rewards earnings, `native-features.md` for shoppable and LIVE
highlights.


<!-- references/sounds.md -->

# Sound strategy on TikTok

Sound on TikTok is a metadata signal, a discovery channel, and a retention
lever at the same time. The choice between a trending track and an original
audio is a strategic decision, not a styling preference.

## Why sound matters more on TikTok

- **Audio is searchable IP.** Tapping a sound opens a feed of every video
  using it. Original audio that catches becomes a discovery path back to
  the originator.
- **Trending sounds carry their own seed signal.** The algorithm reads
  "video uses currently-trending audio" as a hint about the cohort to
  test it against.
- **Sound-on viewing is the default.** Unlike Reels (often muted) and
  Shorts (mixed), TikTok viewers typically play with sound. The audio is
  doing real work on retention.

## Trending vs original: the working balance

For serious accounts:

- **Trending audio for cold reach.** Use it when the goal is to land on
  FYP and gain new viewers.
- **Original audio for brand recognition and reusable IP.** Use it when
  the goal is to build a signature sound viewers associate with you, or
  when the audio itself is the content (voiceover, demo sound, signature
  catchphrase).

Many successful accounts run both: trending audio on cold-reach posts,
original audio on the format pieces.

## The 48–72 hour window

Trending sounds have a narrow useful life. Creators who adopt a sound in
the first 48–72 hours of it trending tend to capture the strongest reach
lift. By the time the sound is everywhere, the boost is gone and the
algorithm starts treating it as saturated.

How to spot sounds early:

1. **TikTok Creative Center sounds page.** Filter by "Breakout" and your
   region. Breakouts are sounds whose use is accelerating, not sounds that
   are already huge.
2. **The sounds icon on FYP videos.** When you see the same sound twice in
   one scrolling session, check the sound page. If it has under ~10k uses
   and is climbing, it is inside the window.
3. **Niche-specific Discord and creator chats.** Other creators in your
   space spot sounds before the public trend boards do.

Log spotted sounds with a ride-or-skip deadline. See
`assets/sound-tracker.md`.

## Account type is a binding constraint

This catches creators out routinely. The account type you chose at signup
determines the sounds you can legally use.

- **Creator account:** full licensed music library, including the trending
  pop and viral tracks. Required for serious creators who want trending
  sounds.
- **Business account:** limited to the Commercial Music Library (~150k
  royalty-free tracks) that lags real trends by days or weeks. Also loses
  eligibility for Creator Rewards.

For any creator with commercial intent who wants trending audio, the
answer is Creator account, not Business account. The "Business" label
suggests it is the right pick for selling; in practice it locks you out
of the strongest reach lever.

You can switch from Business to Creator in Settings → Account. It does
not reset your followers or analytics.

## When to use original audio on purpose

- **Voiceover-led formats.** Storytelling, education, GRWM-with-narration.
  Original is required because you need the spoken track to sit cleanly
  in front of music.
- **Demo content with diegetic sound.** ASMR, unboxing, product use. The
  real audio is the hook.
- **Signature catchphrase or repeated line.** Building a sound viewers
  associate with you specifically (Khaby Lame's silent gesture is the
  canonical case, no audio at all became the signature).
- **Brand content where you want the audio reusable.** If you want the
  sound to spread with other creators making derivative content, original
  is the only path.

## Sound choice and the hook

- **Trending sound should match the energy of the opening visual.** A
  dramatic drop on a soft demo reads as misaligned and loses the second-3
  hold.
- **The hook line should land before the sound's beat drop.** If the
  trending sound has an obvious peak, structure the script so the payoff
  lands on or just after it.
- **Avoid muted-first openings.** TikTok often autoplays with sound; a
  silent first half-second can register as a broken upload and drive
  swipe-away.

## Sound and the cross-platform problem

Trending TikTok audio rarely transfers cleanly to Reels or Shorts. If you
are cross-posting:

- **Re-export with platform-native audio.** Cross-posted with TikTok's
  trending track baked in, the video can hit copyright friction on Reels
  and lose the algorithmic boost on Shorts.
- **Or use original audio everywhere.** Removes the cross-platform audio
  problem entirely and builds reusable brand IP. This is the path for
  serious multi-platform creators.

See also: `algorithm.md` for how sound feeds the video-information signal,
`native-features.md` for shoppable and duet sound dynamics,
`anti-patterns.md` for the watermark and account-type traps.


<!-- references/tiktok-hooks.md -->

# TikTok-shaped hooks

The hook is the first 1–3 seconds and the first line of on-screen text. On
TikTok specifically, it carries even more weight than on Reels or Shorts:
the FYP swipes fast, the seed cohort is small, and the second-3 drop is the
cleanest signal the algorithm reads. If the hook fails, nothing else in the
script matters.

The general hook archetypes in `viral-hooks` still apply. This file covers
what shifts when you write for TikTok specifically.

## What changes on TikTok

- **Sound on, often.** Unlike Reels (often watched muted), TikTok viewers
  typically play with sound. The hook works on both tracks: the visual
  carries when muted, the spoken line carries when audible.
- **No runway.** The viewer is already mid-scroll on the previous video.
  You inherit zero attention. The first frame must compete with whatever
  they just left.
- **Format reads as signal.** A "channel-style" intro (logo, "welcome
  back") signals creator-channel format, which the FYP does not prioritize.
  Lead with the content, not the brand.

## TikTok-shaped hook archetypes

These are the patterns that consistently survive the 3-second cliff in
retention analyses. Use a mix when generating a set of 6–10 hooks.

### Middle of action

Open inside the high-stakes moment, not the setup. Camera is already
pouring, applying, lifting, talking to the person, walking out. The viewer
walks in mid-scene and has to stay to figure out what is happening.

Example shape: *"Day 47 of using this $39 thing instead of my $400 setup."*

Works because: the visual is already moving, the line implies a backstory
the viewer wants resolved, and there is no warm-up to swipe through.

### Pattern interrupt / contrarian claim

State something that contradicts what the viewer assumes. Curiosity-gap
hooks measure substantially higher 3-second hold than descriptive hooks.

Example shape: *"Expensive coffee gear is why your coffee tastes worse."*

Works because: the claim creates an open loop the viewer needs closed.
Must be defensible in the payoff, or the save rate craters and the comments
turn.

### Confession framing

Position the video as a secret, an insider take, or something you are
"not supposed to" say. Drives the "I have to hear this" decision before
the algorithm reads the swipe-away.

Example shape: *"I work in coffee. I'm not supposed to like this. I use
it every day."*

Works because: confession reads as social risk taken by the creator, which
the viewer subconsciously reads as honesty.

### Withhold / product-tease

Show the result or effect; hold back the product or method. This is the
dominant save-driving mechanic on TikTok for product content.

Example shape: *"I'm not going to say the brand, but my skin in 4 weeks."*

Works because: viewers stay to find out what it is, and the comments fill
with "what is it?" which feeds the conversation signal. Do not withhold so
long it reads as bait.

### Visual + verbal compound

Striking visual paired with a strong line in the first ~2 seconds. The
visual carries the muted viewers, the line carries the sound-on viewers.

Example shape: slow pour, ice cracking, on-screen text *"the $39 coffee
maker that quietly replaced my whole shelf."*

Works because: it stops both kinds of scroll at once. Particularly strong
for demo and unboxing content.

### Sensory anchor

ASMR, unboxing, unusual texture, novel product or scene in frame. Stops
the scroll via novelty rather than language.

Example shape: hands cracking the foil seal on a product, a satisfying
texture, an unexpected object close-up.

Works because: novelty signal is processed pre-cognitively. The viewer
pauses before they decide to.

### In media res result

Start on the result, then back-fill the story. Strong for before/after,
transformations, and demos.

Example shape: split-screen of "before" already on the right, on-screen
text *"how this $12 thing saved my hair."*

Works because: the payoff is visible immediately, so the curiosity is
"how did this happen" rather than "why should I care."

## Anti-patterns that blow the 3-second cliff

- **Logo or intro animation in frame 1.** Burns 1–2 seconds and signals
  channel-format.
- **"Hey guys, welcome back."** Adds nothing, narrows the audience to
  existing fans on a platform that does not reward fan-channel format.
- **Setup sentence before the payoff.** "Today I'm going to talk about why
  X matters" loses to the actual interesting line.
- **Brand-first.** "Check out our new product" leads with the thing the
  viewer cares least about. Lead with the viewer's outcome.
- **Vague benefit.** "Level up your routine" has no concrete noun, no
  number, no stake. Replace with the specific thing.
- **Cleverness that needs explaining.** A pun the viewer has to decode
  loses to a flat sentence they understand instantly.

## Generating a strong set

When the user asks for TikTok hooks:

- Produce **6–10 across different archetypes**, not 6 rewordings of one.
- **Label each by archetype** so the user learns the pattern.
- **Lead with the payoff or the stake.** Never setup, never brand.
- **Make the first line concrete.** A number, a named thing, a stakes word.
- **Say it out loud.** If the hook takes longer than ~2 seconds to deliver,
  cut it down.
- **Pair the hook with on-screen text.** 3–5 word bold text, paired with
  rapid motion in the opening shot.

See also: `script-structure.md` for what to put after the hook,
`retention-math.md` for the 3-second cliff math, `anti-patterns.md` for
the patterns TikTok actively demotes.
