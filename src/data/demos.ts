import { clinicDemo } from "./clinic";
import { restaurantDemo } from "./restaurant";
import type { DemoConfig } from "./types";

export const demos: DemoConfig[] = [clinicDemo, restaurantDemo];

export function getDemoById(demoId: string | undefined): DemoConfig | undefined {
  return demos.find((demo) => demo.id === demoId);
}
