---
{
  "id": 59,
  "title": "RF measurement link budgets and conducted tests",
  "level": 10,
  "visual": "16-rf-protection",
  "references": [
    "S107",
    "S108",
    "S114",
    "S345"
  ],
  "quiz": [
    {
      "question": "Source +10 dBm, attenuation 40 dB, cable loss 1 dB: estimated receiver input?",
      "options": [
        "-31 dBm",
        "+51 dBm",
        "-5 dBm"
      ],
      "answer": 0,
      "explanation": "Subtract attenuation and cable loss from source power."
    },
    {
      "question": "Is an absolute maximum input a target operating level?",
      "options": [
        "Yes",
        "Only for short tests",
        "No"
      ],
      "answer": 2,
      "explanation": "Use suitable margin and account for uncertainty and overload."
    },
    {
      "question": "What must an attenuator be rated for?",
      "options": [
        "Only connector color",
        "Frequency and source power as well as attenuation",
        "Only receiver hostname"
      ],
      "answer": 1,
      "explanation": "A numerically sufficient dB value is not the complete compatibility check."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "A source of at most +10 dBm (tolerance 1 dB), a 40 dB attenuator (tolerance 0.5 dB) and 1 dB of cable feed a -5 dBm input. How many dB of margin remain in the worst case?",
      "answer": [
        "24.5"
      ],
      "explanation": "The worst case is -31 + 1 + 0.5 = -29.5 dBm, and -5 - (-29.5) = 24.5 dB."
    },
    {
      "question": "What maximum transmit power does the HackRF One specification give from 10 MHz to 2,170 MHz?",
      "options": [
        "-10 to 0 dBm",
        "13 to 15 dBm",
        "5 to 15 dBm"
      ],
      "answer": 2,
      "explanation": "5 to 15 dBm, generally decreasing as frequency increases (reference S107)."
    },
    {
      "question": "Why is joining two HackRF Ones with a bare cable dangerous?",
      "options": [
        "The cable changes the impedance",
        "The source can deliver up to +15 dBm, 20 dB above the -5 dBm maximum input",
        "The two boards share USB power"
      ],
      "answer": 1,
      "explanation": "Without attenuation the receiver's input limit is exceeded by a wide margin."
    },
    {
      "type": "typed",
      "numeric": true,
      "tolerance": 0.05,
      "question": "What is the free-space loss at 915 MHz over 10 m, to one decimal place in dB?",
      "answer": [
        "51.6"
      ],
      "explanation": "32.4 + 20 log10(915) + 20 log10(0.01) = 51.6 dB (reference S345)."
    },
    {
      "type": "multi",
      "question": "Which must an attenuator's specification cover for a conducted test?",
      "options": [
        "Attenuation across the test band",
        "The power its input can absorb",
        "Its frequency range",
        "The receiver's hostname"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "A large enough dB figure is not enough if the attenuator cannot take the source power."
    },
    {
      "question": "In free space, about how much loss does doubling the distance add?",
      "options": [
        "3 dB",
        "6 dB",
        "20 dB"
      ],
      "answer": 1,
      "explanation": "20 log10(2) is about 6 dB."
    }
  ]
}
---

## Learn

Plan a measurement with known limits. Separate a receive experiment from a transmit experiment. Account for uncertainty, shielding and component power ratings.

## Make the setup defensible before energizing it

An RF experiment needs a purpose, a signal path and component limits. Identify frequency, expected source power, maximum peaks, attenuation, cable loss, impedance and receiver input limit. A conducted test uses a cable path with appropriate attenuation instead of intentionally radiating from an antenna. Shielding and leakage still matter.

Do not use the receiver's absolute maximum as the desired signal level. Keep substantial margin for uncertainty and avoid overload. An attenuator must handle the source power at its input, and connectors and adapters must match the frequency and impedance. A low-cost uncharacterized adapter can invalidate assumptions even if it physically fits.

For HackRF One, the documented -5 dBm maximum input is one hardware-specific constraint. A different receiver can have a different limit. A transmitter's output varies with frequency, settings and hardware. Measure or obtain documented bounds rather than assuming a constant value. The course does not require transmitting to complete the radio track.

## Worked link budget

Suppose a characterized source can reach +10 dBm, the selected attenuator provides at least 40 dB across the test band and measured cable loss is 1 dB. Estimated receiver input is no more than -31 dBm under those assumptions. Add source and attenuation uncertainties before deciding the available margin. This calculation does not certify that an arbitrary hardware chain is safe.

## Add the uncertainty, then the margin

A **link budget** is the sum, in decibels, of every gain and loss between a source and a receiver. A **conducted** path keeps the signal in cables and attenuators, and a **radiated** path sends it through the air between antennas. For a conducted path the budget is source power minus attenuation minus cable loss. Each term has a tolerance: a source can run a little above its setting, and an attenuator labeled 40 dB may provide slightly less at some frequencies. The worst case adds every tolerance in the direction that raises the receiver input. The **margin** is how far the worst case stays below the receiver's limit.

Transmitter output depends on frequency. HackRF One's documented maximum transmit power is 5 to 15 dBm from 10 MHz to 2,170 MHz, generally decreasing as frequency increases, and 13 to 15 dBm from 2,170 to 2,740 MHz, with less at higher frequencies (reference S107). A second HackRF One used as a test source near 915 MHz could therefore deliver up to +15 dBm, which is 20 dB above the receiving board's -5 dBm maximum. Two boards joined by a bare cable is a direct route to the permanent damage the specification warns about (reference S107).

An attenuator's dB rating is only half of its specification. The other half is how much power its input can absorb. A +15 dBm source puts 31.6 mW into the attenuator, and the attenuator must be rated for at least that at the test frequency.

For a radiated path, free space itself is a loss that grows with frequency and distance. ITU-R Recommendation P.525 gives the free-space basic transmission loss between isotropic antennas as Lbf = 32.4 + 20 log10 f + 20 log10 d dB, with f in MHz and d in km (reference S345). Doubling the distance adds about 6 dB of loss. A real room adds reflections and walls, so the formula is the best case rather than the expected one, and the course still does not ask you to transmit.

## Worked example

The program below works through three conducted paths with a 1 dB source tolerance and, where there is an attenuator, a 0.5 dB attenuator tolerance. It marks each against this worksheet's rule of at least 20 dB of margin, then prints three free-space losses from the ITU formula.

```python
import math

LIMIT_DBM = -5.0          # HackRF One maximum input (S107)
MARGIN_DB = 20.0          # this worksheet's own rule, not a vendor figure

def fspl_db(f_mhz, d_km):  # ITU-R P.525 equation (6)
    return 32.4 + 20 * math.log10(f_mhz) + 20 * math.log10(d_km)

def conducted(source_max, attenuation_min, cable_loss_min, source_tol, atten_tol):
    nominal = source_max - attenuation_min - cable_loss_min
    worst = nominal + source_tol + atten_tol
    return nominal, worst

print("conducted path                 nominal  worst   margin")
for name, args in (("+10 dBm, 40 dB pad, 1 dB cable", (10, 40, 1, 1.0, 0.5)),
                   ("+15 dBm, 20 dB pad, 0.5 dB cable", (15, 20, 0.5, 1.0, 0.5)),
                   ("+15 dBm straight into the port", (15, 0, 0, 1.0, 0))):
    nominal, worst = conducted(*args)
    margin = LIMIT_DBM - worst
    verdict = "ok" if margin >= MARGIN_DB else "STOP"
    print(f"{name:<32}{nominal:+6.1f} {worst:+6.1f} {margin:+7.1f}  {verdict}")
print(f"the pad's input must take {10 ** (15 / 10):.1f} mW from a +15 dBm source")

for f_mhz, d_m in ((915, 1), (915, 10), (2400, 10)):
    loss = fspl_db(f_mhz, d_m / 1000)
    print(f"free space {f_mhz} MHz at {d_m:>2} m: {loss:5.1f} dB loss, "
          f"0 dBm isotropic -> {-loss:+6.1f} dBm")
```

It printed:

```text
conducted path                 nominal  worst   margin
+10 dBm, 40 dB pad, 1 dB cable   -31.0  -29.5   +24.5  ok
+15 dBm, 20 dB pad, 0.5 dB cable  -5.5   -4.0    -1.0  STOP
+15 dBm straight into the port   +15.0  +16.0   -21.0  STOP
the pad's input must take 31.6 mW from a +15 dBm source
free space 915 MHz at  1 m:  31.6 dB loss, 0 dBm isotropic ->  -31.6 dBm
free space 915 MHz at 10 m:  51.6 dB loss, 0 dBm isotropic ->  -51.6 dBm
free space 2400 MHz at 10 m:  60.0 dB loss, 0 dBm isotropic ->  -60.0 dBm
```

The first path is the lesson's budget. Its worst case is -29.5 dBm, 24.5 dB below the limit, so it passes the 20 dB rule. The second path looks almost safe on its nominal figure of -5.5 dBm, but its worst case is above the limit, so it fails. The third is the two-board mistake. The free-space lines show that a radiated test at short range is not automatically gentle: at 1 m and 915 MHz the loss is only 31.6 dB. The 20 dB rule is this worksheet's own choice, not a manufacturer's figure. Choose yours from your component tolerances and write it down.

## Practice

Complete a proposed conducted-test worksheet on paper. Include all component part numbers, frequency ratings, power ratings and uncertainty. If you lack a suitable attenuator, known source or documented input limit, keep the exercise synthetic or receive-only. Any later radiating experiment needs compliance with the rules applicable to its location and service, verified from the relevant regulator.

Put your own components into the program's `conducted` call, using the tolerances from their data sheets rather than the example's, and keep the printed table with your worksheet.

## Common mistake

An unused output or an RF input is not a general-purpose GPIO. Never connect digital voltage, PoE or a direct high-power transmitter to an RF port.

## Evidence to keep

A component-by-component signal path and a margin calculation. Reading: S107, S108, S114. Further reading: S345.
