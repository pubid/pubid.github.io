import type { Publisher } from '../types'

export const nema: Publisher = {
  flavor: "nema",
  name: "NEMA",
  fullName: "National Electrical Manufacturers Association",
  category: "industry",
  description: "NEMA (the National Electrical Manufacturers Association) is the United States trade association of electrical equipment manufacturers. It publishes the NEMA Standards — the MG (Motors and Generators), MW (Magnet Wire) and the ANSI C-series (lamps) designations among them — many as ANSI-accredited joint standards (ANSI/NEMA, ANSI/ASHRAE/NEMA), and reaffirms or supersedes an edition with a trailing mark such as (R2024) or (RA2020).",
  website: "https://www.nema.org",
  syntaxNotes: "NEMA designations follow: [<copublishers>/]NEMA [Standard ]<series>[ |.]<number>-<year>[ (<R|RA|S><year>)] — NEMA MG 10070-2026, ANSI/NEMA C78.377-2017 (R2024), ANSI/ASHRAE/NEMA Standard 201-2016 (RA2020). The co-publisher chain ends in NEMA (the store's space form ANSI NEMA normalizes to the slash joint prefix); the series joins the number with a space (MG, MW) or a dot (C78); the edition year follows after a dash; the trailing reaffirmation mark is identity (the ANSI names).",
  urnPattern: "urn:nema:<number>[:<year>][:series.<series>][:affirm.<kind><year>][:copub.<chain>][:stdword][:<type>]  (a pubid-invented form — NEMA has no URN namespace; the modifiers are dot-prefixed and omitted when absent — urn:nema:10070:2026:series.MG:standard, urn:nema:377:2017:series.C78:affirm.R2024:copub.ansi:standard)",
  urnDocs: "/specs/nema-urn",
  relatedFlavors: ["ansi", "ashrae"],
  docTypes: [
    {
      key: "standard",
      title: "NEMA Standard",
      abbr: ["NEMA Standard", "Standard"],
      description: "A NEMA standard designation. The series token names the product family (MG — Motors and Generators, MW — Magnet Wire, the dotted ANSI series C78 — lamps); an optional co-publisher chain and reaffirmation mark complete it. The flavor's only document type.",
      examples: [
        { input: "NEMA MG 10070-2026" },
        { input: "ANSI/NEMA MW 01000-2025" },
        { input: "ANSI/NEMA C78.377-2017 (R2024)" },
        { input: "ANSI/ASHRAE/NEMA Standard 201-2016 (RA2020)" },
        { input: "NEMA 250-2014" },
    ],
    },
],
  components: [
    {
      name: "Co-publishers",
      description: "The joint-publisher chain ahead of NEMA, in printed order — ANSI, or ANSI/ASHRAE",
      attribute: "copublishers",
      dataType: "compound",
      example: "ANSI",
    },
    {
      name: "Series",
      description: "The product-family token: MG (Motors and Generators), MW (Magnet Wire) or the dotted ANSI series C78; absent on a bare designation (NEMA 250-2014)",
      attribute: "series",
      dataType: "enum",
      values: ["MG", "MW", "C78"],
      format: "Joined to the number with a space (MG 10070) or a dot (C78.377) — the separator is spelling only.",
      example: "MG",
    },
    {
      name: "Standard keyword",
      description: "The word Standard some designations carry (ANSI/ASHRAE/NEMA Standard 201-2016); spelling only",
      attribute: "standard_keyword",
      dataType: "string",
      example: "Standard",
    },
    {
      name: "Number",
      description: "The standard number within the series, kept as a string so leading zeros survive (01000)",
      attribute: "number",
      dataType: "string",
      format: "Digit string after the series (or the publisher when no series).",
      example: "10070",
    },
    {
      name: "Year",
      description: "The edition year after the number, joined by a dash (or a colon — spelling only)",
      attribute: "year",
      dataType: "year",
      format: "4-digit year.",
      example: "2026",
    },
    {
      name: "Affirmation",
      description: "The trailing reaffirmation / supersession mark — R (reaffirmed), RA (reaffirmed with amendments), S (superseded) plus the year of the action; identity, the ANSI names",
      attribute: "affirmation_kind",
      dataType: "compound",
      format: "(<kind><year>) — e.g. (R2024), (RA2020).",
      example: "R2024",
    },
],
  algebra: [
    { type: "Joint publication", description: "An ANSI (or ANSI/ASHRAE) co-publisher chain precedes NEMA", syntax: "[ANSI/]NEMA <series> <number>-<year>", example: "ANSI/NEMA MW 01000-2025" },
    { type: "Reaffirmation", description: "An edition reaffirmed in a later year carries the R mark", syntax: "<designation> (R<year>)", example: "ANSI/NEMA C78.377-2017 (R2024)" },
    { type: "Reaffirmation with amendments", description: "The RA mark names a reaffirmation that carried amendments", syntax: "<designation> (RA<year>)", example: "ANSI/ASHRAE/NEMA Standard 201-2016 (RA2020)" },
    { type: "Series separator", description: "The same series/number join prints with a dot on the ANSI C-series", syntax: "NEMA C78.<number>-<year>", example: "ANSI/NEMA C78.377-2017" },
],
}

export default nema
