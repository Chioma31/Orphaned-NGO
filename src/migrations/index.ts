import * as migration_20261203_040147_initial from "./20261203_040147_initial";
import * as migration_20261205_201106_media_object_key from "./20261205_201106_media_object_key";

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
];
