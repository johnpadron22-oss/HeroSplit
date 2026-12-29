// Decoder lines: a one-glance "who is this?" hint shown under each workout
// title so the trademark-safe program names stay legible ("which hero is this?").
//
// Keyed by SLUG, never by display name — slugs are stable, names are not.
// Purely client-side copy; no database column backs this.
export const DECODERS: Record<string, string> = {
  // ── Heroes (non-anime) ──
  "night-acrobat": "the acrobat raised in the bat's shadow",
  "agile-climber": "the wall-crawling web-slinger",
  "night-detective": "the caped detective of a dark city",
  "solar-sentinel": "the last son of a fallen planet",
  "armored-inventor": "the billionaire in the powered suit",
  "gamma-hero": "the gamma-powered rage giant",
  "shield-soldier": "the star-spangled super-soldier",
  "speedster": "the fastest man alive",
  "ocean-king": "the king beneath the waves",
  "hooded-archer": "the hooded vigilante archer",
  "sensory-fighter": "blind, but sees by sound",
  "feral-brawler": "the healing, clawed berserker",
  "storm-bringer": "the hammer-wielding god of thunder",
  "jungle-king": "the ape-raised lord of the jungle",
  "tactical-agent": "the lone stealth-ops infiltrator",
  "retired-assassin": "the hitman pulled out of retirement",
  "spartan-warrior": "the vengeful Spartan demigod",

  // ── Anime (hero or villain) ──
  "nine-tails-ninja": "the ninja with a fox sealed inside",
  "rubber-pirate": "the stretchy straw-hat captain",
  "rogue-brawler": "the exiled rival ninja",
  "banished-prince": "the proud, exiled warrior prince",
  "proud-prince": "the explosive, hot-headed ace",
  "everyday-hero": "the bored hero who wins in one punch",
  "blindfolded-sorcerer": "the strongest sorcerer, eyes covered",
  "elite-scout": "humanity's strongest soldier",
  "cursed-king": "the king of curses in a borrowed body",
  "energy-warrior": "the ki-channeling martial artist",
  "legendary-warlord": "the unstoppable legendary warrior",
  "alien-warlord": "the galaxy-conquering tyrant",
  "golden-challenger": "the arrogant golden-armored king",
  "vampire-lord": "the immortal who hunts his own kind",
  "underground-fighter": "the bare-knuckle pit champion",
  "shadow-hunter": "the hunter who commands an army of shadows",
  "cursed-hunter": "the kind-hearted demon-slaying swordsman",
  "rabbit-brawler": "the high-kicking rabbit hero",

  // ── Villains (non-anime) ──
  "lethal-brute": "the fanged symbiote that bonds to a host",
  "mad-giant": "the cosmic tyrant chasing balance",
  "masked-titan": "the masked powerhouse who breaks heroes",
  "hooded-brawler": "the gun-toting, red-hooded anti-hero",
  "regenerating-mercenary": "the wisecracking, healing mercenary",
};

export function decoderFor(slug: string): string | undefined {
  return DECODERS[slug];
}
