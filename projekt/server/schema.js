import { gql } from "graphql-tag";

// Hvilke data vi kan spørge om
const typeDefs = gql`
  type Currency {
    code: String!
    name: String!
    symbol: String
  }

  type Country {
    code: ID!
    name: String!
    officialName: String!
    capital: [String!]!
    continent: String!
    continents: [String!]!
    flag: String
    population: Int!
    region: String
    subregion: String
    languages: [String!]!
    currencies: [Currency!]!
  }

  type Continent {
    name: String!
    countryCount: Int!
    countries: [Country!]!
  }

  type Query {
    countries(search: String, continent: String): [Country!]!
    country(code: ID!): Country
    continents: [Continent!]!
    countriesByContinent(continent: String!): [Country!]!
  }
`;

export default typeDefs;