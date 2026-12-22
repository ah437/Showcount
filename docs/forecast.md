[Docs](README.md) / **Forecast**

# How two numbers become an order

1. **Each answer has a starting chance.** A yes is 63% at a small event and 72% at one with 50 or more, both from [PheedLoop's check-in data](https://web.pheedloop.com/blog/event-data-lab-report-5). The rest are [my guesses](decisions.md).
2. **Two things move everyone at once:** how your group usually behaves, and how this one night goes. Past events shrink the first. Nothing shrinks the second, so the range never closes completely.
3. **That gives a chance for every possible turnout,** which is the chart you see.
4. **Then it tries every order size.** For each one it adds up the likely waste and the likely shortage, counts shortage as heavily as you asked, and keeps the cheapest.

If step 4 sounds familiar, it's the newsvendor problem: how many papers to buy when you can't return them. With the slider at 3, you're aiming to have enough about 75% of the time, because 3 ÷ (3 + 1) is 75%.

The code is [one file](../shared/model.ts). It runs in the browser while you drag the slider, and again when the order is locked.

## Does it work?

I can't say yet for real events. What I can do is invent thousands of them and see which rule does best. Run it with `npm run simulate`.

Average cost of getting it wrong, with one hungry guest counted as three wasted $6 plates:

| 2,400 invented events each | Showcount | Feed every yes | Minus 28%, plus 10% | Half the yeses | In range by event 6 |
|---|---:|---:|---:|---:|---:|
| Groups act the way I assumed | **$42** | $84 | $59 | $106 | 86% |
| Everyone's flakier | **$49** | $116 | $81 | $74 | 82% |
| Everyone's more reliable | **$37** | $54 | $48 | $155 | 85% |
| Nights are twice as unpredictable | **$64** | $86 | $67 | $118 | **63%** |

- The first row is a home game. I invented those groups using the same assumptions the forecast makes.
- The last row is the one to worry about. If nights are wilder than I think, most of the advantage goes away, and it's too sure of itself.
- Showcount ran short in 16% to 33% of these. Feeding every yes never did. If running out would be awful, move the slider.

## What it doesn't know

Rain, exams, the big game, or that your best friend is bringing six people. It also treats a number you half remember like one you counted, [which turned out to be the better choice](decisions.md).
