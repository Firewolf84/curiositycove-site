#!/usr/bin/env python3
"""Turns the app's written lines into text a speech model can read aloud (for the free voices).

The neural voices the app used before read maths symbols themselves ("13 × 7 = 91" -> "13 times 7 is 91").
Open voice models read only words, so this spells out symbols, fractions, powers, units and South African
number formats (decimal comma, spaces between thousands, R for rand) before the text is spoken.
  normalize(text, lang)  ->  text to speak
Numbers stay as digits: the voice's eSpeak NG front end turns them into words in the right language.
"""
import re

FRAC_DEN = {2: ("half", "halves"), 3: ("third", "thirds"), 4: ("quarter", "quarters"), 5: ("fifth", "fifths"),
            6: ("sixth", "sixths"), 7: ("seventh", "sevenths"), 8: ("eighth", "eighths"), 9: ("ninth", "ninths"),
            10: ("tenth", "tenths"), 12: ("twelfth", "twelfths"), 100: ("hundredth", "hundredths")}
VULGAR = {"½": (1, 2), "⅓": (1, 3), "⅔": (2, 3), "¼": (1, 4), "¾": (3, 4), "⅕": (1, 5), "⅖": (2, 5), "⅗": (3, 5),
          "⅘": (4, 5), "⅙": (1, 6), "⅚": (5, 6), "⅛": (1, 8), "⅜": (3, 8), "⅝": (5, 8), "⅞": (7, 8), "⅐": (1, 7),
          "⅑": (1, 9), "⅒": (1, 10)}
SUP = str.maketrans("⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻", "0123456789+-")
UNITS = [  # (pattern after a number, words)
    (r"m·s⁻²|m/s²|m s⁻²", "metres per second squared"), (r"m·s⁻¹|m/s", "metres per second"), (r"km/h", "kilometres per hour"),
    (r"°C", "degrees Celsius"), (r"°F", "degrees Fahrenheit"), (r"kWh", "kilowatt hours"), (r"km²", "square kilometres"),
    (r"m²", "square metres"), (r"cm²", "square centimetres"), (r"m³", "cubic metres"), (r"cm³", "cubic centimetres"),
    (r"mm", "millimetres"), (r"cm", "centimetres"), (r"km", "kilometres"), (r"kg", "kilograms"), (r"mg", "milligrams"),
    (r"ml", "millilitres"), (r"mℓ", "millilitres"), (r"kℓ", "kilolitres"), (r"ℓ", "litres"), (r"g", "grams"), (r"m", "metres"),
    (r"l", "litres"), (r"L", "litres"), (r"kW", "kilowatts"), (r"W", "watts"), (r"V", "volts"), (r"A", "amps"),
    (r"Ω", "ohms"), (r"N", "newtons"), (r"J", "joules"), (r"Hz", "hertz"), (r"h", "hours"), (r"min", "minutes"),
    (r"s", "seconds"), (r"°", "degrees"), (r"%", "percent"),
]
EMOJI = re.compile("[\U0001F000-\U0001FAFF☀-➿⭐⭕️‍]")


def frac_words(n, d):
    if d in FRAC_DEN:
        one, many = FRAC_DEN[d]
        return f"{n} {one if n == 1 else many}" if not (n == 1 and d == 2) else "one half"
    return f"{n} over {d}"


def clock_words(m):
    """15:00 -> 15 hundred, 09:00 -> oh 9 hundred, 00:00 -> zero hundred, 11:00 -> 11 o'clock,
    3:00 p.m. -> 3 p.m., 09:05 -> oh 9 oh 5, 10:40 -> 10 40."""
    hh, mm, ampm = m.group(1), m.group(2), m.group(3) or ""
    h = int(hh)
    lead = "oh " if len(hh) == 2 and hh[0] == "0" and h > 0 else ""
    if mm == "00":
        if ampm:
            return str(h) + ampm
        if h == 0:
            return "zero hundred"
        return lead + str(h) + " hundred" if lead or h >= 13 else str(h) + " o'clock"
    return lead + str(h) + " " + ("oh " + mm[1] if mm[0] == "0" else mm) + ampm


def normalize(text, lang="en"):
    t = str(text)
    t = EMOJI.sub(" ", t)
    t = t.replace("…", ", ").replace("▢", " blank ").replace("•", ", ").replace("→", ", ").replace("⟶", ", ")
    t = re.sub(r"_{2,}", " blank ", t).replace("_", " ")
    t = re.sub(r"(?<=\d) (?=\d{3}(?!\d))", "", t)          # 12 345 -> 12345 (SA thousands spaces)
    t = re.sub(r"(?<=\d) (?=\d{3}(?!\d))", "", t)
    if lang != "en":
        t = re.sub(r"(?<=\d),(?=\d)", {"es": " coma ", "fr": " virgule ", "pt": " vírgula ", "af": " komma "}.get(lang, ","), t)
        t = t.replace("=", " = ")
        return re.sub(r"\s+", " ", t).strip(" ,") or str(text)
    # English: clock times (eSpeak would say "15:00" as "fifteen zero zero")
    t = re.sub(r"\b([01]?\d|2[0-3]):([0-5]\d)\b(\s?[ap]\.?m\b\.?)?", clock_words, t)
    # currency
    t = re.sub(r"R\s?(\d+),(\d\d)\b", r"\1 rand \2", t)
    t = re.sub(r"R\s?(\d+(?:\.\d+)?)\b", r"\1 rand", t)
    t = re.sub(r"£\s?(\d+(?:[.,]\d+)?)", r"\1 pounds", t)
    t = re.sub(r"\$\s?(\d+(?:[.,]\d+)?)", r"\1 dollars", t)
    t = re.sub(r"€\s?(\d+(?:[.,]\d+)?)", r"\1 euros", t)
    # fractions
    for ch, (n, d) in VULGAR.items():
        t = re.sub(r"(\d)\s?" + ch, lambda m, n=n, d=d: m.group(1) + " and " + frac_words(n, d), t)
        t = t.replace(ch, " " + frac_words(n, d) + " ")
    t = re.sub(r"\b(\d+) (\d{1,2})/(\d{1,3})\b", lambda m: f"{m.group(1)} and {frac_words(int(m.group(2)), int(m.group(3)))}", t)
    t = re.sub(r"(?<![\d/.,])(\d{1,2})/(\d{1,3})(?![\d/])", lambda m: frac_words(int(m.group(1)), int(m.group(2))), t)
    # units after numbers
    for pat, words in UNITS:
        t = re.sub(r"(\d)\s?(?:" + pat + r")(?![A-Za-z²³])", lambda m, w=words: m.group(1) + " " + w, t)
    # decimal comma (SA): 0,4 -> 0 comma 4
    t = re.sub(r"(?<=\d),(?=\d)", " comma ", t)
    # powers and roots
    t = re.sub(r"([A-Za-z0-9)])²", r"\1 squared", t)
    t = re.sub(r"([A-Za-z0-9)])³", r"\1 cubed", t)
    t = re.sub(r"([A-Za-z0-9)])([⁰¹⁴⁵⁶⁷⁸⁹⁺⁻][⁰-⁹]*)", lambda m: m.group(1) + " to the power of " + m.group(2).translate(SUP).replace("-", "minus "), t)
    t = re.sub(r"([A-Za-z0-9)])\s?\^\s?(-?\w+)", lambda m: m.group(1) + " to the power of " + m.group(2).replace("-", "minus "), t)
    t = re.sub(r"√\s?", " the square root of ", t)
    # operators and relations
    rep = [("≈", " is about "), ("≠", " is not equal to "), ("≤", " is less than or equal to "), ("≥", " is greater than or equal to "),
           ("±", " plus or minus "), ("×", " times "), ("÷", " divided by "), ("∠", " angle "), ("⟂", " is perpendicular to "),
           ("∈", " is in "), ("≡", " is the same as "), ("⇌", " is in balance with "), ("π", " pi "), ("°", " degrees "),
           ("%", " percent "), ("∞", " infinity ")]
    for a, b in rep:
        t = t.replace(a, b)
    t = re.sub(r"(?<=[\w)])\s*·\s*(?=[\w(])", " times ", t)
    t = re.sub(r"\s*=\s*", " equals ", t)
    t = re.sub(r"(?<=[\w)])\s*<\s*(?=[\w(-])", " is less than ", t)
    t = re.sub(r"(?<=[\w)])\s*>\s*(?=[\w(-])", " is greater than ", t)
    t = re.sub(r"(?<=[\w)])\s*\+\s*(?=[\w(])", " plus ", t)
    t = re.sub(r"(?<=[\d)a-z])\s*[−–]\s*(?=[\d(a-z])", " minus ", t)          # 7 − 3, x − 2
    t = re.sub(r"(?:(?<=^)|(?<=[\s(]))[−-](?=\d)", "minus ", t)              # −5 (negative number)
    t = t.replace("−", " minus ").replace("+", " plus ")
    t = re.sub(r"(?<=\d)\s*/\s*(?=\d)", " over ", t)                          # remaining number/number
    t = re.sub(r"(?<=[A-Za-z]) / (?=[A-Za-z])", " or ", t)                     # hi / bye
    t = re.sub(r"\bP\((\w)\)", r"P of \1", t)
    t = re.sub(r"(?<=\d)D\b", " D", t)                                         # 3D -> 3 D
    t = re.sub(r"\s+", " ", t).strip(" ,")
    return t or str(text)


if __name__ == "__main__":
    import sys
    for line in (sys.argv[1:] or ["Step 2: 13 × 7 = 91.", "P(A) = 0,4 and P(B) = 0,5, independent.", "⅔ of 18 is 12.", "3 000 ml = …",
                                  "A mixed number has a whole number and a fraction, like 1 3/4.", "Thinking 5² means 5 × 2.",
                                  "Earth turns 360° in 24 hours, so every 15° of longitude is 1 hour.", "g = 9,8 m·s⁻²", "It costs R12,50.",
                                  "23 × 14 ≈ 20 × 15 = 300.", "How many lines of symmetry does a rectangle have? → 2", "x − 3 = −5", "hi / bye (informal)"]):
        print(line, "  ->  ", normalize(line))
