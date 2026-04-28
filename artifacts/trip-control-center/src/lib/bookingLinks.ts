function slugify(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function cityOnly(s: string): string {
  return s.split(",")[0]?.trim() || s.trim();
}

export function hotelMmtLink(destination: string, checkin?: string, checkout?: string): string {
  const city = cityOnly(destination);
  const slug = slugify(city);
  const base = `https://www.makemytrip.com/hotels/hotels-in-${slug}.html`;
  if (checkin && checkout) {
    return `${base}?checkin=${checkin}&checkout=${checkout}`;
  }
  return base;
}

export function hotelGoogleLink(name: string, destination: string): string {
  const q = `${name} ${cityOnly(destination)} hotel book`;
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}

export function trainIrctcLink(): string {
  return "https://www.irctc.co.in/nget/train-search";
}

export function trainConfirmTktLink(from: string, to: string): string {
  const f = slugify(cityOnly(from));
  const t = slugify(cityOnly(to));
  return `https://www.confirmtkt.com/rbooking-trains-from-to/${f}-to-${t}`;
}

export function trainNumberLink(trainNumber: string, trainName?: string): string {
  const q = `IRCTC ${trainNumber} ${trainName ?? ""}`.trim();
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}

export function busRedbusLink(from: string, to: string): string {
  const f = slugify(cityOnly(from));
  const t = slugify(cityOnly(to));
  return `https://www.redbus.in/bus-tickets/${f}-to-${t}`;
}

export function busOperatorLink(provider: string, from: string, to: string): string {
  const q = `${provider} bus ${cityOnly(from)} to ${cityOnly(to)}`;
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}

export function flightMmtLink(from: string, to: string): string {
  const f = cityOnly(from);
  const t = cityOnly(to);
  const q = `flights from ${f} to ${t} site:makemytrip.com`;
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}

export function flightGoogleLink(from: string, to: string): string {
  return `https://www.google.com/travel/flights?q=${encodeURIComponent(`Flights from ${cityOnly(from)} to ${cityOnly(to)}`)}`;
}

export function zomatoCityLink(destination: string): string {
  const slug = slugify(cityOnly(destination));
  return `https://www.zomato.com/${slug}/restaurants`;
}

export function zomatoSearchLink(name: string, destination: string): string {
  const q = `${name} ${cityOnly(destination)} site:zomato.com`;
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}

export function swiggyCityLink(destination: string): string {
  const slug = slugify(cityOnly(destination));
  return `https://www.swiggy.com/city/${slug}`;
}

export function transportListingLink(mode: string, from: string, to: string): string | null {
  switch (mode) {
    case "train": return trainConfirmTktLink(from, to);
    case "bus":   return busRedbusLink(from, to);
    case "flight":return flightGoogleLink(from, to);
    default:      return null;
  }
}

export function transportItemLink(item: {
  mode: string;
  from: string;
  to: string;
  provider?: string;
  trainNumber?: string;
}): string | null {
  const isLocal = item.from === item.to;
  if (isLocal && item.provider) {
    const q = `${item.provider} ${cityOnly(item.to)}`;
    return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
  }
  if (item.mode === "train" && item.trainNumber) {
    return trainNumberLink(item.trainNumber, item.provider);
  }
  if (item.mode === "bus" && item.provider) {
    return busOperatorLink(item.provider, item.from, item.to);
  }
  if (item.mode === "flight") {
    return flightMmtLink(item.from, item.to);
  }
  return transportListingLink(item.mode, item.from, item.to);
}

export function platformLabel(mode: string): string {
  switch (mode) {
    case "train":  return "IRCTC / ConfirmTkt";
    case "bus":    return "RedBus";
    case "flight": return "MakeMyTrip / Google Flights";
    case "taxi":   return "Search options";
    default:       return "Search";
  }
}
