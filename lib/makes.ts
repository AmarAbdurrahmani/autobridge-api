// No imports here: the scripts use this file outside Next.js.
const makes = "Abarth|Alfa Romeo|Alpine|Aston Martin|Audi|Bentley|BMW|BYD|Cadillac|Chery|Chevrolet|Chrysler|Citroën|Cupra|Dacia|Daewoo|Daihatsu|Dodge|DS|Ferrari|Fiat|Ford|Geely|Genesis|GMC|Honda|Hyundai|Infiniti|Isuzu|Iveco|Jaguar|Jeep|Kia|Lada|Lamborghini|Lancia|Land Rover|Lexus|Lincoln|Lotus|Maserati|Mazda|McLaren|Mercedes-Benz|MG|MINI|Mitsubishi|Nissan|Opel|Peugeot|Polestar|Porsche|Renault|Rolls-Royce|Rover|Saab|Seat|Skoda|Smart|SsangYong|Subaru|Suzuki|Tesla|Toyota|Vauxhall|Volkswagen|Volvo".split("|");
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** The usual spelling of a make, by its name in small letters without accents: "vw" is Volkswagen. */
export const makeNames = new Map<string, string>([
  ...makes.map((m): [string, string] => [plain(m), m]),
  ["vw", "Volkswagen"], ["mercedes", "Mercedes-Benz"], ["mercedes amg", "Mercedes-Benz"], ["merc", "Mercedes-Benz"], ["landrover", "Land Rover"],
  ["range rover", "Land Rover"], ["alfa", "Alfa Romeo"], ["chevy", "Chevrolet"], ["ssang yong", "SsangYong"],
]);
export const makeOf = (raw: string) => makeNames.get(plain(raw)) ?? raw;
