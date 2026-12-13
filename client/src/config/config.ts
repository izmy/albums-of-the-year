import { ChartParameters } from "../models/charts.types";

export const editionYear = 2026;

export const chartTypes = {
  nominationGlobal: `nomination-global-${editionYear}`,
  nominationCzech: `nomination-czech-${editionYear}`,
  global: `global-${editionYear}`,
  czech: `czech-${editionYear}`,
} as const;

export const nominationChartsParameters: ChartParameters[] = [
  { title: "Zahraniční alba", type: chartTypes.nominationGlobal, size: 10 },
  { title: "Česká alba", type: chartTypes.nominationCzech, size: 10 },
];

export const chartsParameters: ChartParameters[] = [
  { title: "Zahraniční alba", type: chartTypes.global, size: 40 },
  { title: "Česká alba", type: chartTypes.czech, size: 20 },
];

export const nominationChartTypes = nominationChartsParameters.map(
  ({ type }) => type
);
export const votingChartTypes = chartsParameters.map(({ type }) => type);
export const activeChartTypes = [...nominationChartTypes, ...votingChartTypes];

export const deadline = {
  nomination: new Date(2020, 0, 13),
  voting: new Date(2020, 0, 15),
};
