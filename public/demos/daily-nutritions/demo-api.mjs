import { charts, periodDetail } from "./shared/charts.mjs";
import { addDays, today } from "./shared/ui.mjs";
import { demoGoal, exampleEstimate, sampleMeals, sampleReports } from "./fixtures.mjs";

const sync = { state: "synced", message: "Fictional journal. Changes stay in this tab." };
const defaults = { model: "gpt-6.2-sol", effort: "low" };
const models = [defaults.model];
const efforts = ["low", "medium", "high"];
const dateOf = (entry) => entry.local.slice(0, 10);
const newest = (a, b) => b.local.localeCompare(a.local);

export function makeDemoJournal(day = today()) {
  let entries = sampleMeals(day);
  const reports = sampleReports(day, entries);
  let revision = 1;
  let goalNote = demoGoal;
  let goals = {};
  let photoSettings = { ...defaults };
  let reportSchedule = { time: "06:00", zone: "UTC", ...defaults };

  return async function api(path, data) {
    const [name, query] = path.split("?", 2);
    const params = new URLSearchParams(query);
    const from = params.get("from");
    const to = params.get("to");
    const metric = params.get("metric") || "kcal";

    switch (name) {
      case "status":
        return { revision, sync };
      case "state": {
        const recent = [...new Map(entries.toSorted(newest).map((entry) => [entry.name, entry])).values()].slice(0, 5);
        const result = {
          revision, sync, goals, goalNote, owner: true, isLocal: true, recent,
          reportSchedule, reportDefaults: defaults, reportModels: models, reportEfforts: efforts,
          hasSummaryArchive: reports.length > 0,
        };
        const selected = params.get("day") || day;
        switch (params.get("view")) {
          case "daily":
            result.entries = entries.filter((entry) => [selected, addDays(selected, -1)].includes(dateOf(entry))).sort(newest);
            break;
          case "trends":
            result.chart = charts(entries, selected, Number(params.get("range") ?? 7), metric);
            break;
          case "summaries":
            result.summaries = reports.map((report) => ({ report, stale: false }));
            break;
          case null:
            result.entries = entries;
            break;
        }
        return structuredClone(result);
      }
      case "log": {
        const q = (params.get("q") ?? "").toLowerCase().trim();
        const before = params.get("before") || "9999-12-31";
        const selected = entries.filter((entry) => {
          const date = dateOf(entry);
          return date >= (from || "0000-01-01") && date <= (to || "9999-12-31") && date < before &&
            [entry.name, entry.notes, entry.local, entry.zone].join(" ").toLowerCase().includes(q);
        });
        const dates = [...new Set(selected.map(dateOf))].sort().reverse();
        const visible = new Set(dates.slice(0, 30));
        return { entries: selected.filter((entry) => visible.has(dateOf(entry))).sort(newest), before: dates[30] ? dates[29] : null };
      }
      case "period":
        return { detail: periodDetail(entries, from, to, metric) };
      case "health-reports": {
        const report = reports.find((item) => item.kind === (params.get("kind") || "daily"));
        const month = report?.from.slice(0, 7);
        return {
          report, month, from: report?.from, canRefresh: false,
          dates: report ? [report.from] : [], months: month ? [month] : [],
          versions: report ? [report.generatedAt] : [],
        };
      }
      case "photo":
        return exampleEstimate(data.get("description") ?? "");
      case "photo-settings":
        if (data) photoSettings = { ...data };
        return { settings: photoSettings, defaults, models, efforts };
      case "entry": {
        const entry = {
          ...data,
          local: data.local.length === 16 ? data.local + ":00" : data.local,
          offset: data.offset || "+00:00",
          version: data.version + 1,
        };
        entries = [...entries.filter(({ id }) => id !== entry.id), entry];
        revision++;
        return entry;
      }
      case "remove":
        entries = entries.filter(({ id }) => id !== data.id);
        revision++;
        return { ok: true };
      case "goal":
        goalNote = data.note;
        revision++;
        return { goalNote };
      case "goals":
        goals = Object.fromEntries(Object.entries({ ...goals, ...data.changes }).filter(([, value]) => value != null));
        revision++;
        return { goals };
      case "report-schedule":
        reportSchedule = { ...data };
        revision++;
        return { reportSchedule };
      default:
        throw Error("This action is unavailable in the browser demo.");
    }
  };
}

export const api = makeDemoJournal();
