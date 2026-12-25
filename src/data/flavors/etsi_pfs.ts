import type { Publisher } from '../types'

export const etsi_pfs: Publisher = {
  flavor: "etsi_pfs",
  logo: "/logos/etsi-logo.svg",
  name: "ETSI (PFS)",
  fullName: "European Telecommunications Standards Institute — the PFS-compiled dev alias flavor",
  category: "regional",
  description: "The PFS-compiled dev alias of the etsi scheme (pubid#706 phase 2, compiled from pubid-grammar's definitions/etsi.pfs). It registers beside the coded etsi flavor so the compiled pipeline can be proven without cutover. The etsi corpus is the largest bracket a compiled flavor is measured against — 24,718 rows — and the compiled twin is byte-identical with the coded flavor on every one: the 15 type tokens, the four number shapes, the parts runs, the /A and /C supplement runs, the V-versions and the ed.N edition face. Pubid.parse keeps routing ETSI-faced strings to the coded flavor; the alias is reached through Pubid::EtsiPfs.parse.",
  website: "https://www.etsi.org",
  syntaxNotes: "The PFS twin accepts the same designations as the coded ETSI flavor — ETSI EN 300 001 V1.5.1 (1998-10), ETSI EG 200 053 V1.5.1 (2004-06), ETSI ETR 145 ed.1 (1994-10), ETSI ETS 300 092-1/A1/C1 ed.1 (1994-04) — and renders them back identically.",
  urnPattern: "urn:etsi:<type>:<code>[:<version>][:<date>]  (identical to the coded etsi flavor — RFC 8515's namespace; urn:etsi:en:300 001:v1.5.1:1998-10, urn:etsi:etr:145:ed.1:1994-10; the supplement faces do not reach the URN)",
  urnDocs: "/specs/etsi_pfs-urn",
  relatedFlavors: ["etsi", "cen_pfs", "itu", "iec"],
  docTypes: [
    {
      key: "etsi_standard",
      title: "ETSI deliverable (EN, ES, EG, ET, GS, TS, TR …)",
      abbr: ["EN", "ES", "EG", "ET", "GS", "TS", "TR", "SR", "TBR", "I-ETS"],
      description: "The ETSI deliverables — European Standards, ETSI Specifications, Guides, Technical Reports and Specifications, Group Specifications, Special Reports and the former I-ETS interim standards — printed with a version (V…) or an edition (ed.N) and a date in parentheses.",
      examples: [
        { input: "ETSI EN 300 001 V1.5.1 (1998-10)" },
        { input: "ETSI EG 200 053 V1.5.1 (2004-06)" },
        { input: "ETSI ETR 145 ed.1 (1994-10)" },
        { input: "ETSI ES 200 381-1 V1.2.1 (2012-10)" },
        { input: "ETSI EN 300 019-1-0 V2.1.2 (2003-09)" },
    ],
    },
    {
      key: "amendment",
      title: "Amendment (/A1)",
      abbr: ["A", "Amd"],
      description: "An amendment to an ETSI deliverable; the chain may continue with a corrigendum (/A1/C1).",
      examples: [
        { input: "ETSI ETR 108/A1 ed.1 (1995-08)" },
        { input: "ETSI ETS 300 019-1-3/A1 ed.1 (1997-06)" },
        { input: "ETSI ETS 300 092-1/A1/C1 ed.1 (1994-04)" },
    ],
    },
    {
      key: "corrigendum",
      title: "Corrigendum (/C1)",
      abbr: ["C", "Cor"],
      description: "A corrigendum to an ETSI deliverable.",
      examples: [
        { input: "ETSI ETR 053/C1 ed.2 (1997-03)" },
        { input: "ETSI ETS 300 012/C1 ed.1 (1993-08)" },
        { input: "ETSI TBR 008/C1 ed.1 (2000-07)" },
    ],
    },
],
  components: [
    { name: "Type", description: "The deliverable type token, lowercased into the first URN segment — en, es, eg, etr, ets, ts, tr, gs, sr, tbr, i-ets", attribute: "type", dataType: "enum", values: ["EN", "ES", "EG", "ET", "GS", "TS", "TR", "SR", "TBR", "I-ETS"], example: "EN" },
    { name: "Number", description: "The deliverable number as printed — spacing and the part structure kept", attribute: "number", dataType: "string", example: "300 001" },
    { name: "Parts", description: "The dash-joined part run after the number (-1-3, -092-6); the compiled model stores the coded array", attribute: "parts", dataType: "compound", example: "1, 0" },
    { name: "Version / Edition", description: "The V-version (V1.5.1) or the ed.N edition face — two different documents", attribute: "version", dataType: "string", example: "V1.5.1" },
    { name: "Date", description: "The publication date in parentheses — YYYY-MM or the bare year", attribute: "date", dataType: "string", example: "1998-10" },
    { name: "Supplements", description: "The /A and /C supplement wrappers their base carries", attribute: "supplements", dataType: "compound", example: "A1" },
],
  algebra: [
    { type: "Amendment", description: "Modifies a base deliverable", syntax: "ETSI [Type] [Number]/A[N] ed.[N] ([YYYY-MM])", example: "ETSI ETR 108/A1 ed.1 (1995-08)" },
    { type: "Corrigendum", description: "Corrects errors; may follow an amendment in the same chain", syntax: "ETSI [Type] [Number][/A[N]]/C[N] ed.[N] ([YYYY-MM])", example: "ETSI ETS 300 092-1/A1/C1 ed.1 (1994-04)" },
    { type: "Edition face", description: "The ed.N edition names a different document than a V-version", syntax: "ETSI [Type] [Number] ed.[N] ([YYYY-MM])", example: "ETSI ETR 145 ed.1 (1994-10)" },
],
}

export default etsi_pfs
