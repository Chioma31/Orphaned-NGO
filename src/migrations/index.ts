import * as migration_20261203_040147_initial from "./20261203_040147_initial";
import * as migration_20261205_201106_media_object_key from "./20261205_201106_media_object_key";
import * as migration_20261210_120000_donation_kind from "./20261210_120000_donation_kind";
import * as migration_20261210_130000_fundraisers from "./20261210_130000_fundraisers";
import * as migration_20261216_113613_usd_charged_in_ngn from "./20261216_113613_usd_charged_in_ngn";

export const migrations = [
  {
    up: migration_20261203_040147_initial.up,
    down: migration_20261203_040147_initial.down,
    name: "20261203_040147_initial",
  },
  {
    up: migration_20261205_201106_media_object_key.up,
    down: migration_20261205_201106_media_object_key.down,
    name: "20261205_201106_media_object_key",
  },
  {
    up: migration_20261210_120000_donation_kind.up,
    down: migration_20261210_120000_donation_kind.down,
    name: "20261210_120000_donation_kind",
  },
  {
    up: migration_20261210_130000_fundraisers.up,
    down: migration_20261210_130000_fundraisers.down,
    name: "20261210_130000_fundraisers",
  },
  {
    up: migration_20261216_113613_usd_charged_in_ngn.up,
    down: migration_20261216_113613_usd_charged_in_ngn.down,
    name: "20261216_113613_usd_charged_in_ngn",
  },
];
