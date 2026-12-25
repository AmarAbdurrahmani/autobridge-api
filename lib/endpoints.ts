export type Param = { name: string; value: string; note: string; required?: boolean; options?: string[] };
export type Endpoint = { id: string; path: string; title: string; text: string; params: Param[] };

const cc: Param = { name: "cc", value: "de", note: "Two-letter market code", required: true };
const make: Param = { name: "make", value: "", note: "For example bmw or audi" };
const model: Param = { name: "model", value: "", note: "For example 3-series" };
const fuel: Param = { name: "fuel", value: "", note: "Fuel type", options: ["", "petrol", "diesel", "hybrid", "electric"] };
const page: Param = { name: "page", value: "1", note: "Starts at 1" };
const limit: Param = { name: "limit", value: "2", note: "1 to 50, default 20" };

export const endpoints: Endpoint[] = [
  { id: "market-cars", path: "/{cc}/cars", title: "Search one market", text: "Listings from one country, 20 per page unless you set a limit. A market that is not connected yet answers with live: false and no rows. Without a make you get the newest listings, about 20.", params: [cc, { ...make, value: "bmw" }, model, fuel, page, limit] },
  { id: "all-cars", path: "/cars", title: "Search every market", text: "Listings from all connected markets in one answer. Each row also carries its market code in cc.", params: [make, model, fuel, page, { ...limit, value: "5" }] },
  { id: "listing", path: "/{cc}/listing", title: "Get one listing", text: "A single row by its id. Use the id from any cars response.", params: [cc, { name: "id", value: "", note: "The id field of a row", required: true }] },
  { id: "makes", path: "/{cc}/makes", title: "List makes", text: "Every make the source knows, with the value to use for make.", params: [cc] },
  { id: "models", path: "/{cc}/models", title: "List models", text: "Every model of one make, with the value to use for model.", params: [cc, { ...make, value: "audi", required: true }] },
];

export const fields: [name: string, type: string, text: string][] = [
  ["id", "string", "Id of the listing. Use it with /{cc}/listing."],
  ["src", "string", "Short code of the source site."],
  ["t", "string", "Title: year, make, model and version."],
  ["p", "number", "Price as advertised, in the currency of cur."],
  ["cur", "string", "Currency code of p, for example CHF."],
  ["eur", "number", "The same price in euros."],
  ["y", "number", "Year of first registration."],
  ["km", "number", "Mileage in kilometres."],
  ["f", "string", "Fuel: petrol, diesel, hybrid or electric."],
  ["g", "string", "Gearbox: automatic or manual."],
  ["city", "string", "Where the car is, in local spelling."],
  ["img", "string", "URL of the main photo."],
  ["u", "string", "Link to the source."],
];
