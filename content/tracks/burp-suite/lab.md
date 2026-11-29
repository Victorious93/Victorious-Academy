---
{
  "title": "Capture a local HTTP baseline and regression result",
  "minutes": 40
}
---

## Goal

Use the owned loopback fixture to record one known success and one expected error.

## Safety and scope

Use a fresh Burp project and only your local fixture or equipment you have written permission to administer. The lab records synthetic text and uses IPv4 loopback.

## Steps

1. Set up the fixture and scope in [lesson 1](#track/burp-suite/1).
2. Capture the successful file request in HTTP history, then repeat it with Repeater.
3. Compare the missing path and the known path as shown in [lesson 2](#track/burp-suite/2).
4. Write a two-row expected-versus-observed report using [lesson 4](#track/burp-suite/4).

Start a clean project and add the exact loopback origin to scope. Open the known file with the built-in browser and find the correct request by method, destination, and path. Record the full synthetic marker so you can distinguish the actual file from another response. Leave the scope pinned while comparing the two paths in Repeater.

Use a worksheet with the expected path, status, and marker on the left and actual observations on the right. For the deliberately missing case record the status and whether the positive marker was absent. Then repeat the known successful request to verify the fixture remains available. Inspect the listening process and its configured root if the target or response seems inconsistent.

If you use curl as an independent check, keep its results separate from the proxy record and compare the same destination and time window. Offline learners can fill the worksheet with synthetic responses and describe the first owner-side check for an unexpected status.

## Check your result

Expect a 200 and marker for the known file and a 404 for the missing path. Both measurements should name the same listener.

## Clean up

Close the practice browser and stop the foreground fixture. Preserve synthetic evidence only.
