import type { SchemaTypeDefinition } from "sanity";
import { aboutPageType } from "./aboutPage";
import { gearItemType } from "./gearItem";
import { homePageType } from "./homePage";
import { photoSessionType } from "./photoSession";
import { videoProjectType } from "./videoProject";

export const schemaTypes: SchemaTypeDefinition[] = [
  photoSessionType,
  videoProjectType,
  aboutPageType,
  homePageType,
  gearItemType,
];
