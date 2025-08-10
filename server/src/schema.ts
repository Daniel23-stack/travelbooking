import { gql } from 'apollo-server-express';

export const typeDefs = gql`
  type Flight {
    id: ID!
    airline: String!
    flightNumber: String!
    departure: String!
    arrival: String!
    price: Float!
  }

  type Hotel {
    id: ID!
    name: String!
    location: String!
    checkIn: String!
    checkOut: String!
    price: Float!
  }

  type Itinerary {
    id: ID!
    userId: ID!
    flights: [Flight]
    hotels: [Hotel]
    createdAt: String!
    updatedAt: String!
  }

  input FlightInput {
    airline: String!
    flightNumber: String!
    departure: String!
    arrival: String!
    price: Float!
  }

  input HotelInput {
    name: String!
    location: String!
    checkIn: String!
    checkOut: String!
    price: Float!
  }

  input ItineraryInput {
    flights: [FlightInput]
    hotels: [HotelInput]
  }

  type Query {
    health: String!
    flights(origin: String!, destination: String!, date: String!): [Flight]
    hotels(location: String!, checkIn: String!, checkOut: String!): [Hotel]
    itineraries(userId: ID!): [Itinerary]
  }

  type Mutation {
    createItinerary(userId: ID!, itineraryInput: ItineraryInput!): Itinerary
    updateItinerary(itineraryId: ID!, userId: ID!, itineraryInput: ItineraryInput!): Itinerary
    deleteItinerary(itineraryId: ID!, userId: ID!): Boolean
  }
`;


