import type { Publisher } from '../types'

export const bsh: Publisher = {
  flavor: "bsh",
  name: "BSH",
  fullName: "Bundesamt für Seeschifffahrt und Hydrographie — the Federal Maritime and Hydrographic Agency of Germany",
  category: "national",
  description: "BSH (the Bundesamt für Seeschifffahrt und Hydrographie) is Germany's federal maritime authority. It publishes the nautical publications mariners navigate by — handbooks, sailing directions, nautical charts and their corrections — each numbered by its BSH-Nr. The same number is the primary docidentifier of the BSH publications in the Relaton dataset (relaton-data-bsh), which is where the flavor's fixtures come from.",
  website: "https://www.bsh.de",
  syntaxNotes: "A BSH identifier is the BSH-Nr.: the publisher token BSH followed by the numeric publication number, printed with a space — BSH 20061 (Nordsee-Handbuch, südöstlicher Teil), BSH 2010. There is no type word, date, edition or stage in the designation; the number is kept as a string so a leading zero survives (BSH 00000 renders back as BSH 00000).",
  urnPattern: "urn:bsh:publication:<number>  (a pubid-invented form — BSH has no URN namespace in the IANA registry; e.g. urn:bsh:publication:20061)",
  urnDocs: "/specs/bsh-urn",
  relatedFlavors: ["iho", "iala", "wmo"],
  docTypes: [
    {
      key: "publication",
      title: "BSH publication",
      abbr: ["BSH"],
      description: "A BSH nautical publication named by its BSH-Nr. The flavor's only document type: every primary docidentifier of relaton-data-bsh is this shape.",
      examples: [
        { input: "BSH 20061" },
        { input: "BSH 20001" },
        { input: "BSH 2010" },
        { input: "BSH 5000" },
    ],
    },
],
  components: [
    {
      name: "Publisher",
      description: "The publisher token — always BSH",
      dataType: "enum",
      values: ["BSH"],
      example: "BSH",
    },
    {
      name: "Number",
      description: "The BSH-Nr. — the numeric publication number, kept as a string so leading zeros survive",
      attribute: "number",
      dataType: "string",
      format: "Digit string, printed after the publisher with a space.",
      example: "20061",
    },
],
  algebra: [],
}

export default bsh
