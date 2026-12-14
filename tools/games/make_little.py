#!/usr/bin/env python3
"""Writes the data files for the four games for ages 3 to 5 (count, colours, letters, memory) in tools/games/.

Every sentence the games say is a complete line in the JSON, so build_games.py can list it in voice/lines.json and the
daily robot can record it with Miss Emma's voice. The games never join words into new sentences.
Run:  python3 tools/games/make_little.py && python3 tools/build_games.py count colours letters memory
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))

PRAISE = ["Yes!", "Well done!", "Clever you!", "That's right!", "Super!", "Hooray!"]
TRY = ["Oops! Try again.", "Not that one. Try again!", "Have another look."]
END = ["You did it! Here is a sticker for you.", "Hooray! You earned a sticker."]
HOME = ["Pick a game. Tap a picture to start."]
STICKERS = ["🦄", "🐼", "🦁", "🐸", "🦋", "🐙", "🦒", "🐧", "🦕", "🐢", "🦉", "🐝", "🐬", "🦩", "🐵", "🦔",
            "🌈", "🚀", "🌻", "🍓", "🍩", "🧁", "🎈", "⭐", "🌟", "🍉", "🚂", "🍄", "🌵", "🐌"]
NUMS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"]


def common(extra):
    return {"praise": PRAISE, "try": TRY, "end": END, "home": HOME, "stickers": STICKERS, **extra}


def lines_of(d):
    out = []
    def walk(x):
        if isinstance(x, str):
            if any(c.isalpha() for c in x) and len(x) > 2: out.append(x)
        elif isinstance(x, list):
            for y in x: walk(y)
        elif isinstance(x, dict):
            for k, y in x.items():
                if k not in ("stickers", "levels", "items", "colours", "shapes", "letters", "pics", "id", "icon"): walk(y)
    walk(d)
    return out


# ---------- Counting Garden ----------
ITEMS = [  # emoji, one, many
    ["🍎", "apple", "apples"], ["🐞", "ladybird", "ladybirds"], ["🦆", "duck", "ducks"], ["⭐", "star", "stars"],
    ["🌸", "flower", "flowers"], ["🐟", "fish", "fish"], ["🎈", "balloon", "balloons"], ["🦋", "butterfly", "butterflies"],
    ["🚗", "car", "cars"], ["🍌", "banana", "bananas"], ["🐸", "frog", "frogs"], ["🧁", "cupcake", "cupcakes"]]
count = common({
    "items": ITEMS,
    "tapCount": {it[0]: f"Tap the {it[2]} to count them." for it in ITEMS},
    "howMany": {it[0]: f"How many {it[2]}?" for it in ITEMS},
    "counted": [""] + [f"{NUMS[n].capitalize()}! You counted {NUMS[n]}." if n > 1 else "One! You counted one." for n in range(1, 11)],
    "num": [""] + [NUMS[n].capitalize() + "!" for n in range(1, 11)],
    "findNum": [""] + [f"Find the number {NUMS[n]}." for n in range(1, 11)],
    "more": "Which side has more?",
    "moreYes": "Yes! That side has more.",
    "fewer": "Which side has fewer?",
    "fewerYes": "Yes! That side has fewer.",
    "levels": [
        {"id": "tap5", "icon": "👆", "title": "Tap and count to 5", "kind": "tap", "max": 5},
        {"id": "how5", "icon": "🍎", "title": "How many? Up to 5", "kind": "how", "max": 5},
        {"id": "find5", "icon": "🔢", "title": "Find the number 1 to 5", "kind": "find", "max": 5},
        {"id": "more", "icon": "⚖️", "title": "Which has more?", "kind": "more", "max": 6},
        {"id": "tap10", "icon": "🖐️", "title": "Tap and count to 10", "kind": "tap", "max": 10},
        {"id": "how10", "icon": "🧺", "title": "How many? Up to 10", "kind": "how", "max": 10},
        {"id": "find10", "icon": "🔟", "title": "Find the number 1 to 10", "kind": "find", "max": 10},
        {"id": "fewer", "icon": "🪶", "title": "Which has fewer?", "kind": "fewer", "max": 8}],
})

# ---------- Rainbow Shapes ----------
COLOURS = [["red", "#E53935"], ["blue", "#1E88E5"], ["yellow", "#FDD835"], ["green", "#43A047"],
           ["orange", "#FB8C00"], ["purple", "#8E24AA"], ["pink", "#F06292"], ["brown", "#8D6E63"]]
SHAPES = ["circle", "square", "triangle", "star", "heart", "rectangle", "oval", "diamond"]
colours = common({
    "colours": COLOURS, "shapes": SHAPES,
    "tapColour": {c: f"Tap the {c} balloon." for c, _ in COLOURS},
    "tapShape": {s: f"Tap the {s}." for s in SHAPES},
    "tapBoth": {f"{c} {s}": f"Tap the {c} {s}." for c, _ in COLOURS[:4] for s in SHAPES[:6]},
    "name": {c: c.capitalize() + "!" for c, _ in COLOURS} | {s: f"A {s}!" if s[0] not in "aeiou" else f"An {s}!" for s in SHAPES},
    "sort": "Put it in the bucket with the same colour.",
    "big": "Tap the big one.", "small": "Tap the small one.",
    "levels": [
        {"id": "col4", "icon": "🎈", "title": "Find the colour", "kind": "colour", "n": 4},
        {"id": "shp4", "icon": "🔺", "title": "Find the shape", "kind": "shape", "n": 4},
        {"id": "size", "icon": "🐘", "title": "Big and small", "kind": "size"},
        {"id": "sort", "icon": "🪣", "title": "Colour buckets", "kind": "sort", "n": 4},
        {"id": "col8", "icon": "🌈", "title": "More colours", "kind": "colour", "n": 8},
        {"id": "shp8", "icon": "⭐", "title": "More shapes", "kind": "shape", "n": 8},
        {"id": "both", "icon": "🎨", "title": "Colour and shape", "kind": "both"},
        {"id": "sort8", "icon": "🧺", "title": "More colour buckets", "kind": "sort", "n": 6}],
})

# ---------- ABC Safari ----------
LETTERS = [["a", "apple", "🍎"], ["b", "ball", "⚽"], ["c", "cat", "🐱"], ["d", "dog", "🐶"], ["e", "egg", "🥚"],
           ["f", "fish", "🐟"], ["g", "goat", "🐐"], ["h", "hat", "🎩"], ["i", "insect", "🐜"], ["j", "jar", "🫙"],
           ["k", "kite", "🪁"], ["l", "lion", "🦁"], ["m", "moon", "🌙"], ["n", "nose", "👃"], ["o", "octopus", "🐙"],
           ["p", "pig", "🐷"], ["q", "queen", "👸"], ["r", "rabbit", "🐰"], ["s", "sun", "☀️"], ["t", "tiger", "🐯"],
           ["u", "umbrella", "☂️"], ["v", "van", "🚐"], ["w", "whale", "🐳"], ["x", "x-ray", "🩻"], ["y", "yo-yo", "🪀"],
           ["z", "zebra", "🦓"]]
letters = common({
    "letters": LETTERS,
    "isFor": {l: f"{l.upper()} is for {w}." for l, w, _ in LETTERS},
    "find": {l: f"Find the letter {l.upper()}." for l, _, _ in LETTERS},
    "starts": {l: f"Which picture starts with {l.upper()}?" for l, _, _ in LETTERS},
    "small": {l: f"Find the small {l}." for l, _, _ in LETTERS},
    "explore": "Tap a letter to hear it.",
    "levels": [
        {"id": "meet", "icon": "🔤", "title": "Meet the letters", "kind": "meet"},
        {"id": "findAM", "icon": "🅰️", "title": "Find the letter A to M", "kind": "find", "from": 0, "to": 13},
        {"id": "findNZ", "icon": "🦓", "title": "Find the letter N to Z", "kind": "find", "from": 13, "to": 26},
        {"id": "startAM", "icon": "🍎", "title": "First sounds A to M", "kind": "starts", "from": 0, "to": 13},
        {"id": "startNZ", "icon": "🐷", "title": "First sounds N to Z", "kind": "starts", "from": 13, "to": 26},
        {"id": "small", "icon": "🔡", "title": "Big and small letters", "kind": "small", "from": 0, "to": 26}],
})

# ---------- Puzzle Pals ----------
PICS = ["🐶", "🐱", "🐰", "🐻", "🐼", "🦁", "🐸", "🐵", "🐷", "🐮", "🐔", "🐧", "🦉", "🐢", "🐙", "🐳",
        "🍎", "🍌", "🍓", "🍉", "🚗", "🚂", "🚀", "⚽", "🎈", "🌻", "🌈", "☀️", "🌙", "🍦", "🧸", "🎁"]
memory = common({
    "pics": PICS,
    "pairs": "Turn over two cards. Can you find a pair?",
    "pairYes": ["A pair!", "You found a pair!"],
    "shadow": "Which picture makes this shadow?",
    "odd": "Which one is different?",
    "next": "What comes next?",
    "levels": [
        {"id": "pairs2", "icon": "🃏", "title": "Find the pairs: 4 cards", "kind": "pairs", "n": 2},
        {"id": "shadow", "icon": "🌑", "title": "Shadow match", "kind": "shadow"},
        {"id": "odd", "icon": "🔍", "title": "Odd one out", "kind": "odd"},
        {"id": "pairs3", "icon": "🎴", "title": "Find the pairs: 6 cards", "kind": "pairs", "n": 3},
        {"id": "next", "icon": "➡️", "title": "What comes next?", "kind": "next"},
        {"id": "pairs4", "icon": "🧠", "title": "Find the pairs: 8 cards", "kind": "pairs", "n": 4},
        {"id": "pairs6", "icon": "🏆", "title": "Find the pairs: 12 cards", "kind": "pairs", "n": 6}],
})

for gid, d in (("count", count), ("colours", colours), ("letters", letters), ("memory", memory)):
    d["voice"] = sorted(set(lines_of(d)))
    json.dump(d, open(os.path.join(HERE, gid + ".json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(gid, len(d["voice"]), "voice lines")
