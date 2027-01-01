export type Language = "en" | "de";
export type Localized = Record<Language, string>;
export type TitleKind = "movie" | "series";

export type CatalogTitle = {
  id: string;
  slug: string;
  kind: TitleKind;
  title: Localized;
  originalTitle?: string;
  description: Localized;
  year: number;
  rating: string;
  age: string;
  genres: Record<Language, string[]>;
  duration?: number;
  seasons?: number;
  cast: string[];
  director: string;
  poster: string;
  artwork: string;
  badge?: Localized;
};

export const catalog: CatalogTitle[] = [
  {
    id: "after-the-blue-hour", slug: "after-the-blue-hour", kind: "movie",
    title: { en: "After the Blue Hour", de: "Nach der blauen Stunde" },
    description: {
      en: "On the edge of a sleeping coast, a cartographer returns to the island she left behind and finds a message drawn into the tide.",
      de: "An einer stillen Küste kehrt eine Kartografin auf die Insel ihrer Kindheit zurück und entdeckt eine Botschaft, die die Gezeiten freigeben.",
    },
    year: 2025, rating: "8.4", age: "12+", genres: { en: ["Drama", "Mystery"], de: ["Drama", "Mystery"] }, duration: 118,
    cast: ["Mara Voss", "Elias Reed", "Noah Bell"], director: "Lena Hart", poster: "/artwork/blue-hour.svg", artwork: "/artwork/blue-hour.svg", badge: { en: "CINERA ORIGINAL", de: "CINERA ORIGINAL" },
  },
  {
    id: "the-glass-horizon", slug: "the-glass-horizon", kind: "movie",
    title: { en: "The Glass Horizon", de: "Der gläserne Horizont" },
    description: {
      en: "A quiet architect is drawn into a future city where every building remembers the people who lived inside it.",
      de: "Eine zurückhaltende Architektin gerät in eine Zukunftsstadt, in der jedes Gebäude die Menschen in seinem Inneren erinnert.",
    },
    year: 2024, rating: "8.1", age: "12+", genres: { en: ["Sci-Fi", "Drama"], de: ["Sci-Fi", "Drama"] }, duration: 126,
    cast: ["Ari Tan", "Milo James", "Sana Cole"], director: "Theo Wren", poster: "/artwork/glass-city.svg", artwork: "/artwork/glass-city.svg",
  },
  {
    id: "northline", slug: "northline", kind: "series",
    title: { en: "Northline", de: "Northline" },
    description: {
      en: "A remote mountain rail station becomes the meeting point for strangers with nowhere else to go.",
      de: "Ein abgelegener Bahnhof in den Bergen wird zum Treffpunkt für Fremde, die sonst nirgendwohin können.",
    },
    year: 2025, rating: "9.0", age: "16+", genres: { en: ["Drama", "Mystery"], de: ["Drama", "Mystery"] }, seasons: 2,
    cast: ["Luca Meyer", "Nora Vale", "Jonas King"], director: "Mina Sol", poster: "/artwork/northline.svg", artwork: "/artwork/northline.svg",
  },
  {
    id: "wild-atlas", slug: "wild-atlas", kind: "series",
    title: { en: "Wild Atlas", de: "Wilder Atlas" },
    description: {
      en: "Two siblings set out to map the last untouched places on Earth and discover what home means along the way.",
      de: "Zwei Geschwister kartieren die letzten unberührten Orte der Erde und entdecken unterwegs, was Heimat bedeutet.",
    },
    year: 2025, rating: "8.7", age: "6+", genres: { en: ["Adventure", "Family"], de: ["Abenteuer", "Familie"] }, seasons: 1,
    cast: ["Talia Moss", "Rafi Stone", "Clara Wynn"], director: "Iris Park", poster: "/artwork/wild-atlas.svg", artwork: "/artwork/wild-atlas.svg",
  },
  {
    id: "the-last-orchard", slug: "the-last-orchard", kind: "movie",
    title: { en: "The Last Orchard", de: "Der letzte Obstgarten" },
    description: {
      en: "When a drought reaches their valley, a family must decide what they are willing to leave behind to begin again.",
      de: "Als die Dürre ihr Tal erreicht, muss eine Familie entscheiden, was sie für einen Neuanfang zurücklassen kann.",
    },
    year: 2023, rating: "8.6", age: "12+", genres: { en: ["Drama", "Family"], de: ["Drama", "Familie"] }, duration: 109,
    cast: ["Mae Rivers", "Ava Lorne", "Henry Wells"], director: "Elena Brooks", poster: "/artwork/orchard.svg", artwork: "/artwork/orchard.svg",
  },
  {
    id: "signal-zero", slug: "signal-zero", kind: "series",
    title: { en: "Signal Zero", de: "Signal Null" },
    description: {
      en: "A late-night radio host starts receiving calls from a town that disappeared from every map.",
      de: "Eine Radiomoderatorin erhält nachts Anrufe aus einer Stadt, die von jeder Karte verschwunden ist.",
    },
    year: 2024, rating: "8.9", age: "16+", genres: { en: ["Thriller", "Mystery"], de: ["Thriller", "Mystery"] }, seasons: 3,
    cast: ["Rhea Lane", "Finn Archer", "Caleb Ford"], director: "Samir Wells", poster: "/artwork/signal.svg", artwork: "/artwork/signal.svg",
  },
  {
    id: "the-golden-hour", slug: "the-golden-hour", kind: "movie",
    title: { en: "The Golden Hour", de: "Die goldene Stunde" },
    description: {
      en: "A portrait photographer reconnects with her brother during one summer in a city that never stands still.",
      de: "Eine Porträtfotografin findet im Sommer zurück zu ihrem Bruder – in einer Stadt, die niemals stillsteht.",
    },
    year: 2025, rating: "7.9", age: "12+", genres: { en: ["Romance", "Drama"], de: ["Romanze", "Drama"] }, duration: 101,
    cast: ["Nia Summers", "Theo Grant", "Leo Ford"], director: "June Ellis", poster: "/artwork/golden-hour.svg", artwork: "/artwork/golden-hour.svg",
  },
  {
    id: "the-deep-current", slug: "the-deep-current", kind: "movie",
    title: { en: "The Deep Current", de: "Die tiefe Strömung" },
    description: {
      en: "A research crew below the ice receives a transmission that could rewrite everything they know about the ocean.",
      de: "Ein Forschungsteam unter dem Eis empfängt ein Signal, das sein Wissen über den Ozean verändern könnte.",
    },
    year: 2024, rating: "8.3", age: "12+", genres: { en: ["Sci-Fi", "Thriller"], de: ["Sci-Fi", "Thriller"] }, duration: 114,
    cast: ["Asha Noor", "Ben Holt", "Ivo Marek"], director: "Kira Bell", poster: "/artwork/deep-current.svg", artwork: "/artwork/deep-current.svg",
  },
  {
    id: "small-hours", slug: "small-hours", kind: "series",
    title: { en: "Small Hours", de: "Kleine Stunden" },
    description: {
      en: "Behind the counter of an all-night bakery, the city shares its secrets one warm loaf at a time.",
      de: "Hinter dem Tresen einer Nachtbäckerei erzählt die Stadt ihre Geheimnisse – mit jedem warmen Brot.",
    },
    year: 2023, rating: "8.2", age: "6+", genres: { en: ["Comedy", "Drama"], de: ["Komödie", "Drama"] }, seasons: 2,
    cast: ["Mia Hart", "Rory Chase", "Ada Flores"], director: "Pia Monroe", poster: "/artwork/small-hours.svg", artwork: "/artwork/small-hours.svg",
  },
  {
    id: "quiet-earth", slug: "quiet-earth", kind: "movie",
    title: { en: "A Quiet Earth", de: "Eine stille Erde" },
    description: {
      en: "After a strange blackout, a botanist travels across an empty landscape to find the people she loves.",
      de: "Nach einem rätselhaften Stromausfall reist eine Botanikerin durch eine leere Landschaft zu den Menschen, die sie liebt.",
    },
    year: 2022, rating: "8.8", age: "12+", genres: { en: ["Adventure", "Drama"], de: ["Abenteuer", "Drama"] }, duration: 121,
    cast: ["Mara Voss", "Eli Quinn", "Sage Turner"], director: "Lena Hart", poster: "/artwork/quiet-earth.svg", artwork: "/artwork/quiet-earth.svg",
  },
  {
    id: "paper-kingdom", slug: "paper-kingdom", kind: "series",
    title: { en: "Paper Kingdom", de: "Papierkönigreich" },
    description: {
      en: "A young illustrator discovers that the figures in her unfinished book have begun to write back.",
      de: "Eine junge Illustratorin entdeckt, dass die Figuren in ihrem unfertigen Buch zurückschreiben.",
    },
    year: 2025, rating: "8.5", age: "6+", genres: { en: ["Fantasy", "Family"], de: ["Fantasy", "Familie"] }, seasons: 1,
    cast: ["Lila Moon", "Evan West", "Rafi Stone"], director: "Cleo Martin", poster: "/artwork/paper-kingdom.svg", artwork: "/artwork/paper-kingdom.svg",
  },
  {
    id: "midnight-archive", slug: "midnight-archive", kind: "movie",
    title: { en: "The Midnight Archive", de: "Das Mitternachtsarchiv" },
    description: {
      en: "A night archivist uncovers a collection of letters that seem to predict the next day.",
      de: "Eine Archivarin entdeckt Briefe, die den nächsten Tag vorherzusagen scheinen.",
    },
    year: 2024, rating: "8.0", age: "12+", genres: { en: ["Mystery", "Thriller"], de: ["Mystery", "Thriller"] }, duration: 112,
    cast: ["Nora Vale", "Milo James", "Sana Cole"], director: "Theo Wren", poster: "/artwork/signal.svg", artwork: "/artwork/signal-wide.svg",
  },
  {
    id: "summer-atlas", slug: "summer-atlas", kind: "movie",
    title: { en: "Summer Atlas", de: "Sommeratlas" },
    description: {
      en: "Three old friends retrace a road trip from their youth and find that the route has changed less than they have.",
      de: "Drei alte Freunde fahren ihre frühere Sommerroute noch einmal – und merken, wie sehr sie sich selbst verändert haben.",
    },
    year: 2021, rating: "7.8", age: "6+", genres: { en: ["Adventure", "Comedy"], de: ["Abenteuer", "Komödie"] }, duration: 98,
    cast: ["Clara Wynn", "Jonas King", "Mae Rivers"], director: "Iris Park", poster: "/artwork/wild-atlas.svg", artwork: "/artwork/wild-atlas-wide.svg",
  },
  {
    id: "blue-remembering", slug: "blue-remembering", kind: "series",
    title: { en: "Blue Remembering", de: "Was das Blau erinnert" },
    description: {
      en: "A marine biologist returns to her hometown to restore a reef and reckon with an old promise.",
      de: "Eine Meeresbiologin kehrt in ihre Heimat zurück, um ein Riff zu retten und ein altes Versprechen einzulösen.",
    },
    year: 2022, rating: "8.1", age: "12+", genres: { en: ["Drama", "Romance"], de: ["Drama", "Romanze"] }, seasons: 1,
    cast: ["Asha Noor", "Elias Reed", "Talia Moss"], director: "June Ellis", poster: "/artwork/blue-hour.svg", artwork: "/artwork/blue-hour-wide.svg",
  },
];

export const featuredTitle = catalog[0];

export function getTitleBySlug(slug: string) {
  return catalog.find((item) => item.slug === slug);
}

export function matchesSearch(item: CatalogTitle, query: string, language: Language) {
  const terms = [item.title[language], item.title.en, item.originalTitle ?? "", item.director, ...item.cast, ...item.genres[language], ...item.genres.en];
  return terms.some((term) => term.toLocaleLowerCase(language).includes(query.toLocaleLowerCase(language)));
}
