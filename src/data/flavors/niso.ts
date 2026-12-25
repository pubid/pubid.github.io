import type { Publisher } from '../types'

export const niso: Publisher = {
  flavor: "niso",
  name: "NISO",
  fullName: "National Information Standards Organization",
  category: "industry",
  description: "NISO (the National Information Standards Organization) is a United States non-profit standards body for information services, libraries, publishers and their vendors. Its outputs are Recommended Practices (RP) and Technical Reports (TR), numbered in a single series with the year of the edition. The flavor's fixtures are sampled from NISO's Crossref deposits (prefix 10.3789).",
  website: "https://niso.org",
  syntaxNotes: "NISO identifiers follow: NISO [RP|TR]-[number]-[year] — NISO RP-30-2020, NISO TR-06-2017. The 2005–2006 series prints the year first (NISO RP-2005-02); the order is a spelling facet of the record (year_first) and is kept on render. The series number is a string, so a leading zero survives (TR-06). Joint ANSI/NISO designations (ANSI/NISO Z39.88-2004) are ANSI identifiers and belong to the ANSI flavor.",
  urnPattern: "urn:niso:[rp|tr]:<number>:<year>  (a pubid-invented form — NISO has no URN namespace; the segments follow the printed order, so the 2005–2006 series is urn:niso:rp:2005:02 and the current series urn:niso:rp:30:2020)",
  urnDocs: "/specs/niso-urn",
  relatedFlavors: ["ansi", "nist"],
  docTypes: [
    {
      key: "recommended_practice",
      title: "Recommended Practice (RP)",
      abbr: ["RP"],
      description: "NISO Recommended Practices — the body's main output. Numbered with the edition year (NISO RP-30-2020); the 2005–2006 series carried the year in the first position (NISO RP-2005-02).",
      examples: [
        { input: "NISO RP-30-2020" },
        { input: "NISO RP-24-2019" },
        { input: "NISO RP-2005-02" },
        { input: "NISO RP-30" },
    ],
    },
    {
      key: "technical_report",
      title: "Technical Report (TR)",
      abbr: ["TR"],
      description: "NISO Technical Reports, numbered in the TR series with the edition year.",
      examples: [
        { input: "NISO TR-06-2017" },
    ],
    },
],
  components: [
    {
      name: "Publisher",
      description: "The publisher token — always NISO",
      dataType: "enum",
      values: ["NISO"],
      example: "NISO",
    },
    {
      name: "Type",
      description: "The series word: RP (Recommended Practice) or TR (Technical Report)",
      dataType: "enum",
      values: ["RP", "TR"],
      example: "RP",
    },
    {
      name: "Number",
      description: "The series number, kept as a string to preserve zero padding (\"06\", not 6)",
      attribute: "number",
      dataType: "string",
      format: "Digit string.",
      example: "30",
    },
    {
      name: "Year",
      description: "The edition year; absent on a bare series reference (NISO RP-30)",
      attribute: "date",
      dataType: "year",
      format: "4-digit year after the number, or in the first position for the 2005–2006 series.",
      example: "2020",
    },
    {
      name: "Year-first order",
      description: "Whether the record prints the year before the number (the 2005–2006 series). Spelling only — equality skips it.",
      attribute: "year_first",
      dataType: "enum",
      values: ["true", "false"],
      example: "true",
    },
],
  algebra: [
    { type: "Current series", description: "Number first, then the year", syntax: "NISO RP-[number]-[year]", example: "NISO RP-30-2020" },
    { type: "2005–2006 series", description: "Year first, then the number", syntax: "NISO RP-[year]-[number]", example: "NISO RP-2005-02" },
    { type: "Technical Report", description: "The TR series word replaces RP", syntax: "NISO TR-[number]-[year]", example: "NISO TR-06-2017" },
    { type: "Bare series reference", description: "A number without an edition year", syntax: "NISO RP-[number]", example: "NISO RP-30" },
],
}

export default niso
