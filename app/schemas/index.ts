import type { Slug } from "../content";
import { fixesSketch } from "./fixes";
import { pulseFlow, pulseSchema } from "./pulse";
import { salesFlow } from "./sales";
import { sixDaysFlow } from "./sixdays";
import { syncflowFlow, syncflowSchema } from "./syncflow";
import type { Drawing } from "./types";

/**
 * Each Work page's drawings: a schema (tables) where the project has one, and a flow (or sketch).
 * Kept out of content.ts so they load with the project page, not with the first screen.
 */
export const drawings: Record<Slug, { schema?: Drawing; flow: Drawing }> = {
  syncflow: { schema: syncflowSchema, flow: syncflowFlow },
  "pulse-studio": { schema: pulseSchema, flow: pulseFlow },
  "six-days": { flow: sixDaysFlow },
  "sales-report": { flow: salesFlow },
  fixes: { flow: fixesSketch },
};
