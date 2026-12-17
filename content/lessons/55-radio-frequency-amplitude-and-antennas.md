---
{
  "id": 55,
  "title": "Radio frequency amplitude and antennas",
  "level": 10,
  "visual": null,
  "references": [
    "S107",
    "S108",
    "S344"
  ],
  "quiz": [
    {
      "question": "What does 0 dBm represent?",
      "options": [
        "Zero power",
        "1 milliwatt",
        "1 watt"
      ],
      "answer": 1,
      "explanation": "dBm is power referenced to one milliwatt."
    },
    {
      "question": "What is approximately the wavelength at 2400 MHz in free space?",
      "options": [
        "125 meters",
        "2.4 meters",
        "0.125 meters"
      ],
      "answer": 2,
      "explanation": "The approximation 300 divided by MHz gives meters."
    },
    {
      "question": "Why can more receiver gain worsen a result?",
      "options": [
        "It always removes interference",
        "Overload and distortion",
        "It changes Ethernet routing"
      ],
      "answer": 1,
      "explanation": "Strong signals can saturate or create artifacts in the receive chain."
    },
    {
      "type": "typed",
      "numeric": true,
      "tolerance": 0.001,
      "question": "What is -5 dBm in milliwatts, to three decimal places?",
      "answer": [
        "0.316"
      ],
      "explanation": "10 to the power of -5/10 is about 0.316 mW, the HackRF One's documented maximum input."
    },
    {
      "question": "What does dBi compare an antenna with?",
      "options": [
        "A one-milliwatt source",
        "The receiver's noise floor",
        "An isotropic antenna that radiates equally in every direction"
      ],
      "answer": 2,
      "explanation": "dBi is gain relative to an isotropic reference; it does not create energy."
    },
    {
      "question": "Which receive gains does the HackRF documentation suggest as a starting point?",
      "options": [
        "RF amplifier off, IF 16, baseband 16",
        "RF amplifier on, IF 40, baseband 62",
        "Whatever makes the display brightest"
      ],
      "answer": 0,
      "explanation": "Start at RF=0, IF=16, baseband=16 and adjust IF and baseband together (reference S344)."
    },
    {
      "type": "multi",
      "question": "Which signs suggest the receive gain is too high?",
      "options": [
        "New frequencies appear and grow as you raise the gain",
        "The signal disappears into the noise",
        "The noise floor rises as much as the signal or more",
        "The connector is SMA"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Distortion and a rising noise floor point to too much gain; a buried signal points to too little."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "A +10 dBm source, a 40 dB attenuator and 1 dB of cable feed a HackRF One. How many dB below its -5 dBm maximum is the input?",
      "answer": [
        "26"
      ],
      "explanation": "+10 - 40 - 1 = -31 dBm, and -5 - (-31) = 26 dB."
    },
    {
      "question": "What impedance does the HackRF One's antenna connector have?",
      "options": [
        "75 ohms",
        "50 ohms",
        "300 ohms"
      ],
      "answer": 1,
      "explanation": "The specification lists an SMA female antenna connector at 50 ohms (reference S107)."
    }
  ]
}
---

## Learn

Relate frequency and wavelength. Distinguish dB, dBm and antenna gain. Recognize that an RF connector is not an Ethernet connector.

## A network can ride a radio signal

Radio systems carry information by varying a signal. Frequency describes cycles per second, while wavelength depends on propagation speed divided by frequency. In free space, 300 divided by frequency in MHz gives an approximate wavelength in meters. At 100 MHz that is about 3 meters; at 2,400 MHz it is about 0.125 meters.

Decibels express ratios on a logarithmic scale. For power, 10 dB is a factor of ten, 3 dB is approximately a factor of two and -3 dB approximately halves power. dBm expresses power relative to one milliwatt: 0 dBm is 1 mW, 10 dBm is 10 mW and 20 dBm is 100 mW. These are different from a relative dB measurement.

Antenna gain describes directional behavior relative to a reference. It does not create energy. Antenna pattern, polarization, placement, cable loss and impedance affect the link. A connector that fits is not enough: check SMA versus RP-SMA, supported frequency, cable rating and impedance. A mismatch can reduce performance or create risk in a transmitting system.

An RF receiver has input limits. More amplification is not always better; a strong signal can saturate the front end or create intermodulation. Filters and attenuation can improve a measurement by preventing overload. Begin with low gain and increase only when the observation supports it.

## Read a decibel figure before you trust it

A **decibel** (dB) is ten times the base-10 logarithm of a power ratio, so it says how much larger or smaller one power is than another. Adding decibels multiplies the ratios underneath: +10 dB followed by -40 dB is -30 dB overall, a factor of one thousandth. That is why a receive path can be added up on paper one stage at a time.

**dBm** fixes the reference at one milliwatt, so it names an absolute power: power in dBm is 10 × log10 of the power in milliwatts. The HackRF One's documented maximum input of -5 dBm is therefore about 0.316 mW, roughly a third of a milliwatt, and the manufacturer warns that exceeding it can cause permanent damage (reference S107). **dBi** is antenna gain compared with an imaginary isotropic antenna that radiates equally in every direction. A 5 dBi antenna sends more power in some directions by sending less in others. Mixing dB, dBm and dBi in one sum without labeling each figure is the most common error in a link budget.

A receiver's **gain stages** are amplifiers you can set. On HackRF One the receive chain has an RF amplifier that is either off or adds about 11 dB, an amount that varies with frequency; an IF (LNA) gain from 0 to 40 dB in 8 dB steps; and a baseband (VGA) gain from 0 to 62 dB in 2 dB steps (reference S344). The manufacturer suggests starting with the amplifier off and IF and baseband at 16 each. It warns that a setting too high shows up as distortion, meaning frequencies that appear when you raise the gain and were never in the signal, and that the noise floor can rise more than the signal does (reference S344). Gain set too low buries the signal in noise instead, so the right setting is found by watching the display, not by turning everything up.

The One's antenna connector is SMA female at 50 ohms (reference S107). **Impedance** here is the ratio of voltage to current that a cable or port is designed for. A 75-ohm television cable and a 50-ohm radio port can be joined with an adapter, but part of the signal reflects at the joint. **Wavelength** sets antenna size: a quarter-wave whip is about 8 cm at 915 MHz and about 3 cm at 2,400 MHz. Real antennas are usually cut a little shorter than the free-space figure, so read the antenna's own data sheet for its frequency range rather than judging it with a ruler.

## Worked example

A measured source is +10 dBm, an attenuator is 40 dB and cable loss is 1 dB. The estimated receiver input is -31 dBm. This arithmetic supports a link budget, but measurement uncertainty, source peaks, attenuator power handling and device limits must still be checked. Never connect a transmitter directly to a sensitive receiver input because the connectors match.

The program below repeats this lesson's conversions so that you can check them yourself. It uses only Python's standard library and needs no radio.

```python
import math

def dbm(mw):
    return 10 * math.log10(mw)

def mw(dbm_value):
    return 10 ** (dbm_value / 10)

print("power      dBm")
for p in (0.001, 0.316, 1, 2, 10, 100, 1000):
    print(f"{p:>8} mW {dbm(p):+7.2f}")
print(f"-5 dBm is {mw(-5):.3f} mW and -31 dBm is {mw(-31) * 1000:.3f} uW")

c = 299_792_458
print("MHz       300/f m  exact m  quarter-wave cm")
for f_mhz in (100, 433.92, 915, 2400):
    exact = c / (f_mhz * 1e6)
    print(f"{f_mhz:<8} {300 / f_mhz:8.3f} {exact:8.3f} {exact / 4 * 100:9.1f}")

chain = [("source", +10.0), ("attenuator", -40.0), ("cable", -1.0)]
level = 0.0
for name, change in chain:
    level += change
    print(f"after {name:<10} {level:+6.1f} dBm")
print(f"margin below the -5 dBm maximum: {-5 - level:.1f} dB")
```

It printed:

```text
power      dBm
   0.001 mW  -30.00
   0.316 mW   -5.00
       1 mW   +0.00
       2 mW   +3.01
      10 mW  +10.00
     100 mW  +20.00
    1000 mW  +30.00
-5 dBm is 0.316 mW and -31 dBm is 0.794 uW
MHz       300/f m  exact m  quarter-wave cm
100         3.000    2.998      74.9
433.92      0.691    0.691      17.3
915         0.328    0.328       8.2
2400        0.125    0.125       3.1
after source      +10.0 dBm
after attenuator  -30.0 dBm
after cable       -31.0 dBm
margin below the -5 dBm maximum: 26.0 dB
```

The shortcut of 300 divided by the frequency in MHz is within about 0.1 percent of the exact wavelength, because light travels at 299,792,458 m/s in a vacuum. The last four lines are the worked example again, one stage at a time. The input of -31 dBm is 26 dB below the -5 dBm maximum, but only if the source never exceeds +10 dBm and the attenuator really provides 40 dB. Lesson 59 adds those uncertainties.

## Practice

Convert 1 mW, 10 mW and 100 mW to dBm. Calculate the approximate wavelength at 915 MHz: about 0.328 meters. Inventory your antenna connectors and frequency ranges without transmitting. Use the app's link-budget worksheet as an arithmetic aid, not as proof that an electrical setup is safe.

Change the program's chain to a +15 dBm source, a 10 dB attenuator and 1 dB of cable, and read the margin it prints: 4 dBm at the input, 9 dB over the limit. Write one sentence on why a negative margin means that chain must never be connected.

## Common mistake

An uncalibrated spectrum plot can show relative levels but should not automatically be labeled as accurate absolute dBm at the antenna port.

## Evidence to keep

A unit-conversion sheet and a proposed receiver path with component limits. Reading: S107, S108. Further reading: S344.
