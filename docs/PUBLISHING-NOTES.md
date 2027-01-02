# Publishing notes for Mind the Train and KakiLima

Updated 2 January 2027 · Working proposal for review · Owner decision pending

## Recommendation (proposal)

**Keep two sites and run one story queue.** Mind the Train covers the trip by train. KakiLima covers the street before and after it. A story lives on one site and the other links to it. The trade-off: each site will look quieter than one big publication would, and one person still writes everything, so one good story every two weeks is a safer promise than a news feed. Look at merging again only if the same readers turn out to use both.

| | Next improvement | Effort | Owner | How to check it |
| --- | --- | --- | --- | --- |
| 1 | **Getting home from Gombak, on both sites.** Ride ME37 once, time the walk and the bus, and write down what it cost. Update [the story](../blog/last-train.html), and give the walk its own KakiLima page. | One evening and a day of writing | Alif rides, builder updates | Every time and price has a photo or an official page. Rapid KL has been asked about late trains. |
| 2 | **Keep the atlas true.** Check the KTMB, ECRL and Rapid KL timetables on the first of each month, and rebuild. | 1 to 2 hours a month | Builder | Ten random departures match the operators' tables. The date in "About this map" is current. |
| 3 | **Count readers before selling anything.** Add a simple, cookie-free visit counter, then look at the numbers after eight weeks. | Half a day | Alif picks the tool, builder adds it | You can say how many people open the atlas and which story they came from. |

After those eight weeks, commissioned maps look like the best first income to try, because the atlas already shows the work. Ads need far more visitors. Anything paid for gets a clear label, and nobody pays to change a route, a fact or a story.

## Request for the next agent

Read this note, check both repositories and the current deployments, then update the note in place. Identify what is already working, what is missing and what one person can realistically maintain. Recommend one publishing model and explain its main trade-off. Return three prioritised improvements with effort, owner and a way to verify each. Record your findings in the review log below. Keep unconfirmed choices marked as proposals.

## What Alif is considering

- **Mind the Train** could focus on trains, railway development, the interactive Atlas, Malaysian journey guides, Alif’s ideas and contributions from friends and readers. Keep community ideas separate from government plans and passenger services.
- **KakiLima** could become the blog for safer streets, walking, cycling, accessible design, buses and getting to and from stations. Retain its existing visual projects.
- **Open question** — Would one wider Malaysian transport publication be easier to maintain than two editorial calendars? Compare reader overlap, workload, discoverability and brand clarity before deciding.
- **Longer-term goal** — Make useful transport coverage sustainable, potentially through ads, disclosed sponsorships, partnerships or commissioned maps. No revenue target or advertising launch has been agreed.

## Suggested pilot

Use one shared story queue for both sites for four weeks. Give each story one primary home. Link from the other site when it adds something useful. Keep one original article URL for sharing and corrections.

| Story | Proposed home | Related work |
| --- | --- | --- |
| What do ECRL, ETS, KTM, LRT and MRT mean? | Mind the Train | Check the [explainer](../blog/train-names.html) against operator sources and prepare a carousel brief. |
| Can a family get home after a late ECRL arrival? | KakiLima | Start with [Leaving the Nest’s experience](../blog/last-train.html). Verify the actual transfer options, walking route, last departures and cost on a stated date. Link from the Atlas. |
| Could Ipoh connect to Cameron Highlands by rail? | Mind the Train | Credit [the reader suggestion](../blog.html#cameron-highlands). Separate a proposed coach trial from any evidence of a rail project. |

Review time spent per story, reader questions, repeat visits and clicks through to the Atlas or project pages. Where analytics are unavailable, mark the metric unknown. Decide whether to expand into wider transport news after the pilot.

## Repeatable publishing workflow

1. **Pitch.** Record the reader’s question, proposed site, contributor credit, source URL or timestamp, owner and status. Ask friends how they want to be credited before publishing personal material.
2. **Verify.** Check operator timetables, project notices and primary documents. Record publication, retrieval and effective dates separately. Distinguish confirmed facts, passenger experiences, proposals and simulations. A continuous route on a map does not guarantee a direct train.
3. **Draft.** Lead with the practical consequence for the reader. Add an original visual or reuse a project asset with permission. Link to the relevant station or project, and include sources, an as-of date and a correction route.
4. **Review.** Have a second reader check claims, attribution, mobile layout, accessibility, links and the matching map. Confirm that the public link works signed out. Keep preview and production URLs separate.
5. **Repurpose.** Alif wants Instagram coverage for every project. Start with one focused carousel per story, then a Reel or Atlas update when useful. Follow the [shared Instagram guide](https://github.com/7YMERA/skills/blob/main/agent-skills/techniques/instagram-posts-guideline/SKILL.md) and [KakiLima rules](https://github.com/7YMERA/kakilima-my/blob/main/docs/instagram/GUIDELINES.md). Keep the source, visit and project closing slides, caption, credits and alt text together.
6. **Maintain.** Record the published URL, social links and next review date. When a service changes, update the article and map together, add a dated correction and check old social links.

Suggested queue fields — story, owner, primary site, stage, evidence, effective date, article URL, Atlas link, Instagram assets, reviewer, next check. Use a simple Markdown table until there is a clear need for a CMS.

## Domains and a stable public link

Alif wants a memorable link for friends, social profiles and printed material. The name and domain structure are undecided. Keep current hosting in place during review.

| Option | Benefit | Trade-off |
| --- | --- | --- |
| Separate domains for Mind the Train and KakiLima | Each identity stands alone | Two renewals and separate link maintenance |
| One umbrella domain with two subdomains | One registration and distinct sites | Both projects depend on the umbrella name |
| One portal with separate paths | Shared navigation and search | More integration work and a shared identity |

Next agent: check the existing production aliases, then shortlist names only after comparing the three options. Check availability on the day of review, first-year and renewal cost in MYR, eligibility, spelling, handle consistency and possible brand conflicts. Report when and where each check was made. No name has been reserved.

After Alif chooses, plan HTTPS, redirects that preserve paths and query strings, canonical URLs, sitemap, social previews, QR codes and link checks. Test the Atlas deep links and existing KakiLima posts. Leave registration, DNS changes, publishing and ad activation for a separate owner decision.

## Review log

| Date | Reviewer | Verified | Recommendation / pending decision |
| --- | --- | --- | --- |
| 1 Jan 2027 | Initial handoff | Atlas, explainer and community list are on the [Atlas PR](https://github.com/7YMERA/mindthetrain-my/pull/1). | Review the split and pilot. Domain and monetisation remain open. |
| 2 Jan 2027 | Builder | Atlas rebuilt on KTMB's January timetables and checked against the PDFs. Three stories published with sources. Live Mind the Train deployment checked. KakiLima's code was read but its deployment wasn't reviewed in depth. | Two sites, one queue, as above. Domain and monetisation are still Alif's call. |
