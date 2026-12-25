import type { Publisher } from '../types'

export const bsi_pfs: Publisher = {
  flavor: "bsi_pfs",
  logo: "/logos/bsi-logo.svg",
  name: "BSI (PFS)",
  fullName: "British Standards Institution — the PFS-compiled module-composition flavor",
  category: "national",
  description: "The PFS-compiled module-composition flavor of BSI (pubid#706 §4 — the first module-composition proof flavor, compiled from pubid-grammar's definitions/bsi.pfs). It is a peer of the coded bsi flavor: same registry, same input guards, same error namespace, same URNs. The composed definition binds the ISO/IEC inner formats, the EN overlay, the national prefix and the supplement core into one compiled flavor. On the whole 853-row corpus it is byte-identical with the coded bsi flavor — parse, human render, hash, URN and pubid-scheme URN.",
  website: "https://www.bsigroup.com",
  syntaxNotes: "The PFS twin accepts the same BSI designations as the coded bsi flavor — BS 10005:1995, BS EN 1073-2:2002, PAS 003:1994, DD 13:1974, AMD 11015 — and renders them back identically. Its published face is the one the coded flavor prints; the compiled twin adds no spelling of its own.",
  urnPattern: "urn:bsi:[publisher]:[prefix]:[number][:[-part]][:[-subpart]][:year][:month][:v[edition]][:type][:stage.[code]]  (identical to the coded bsi flavor on every corpus row — urn:bsi:bs:1073:-2:2002, urn:bsi:bs:10125:2014:amd:1:2016)",
  urnDocs: "/specs/bsi_pfs-urn",
  relatedFlavors: ["bsi", "cen_pfs", "iso", "iec"],
  docTypes: [
    {
      key: "british_standard",
      title: "British Standard (BS)",
      abbr: ["BS"],
      description: "A plain British Standard designation.",
      examples: [
        { input: "BS 10005:1995" },
        { input: "BS 1016-107.2:1991" },
        { input: "BS 1000A:1961" },
    ],
    },
    {
      key: "adopted_european_norm",
      title: "Adopted European Norm (BS EN)",
      abbr: ["BS EN"],
      description: "A European Norm adopted as a British Standard — the adopted EN rides the wrapper as its base.",
      examples: [
        { input: "BS EN 1073-2:2002" },
        { input: "BS EN 2591-B2:1994" },
        { input: "BS EN 50288-10-2:2015" },
    ],
    },
    {
      key: "adopted_international_standard",
      title: "Adopted International Standard (BS ISO / BS IEC)",
      abbr: ["BS IEC", "BS ISO"],
      description: "An ISO or IEC standard adopted as a British Standard.",
      examples: [
        { input: "BS IEC 60747-8:2000" },
        { input: "BS ISO 10302-1:2011" },
        { input: "BS IEC SRD 63188:2022" },
    ],
    },
    {
      key: "consolidated_identifier",
      title: "Consolidated identifier (BS …+A1)",
      abbr: ["+A"],
      description: "A base standard with its amendments incorporated — the consolidated bundle states its members and its consolidates edge.",
      examples: [
        { input: "BS 10125:2014+A1:2016" },
        { input: "BS EN 1005-1:2001+A1:2008" },
        { input: "BS 7870-1:2011+A1:2022" },
    ],
    },
    {
      key: "published_document",
      title: "Published Document (PD)",
      abbr: ["PD"],
      description: "BSI Published Documents.",
      examples: [
        { input: "PD 0017:2001" },
        { input: "PD 5730" },
        { input: "PD 6432-2:1969" },
    ],
    },
    {
      key: "publicly_available_specification",
      title: "Publicly Available Specification (PAS)",
      abbr: ["PAS"],
      description: "BSI Publicly Available Specifications.",
      examples: [
        { input: "PAS 003:1994" },
        { input: "PAS 2012-1:2025" },
    ],
    },
    {
      key: "draft_document",
      title: "Draft Document (DD)",
      abbr: ["DD"],
      description: "BSI Draft Documents (development drafts).",
      examples: [
        { input: "DD 136-2:1986" },
        { input: "DD 13:1974" },
    ],
    },
    {
      key: "technical_specification",
      title: "Technical Specification (TS)",
      abbr: ["TS"],
      description: "BSI Technical Specifications.",
      examples: [
        { input: "TS 1:1995" },
    ],
    },
    {
      key: "standalone_amendment",
      title: "Standalone Amendment (AMD)",
      abbr: ["AMD"],
      description: "An amendment published as its own document (face-only designation).",
      examples: [
        { input: "AMD 11015" },
    ],
    },
],
  components: [
    { name: "Publisher", description: "The publisher body, downcased in the URN — bs, dd, pd, disc …", attribute: "publisher", example: "bs" },
    { name: "Type", description: "The deliverable type token — BS, EN (adopted), IEC/ISO (adopted), PD, PAS, DD, TS", example: "BS" },
    { name: "Number", description: "The document number, kept as a string", attribute: "number", example: "10005" },
    { name: "Part", description: "The part number, its own dash-prefixed URN segment", attribute: "part", dataType: "string", example: "2" },
    { name: "Year", description: "The publication year", attribute: "year", dataType: "year", example: "1995" },
    { name: "Adopted document", description: "The adopted EN/ISO/IEC document the wrapper carries as its base", attribute: "adopted", dataType: "compound", example: "EN 1073-2:2002" },
    { name: "Consolidated identifiers", description: "The members of a consolidated bundle (+A1) and the consolidates edge that names its base", attribute: "ids", dataType: "compound", example: "BS 10125:2014+A1:2016" },
    { name: "Stage", description: "The typed stage code the corpus attests on the type-bearing rows — stage.published", attribute: "stage", example: "published" },
],
  algebra: [
    { type: "Adoption", description: "An adopted EN/ISO/IEC document rides the wrapper as its base", syntax: "BS EN [number]:[year]", example: "BS EN 1073-2:2002" },
    { type: "Consolidated", description: "Base + amendments as a consolidated bundle", syntax: "BS [number]:[year]+A[N]:[year]", example: "BS 10125:2014+A1:2016" },
    { type: "Standalone amendment", description: "An amendment published as its own document", syntax: "AMD [number]", example: "AMD 11015" },
    { type: "Type-bearing standard", description: "PD, PAS, DD and TS carry a type word and a typed stage tail", syntax: "[PD|PAS|DD|TS] [number]:[year]", example: "PAS 003:1994" },
],
}

export default bsi_pfs
