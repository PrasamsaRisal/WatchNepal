// Static list of public websites shown on the public status board.
// Only names, URLs and categories live here.
// Every status, status code, response time and slow flag comes from the
// backend check response (see lib/api.js) — never from this file.

export const publicSites = [
  {
    id: "pub-ekantipur",
    name: "eKantipur",
    url: "https://ekantipur.com",
    category: "News",
  },
  {
    id: "pub-onlinekhabar",
    name: "OnlineKhabar",
    url: "https://www.onlinekhabar.com",
    category: "News",
  },
  {
    id: "pub-esewa",
    name: "eSewa",
    url: "https://esewa.com.np",
    category: "Payments",
  },
  {
    id: "pub-khalti",
    name: "Khalti",
    url: "https://khalti.com",
    category: "Payments",
  },
  {
    id: "pub-nepaltelecom",
    name: "Nepal Telecom",
    url: "https://www.nepaltelecom.com",
    category: "Telecom",
  },
  {
    id: "pub-ncell",
    name: "Ncell",
    url: "https://www.ncell.com.np",
    category: "Telecom",
  },
  {
    id: "pub-nepalstock",
    name: "NEPSE",
    url: "https://nepalstock.com",
    category: "Finance",
  },
  {
    id: "pub-ird",
    name: "Inland Revenue Department",
    url: "https://ird.gov.np",
    category: "Government",
  },
  {
    id: "pub-nrb",
    name: "Nepal Rastra Bank",
    url: "https://nrb.org.np",
    category: "Government",
  },
  {
    id: "pub-hamropatro",
    name: "Hamro Patro",
    url: "https://www.hamropatro.com",
    category: "Utility",
  },
];
