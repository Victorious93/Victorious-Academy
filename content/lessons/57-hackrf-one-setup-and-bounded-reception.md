---
{
  "id": 57,
  "title": "HackRF One setup and bounded reception",
  "level": 10,
  "visual": null,
  "references": [
    "S107",
    "S111",
    "S112",
    "S109",
    "S343",
    "S344"
  ],
  "quiz": [
    {
      "question": "Can one HackRF One transmit and receive simultaneously?",
      "options": [
        "No, it is half duplex",
        "Only over USB-C",
        "Yes, always"
      ],
      "answer": 0,
      "explanation": "The One's documented architecture is half duplex."
    },
    {
      "question": "What is the documented maximum HackRF One input power?",
      "options": [
        "Minus 5 dBm",
        "Any USB voltage",
        "Plus 30 dBm"
      ],
      "answer": 0,
      "explanation": "This is a hardware protection limit, not the desired operating level."
    },
    {
      "question": "Which transfer option requests reception to a file?",
      "options": [
        "--send-all",
        "-r",
        "-t"
      ],
      "answer": 1,
      "explanation": "The documented receive-file option is -r; review the installed help before use."
    },
    {
      "question": "What does hackrf_transfer do when one command names both -r and -t?",
      "options": [
        "Receives first, then transmits",
        "Refuses it, because only one of -t, -c, -r and -w may be given",
        "Uses whichever comes last"
      ],
      "answer": 1,
      "explanation": "It prints specify only one of: -t, -c, -r, -w (reference S111)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "How many bytes does hackrf_transfer -n 8000000 write?",
      "answer": [
        "16000000"
      ],
      "explanation": "The tool converts samples to bytes by multiplying by two."
    },
    {
      "question": "With no -n option, how long does a hackrf_transfer capture run?",
      "options": [
        "Unlimited, until you stop it or storage fills",
        "Exactly one second",
        "8,000,000 samples"
      ],
      "answer": 0,
      "explanation": "The default sample count is unlimited (reference S111)."
    },
    {
      "question": "hackrf_info finds no board. What does the troubleshooting guide suspect first?",
      "options": [
        "Gain set too low",
        "The antenna length",
        "A charge-only USB cable with no data lines"
      ],
      "answer": 2,
      "explanation": "Charge-only cables are common and cause exactly this symptom (reference S343)."
    },
    {
      "type": "multi",
      "question": "Which options never belong in a receive-only plan?",
      "options": [
        "-t",
        "-x",
        "-r",
        "-c"
      ],
      "answer": [
        0,
        1,
        3
      ],
      "explanation": "-t and -c transmit, and -x sets transmit gain; -r is the receive option."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "In MHz, what sample rate does hackrf_transfer use when -s is left out?",
      "answer": [
        "10"
      ],
      "explanation": "DEFAULT_SAMPLE_RATE_HZ is 10,000,000 in the tool's source (reference S111)."
    }
  ]
}
---

## Learn

Identify the connected hardware. Verify software and firmware information. Perform a short receive-only capture with conservative settings.

## Check the exact model

HackRF One is a half-duplex software-defined transceiver documented for 1 MHz to 6 GHz operation, with 8-bit samples and supported quadrature sample rates from 2 to 20 Msps. Half duplex means it does not transmit and receive simultaneously through the same device. Newer HackRF products have separate specifications; do not apply the One's limits to a different model.

The manufacturer's documented maximum input for HackRF One is -5 dBm. Treat that as a hard protection constraint, not a recommended operating level. Strong nearby sources, direct transmitter connections and powered accessories can create risk. The antenna-port power feature is distinct from receive gain; leave it disabled unless a documented accessory needs it.

Use the official host tools and firmware guidance. Begin by checking USB enumeration, cable quality, power and permissions. In a VM, pass the actual USB device through. A USB connection working at an unsuitable speed or a busy controller can affect high-rate streaming. Record the exact host, tool and firmware versions rather than claiming compatibility from the product name alone.

## Worked receive-only procedure

On a suitable Kali practice host with the package available:

```bash
sudo apt install hackrf
hackrf_info
hackrf_transfer -h
```

Review your installed tool's help. For a short receive-only observation of an appropriate owned test source near 915 MHz, with antenna-port power disabled:

```bash
hackrf_transfer -r lab-rx.iq -f 915000000 -s 8000000 \
  -n 8000000 -a 0 -l 0 -g 0 -p 0
```

This requests eight million complex samples, approximately one second and 16 MB in the stated raw format. The selected frequency is an example for a controlled lab, not authorization to transmit. This command uses `-r` for reception; it does not enable a transmitter.

## Read the options before you run them

`hackrf_transfer` takes its settings from the command line, and its source code is the exact record of what each option does (reference S111). Four options choose the mode: `-r` receives into a file, `-t` transmits from a file, `-w` receives into a WAV file with an automatic name, and `-c` transmits a constant carrier. The tool refuses a command that names more than one of them, with the message `specify only one of: -t, -c, -r, -w` (reference S111). A receive-only plan therefore names `-r` and never `-t`, `-c` or the transmit gain option `-x`.

The other options have defaults that matter when you leave them out (reference S111). Without `-f`, the frequency is 900 MHz. Without `-s`, the sample rate is 10 MHz. Without `-n`, the number of samples is unlimited, so the capture runs until you stop it or the disk fills. `-n` counts complex samples, and the tool multiplies it by two to get bytes, which is why 8,000,000 samples make a 16,000,000-byte file. `-l` should be a multiple of 8 and `-g` a multiple of 2, but a value off those steps only prints a warning, so a typo can still run (reference S111). `-a` switches the RF amplifier, and `-p` switches antenna port power, which can supply up to 50 mA at 3.0 to 3.3 V to an accessory (reference S107). Writing `-a 0 -p 0` states your intent, so the record shows it.

Before any capture, check that the board is the one you think and that the host can talk to it. `hackrf_info` reads the serial number and firmware version (reference S109). If it finds nothing, the troubleshooting guide's first suspect is a charge-only USB cable, which has no data lines. After that, check that the device appears in `lsusb`, and in a VM or WSL that the USB device is passed through (reference S343). Firmware goes into the board's SPI flash with `hackrf_spiflash -w` and the `.bin` file for your board, such as `hackrf_one_usb.bin`; a `.dfu` file is only for DFU recovery mode (reference S112). The update guide has you bring libhackrf and hackrf-tools to the same release as the firmware (reference S112), and a mismatch between host software and firmware is one known cause of a large center spike (reference S343). Record both versions.

## Worked example

No HackRF One was available when this lesson was revised, so the program below checks a planned command instead of running it. It applies the rules above: receive mode only, no transmit gain, a sample rate from 2 to 20 Msps, a frequency from 1 MHz to 6 GHz, LNA and VGA gains on their steps, the amplifier and antenna power written as off, and a sample limit. For a plan that has a limit, it prints how many bytes and seconds the limit means.

```python
import shlex

def check(command):
    words = shlex.split(command)
    assert words[0] == "hackrf_transfer"
    opts = dict(zip(words[1::2], words[2::2]))
    problems = []
    modes = [m for m in ("-r", "-t", "-w", "-c") if m in words]
    if modes != ["-r"]:
        problems.append(f"mode {modes}: this plan allows only -r (receive to file)")
    if "-x" in opts:
        problems.append("-x sets TX gain, which a receive-only plan never needs")
    rate = int(opts.get("-s", 10_000_000))
    if not 2_000_000 <= rate <= 20_000_000:
        problems.append(f"-s {rate} is outside 2 to 20 Msps")
    freq = int(opts.get("-f", 900_000_000))
    if not 1_000_000 <= freq <= 6_000_000_000:
        problems.append(f"-f {freq} is outside 1 MHz to 6 GHz")
    lna, vga = int(opts.get("-l", 0)), int(opts.get("-g", 0))
    if lna % 8 or not 0 <= lna <= 40:
        problems.append(f"-l {lna}: LNA gain is 0 to 40 dB in 8 dB steps")
    if vga % 2 or not 0 <= vga <= 62:
        problems.append(f"-g {vga}: VGA gain is 0 to 62 dB in 2 dB steps")
    for flag in ("-a", "-p"):
        if opts.get(flag) != "0":
            problems.append(f"{flag} must be written as 0 (amp off, antenna power off)")
    if "-n" not in opts:
        problems.append("-n missing: without it the capture is unlimited")
    else:
        n = int(opts["-n"])
        print(f"  {n:,} samples = {n * 2:,} bytes = {n / rate:.3f} s at {rate:,} samples/s")
    return problems

plans = {
    "lesson plan": "hackrf_transfer -r lab-rx.iq -f 915000000 -s 8000000 -n 8000000 -a 0 -l 0 -g 0 -p 0",
    "vendor start gains": "hackrf_transfer -r lab-rx.iq -f 915000000 -s 8000000 -n 8000000 -a 0 -l 16 -g 16 -p 0",
    "careless plan": "hackrf_transfer -t tone.iq -f 915000000 -s 1000000 -x 20 -l 20 -g 33",
}
for name, command in plans.items():
    print(name)
    found = check(command)
    print("  OK" if not found else "\n".join("  STOP " + p for p in found))
```

It printed:

```text
lesson plan
  8,000,000 samples = 16,000,000 bytes = 1.000 s at 8,000,000 samples/s
  OK
vendor start gains
  8,000,000 samples = 16,000,000 bytes = 1.000 s at 8,000,000 samples/s
  OK
careless plan
  STOP mode ['-t']: this plan allows only -r (receive to file)
  STOP -x sets TX gain, which a receive-only plan never needs
  STOP -s 1000000 is outside 2 to 20 Msps
  STOP -l 20: LNA gain is 0 to 40 dB in 8 dB steps
  STOP -g 33: VGA gain is 0 to 62 dB in 2 dB steps
  STOP -a must be written as 0 (amp off, antenna power off)
  STOP -p must be written as 0 (amp off, antenna power off)
  STOP -n missing: without it the capture is unlimited
```

The lesson's command passes, and so does the same command with the suggested starting gains of 16 and 16 (reference S344). With a strong conducted source, start at the lower setting. The careless plan stops eight times. The tool itself would have refused only the 1 Msps rate, unless forced with `-F`. It would have accepted the transmit options, printed warnings for the gain steps, and run with no sample limit. Its first two problems describe a transmit command, which this course never needs. The checker catches all of them before anything is plugged in.

## Practice

Complete the receive portion of Lab 24 if you own compatible hardware. Without it, inspect the synthetic IQ fixture and complete the same metadata and storage analysis. Record any streaming error and investigate USB, rate and storage before increasing gain.

Before your own capture, add your planned command to the program's `plans` dictionary and keep its output with your hardware identity record. Without a HackRF One, run the checker on three commands of your own and explain each STOP line.

## Common mistake

A wide tuning range does not mean every signal can be decoded or that the radio supplies a complete protocol stack for every network in that range.

## Evidence to keep

A hardware identity record, bounded capture metadata and an honestly labeled analysis. Reading: S107, S111, S112. Further reading: S109, S343, S344.
