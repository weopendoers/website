// Local civil dates. Some versions of ICU put Lunar New Year 2027 on Feb 7.
// Month/day pairs (MMDD) checked against the Hong Kong Observatory tables:
// https://www.hko.gov.hk/en/gts/time/conversion1_text.htm
const festivals: Record<number, [number, number]> = {
  2027: [206, 915],
  2028: [126, 1003],
  2029: [213, 922],
  2030: [203, 912],
  2031: [123, 1001],
  2032: [211, 919],
  2033: [131, 908],
  2034: [219, 927],
  2035: [208, 916],
  2036: [128, 1004],
  2037: [215, 924],
  2038: [204, 913],
  2039: [124, 1002],
  2040: [212, 920],
  2041: [201, 910],
  2042: [122, 928],
  2043: [210, 917],
  2044: [130, 1005],
  2045: [217, 925],
  2046: [206, 915],
  2047: [126, 1004],
  2048: [214, 922],
  2049: [202, 911],
  2050: [123, 930],
  2051: [211, 919],
  2052: [201, 907],
  2053: [219, 926],
  2054: [208, 916],
  2055: [128, 1005],
  2056: [215, 924],
  2057: [204, 913],
  2058: [124, 1002],
  2059: [212, 921],
  2060: [202, 909],
  2061: [121, 928],
  2062: [209, 917],
  2063: [129, 1006],
  2064: [217, 925],
  2065: [205, 915],
  2066: [126, 1003],
  2067: [214, 923],
  2068: [203, 911],
  2069: [123, 929],
  2070: [211, 919],
  2071: [131, 908],
  2072: [219, 926],
  2073: [207, 916],
  2074: [127, 1005],
  2075: [215, 924],
  2076: [205, 912],
  2077: [124, 1001],
  2078: [212, 920],
  2079: [202, 910],
  2080: [122, 928],
  2081: [209, 917],
  2082: [129, 1006],
  2083: [217, 926],
  2084: [206, 914],
  2085: [126, 1003],
  2086: [214, 922],
  2087: [203, 911],
  2088: [124, 929],
  2089: [210, 918],
  2090: [130, 908],
  2091: [218, 927],
  2092: [207, 916],
  2093: [127, 1005],
  2094: [215, 924],
  2095: [205, 913],
  2096: [125, 930],
  2097: [212, 920],
  2098: [201, 909],
  2099: [121, 929],
  2100: [209, 918],
};

function lunarOccasion(year: number, month: number, day: number) {
  const dates = festivals[year];
  if (dates) {
    const [spring, moon] = dates;
    // UTC arithmetic on date components avoids DST and handles Jan/Feb rollover.
    const offset =
      (Date.UTC(year, month - 1, day) -
        Date.UTC(year, Math.floor(spring / 100) - 1, spring % 100)) /
      86400000;
    if (offset >= -1 && offset <= 2) return offset === 0 ? "first" : "spring";
    if (month * 100 + day === moon) return "moon";
    return null;
  }
  // Beyond the checked years, use the device calendar if supported.
  try {
    const calendar = new Intl.DateTimeFormat("en-u-ca-chinese", {
      month: "numeric",
      day: "numeric",
      timeZone: "UTC",
    });
    if (calendar.resolvedOptions().calendar !== "chinese") return null;
    function lunar(d: number) {
      const parts = calendar.formatToParts(Date.UTC(year, month - 1, d));
      return ["month", "day"]
        .map((key) => parts.find((p) => p.type === key)?.value)
        .join("/");
    }
    const today = lunar(day);
    if (today === "8/15") return "moon";
    if (today === "1/1") return "first";
    if (today === "1/2" || today === "1/3" || lunar(day + 1) === "1/1")
      return "spring";
  } catch {
    /* A missing calendar should leave the ordinary homepage usable. */
  }
  return null;
}

export function seasonOn(date: Date) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const key = month * 100 + day;
  if (year < 2026) return null;
  if (key >= 1224) return "holiday";
  if (year === 2026) return null;
  if (key <= 103) return "new-year";
  if (month <= 2 || month === 9 || month === 10) {
    const lunar = lunarOccasion(year, month, day);
    // If Feb 14 is the first day of the lunar year, show hearts on its eve.
    if (key === 213 && lunarOccasion(year, 2, 14) === "first")
      return "valentine";
    if (lunar === "first") return "spring";
    if (key === 214) return "valentine";
    if (lunar) return lunar;
  }
  if (key === 314) return "pi";
  if (key === 422) return "earth";
  if (key >= 515 && key <= 521 && date.getDay() === 4) return "access";
  if (key === 704) return "fourth";
  if (key === 1031) return "halloween";
  // When Thanksgiving coincides with the anniversary, show autumn leaves
  // on the eve and the anniversary greeting on the shared day.
  if (key === 1125 && date.getDay() === 3) return "thanks";
  if (key === 1126) return "anniversary";
  if (key >= 1122 && key <= 1128 && date.getDay() === 4) return "thanks";
  return null;
}

export function anniversaryGreeting(years: number) {
  return years === 1
    ? "One year since our first post!"
    : `${years} years since our first post!`;
}

export function connectGreeting(
  show: (season: ReturnType<typeof seasonOn>, years: number) => void,
) {
  let timer: number | undefined;
  function refresh() {
    window.clearTimeout(timer);
    const now = new Date();
    show(seasonOn(now), now.getFullYear() - 2026);
    const midnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
    );
    timer = window.setTimeout(refresh, midnight.getTime() - now.getTime());
  }

  refresh();
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("pageshow", refresh);
  window.addEventListener("focus", refresh);
}
