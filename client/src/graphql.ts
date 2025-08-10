import { gql } from '@apollo/client';

export const SEARCH_FLIGHTS = gql`
  query Flights($origin: String!, $destination: String!, $date: String!) {
    flights(origin: $origin, destination: $destination, date: $date) {
      id
      airline
      flightNumber
      departure
      arrival
      price
    }
  }
`;

export const SEARCH_HOTELS = gql`
  query Hotels($location: String!, $checkIn: String!, $checkOut: String!) {
    hotels(location: $location, checkIn: $checkIn, checkOut: $checkOut) {
      id
      name
      location
      checkIn
      checkOut
      price
    }
  }
`;

export const GET_ITINERARIES = gql`
  query Itineraries($userId: ID!) {
    itineraries(userId: $userId) {
      id
      flights { id airline flightNumber departure arrival price }
      hotels { id name location checkIn checkOut price }
    }
  }
`;