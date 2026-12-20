import type { ResourceRecord, ResourceNeedRecord } from "../../types/domain";

export interface MatchResult {
  id: string;
  resource: ResourceRecord;
  need: ResourceNeedRecord;
  matchedReasons: string[];
  explanation: string;
  priorityOrder: number;
}

/**
 * Rule-based resource matching engine.
 * Evaluates category compatibility, keyword overlap, quantity compatibility,
 * city/state proximity, and availability without invented percentages.
 */
export function computeResourceMatches(
  resources: ResourceRecord[],
  needs: ResourceNeedRecord[]
): MatchResult[] {
  const openResources = resources.filter((r) => r.status === "available" && r.quantity > 0);
  const openNeeds = needs.filter((n) => n.status === "open" || n.status === "matched");
  const results: MatchResult[] = [];

  for (const need of openNeeds) {
    const needTokens = need.title
      .toLowerCase()
      .split(/\W+/)
      .filter((t) => t.length > 3);

    for (const resource of openResources) {
      if (resource.organisationId === need.organisationId) continue;

      const reasons: string[] = [];
      let priority = 0;

      // 1. Category compatibility (required)
      if (resource.category !== need.category) continue;
      reasons.push("matching category");
      priority += 3;

      // 2. Resource type / title keyword overlap
      const resText = `${resource.title} ${resource.description}`.toLowerCase();
      const keywordHit = needTokens.some((tok) => resText.includes(tok));
      if (keywordHit) {
        reasons.push("matching resource type");
        priority += 2;
      }

      // 3. Quantity compatibility
      if (resource.quantity >= need.quantity) {
        reasons.push("covers full requested quantity");
        priority += 2;
      } else if (resource.quantity >= Math.ceil(need.quantity * 0.5)) {
        reasons.push("covers partial requested quantity");
        priority += 1;
      }

      // 4. Location proximity
      const sameCity = resource.city.toLowerCase() === need.city.toLowerCase();
      const sameState = resource.state.toLowerCase() === need.state.toLowerCase();
      if (sameCity) {
        reasons.push(`same city (${resource.city})`);
        priority += 3;
      } else if (sameState) {
        reasons.push(`same state (${resource.state})`);
        priority += 1;
      }

      if (priority < 4) continue;

      const explanation = `${resource.quantity} available units of ${resource.title} match the requested category${
        resource.quantity >= need.quantity ? " and quantity" : ""
      } for ${need.organisationName}${sameCity ? ` in ${need.city}` : sameState ? ` (${resource.state})` : ""}.`;

      results.push({
        id: `${resource.id}__${need.id}`,
        resource,
        need,
        matchedReasons: reasons,
        explanation,
        priorityOrder: priority,
      });
    }
  }

  return results.sort((a, b) => b.priorityOrder - a.priorityOrder);
}
