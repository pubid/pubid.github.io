import type { Publisher } from '../types'

export const doi_pfs: Publisher = {
  flavor: "doi_pfs",
  name: "DOI (PFS)",
  fullName: "Digital Object Identifier — the PFS-compiled dev alias flavor",
  category: "international",
  description: "The PFS-compiled dev alias of the doi scheme (pubid#706, compiled from pubid-grammar's definitions/doi.pfs). It registers beside the coded doi flavor so the compiled pipeline can be proven without cutover; its wire tag is the scheme's own (pubid:doi:resource) and its to_urn namespace is doi, so a doi_pfs identifier is byte-identical with the coded flavor — parse, hash, human render, URN and pubid-scheme URN.",
  website: "https://www.doi.org",
  syntaxNotes: "The PFS twin accepts the same DOI names as the coded doi flavor — doi:10.1000/182, doi:10.1006/jmbi.1998.2354, doi:10.6028/NIST.2022-04-15.001 — and renders them back identically. Pubid.parse keeps routing doi-faced strings to the coded flavor; the alias is reached through Pubid::DoiPfs.parse.",
  urnPattern: "urn:doi  (the namespace-only form the coded doi flavor emits — the namespace-specific string is empty; use urn:pubid:doi:resource:prefix-<prefix>:suffix-<suffix> for a lossless URN)",
  urnDocs: "/specs/doi_pfs-urn",
  relatedFlavors: ["doi", "nist", "isbn"],
  docTypes: [
    {
      key: "resource",
      title: "DOI Resource",
      abbr: ["doi"],
      description: "A DOI name — the prefix (10.NNNN) names the registrant, the suffix is registrant-defined. The flavor's only document type.",
      examples: [
        { input: "doi:10.1000/182" },
        { input: "doi:10.1006/jmbi.1998.2354" },
        { input: "doi:10.6028/NIST.2022-04-15.001" },
    ],
    },
],
  components: [
    { name: "Prefix", description: "The DOI prefix — the registrant's 10.NNNN number", attribute: "prefix", dataType: "string", example: "10.1000" },
    { name: "Suffix", description: "The registrant-defined suffix", attribute: "suffix", dataType: "string", example: "182" },
],
  algebra: [],
}

export default doi_pfs
