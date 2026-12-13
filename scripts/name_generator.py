
import random
import json
from pathlib import Path

# Directories
BASE_DIR = Path(__file__).parent
OUTPUT_DIR = BASE_DIR / "out"
FILTER_FILE = BASE_DIR / "bad-words.txt"

# Name generation
VOWELS = "aaeeiioou"
CONSONANTS = "bbddffgghjkkllmmnnpprrsssttvwz"

# Clusters
ONSET_CLUSTERS = ["bl", "br", "dr", "fl", "fr", "gl", "gr", "pl", "pr",
                  "sk", "sl", "sn", "st", "tr", "sh", "th"]
MEDIAL_CLUSTERS = ["nd", "nt", "rk", "rt", "st", "lt", "mp", "rn",
                   "lk", "rd", "ld", "nk", "sk", "rm", "lm"]
END_CLUSTERS = ["nd", "nt", "rk", "st", "lt", "mp", "rn", "lk", "ld", "rd"]

# C=consonant  V=vowel  L=onset cluster  M=medial cluster  E=end cluster
PATTERNS = {
    4: ["CVCV", "CVE"],
    5: ["CVCVC", "CVMV", "LVCV", "VCVCV"],
}

TOKENS = {
    "C" : CONSONANTS,
    "V" : VOWELS,
    "L" : ONSET_CLUSTERS,
    "M" : MEDIAL_CLUSTERS,
    "E" : END_CLUSTERS
}

def load_bad_words():
    if not FILTER_FILE.exists():
        print("Bad word list not found twin!")
        return set()
    
    words = set()
    with open(FILTER_FILE, "r", encoding="utf-8") as file:
        for line in file:
            word = line.strip().casefold()
            if word and not word.startswith("#"):
                words.add(word)
    return words

def contains_bad_word(name, bad_words):
    normalized = name.casefold()
    return any(bad in normalized for bad in bad_words)


def generate_name(rng=random):
    length = rng.choice([4, 5])
    pattern = rng.choice(PATTERNS[length])
    return "".join(rng.choice(TOKENS[token]) for token in pattern).capitalize()

def generate_names(amount, bad_words, rng=random):
    names = set()
    attempts = 0
    max_attempts = amount * 200
    
    while len(names) < amount and attempts < max_attempts:
        attempts += 1
        name = generate_name(rng)
        if name not in names and not contains_bad_word(name, bad_words):
            names.add(name)
    
    if len(names) < amount:
        raise RuntimeError(
            f"Could only generate {len(names)} unique names out of {amount}. "
            "Try a smaller amount or add more patterns/clusters."
        )
    
    result = list(names)
    return sorted(result)
            
def export_json(names, filename="names.json"):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    output_path = OUTPUT_DIR / filename
    temp_path = output_path.with_suffix(".txt")
    
    with open(temp_path, "w", encoding="utf-8") as file:
        json.dump(names, file, indent=4, ensure_ascii=False)
    temp_path.replace(output_path)  # atomic swap

    print(f"Saved {len(names)} names to {output_path}")

def ask_amount():
    while True:
        raw = input("How many names? ").strip()
        if raw.isdigit() and int(raw) > 0:
            return int(raw)
        print("Please enter a positive whole number.")


if __name__ == "__main__":
    bad_words = load_bad_words()
    print(f"Loaded {len(bad_words)} prohibited words.")

    amount = ask_amount()
    names = generate_names(amount, bad_words)
    export_json(names)

    print(f"Successfully generated {len(names)} names!")

