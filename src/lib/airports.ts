export type Airport = {
  iata: string;
  city: string;
  country: string;
};

export const AIRPORTS: readonly Airport[] = [
  // Portugal + ilhas
  { iata: "LIS", city: "Lisboa", country: "Portugal" },
  { iata: "OPO", city: "Porto", country: "Portugal" },
  { iata: "FAO", city: "Faro", country: "Portugal" },
  { iata: "FNC", city: "Funchal", country: "Portugal" },
  { iata: "PDL", city: "Ponta Delgada", country: "Portugal" },
  { iata: "TER", city: "Terceira", country: "Portugal" },
  { iata: "HOR", city: "Horta", country: "Portugal" },
  { iata: "PXO", city: "Porto Santo", country: "Portugal" },

  // Brasil
  { iata: "GRU", city: "São Paulo", country: "Brasil" },
  { iata: "CGH", city: "São Paulo", country: "Brasil" },
  { iata: "VCP", city: "Campinas", country: "Brasil" },
  { iata: "GIG", city: "Rio de Janeiro", country: "Brasil" },
  { iata: "SDU", city: "Rio de Janeiro", country: "Brasil" },
  { iata: "BSB", city: "Brasília", country: "Brasil" },
  { iata: "CNF", city: "Belo Horizonte", country: "Brasil" },
  { iata: "REC", city: "Recife", country: "Brasil" },
  { iata: "SSA", city: "Salvador", country: "Brasil" },
  { iata: "FOR", city: "Fortaleza", country: "Brasil" },
  { iata: "POA", city: "Porto Alegre", country: "Brasil" },
  { iata: "CWB", city: "Curitiba", country: "Brasil" },
  { iata: "MAO", city: "Manaus", country: "Brasil" },
  { iata: "BEL", city: "Belém", country: "Brasil" },
  { iata: "NAT", city: "Natal", country: "Brasil" },
  { iata: "FLN", city: "Florianópolis", country: "Brasil" },
  { iata: "MCZ", city: "Maceió", country: "Brasil" },
  { iata: "VIX", city: "Vitória", country: "Brasil" },

  // Lusofonia
  { iata: "LAD", city: "Luanda", country: "Angola" },
  { iata: "MPM", city: "Maputo", country: "Moçambique" },
  { iata: "SID", city: "Sal", country: "Cabo Verde" },
  { iata: "RAI", city: "Praia", country: "Cabo Verde" },
  { iata: "BVC", city: "Boa Vista", country: "Cabo Verde" },
  { iata: "VXE", city: "São Vicente", country: "Cabo Verde" },
  { iata: "BIS", city: "Bissau", country: "Guiné-Bissau" },
  { iata: "TMS", city: "São Tomé", country: "São Tomé e Príncipe" },
  { iata: "DIL", city: "Díli", country: "Timor-Leste" },

  // Espanha
  { iata: "MAD", city: "Madrid", country: "Espanha" },
  { iata: "BCN", city: "Barcelona", country: "Espanha" },
  { iata: "AGP", city: "Málaga", country: "Espanha" },
  { iata: "VLC", city: "Valência", country: "Espanha" },
  { iata: "BIO", city: "Bilbau", country: "Espanha" },
  { iata: "SVQ", city: "Sevilha", country: "Espanha" },
  { iata: "PMI", city: "Palma de Maiorca", country: "Espanha" },
  { iata: "TFS", city: "Tenerife Sul", country: "Espanha" },
  { iata: "LPA", city: "Las Palmas", country: "Espanha" },
  { iata: "IBZ", city: "Ibiza", country: "Espanha" },

  // França
  { iata: "CDG", city: "Paris", country: "França" },
  { iata: "ORY", city: "Paris", country: "França" },
  { iata: "BVA", city: "Paris Beauvais", country: "França" },
  { iata: "NCE", city: "Nice", country: "França" },
  { iata: "LYS", city: "Lyon", country: "França" },
  { iata: "MRS", city: "Marselha", country: "França" },
  { iata: "TLS", city: "Toulouse", country: "França" },
  { iata: "BOD", city: "Bordéus", country: "França" },

  // Reino Unido / Irlanda
  { iata: "LHR", city: "Londres Heathrow", country: "Reino Unido" },
  { iata: "LGW", city: "Londres Gatwick", country: "Reino Unido" },
  { iata: "STN", city: "Londres Stansted", country: "Reino Unido" },
  { iata: "LTN", city: "Londres Luton", country: "Reino Unido" },
  { iata: "LCY", city: "Londres City", country: "Reino Unido" },
  { iata: "MAN", city: "Manchester", country: "Reino Unido" },
  { iata: "EDI", city: "Edimburgo", country: "Reino Unido" },
  { iata: "BHX", city: "Birmingham", country: "Reino Unido" },
  { iata: "DUB", city: "Dublin", country: "Irlanda" },

  // Benelux
  { iata: "AMS", city: "Amesterdão", country: "Países Baixos" },
  { iata: "BRU", city: "Bruxelas", country: "Bélgica" },
  { iata: "CRL", city: "Charleroi", country: "Bélgica" },
  { iata: "LUX", city: "Luxemburgo", country: "Luxemburgo" },

  // Alemanha
  { iata: "FRA", city: "Frankfurt", country: "Alemanha" },
  { iata: "MUC", city: "Munique", country: "Alemanha" },
  { iata: "BER", city: "Berlim", country: "Alemanha" },
  { iata: "HAM", city: "Hamburgo", country: "Alemanha" },
  { iata: "DUS", city: "Düsseldorf", country: "Alemanha" },
  { iata: "CGN", city: "Colónia", country: "Alemanha" },
  { iata: "STR", city: "Estugarda", country: "Alemanha" },

  // Suíça / Áustria
  { iata: "ZRH", city: "Zurique", country: "Suíça" },
  { iata: "GVA", city: "Genebra", country: "Suíça" },
  { iata: "VIE", city: "Viena", country: "Áustria" },

  // Itália
  { iata: "FCO", city: "Roma Fiumicino", country: "Itália" },
  { iata: "CIA", city: "Roma Ciampino", country: "Itália" },
  { iata: "MXP", city: "Milão Malpensa", country: "Itália" },
  { iata: "LIN", city: "Milão Linate", country: "Itália" },
  { iata: "BGY", city: "Bérgamo", country: "Itália" },
  { iata: "BLQ", city: "Bolonha", country: "Itália" },
  { iata: "NAP", city: "Nápoles", country: "Itália" },
  { iata: "VCE", city: "Veneza", country: "Itália" },
  { iata: "PSA", city: "Pisa", country: "Itália" },
  { iata: "CTA", city: "Catânia", country: "Itália" },

  // Nórdicos / Báltico
  { iata: "CPH", city: "Copenhaga", country: "Dinamarca" },
  { iata: "ARN", city: "Estocolmo", country: "Suécia" },
  { iata: "OSL", city: "Oslo", country: "Noruega" },
  { iata: "HEL", city: "Helsínquia", country: "Finlândia" },

  // Resto Europa
  { iata: "ATH", city: "Atenas", country: "Grécia" },
  { iata: "IST", city: "Istambul", country: "Turquia" },
  { iata: "SAW", city: "Istambul Sabiha", country: "Turquia" },
  { iata: "WAW", city: "Varsóvia", country: "Polónia" },
  { iata: "KRK", city: "Cracóvia", country: "Polónia" },
  { iata: "PRG", city: "Praga", country: "República Checa" },
  { iata: "BUD", city: "Budapeste", country: "Hungria" },
  { iata: "OTP", city: "Bucareste", country: "Roménia" },
  { iata: "SOF", city: "Sófia", country: "Bulgária" },

  // EUA
  { iata: "JFK", city: "Nova Iorque JFK", country: "EUA" },
  { iata: "LGA", city: "Nova Iorque LaGuardia", country: "EUA" },
  { iata: "EWR", city: "Nova Iorque Newark", country: "EUA" },
  { iata: "ORD", city: "Chicago", country: "EUA" },
  { iata: "LAX", city: "Los Angeles", country: "EUA" },
  { iata: "SFO", city: "São Francisco", country: "EUA" },
  { iata: "MIA", city: "Miami", country: "EUA" },
  { iata: "FLL", city: "Fort Lauderdale", country: "EUA" },
  { iata: "MCO", city: "Orlando", country: "EUA" },
  { iata: "BOS", city: "Boston", country: "EUA" },
  { iata: "DFW", city: "Dallas", country: "EUA" },
  { iata: "IAH", city: "Houston", country: "EUA" },
  { iata: "IAD", city: "Washington Dulles", country: "EUA" },
  { iata: "ATL", city: "Atlanta", country: "EUA" },
  { iata: "SEA", city: "Seattle", country: "EUA" },
  { iata: "DEN", city: "Denver", country: "EUA" },
  { iata: "LAS", city: "Las Vegas", country: "EUA" },
  { iata: "PHX", city: "Phoenix", country: "EUA" },

  // Canadá / México
  { iata: "YYZ", city: "Toronto", country: "Canadá" },
  { iata: "YUL", city: "Montreal", country: "Canadá" },
  { iata: "YVR", city: "Vancouver", country: "Canadá" },
  { iata: "MEX", city: "Cidade do México", country: "México" },
  { iata: "CUN", city: "Cancún", country: "México" },

  // África / Médio Oriente
  { iata: "JNB", city: "Joanesburgo", country: "África do Sul" },
  { iata: "CPT", city: "Cidade do Cabo", country: "África do Sul" },
  { iata: "NBO", city: "Nairobi", country: "Quénia" },
  { iata: "ADD", city: "Adis Abeba", country: "Etiópia" },
  { iata: "CAI", city: "Cairo", country: "Egito" },
  { iata: "CMN", city: "Casablanca", country: "Marrocos" },
  { iata: "DKR", city: "Dakar", country: "Senegal" },
  { iata: "DXB", city: "Dubai", country: "Emirados Árabes Unidos" },
  { iata: "AUH", city: "Abu Dhabi", country: "Emirados Árabes Unidos" },
  { iata: "DOH", city: "Doha", country: "Catar" },
  { iata: "JED", city: "Jidá", country: "Arábia Saudita" },
  { iata: "TLV", city: "Telavive", country: "Israel" },

  // Ásia
  { iata: "BKK", city: "Banguecoque", country: "Tailândia" },
  { iata: "DMK", city: "Banguecoque Don Mueang", country: "Tailândia" },
  { iata: "SIN", city: "Singapura", country: "Singapura" },
  { iata: "KUL", city: "Kuala Lumpur", country: "Malásia" },
  { iata: "HKG", city: "Hong Kong", country: "Hong Kong" },
  { iata: "ICN", city: "Seul", country: "Coreia do Sul" },
  { iata: "NRT", city: "Tóquio Narita", country: "Japão" },
  { iata: "HND", city: "Tóquio Haneda", country: "Japão" },
  { iata: "PEK", city: "Pequim", country: "China" },
  { iata: "PVG", city: "Xangai", country: "China" },
  { iata: "BOM", city: "Bombaim", country: "Índia" },
  { iata: "DEL", city: "Nova Deli", country: "Índia" },
  { iata: "BLR", city: "Bengaluru", country: "Índia" },
  { iata: "MNL", city: "Manila", country: "Filipinas" },

  // Oceânia
  { iata: "SYD", city: "Sydney", country: "Austrália" },
  { iata: "MEL", city: "Melbourne", country: "Austrália" },
  { iata: "BNE", city: "Brisbane", country: "Austrália" },
  { iata: "AKL", city: "Auckland", country: "Nova Zelândia" },
];

const BY_IATA = new Map<string, Airport>(AIRPORTS.map((a) => [a.iata, a]));

export function lookupAirportByCode(code: string): Airport | null {
  const c = code.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(c)) return null;
  return BY_IATA.get(c) ?? null;
}

export function airportLabel(a: Airport): string {
  return `${a.city} (${a.iata}), ${a.country}`;
}
