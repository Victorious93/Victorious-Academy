---
{
  "id": 9,
  "title": "Plan subnets with VLSM and summaries",
  "level": 2,
  "visual": "04-vlsm",
  "format": "cards",
  "hook": "Allocate unequal subnets without overlap, reserve growth space, and spot a summary that covers destinations you do not own.",
  "evidence": "desk-checked",
  "references": [
    "S15",
    "S17"
  ],
  "quiz": [
    {
      "question": "Which conventional subnet fits 50 usable IPv4 addresses?",
      "options": [
        "/26",
        "/28",
        "/27"
      ],
      "answer": 0,
      "explanation": "A /26 supplies 62 conventional usable addresses; the smaller options do not fit."
    },
    {
      "question": "What is necessary for a safe VLSM plan?",
      "options": [
        "Aligned non-overlapping blocks inside the parent",
        "Only matching subnet names",
        "The same prefix length everywhere"
      ],
      "answer": 0,
      "explanation": "Boundaries, containment and overlap checks determine whether the allocation is valid."
    },
    {
      "question": "What risk can a broad route summary introduce?",
      "options": [
        "Removing all default routes",
        "Automatically encrypting traffic",
        "Attracting traffic for covered but unreachable subnets"
      ],
      "answer": 2,
      "explanation": "A summary can cover more than the reachable specifics, so its forwarding consequences must be planned."
    },
    {
      "question": "Which conventional prefix is the smallest that gives at least 100 usable addresses?",
      "options": [
        "/25",
        "/26",
        "/24"
      ],
      "answer": 0,
      "explanation": "A /25 has 128 addresses and 126 usable. A /26 has only 62 usable, so it is too small."
    },
    {
      "question": "Can 10.0.1.0/24 and 10.0.2.0/24 be summarized exactly as one /23?",
      "options": [
        "Yes: any two adjacent /24 networks form a /23",
        "No: they are adjacent but belong to different /23 blocks",
        "Yes, but only if both are private addresses"
      ],
      "answer": 1,
      "explanation": "An exact /23 must start on an even third octet, so 10.0.0.0/23 covers .0 and .1 and 10.0.2.0/23 covers .2 and .3."
    },
    {
      "question": "Which pair of subnets overlaps?",
      "options": [
        "10.8.0.0/26 and 10.8.0.64/26",
        "10.8.1.0/24 and 10.8.2.0/24",
        "10.8.0.0/26 and 10.8.0.32/27"
      ],
      "answer": 2,
      "explanation": "10.8.0.0/26 spans .0 to .63, and 10.8.0.32/27 spans .32 to .63, so the second lies inside the first."
    }
  ]
}
---

## Fit 50, 25 and 12 addresses into one /24 without overlap

**You'll learn** to allocate unequal subnet sizes without overlap, reserve growth space, and spot a summary that would advertise destinations you cannot reach.

## Try it: largest first?

::: {.vblock data-type="predict" data-id="l9-c2"}
**Predict:** In 192.168.40.0/24, groups need 50, 25 and 12 addresses, including each gateway. You allocate largest first. What does the first group get?

- 192.168.40.0/26
- 192.168.40.0/25
- 192.168.40.0/27

```json
{"answer":0,"why":"For 50 conventional usable addresses, /26 provides 62. The plan assigns .0/26, then .64/27 and .96/28, occupying .0-.63, .64-.95 and .96-.111."}
```
:::

## Match the prefix to the need

Variable Length Subnet Masking (VLSM) uses different prefix lengths for different requirements. Include gateway addresses and growth in every requirement.

| Need (usable) | Prefix | Usable provided |
|---|---|---|
| 50 | /26 | 62 |
| 25 | /27 | 30 |
| 12 | /28 | 14 |

A /29 provides only six conventional usable addresses. If requirements do not say whether the gateway and future devices count, a correct-looking plan can still be too small.

**Takeaway:** Pick the smallest prefix whose usable count meets the requirement.

## A repeatable procedure

::: {.vblock data-type="steps" data-id="l9-c4"}
1. List each group's requirement, counting the gateway, fixed devices and growth.
2. Convert each requirement to the smallest prefix that fits.
3. Sort the requirements from largest to smallest.
4. Give each one the lowest free address aligned to its own block size.
5. Confirm every block is inside the parent and no two overlap.
6. Record what is left over: that is your growth space.

```json
{"steps":[{"title":"1. List requirements","detail":"Count the gateway, fixed devices and growth for each group."},{"title":"2. Choose prefixes","detail":"Convert each requirement to the smallest prefix whose usable count is at least the requirement."},{"title":"3. Sort largest first","detail":"Allocating the largest blocks first keeps every later, smaller block aligned, because the remaining space always begins on a multiple of the smaller size."},{"title":"4. Place on boundaries","detail":"A block of 2^k addresses must start at a multiple of 2^k. Give each block the lowest free aligned address."},{"title":"5. Check","detail":"Every block lies inside the parent, and no two blocks overlap."},{"title":"6. Record leftovers","detail":"What remains is growth space. Write it down rather than letting it be reclaimed by accident."}]}
```
:::

::: {.vblock data-type="microcheck" data-id="l9-c4q"}
Why does VLSM allocate the largest blocks first?

- It keeps later, smaller blocks aligned automatically
- It makes every subnet the same size
- It removes the need for gateways

```json
{"answer":0,"explanation":"After the largest blocks, the space that remains always begins on a multiple of the smaller size. Skipping this step produces gaps that cannot be reused."}
```
:::

## See a full plan

Five groups need 110, 60, 28, 12 and 5 usable addresses inside 172.20.0.0/24.

| Need | Subnet | Usable |
|---|---|---|
| 110 | 172.20.0.0/25 | 126 |
| 60 | 172.20.0.128/26 | 62 |
| 28 | 172.20.0.192/27 | 30 |
| 12 | 172.20.0.224/28 | 14 |
| 5 | 172.20.0.240/29 | 6 |

The plan ends at 172.20.0.247, leaving 8 addresses (.248 to .255). That remainder cannot hold a new /28.

## Summaries, precisely

A summary is a larger aligned prefix that contains more specific routes. It is exact only when the subnets are contiguous, there is a power of two of them, and the first is aligned on the combined block.

- 10.0.0.0/24 and 10.0.1.0/24 are the two halves of 10.0.0.0/23: exact.
- The smallest block covering 10.0.0.0/24 and 10.0.2.0/24 is 10.0.0.0/22, which also holds 10.0.1.0/24 and 10.0.3.0/24.

A .0/25 summary of the worked example covers .0-.127, including unused .112-.127. Advertising a summary can attract traffic to destinations without a path. A deliberate discard route at the boundary can prevent loops, but must not hide a missing intended subnet.

::: {.vblock data-type="microcheck" data-id="l9-c6q"}
Can 10.0.0.0/24 and 10.0.2.0/24 be summarized exactly as a /23?

- Yes, they are adjacent
- No, they are not the two aligned halves of one /23
- Yes, if both use the same gateway

```json
{"answer":1,"explanation":"They are not aligned halves of one /23. The smallest covering block is a /22, which also includes other subnets."}
```
:::

## Lab: keep the record

Keep a table with subnet, purpose, VLAN, gateway, DHCP range, fixed addresses and growth notes. Many designers leave a quarter to a half of each block free, depending on growth. Re-check before connecting a VPN or cloud network, because overlapping ranges are the most common way a plan breaks.

Practice: groups needing 100, 45, 20 and 8 usable addresses in 10.8.0.0/24.

::: {.vblock data-type="reveal" data-id="l9-c7a"}
**One solution:** .0/25, .128/26, .192/27 and .224/28. A fifth group needing 5 addresses fits in .240/29, leaving .248-.255. And 10.8.4.0/24 with 10.8.5.0/24 form an exact /23, because 4 is a multiple of 2.
```json
{"label":"Show one solution","hideLabel":"Hide solution"}
```
:::

## Common mistake → Quick fix

**Mistake:** Summarizing 10.0.0.0/24 and 10.0.2.0/24 as a /23.

**Quick fix:** Check alignment. The smallest covering block is 10.0.0.0/22, which also includes other subnets and changes routing.

## Cheat sheet

::: {.vblock data-type="cheatsheet" data-id="l9-c9"}
- **VLSM:** different prefix lengths for different needs; count gateways and growth.
- **Order:** largest requirement first, each on its own aligned boundary.
- **Alignment:** a block of 2^k addresses starts at a multiple of 2^k.
- **Exact summary:** contiguous, a power of two of subnets, first one aligned.
- **Record leftovers:** they are growth space, not free space to reclaim by accident.
:::
