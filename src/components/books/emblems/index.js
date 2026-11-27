// src/components/books/emblems/index.js
import BellCurveEmblem from "./BellCurveEmblem";
import CandlesticksEmblem from "./CandlesticksEmblem";
import ScalesOfJusticeEmblem from "./ScalesOfJusticeEmblem";
import NetworkEmblem from "./NetworkEmblem";
import LedgerEmblem from "./LedgerEmblem";
import GearsEmblem from "./GearsEmblem";
import TargetEmblem from "./TargetEmblem";
import GlobeEmblem from "./GlobeEmblem";
import LightbulbEmblem from "./LightbulbEmblem";
import ShieldEmblem from "./ShieldEmblem";
import CompassEmblem from "./CompassEmblem";
import ChessPieceEmblem from "./ChessPieceEmblem";
import PenPageEmblem from "./PenPageEmblem";
import PadlockCircuitEmblem from "./PadlockCircuitEmblem";
import GroupPeopleEmblem from "./GroupPeopleEmblem";
import StackedCoinsEmblem from "./StackedCoinsEmblem";
import PieBarChartEmblem from "./PieBarChartEmblem";
import MagnifierEmblem from "./MagnifierEmblem";
import BrainEmblem from "./BrainEmblem";
import BuildingEmblem from "./BuildingEmblem";
import ShoppingBagEmblem from "./ShoppingBagEmblem";
import SeedlingEmblem from "./SeedlingEmblem";
import AnchorEmblem from "./AnchorEmblem";
import BookEmblem from "./BookEmblem";

export {
  BellCurveEmblem,
  CandlesticksEmblem,
  ScalesOfJusticeEmblem,
  NetworkEmblem,
  LedgerEmblem,
  GearsEmblem,
  TargetEmblem,
  GlobeEmblem,
  LightbulbEmblem,
  ShieldEmblem,
  CompassEmblem,
  ChessPieceEmblem,
  PenPageEmblem,
  PadlockCircuitEmblem,
  GroupPeopleEmblem,
  StackedCoinsEmblem,
  PieBarChartEmblem,
  MagnifierEmblem,
  BrainEmblem,
  BuildingEmblem,
  ShoppingBagEmblem,
  SeedlingEmblem,
  AnchorEmblem,
  BookEmblem,
};

export const EMBLEM_MAP = {
  "bell-curve": BellCurveEmblem,
  candlesticks: CandlesticksEmblem,
  "scales-of-justice": ScalesOfJusticeEmblem,
  network: NetworkEmblem,
  ledger: LedgerEmblem,
  gears: GearsEmblem,
  target: TargetEmblem,
  globe: GlobeEmblem,
  lightbulb: LightbulbEmblem,
  shield: ShieldEmblem,
  compass: CompassEmblem,
  "chess-piece": ChessPieceEmblem,
  "pen-page": PenPageEmblem,
  "padlock-circuit": PadlockCircuitEmblem,
  "group-people": GroupPeopleEmblem,
  "stacked-coins": StackedCoinsEmblem,
  "pie-bar-chart": PieBarChartEmblem,
  magnifier: MagnifierEmblem,
  brain: BrainEmblem,
  building: BuildingEmblem,
  "shopping-bag": ShoppingBagEmblem,
  seedling: SeedlingEmblem,
  anchor: AnchorEmblem,
  book: BookEmblem,
};

export function getEmblemComponent(name) {
  if (!name) return BookEmblem;
  const key = String(name).trim().toLowerCase();
  return EMBLEM_MAP[key] || BookEmblem;
}
