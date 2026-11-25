import { education } from "./education";
import { experience } from "./experience";
import { achievements } from "./achievements";
import { projects } from "./projects";
import { deriveJourney, type JourneyOverride } from "@/lib/journey";
export const journeyOverrides:Record<string,JourneyOverride> = {};
export const journey = deriveJourney([...education,...experience,...achievements,...projects],journeyOverrides);
