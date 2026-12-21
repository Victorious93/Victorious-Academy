---
{
  "title": "Read three Android connection logs",
  "minutes": 15
}
---

## Goal

Decide what a fictional Android phone is doing before, during and after a download. Write one conclusion and one uncertainty for each sample. Then choose a place to try a second download and explain your prediction.

## Safety and scope

Use only the simulated readings below. This exercise runs offline. Leave your own network mode, SIM and band settings unchanged. You do not need to share any phone identifiers or location data.

## Steps

1. At 09:00 the icon says 5G. The data type says LTE. The phone reports a B66 primary cell. Secondary cell information is unavailable. Decide whether you can confirm active NR.
2. At 09:01 the icon and data type stay the same. The log now explicitly shows active NR n41 alongside the B66 anchor. Name the connection architecture. Identify which radio uses time division duplex.
3. At 09:02 the download finishes. The log records release of the NR secondary connection. The LTE anchor remains. Explain why the badge could still show 5G.
4. For a separate experiment, compare two active n41 samples. Position A shows −78 dBm SS-RSRP and 3 dB SS-SINR. Position B shows −91 dBm and 18 dB respectively. Rank the positions once by strength and once by clarity.
5. Cover the answer key and explain your predictions aloud before checking them.

## Check your result

**Answer key**

- At 09:00 the LTE primary is known. Missing secondary information leaves NR activity uncertain.
- At 09:01 the active pair demonstrates NSA dual connectivity. The n41 channel uses TDD. You still cannot infer a download speed.
- At 09:02 the secondary connection has ended. Carrier display rules can keep the badge visible. This sample cannot establish when NR will return.
- A wins on strength by 13 dB. B wins on SINR by 15 dB. Try B first for clarity, then compare repeated downloads under similar conditions before calling either position faster.

## Clean up

Keep your conclusions for review or discard the notes. There are no settings to restore. Revisit the first lesson if you treated a badge as proof of an active connection.
