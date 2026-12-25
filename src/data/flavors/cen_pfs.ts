import type { Publisher } from '../types'

export const cen_pfs: Publisher = {
  flavor: "cen_pfs",
  logo: "/logos/cen-logo.svg",
  logos: ["/logos/cen-logo.svg", "/logos/cenelec-logo.png"],
  name: "CEN-CENELEC (PFS)",
  fullName: "CEN and CENELEC — the PFS-compiled composition flavor",
  category: "regional",
  description: "The PFS-compiled composition of the coded cen_cenelec flavor (pubid#706 §4 — the NSB port, compiled from pubid-grammar's definitions/cen.pfs). The definition models the full declared surface — the EN, HD, ENV, ES, CR, CWA, TS, TR and guide families, the draft stages, the amendment and corrigendum wrappers, the consolidated bundles, the adopted-base dispatch and the tail facets (sheet, interpretation sheet, draft amendment, adopted edition). On the 200-row corpus it is byte-identical with the coded flavor — to_urn, to_hash, to_s and to_mr_string — with zero pinned rows; the boundary was moved by extending the language, never by editing fixtures.",
  website: "https://www.cencenelec.eu",
  syntaxNotes: "The PFS twin accepts the same designations as the coded CEN-CENELEC flavor — EN 12464-1:2011, HD 60269-3, CEN/TS 14972, CEN/CLC Guide 25:2023, EN 13250:2014+A1:2015, EN 285:2015/FprA1 — and renders them back identically.",
  urnPattern: "urn:cen:<publisher>:[adopted-MR-string:]<number>[-part][:sheet:<n>][:<year>][:stage.<code>][:is:<n>[:<year>]][:amd[:<n>[:<year>]][:stage.<code>]]  |  <base>:plus:amd:<n>[:<year>] (consolidated)  — identical to the coded flavor on every corpus row: urn:cen:en:12464-1:2011, urn:cen:cen:iso:ts:21003-7:2008, urn:cen:en:13250:2014:plus:amd:1:2015",
  urnDocs: "/specs/cen_pfs-urn",
  relatedFlavors: ["cen-cenelec", "bsi_pfs", "iso", "iec"],
  docTypes: [
    {
      key: "european_norm",
      title: "European Norm (EN)",
      abbr: ["EN"],
      description: "European Standards that the CEN and CENELEC members must adopt. CENELEC ENs in the IEC number range implicitly adopt the IEC publication.",
      examples: [
        { input: "EN 10160:1999" },
        { input: "EN 12464-1:2011" },
        { input: "EN 1325" },
        { input: "EN 285:2015/FprA1" },
    ],
    },
    {
      key: "adopted_european_norm",
      title: "Adopted European Norm (EN ISO / EN IEC / CEN ISO)",
      abbr: ["EN ISO", "EN IEC", "CEN ISO", "CR ISO"],
      description: "The CEN/CENELEC adoptions of international (ISO/IEC) standards — the adopted document's MR string is inlined.",
      examples: [
        { input: "EN 60065:2014" },
        { input: "EN IEC 55014-2:2021" },
        { input: "CEN ISO/TS 21003-7:2008" },
        { input: "CR ISO 13434:1999" },
    ],
    },
    {
      key: "harmonization_document",
      title: "Harmonization Document (HD)",
      abbr: ["HD"],
      description: "CENELEC Harmonization Documents, with the sheet faces (S1, S3) and the interpretation-sheet tail.",
      examples: [
        { input: "HD 1215-2:1988" },
        { input: "HD 384.7.711 S1:2003" },
        { input: "HD 60269-3" },
    ],
    },
    {
      key: "european_prestandard",
      title: "European Prestandard (ENV)",
      abbr: ["ENV"],
      description: "Provisional prestandards published for provisional application.",
      examples: [
        { input: "ENV 1613:1995" },
        { input: "ENV ISO 11079:1999" },
        { input: "ENV ISO/TR 13843:2001" },
    ],
    },
    {
      key: "technical_specification",
      title: "Technical Specification (CEN/TS, CLC/TS)",
      abbr: ["CEN/TS", "CLC/TS"],
      description: "CEN and CENELEC Technical Specifications; the CLC rows carry the interpretation-sheet faces (IS1-2014, IS1:2014, /IS1:2014).",
      examples: [
        { input: "CEN/TS 14972" },
        { input: "CEN/CLC/TS 17880:2022" },
        { input: "CLC/TS 50131-2-8:2012 IS1-2014" },
    ],
    },
    {
      key: "technical_report",
      title: "Technical Report (CEN/TR, CLC/TR)",
      abbr: ["CEN/TR", "CLC/TR", "CEN/CLC/ETSI/TR"],
      description: "CEN and CENELEC technical reports, including the joint CEN/CLC/ETSI reports.",
      examples: [
        { input: "CEN/TR 12101-5:2005" },
        { input: "CEN/CLC/TR 17602-80-12:2021" },
        { input: "CEN/CLC/ETSI/TR 101551:2026" },
    ],
    },
    {
      key: "cen_report",
      title: "CEN Report (CR)",
      abbr: ["CR"],
      description: "CEN Reports.",
      examples: [
        { input: "CR 10313:2000" },
        { input: "CR 12101-5:2000" },
    ],
    },
    {
      key: "cen_workshop_agreement",
      title: "CEN Workshop Agreement (CWA)",
      abbr: ["CWA"],
      description: "Documents developed through the CEN Workshop process.",
      examples: [
        { input: "CWA 14050-21:2000" },
    ],
    },
    {
      key: "guide",
      title: "Guide (CEN Guide, CLC Guide)",
      abbr: ["CEN Guide", "CLC Guide", "CEN/CLC Guide"],
      description: "Guidance documents from CEN or CENELEC — the publisher group is the second URN segment.",
      examples: [
        { input: "CEN Guide 1" },
        { input: "CEN Guide 18:2021" },
        { input: "CEN/CLC Guide 25:2023" },
        { input: "CLC Guide 1:2022" },
    ],
    },
    {
      key: "european_specification",
      title: "European Specification (ES)",
      abbr: ["ES"],
      description: "CEN European Specifications.",
      examples: [
        { input: "ES 59008-1:2000" },
        { input: "ES 59008-6-1:1999" },
    ],
    },
    {
      key: "amendment",
      title: "Amendment (/A1)",
      abbr: ["Amd", "A"],
      description: "An amendment to a CEN/CENELEC publication, including the draft amendment stage (FprA1).",
      examples: [
        { input: "EN 13250:2000/A1:2005" },
        { input: "EN 60335-1:2012/A1" },
        { input: "EN 60335-1:2012/A2:2019" },
    ],
    },
    {
      key: "corrigendum",
      title: "Corrigendum (/AC, /AC2)",
      abbr: ["AC", "Cor"],
      description: "Corrections to CEN/CENELEC publications.",
      examples: [
        { input: "EN 13254:2000/AC:2003" },
        { input: "EN 14891:2007/AC2:2009" },
        { input: "EN 61375-2-3:2015/AC:2016-11" },
    ],
    },
    {
      key: "consolidated_identifier",
      title: "Consolidated version (+A1, +AC)",
      abbr: ["+A", "+AC"],
      description: "A base document with its supplements incorporated — each member is marked with the plus marker in the URN.",
      examples: [
        { input: "EN 13250:2014+A1:2015" },
        { input: "EN 196-3:2005+A1:2008" },
        { input: "EN ISO 10077-1:2006+AC:2009+AC2:2009" },
    ],
    },
    {
      key: "fragment",
      title: "Fragment (FRAG)",
      abbr: ["FRAG", "Frag"],
      description: "A fragment of a CEN/CENELEC document.",
      examples: [
        { input: "EN 60038/A1 FRAG2" },
    ],
    },
],
  components: [
    { name: "Publisher group", description: "The publisher bodies, dash-joined and downcased in the URN — en, hd, env, es, cr, cwa, cen, clc, cen-clc, cen-clc-etsi …", attribute: "publisher", example: "en" },
    { name: "Adopted document", description: "The adopted ISO/IEC document — its MR string is inlined with the dots and underscores mapped to colons", attribute: "adopted", dataType: "compound", example: "iec" },
    { name: "Number", description: "The document number, fused with the part by a dash", attribute: "number", dataType: "string", example: "12464-1" },
    { name: "Sheet", description: "The sheet face (HD … S1:2003) — the part separator is a spelling facet", attribute: "sheet", dataType: "string", example: "1" },
    { name: "Year", description: "The publication year", attribute: "year", dataType: "year", example: "2011" },
    { name: "Typed stage", description: "The draft stage tail — final_proposal (Fpr) or proposal (pr); the published stage never prints", attribute: "typed_stage", example: "final_proposal" },
    { name: "Interpretation sheet", description: "The interpretation-sheet tail and its year (IS1-2014) — three separator facets", attribute: "interpretation_sheet", dataType: "compound", example: "IS1-2014" },
    { name: "Draft amendment", description: "The draft amendment tail — number, year and the draft stage", attribute: "draft_amendment_number", dataType: "compound", example: "FprA1" },
    { name: "Adopted edition", description: "The ED face of an adopted edition (ED1) — printed after the adopted document, never in the URN", attribute: "edition", dataType: "string", example: "1" },
],
  algebra: [
    { type: "Amendment", description: "Modifies a base document", syntax: "EN [number]:[year]/A[N]:[year]", example: "EN 13250:2000/A1:2005" },
    { type: "Corrigendum", description: "Corrects errors", syntax: "EN [number]:[year]/AC[N]:[year]", example: "EN 14891:2007/AC2:2009" },
    { type: "Consolidated", description: "Base + supplements; the URN marks each member with plus", syntax: "EN [number]:[year]+A[N]:[year]", example: "EN 13250:2014+A1:2015" },
    { type: "Adoption", description: "Adoption of an ISO/IEC document — the adopted MR string is inlined", syntax: "EN ISO [number]:[year]", example: "CEN ISO/TS 21003-7:2008" },
],
}

export default cen_pfs
