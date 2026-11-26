---
{
  "id": 1,
  "title": "Bits, bytes and how data is represented",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "How many different values can 8 bits represent?",
      "options": [
        "256",
        "128",
        "8"
      ],
      "answer": 0,
      "explanation": "2 to the power of 8 is 256."
    },
    {
      "question": "What is 1011 in binary as a decimal number?",
      "options": [
        "13",
        "11",
        "9"
      ],
      "answer": 1,
      "explanation": "8 + 0 + 2 + 1 = 11."
    },
    {
      "question": "How many bits does one hexadecimal digit represent?",
      "options": [
        "2",
        "8",
        "4"
      ],
      "answer": 2,
      "explanation": "Each hex digit holds 16 values, which is exactly four bits."
    },
    {
      "question": "What is 0xFF in decimal?",
      "options": [
        "255",
        "256",
        "15"
      ],
      "answer": 0,
      "explanation": "FF in hex is 15 x 16 + 15 = 255."
    },
    {
      "question": "What is UTF-8?",
      "options": [
        "A compression format for images",
        "A way to encode Unicode characters as bytes",
        "A CPU instruction set"
      ],
      "answer": 1,
      "explanation": "UTF-8 is the common Unicode encoding on the web and in files."
    },
    {
      "question": "How is -5 represented in 8-bit two's complement?",
      "options": [
        "10000101",
        "00000101",
        "11111011"
      ],
      "answer": 2,
      "explanation": "Invert 00000101 to get 11111010 and add one, giving 11111011."
    },
    {
      "question": "What is 192.168.10.77 AND 255.255.255.192?",
      "options": [
        "192.168.10.64",
        "192.168.10.0",
        "192.168.10.77"
      ],
      "answer": 0,
      "explanation": "77 AND 192 equals 64, so the network address is 192.168.10.64."
    }
  ]
}
---

## In plain words

A computer only knows on and off. Everything else, numbers, letters, photos and music, is an agreement about what patterns of on and off mean.

## Learn

A computer stores everything as **bits**, each either 0 or 1, because two states are easy to build reliably in hardware. A group of 8 bits is a **byte**, which can hold 256 distinct values (2^8). With n bits you can represent 2^n values, which is the most useful fact in computing: 10 bits hold 1,024 values, 16 bits hold 65,536, and 32 bits hold about 4.29 billion.

**Binary** is base 2. Each position is a power of two: reading right to left, 1, 2, 4, 8, 16, 32, 64, 128. So 1011 is 8 + 2 + 1 = 11. **Hexadecimal** (base 16, digits 0-9 and A-F) is a compact way to write binary, because one hex digit equals exactly four bits: 0xFF is 1111 1111, which is 255. You see hex in colours (`#00FF88`), memory addresses and MAC addresses. Compare how the [bits, bytes, speed and delay lesson](#lesson/2) uses these ideas for networks.

Everything else is an **encoding** layered on bits. Whole numbers use binary; negative numbers usually use **two's complement**; decimals use **floating point**, which is approximate (so 0.1 + 0.2 is not exactly 0.3 in most languages). Text uses a character set: **ASCII** maps 128 characters to numbers (the letter A is 65), and **Unicode** maps over a million possible characters, with **UTF-8** as the common way to store them in bytes. Images store pixel colour values; sound stores amplitude samples over time. The bits are meaningless without the agreed encoding, which is why opening a file with the wrong program shows nonsense.

## Worked example

Convert 203 to binary. 203 − 128 = 75; 75 − 64 = 11; 11 − 8 = 3; 3 − 2 = 1; 1 − 1 = 0. The bits set are 128, 64, 8, 2 and 1, so 203 = 11001011. In hex, split into 1100 and 1011, giving C and B: 0xCB.

## Going deeper: negative numbers, floating point and bit operations

**Two's complement** stores negative integers by inverting the bits of the positive number and adding one. In 8 bits, 5 is 00000101, so -5 is 11111011. The advantage is that addition works the same for positive and negative numbers. The range of an n-bit signed integer is -2^(n-1) to 2^(n-1) - 1, so 8 bits cover -128 to 127. **Floating point** stores a sign, an exponent and a fraction, which is why 0.1 cannot be represented exactly in binary and 0.1 + 0.2 prints as 0.30000000000000004 in many languages; compare with a tolerance and use decimal types for money.

**Bitwise operations** are the bridge to networking. AND keeps bits set in both operands, OR sets bits set in either, XOR flips where they differ, and shifts move bits left or right. To find a network address, AND the host address with the mask: 192.168.10.77 AND 255.255.255.192 gives 192.168.10.64, because 77 (01001101) AND 192 (11000000) is 64 (01000000). **Endianness** is the byte order used for multi-byte values: network protocols use big-endian ("network byte order"), while many processors are little-endian internally.

## Practice

1. Convert 45 and 255 to binary and hex by hand.
2. Check your answers in Python with `bin(45)` and `hex(255)`.
3. Explain why a 24-bit colour allows about 16.7 million colours.

## Common mistake

Treating a file's extension or a number's appearance as its meaning. The same bytes can be text, a number or a pixel, depending on how a program interprets them.
