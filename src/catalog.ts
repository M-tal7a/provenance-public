import exported from "./collection.json";
import geo from "./map.json";

export type Artifact = (typeof exported)[number];
export const paths = geo;
export const objectUrl = (id: number) => "/artifact/" + id;
export const photo = (id: number, large = false) =>
  import.meta.env.BASE_URL + "art/" + id + (large ? "-large" : "") + ".webp";
export const periods = [
  [
    "Early Dynastic Period",
    "c. 3100–2686 BCE",
    "A name cut into stone could mark a burial. At Abydos, look at the small stela that carries the name of Niseret.",
  ],
  [
    "Old Kingdom",
    "c. 2686–2181 BCE",
    "Royal images stood in the landscape of the pyramids. Compare the carved stone figures of Menkaure and Sahure.",
  ],
  [
    "Middle Kingdom",
    "c. 2025–1700 BCE",
    "Royal portraits, letters and personal jewelry offer very different views of a society. Look for the objects found together in the tomb of Wah.",
  ],
  [
    "Second Intermediate Period",
    "c. 1700–1550 BCE",
    "Power was divided among rulers in different parts of Egypt. Small seals and inscribed objects help identify kings whose monuments are scarce.",
  ],
  [
    "New Kingdom",
    "c. 1550–1069 BCE",
    "Thebes became a center of monumental building and elaborate burials. Explore the temple sculpture of Hatshepsut and the painted coffins of Khonsu.",
  ],
  [
    "Third Intermediate Period",
    "c. 1069–664 BCE",
    "Different centers of authority emerged in the north and south. At Thebes, richly painted coffins carried religious imagery into the burial chamber.",
  ],
  [
    "Late Period",
    "c. 664–332 BCE",
    "Egyptian artists returned to forms from much earlier dynasties. A small object can evoke a visual tradition stretching back many centuries.",
  ],
  [
    "Ptolemaic Period",
    "c. 323–30 BCE",
    "Under the Ptolemies, Greek and Egyptian forms of royal representation coexisted. Notice the museum’s careful wording when a portrait has no secure identification.",
  ],
  [
    "Roman Period",
    "from 30 BCE",
    "Egypt became part of the Roman world. Funerary masks preserve changing fashions in hair, jewelry and portraiture alongside older burial practices.",
  ],
] as const;
export const chronology =
  "https://www.ucl.ac.uk/museums-static/digitalegypt/chronology/index.html";
export function inEra(o: Artifact, era: string) {
  return o.period.includes(era);
}
export function atSite(o: Artifact, site: string) {
  if (o.geographyType !== "From") return false;
  if (site === "Thebes") return o.region === "Upper Egypt, Thebes";
  return o.subregion?.startsWith(site) ?? false;
}
export const stories = [
  {
    id: "an-unwritten-name",
    key: 544184,
    title: "A king without an inscription",
    deck: "How a fragment of red quartzite came to bear the name of Senwosret III.",
    pair: 543935,
    sections: [
      [
        "A face in stone",
        "Start at the eyes. The upper lids hang low. Fine grooves descend across the cheeks, and a narrow mouth closes over a short chin. Most of the head is missing, but the sculptor’s choices are still legible.",
      ],
      [
        "Recognizing a ruler",
        "There is no inscription naming the sitter. The Met identifies Senwosret III through comparison with other images of the king. His portraits often show the weight of age in a way that sets them apart from the youthful faces of many other rulers.",
      ],
      [
        "Two kinds of knowledge",
        "Compare this fragment with the seated Menkaure. The difference in the treatment of the face is visible at once. But recognizing the subject tells us little about the later journey of the stone. The museum records a purchase in 1926. Its credit names a source of funding and leaves the seller unidentified.",
      ],
    ],
  },
  {
    id: "a-mask-for-khonsu",
    key: 544709,
    title: "A mask for Khonsu",
    deck: "Paint, wood and linen connect a family burial at Deir el-Medina to a museum in New York.",
    pair: 544705,
    sections: [
      [
        "Made to fit",
        "Khonsu’s painted mask once covered his head and shoulders. Its wooden structure supports cartonnage, a material built from linen and plaster. The curve of the shoulders echoes the shape of the inner coffin that enclosed him.",
      ],
      [
        "A family tomb",
        "Khonsu was buried alongside members of several generations of his family in the tomb of Sennedjem. The Met records excavations by the Egyptian Antiquities Service and Gaston Maspero during the 1885–86 season.",
      ],
      [
        "An acquisition in 1886",
        "A museum bulletin describes how the Egyptian government allowed The Met to purchase a group of objects from this burial. The mask’s accession record dates to 1886. Its credit acknowledges several donors without naming a former owner.",
      ],
    ],
  },
  {
    id: "the-eye-of-hatshepsut",
    key: 544450,
    title: "The eye of Hatshepsut",
    deck: "Three restorations of a seated queen reveal how ideas about repair change over time.",
    pair: 544442,
    sections: [
      [
        "Two sets of fragments",
        "The statue visitors see today came together from pieces with different histories. The Egyptian Museum in Berlin had owned much of the lower section since 1845. The Met found other fragments at Deir el-Bahri. An exchange reunited the pieces in New York in 1929.",
      ],
      [
        "Where to draw the line",
        "In the 1930s, restorers filled cracks and losses with painted plaster. In 1979, a new treatment set the fills back from the stone surface. Visitors could see the breaks more clearly, but the damage across the face dominated the sculpture.",
      ],
      [
        "Looking across the face",
        "In 1993 a conservator, a curator and the reproduction studio tried another approach. They used a reversed cast of the right eye to guide the reconstruction of the left. The result invites a close look at the boundary between ancient carving and modern repair.",
      ],
    ],
  },
];
export const featured = [
  544184, 544709, 545154, 544690, 543864, 544442, 544321, 545447, 544450,
  545116, 544228, 545147,
];
const rank = (id: number) =>
  featured.includes(id) ? featured.indexOf(id) : 100;
export const objects = [...exported].sort(
  (a, b) => rank(a.objectID) - rank(b.objectID),
);
export const find = (id: number) => objects.find((o) => o.objectID === id);
export const unique = (values: (string | null)[]) =>
  [...new Set(values.filter((s): s is string => Boolean(s)))].sort((a, b) =>
    a.localeCompare(b, "en", { numeric: true }),
  );
export const materials = (o: Artifact) =>
  o.medium
    .split(/[,;]/)
    .map((m) => m.trim().toLowerCase())
    .filter(Boolean);
