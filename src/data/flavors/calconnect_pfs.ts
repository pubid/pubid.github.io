import type { Publisher } from '../types'

export const calconnect_pfs: Publisher = {
  flavor: "calconnect_pfs",
  logo: "/logos/calconnect-logo.svg",
  name: "CalConnect (PFS)",
  fullName: "The Calendaring and Scheduling Consortium — the PFS-compiled dev alias flavor",
  category: "industry",
  description: "The PFS-compiled dev alias of the calconnect scheme (pubid#706 §8 — the acceptance port, compiled from pubid-grammar's definitions/calconnect.pfs). The definition declares the scheme-canonical schema — same atoms, tokens and core as the coded flavor — so the compiled twin is byte-identical with the coded calconnect flavor on the whole 189-row corpus: parse, human render, hash, URN and pubid-scheme URN. Pubid.parse keeps routing CC-faced strings to the coded flavor; the alias is reached through Pubid::CalconnectPfs.parse.",
  website: "https://www.calconnect.org",
  syntaxNotes: "The PFS twin accepts the same designations as the coded CalConnect flavor — CC 18011:2018, CC/DIR 10006:2019, CC/WD 51017:2024-07-23, CC/A 0001:2000 — and renders them back identically.",
  urnPattern: "urn:calconnect:[<series>:]<number>[:<date>]  (identical to the coded calconnect flavor — the namespace is urn:calconnect, not urn:cc; the series keeps its printed case and an absent segment is omitted — urn:calconnect:WD:51017:2024-07-23, urn:calconnect:18011:2018)",
  urnDocs: "/specs/calconnect_pfs-urn",
  relatedFlavors: ["calconnect", "ietf", "iso"],
  docTypes: [
    {
      key: "standard",
      title: "CalConnect Standard (CC)",
      abbr: ["CC"],
      description: "A CalConnect standard, directive or working draft — the optional series letter follows the CC token after a slash (A, WD, DIR), and a working draft may carry a full ISO date.",
      examples: [
        { input: "CC 18011:2018" },
        { input: "CC/DIR 10006:2019" },
        { input: "CC/WD 51017:2024-07-23" },
        { input: "CC/A 0001:2000" },
        { input: "CC 18011" },
    ],
    },
],
  components: [
    { name: "Publisher", description: "CC — the canonical publisher token; it never enters the URN", example: "CC" },
    { name: "Series", description: "The optional series letter or token after the slash (A, WD, DIR); its printed case is kept", attribute: "series", example: "WD" },
    { name: "Number", description: "The document number, kept as a string so leading zeros and sub-part separators survive (0001, 0812-1)", attribute: "number", example: "51017" },
    { name: "Date", description: "The publication date — a year, or a full date on a working draft", attribute: "date", example: "2024-07-23" },
],
  algebra: [
    { type: "Standard", description: "A CalConnect standard without a series", syntax: "CC <number>:<year>", example: "CC 18011:2018" },
    { type: "With series", description: "The series token follows the publisher after a slash", syntax: "CC/<series> <number>:<date>", example: "CC/DIR 10006:2019" },
    { type: "Full date", description: "A working draft's full-date form", syntax: "CC/WD <number>:<year>-<month>-<day>", example: "CC/WD 51017:2024-07-23" },
],
}

export default calconnect_pfs
