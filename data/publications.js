/* ============================================================
   PUBLICATIONS — the only file you edit to add a paper.
   Copy a block, paste it at the top, change the fields.

   year    number
   title   no trailing period
   authors any "Bokros" is highlighted automatically
   venue   journal, volume, article number
   link    DOI or publisher URL ("" for none)
   topics  any of: biomechanics, genomics, function, chemistry,
           proteomics, microbiome, methods, data
   type    "article" (default) or "thesis" (then add kind: "PhD thesis")
   ============================================================ */

const PUBLICATIONS = [
  {
    year: 2026,
    title: "Integrin-Linked Kinases 1, 4, and 5 participate in cell wall-mediated innate immunity to leaf and root pathogens",
    authors: "Dimlioglu G, Nejat N, Cooley EG, Srivastava H, Stevens JH, Bokros NT, Gaudin AG, Rivers O, Wubben M, Popescu SC, Popescu GV",
    venue: "Plant Science 372, 113346",
    link: "https://doi.org/10.1016/j.plantsci.2026.113346",
    topics: ["function", "genomics"]
  },
  {
    year: 2025,
    title: "High-density phenotype data of intermediate phenotypes associated with stalk lodging resistance in maize",
    authors: "Kunduru B, Bokros NT, Tabaracci K, Kumar R, Brar MS, Stubbs CJ, Oduntan Y, DeKold J, Bishop R, Woomer J, Verges V, McDonald AG, McMahan CS, DeBolt S, Robertson DJ, Sekhon RS",
    venue: "Scientific Data 12, 1721",
    link: "https://doi.org/10.1038/s41597-025-06008-2",
    topics: ["data", "biomechanics"]
  },
  {
    year: 2025,
    title: "Genomic prediction of stalk lodging resistance and the associated intermediate phenotypes in maize using whole-genome resequence and multi-environmental data",
    authors: "Silva CME, Kunduru B, Bokros N, Tabaracci K, Oduntan Y, Brar MS, Kumar R, Stubbs CJ, Nardino M, McMahan CS, DeBolt S, Robertson DJ, Sekhon RS, Morota G",
    venue: "The Plant Genome 18(3), e70125",
    link: "https://doi.org/10.1002/tpg2.70125",
    topics: ["genomics"]
  },
  {
    year: 2024,
    title: "A custom pipeline for building computational models of plant tissue",
    authors: "Clarke SSB, Benzecry A, Bokros N, DeBolt S, Robertson DJ, Stubbs CJ",
    venue: "European Journal of Agronomy 161, 127356",
    link: "https://scholars.uky.edu/en/publications/a-custom-pipeline-for-building-computational-models-of-plant-tiss/",
    topics: ["methods", "biomechanics"]
  },
  {
    year: 2024,
    title: "Sorghum bicolor L. stalk stiffness is marginally affected by time of day under field conditions",
    authors: "Bokros N, Woomer J, Schroeder Z, Kunduru B, Brar MS, Seegmiller W, Stork J, McMahan C, Robertson DJ, Sekhon RS, DeBolt S",
    venue: "Agriculture 14(6), 935",
    link: "https://doi.org/10.3390/agriculture14060935",
    topics: ["biomechanics"]
  },
  {
    year: 2024,
    title: "Biomechanical phenotyping pipeline for stalk lodging resistance in maize",
    authors: "Tabaracci K, Bokros NT, Oduntan Y, Kunduru B, DeKold J, Mengistie E, McDonald A, Stubbs CJ, Sekhon RS, DeBolt S, Robertson DJ",
    venue: "MethodsX 12, 102562",
    link: "https://doi.org/10.1016/j.mex.2024.102562",
    topics: ["methods", "biomechanics"]
  },
  {
    year: 2024,
    title: "Lodging variability in sorghum stalks is dependent on the biomechanical and chemical composition of the stalk rinds",
    authors: "Mengistie E, Bokros N, DeBolt S, McDonald AG",
    venue: "Crops 4(1), 3–26",
    link: "https://doi.org/10.3390/crops4010002",
    topics: ["biomechanics", "chemistry"]
  },
  {
    year: 2024,
    title: "Identifying physiological, morphological, and genetic drivers of key intermediary phenotypic traits associated with stalk lodging resistance within genetically diverse maize germplasm and sorghum",
    authors: "Bokros N",
    venue: "Doctoral dissertation, University of Kentucky",
    link: "https://doi.org/10.13023/etd.2024.346",
    topics: ["genomics", "biomechanics"],
    type: "thesis",
    kind: "PhD thesis"
  },
  {
    year: 2023,
    title: "Unveiling the phenotypic landscape of stalk lodging resistance in diverse maize hybrids",
    authors: "Kunduru B, Kumar R, Brar MS, Stubbs CJ, Tabaracci K, Bokros NT, Bridges WC, Cook DD, DeBolt S, McMahan CS, Robertson DJ, Sekhon RS",
    venue: "Field Crops Research 304, 109168",
    link: "https://doi.org/10.1016/j.fcr.2023.109168",
    topics: ["biomechanics"]
  },
  {
    year: 2023,
    title: "The semi-automated development of plant cell wall finite element models",
    authors: "Sayad A, Oduntan Y, Bokros N, DeBolt S, Benzecry A, Robertson DJ, Stubbs CJ",
    venue: "Plant Methods 19(1), 3",
    link: "https://doi.org/10.1186/s13007-023-00979-2",
    topics: ["methods"]
  },
  {
    year: 2023,
    title: "Moving toward short stature maize: the effect of plant height on maize stalk lodging resistance",
    authors: "Stubbs CJ, Kunduru B, Bokros N, Verges V, Porter J, Cook DD, DeBolt S, McMahan C, Sekhon RS, Robertson DJ",
    venue: "Field Crops Research 300, 109008",
    link: "https://doi.org/10.1016/j.fcr.2023.109008",
    topics: ["biomechanics"]
  },
  {
    year: 2022,
    title: "Genome sequence source of Bacillus amyloliquefaciens strain GD4a, a bacterial endophyte associated with switchgrass plants",
    authors: "Yang P, Bokros N, DeBolt S, Zhao Z, Xia Y",
    venue: "Phytobiomes Journal 6(4), 354–357",
    link: "https://scholars.uky.edu/en/publications/genome-sequence-source-of-bacillus-amyloliquefaciens-strain-gd4a-/",
    topics: ["microbiome", "genomics"]
  },
  {
    year: 2022,
    title: "Evaluation of cell wall chemistry of Della and its mutant sweet sorghum stalks",
    authors: "Mengistie E, Alayat AM, Sotoudehnia F, Bokros N, DeBolt S, McDonald AG",
    venue: "Journal of Agricultural and Food Chemistry 70, 1689–1703",
    link: "https://doi.org/10.1021/acs.jafc.1c07176",
    topics: ["chemistry"]
  },
  {
    year: 2018,
    title: "Computational analysis of MAP3K kinases across plant genomes and functional characterization of a subset of MAP3Ks in nematode resistance",
    authors: "Bokros NT",
    venue: "MS thesis, Mississippi State University",
    link: "https://hdl.handle.net/11668/18733",
    topics: ["genomics", "function"],
    type: "thesis",
    kind: "MS thesis"
  },
  {
    year: 2021,
    title: "Genome sequence resource of Bacillus sp. RRD69, a beneficial bacterial endophyte isolated from switchgrass plants",
    authors: "Zhao Z, Bokros N, DeBolt S, Yang P, Xia Y",
    venue: "Molecular Plant-Microbe Interactions 34(11), 1320–1323",
    link: "https://doi.org/10.1094/MPMI-08-20-0222-A",
    topics: ["microbiome", "genomics"]
  },
  {
    year: 2020,
    title: "Methods for optimization of protein extraction and proteogenomic mapping in sweet potato",
    authors: "Al-Mohanna T, Bokros NT, Ahsan N, Popescu GV, Popescu SC",
    venue: "Methods in Molecular Biology 2139, 309–324",
    link: "https://doi.org/10.1007/978-1-0716-0528-8_23",
    topics: ["proteomics", "methods"]
  },
  {
    year: 2019,
    title: "Improved draft genome sequence of Microbacterium sp. strain LKL04, a bacterial endophyte associated with switchgrass plants",
    authors: "Sahib MR, Yang P, Bokros N, Shapiro N, Woyke T, Kyrpides NC, Xia Y, DeBolt S",
    venue: "Microbiology Resource Announcements 8(45), e00927-19",
    link: "https://doi.org/10.1128/MRA.00927-19",
    topics: ["microbiome", "genomics"]
  },
  {
    year: 2019,
    title: "Multispecies genome-wide analysis defines the MAP3K gene family in Gossypium hirsutum and reveals conserved family expansions",
    authors: "Bokros N, Popescu SC, Popescu GV",
    venue: "BMC Bioinformatics 20, 243",
    link: "https://doi.org/10.1186/s12859-019-2624-9",
    topics: ["genomics", "function"]
  },
  {
    year: 2019,
    title: "Proteomics and proteogenomics analysis of sweetpotato (Ipomoea batatas) leaf and root",
    authors: "Almohanna T, Ahsan N, Bokros N, Dimlioglu G, Reddy KR, Shankle M, Popescu GV, Popescu SC",
    venue: "Journal of Proteome Research",
    link: "https://doi.org/10.1021/acs.jproteome.8b00943",
    topics: ["proteomics"]
  }
];
