const GRAPHQL_ENDPOINT = import.meta.env.VITE_GRAPHQL_URL ?? "/graphql";

// Spørgsmål til serveren
const COUNTRIES_QUERY = `
  query Countries($search: String, $continent: String) {
    countries(search: $search, continent: $continent) {
      code
      name
      officialName
      capital
      continent
      continents
      flag
      population
      region
      subregion
      languages
      currencies {
        code
        name
        symbol
      }
    }
  }
`;

const CONTINENTS_QUERY = `
  query Continents {
    continents {
      name
      countryCount
    }
  }
`;

function getGraphQLErrorMessage(payload) {
  return payload?.errors?.[0]?.message ?? "Something went wrong while loading data.";
}

async function fetchGraphQL(query, variables = {}) {
  const response = await fetch(GRAPHQL_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables }),
  });

  const payload = await response.json();

  if (!response.ok || payload.errors) {
    throw new Error(getGraphQLErrorMessage(payload));
  }

  return payload.data;
}

export async function loadCountries({ search = "", continent = "" } = {}) {
  const data = await fetchGraphQL(COUNTRIES_QUERY, {
    search: search || null,
    continent: continent || null,
  });

  return data.countries;
}

export async function loadContinents() {
  const data = await fetchGraphQL(CONTINENTS_QUERY);

  return data.continents;
}