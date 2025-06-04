export interface OriginalRequest {
  userId: string;
  accountList: string[];
  cqgInstrumentGroups: {
    name: string;
  }[];
}

export interface Product {
  type: string;
  symbol: string;
  exchange?: string;
}

export interface OptionVars {
  spot: number;
  growth: number;
  riskless: number;
  bizT: number;
  calT: number;
  fwd: number;
  p: number;
  settleSpot: number;
  settleFwd: number;
  dspotDund: number;
  dfwdDund: number;
  deltaDivisor: number;
}

export interface RiskScenario {
  percentUnderlyingMove: number;
  volMove: number;
  timeMoveInDays: number;
}

export interface AggregateGreeksValues {
  driver: number;
  move: number;
  fwd: number;
  bizt: number;
  call: number;
  put: number;
  delta: number;
  vega: number;
  gamma: number;
  adjvega: number;
  opts: number;
  adjtheta: number;
  rollrho: number;
  discrho: number;
  voltheta: number;
  slopevega: number;
  curvvega: number;
  puttailvega: number;
  calltailvega: number;
  deltableed: number;
  vanna: number;
  volga: number;
  deltanovr: number;
  gammanovr: number;
  veganovr: number;
  optsnovr: number;
  paritydelta: number;
  timevalue: number;
  expiration: number;
  sourceExpiration: number;
}

export interface AggregateGreeksData {
  product: Product;
  expiration: string;
  optionVars: OptionVars;
  riskScenario: RiskScenario;
  aggregateGreeks: AggregateGreeksValues;
}

export interface StrikeByStrikeDetail {
  strike: number;
  driver: number;
  move: number;
  fwd: number;
  bizt: number;
  call: number;
  put: number;
  cdelta: number;
  pdelta: number;
  cvega: number;
  pvega: number;
  cgamma: number;
  pgamma: number;
  vol: number;
  cadjvega: number;
  padjvega: number;
  copts: number;
  popts: number;
  cadjtheta: number;
  padjtheta: number;
  crollrho: number;
  prollrho: number;
  cdiscrho: number;
  pdiscrho: number;
  cvoltheta: number;
  pvoltheta: number;
  cslopevega: number;
  pslopevega: number;
  ccurvvega: number;
  pcurvvega: number;
  cputtailvega: number;
  pputtailvega: number;
  ccalltailvega: number;
  pcalltailvega: number;
  cdeltableed: number;
  pdeltableed: number;
  cvanna: number;
  pvanna: number;
  cvolga: number;
  pvolga: number;
  cdeltanovr: number;
  pdeltanovr: number;
  gammanovr: number;
  veganovr: number;
  optsnovr: number;
  cparitydelta: number;
  pparitydelta: number;
  ctimevalue: number;
  ptimevalue: number;
  ceeadj: number;
  peeadj: number;
  standardStrike: number;
  dvolDund: number;
  d2volDund2: number;
  expiration: number;
  sourceExpiration: number;
}

export interface AggregateGreeksEntry {
  aggregateGreeks: AggregateGreeksData;
  strikeByStrikeDetails: StrikeByStrikeDetail[];
}

export interface RootObject {
  guid: string;
  originalRequest: OriginalRequest;
  aggregateGreeks: AggregateGreeksEntry[];
}