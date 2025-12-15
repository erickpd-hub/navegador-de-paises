export interface Country {
  name: {
    common: string;
    official: string;
    nativeName?: { [key: string]: { common: string; official: string } };
  };
  cca3: string;
  region: string;
  subregion?: string;
  population: number;
  area: number;
  languages?: { [key: string]: string };
  currencies?: { [key: string]: { name: string; symbol: string } };
  flags: {
    png: string;
    svg: string;
    alt?: string;
  };
  translations?: {
    [key: string]: { common: string; official: string };
  };
  borders?: string[];
  capital?: string[];
}

export interface SimilarityMetrics {
  country: Country;
  score: number;
  reasons: string[];
}
