const REST_COUNTRIES_URL =
  "https://restcountries.com/v3.1/all?fields=cca3,name,continents,capital,flags,population,region,subregion,languages,currencies";

function normalize(value) {
  return String(value ?? "").toLowerCase();
}

function mapCountry(country) {
  return {
    code: country.cca3 ?? "",
    name: country.name?.common ?? country.name?.official ?? "Unknown",
    officialName: country.name?.official ?? country.name?.common ?? "Unknown",
    capital: Array.isArray(country.capital) ? country.capital : [],
    continent: country.continents?.[0] ?? country.region ?? "Unknown",
    continents: Array.isArray(country.continents) ? country.continents : [],
    flag: country.flags?.svg ?? country.flags?.png ?? null,
    population: country.population ?? 0,
    region: country.region ?? null,
    subregion: country.subregion ?? null,
    languages: country.languages ? Object.values(country.languages) : [],
    currencies: country.currencies
      ? Object.entries(country.currencies).map(([code, currency]) => ({
          code,
          name: currency?.name ?? code,
          symbol: currency?.symbol ?? null,
        }))
      : [],
  };
}

async function fetchCountries() {
  const response = await fetch(REST_COUNTRIES_URL);

  if (!response.ok) {
    throw new Error("Could not load countries");
  }

  const countries = await response.json();
  return countries.map(mapCountry).filter((country) => country.code);
}

export async function getCountries({ search, continent } = {}) {
  const countries = await fetchCountries();
  const searchText = normalize(search).trim();
  const continentText = normalize(continent).trim();

  return countries
    .filter((country) => {
      const combinedText = [
        country.name,
        country.officialName,
        country.code,
        country.continent,
        country.region,
        country.subregion,
        ...country.capital,
        ...country.languages,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = !searchText || combinedText.includes(searchText);
      const matchesContinent =
        !continentText ||
        normalize(country.continent) === continentText ||
        country.continents.some((value) => normalize(value) === continentText);

      return matchesSearch && matchesContinent;
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getCountryByCode(code) {
  const countries = await fetchCountries();
  return countries.find((country) => normalize(country.code) === normalize(code)) ?? null;
}

export async function getCountriesByContinent(continent) {
  return getCountries({ continent });
}

export async function getContinents() {
  const countries = await fetchCountries();
  const names = [...new Set(countries.map((country) => country.continent))].sort();

  return names.map((name) => ({
    name,
    countryCount: countries.filter((country) => country.continent === name).length,
    countries: countries.filter((country) => country.continent === name),
  }));
}
