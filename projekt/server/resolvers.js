import {
  getCountries,
  getCountriesByContinent,
  getContinents,
  getCountryByCode,
} from "./services/countriesAPI.js";

// Kobler GraphQL til data
export default {
  Query: {
    countries: (_parent, args) => getCountries(args),
    country: (_parent, { code }) => getCountryByCode(code),
    continents: () => getContinents(),
    countriesByContinent: (_parent, { continent }) => getCountriesByContinent(continent),
  },
};

