[Docs](README.md) / **Decisions**

# Decisions

The ones that weren't obvious, and what each one cost.

**1. Work with their RSVP tool, don't replace it.** The first version had its own invites and nothing else. Then I read the Luma and Partiful help pages and found that both export guest lists with check-ins. So an organizer with history already has everything the forecast needs. *Cost:* I depend on other people's file formats.

**2. Give an answer before asking for anything.** Quick count used to be step four of setting up an event. Now it's the front page. *Cost:* people can use it forever and never make an event. I think that's fine, because they still come back to add how many came.

**3. Let people add past events from memory.** A new group's range is so wide it's hardly useful: 11 to 44 people for 42 yeses. Two rough memories bring it down to around 14 to 37. A remembered number is fuzzier than a counted one, and right now it counts the same. *Cost:* a badly remembered event pulls the forecast the wrong way.

**4. A range, not a number.** *Cost:* some people just want to be told. They still get one clear order.

**5. Make the trade-off visible.** I could've hidden a sensible buffer. But any buffer is already an opinion about how bad running out is, so I'd rather you hold it. *Cost:* one more thing on the screen. It starts at a reasonable place, and you can ignore it.

**6. No deposits.** Paying is the best predictor of showing up [in PheedLoop's data](https://web.pheedloop.com/blog/event-data-lab-report-5). It'd work. But a free event with a deposit isn't free, and fewer no-shows was never the goal. A good order is.

**7. Throw out the first success metric.** It was "nobody hungry, and less than 20% extra". On the example it failed three events out of four that had gone exactly to plan, because an organizer who hates running out *should* have extra. Now each order is judged by the organizer's own rule, against buying for everyone who said yes.

**8. Silence builds up slowly.** At first, asking "still coming?" made the forecast crash on the spot, since nobody had answered yet. Now silence means nothing at first and more as the deadline gets close.

**9. Start with guesses, and check them in public.** I found real data for people who say yes. I didn't for maybes (30%), people who say yes twice (85%), people who go quiet (40%) or people who drop out (3%). So I picked numbers, and the Results page plots them next to what your guests really did.

**10. No AI.** I looked for a place where it'd help. Reading messy lists was the best candidate, but a few rules handle the common formats, work offline and don't send names anywhere. For the forecast itself, you should be able to follow the arithmetic. *I'd change my mind if* real pasted lists keep breaking the rules.

**11. Put a real database in the browser.** I could've kept browser data in a simpler store. But then every score would exist twice, once in SQL and once in JavaScript, and they'd drift apart. *Cost:* about 6 MB to download, the first time you open an event.
