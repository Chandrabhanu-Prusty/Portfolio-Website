import { achievementSchema } from "@/types/content";
export const achievements = achievementSchema.array().parse([
  {
    "id": "sih-2025",
    "title": "SIH 2025",
    "evidence": {
      "status": "owner-provided",
      "source": "Phase 00 owner brief"
    },
    "milestone": {
      "precision": "month",
      "value": "2025-08"
    },
    "result": "Internal finalist"
  },
  {
    "id": "hackquinox",
    "title": "HackQuinox 2.0",
    "evidence": {
      "status": "owner-provided",
      "source": "Phase 02 owner confirmation"
    },
    "projectId": "trustdocs",
    "milestone": {
      "precision": "month",
      "value": "2026-02"
    },
    "public": true,
    "result": "Participation"
  },
  {
    "id": "invictus",
    "title": "Invictus",
    "evidence": {
      "status": "owner-provided",
      "source": "Phase 00 owner brief"
    },
    "milestone": {
      "precision": "day",
      "value": "2026-02-14"
    },
    "end": {
      "precision": "day",
      "value": "2026-02-15"
    }
  },
  {
    "id": "syrus",
    "title": "Syrus Hackathon (approximately March 2026)",
    "evidence": {
      "status": "owner-provided",
      "source": "Phase 02 owner confirmation"
    },
    "public": true,
    "result": "Participation",
    "milestone": {
      "precision": "month",
      "value": "2026-03"
    }
  },
  {
    "id": "odoo-online",
    "title": "Odoo Hackathon — online stage",
    "evidence": {
      "status": "owner-provided",
      "source": "Phase 00 owner brief"
    },
    "milestone": {
      "precision": "month",
      "value": "2026-07"
    }
  },
  {
    "id": "odoo-finale",
    "title": "Odoo Hackathon — offline finale, Gandhinagar",
    "evidence": {
      "status": "owner-provided",
      "source": "Phase 00 owner brief"
    },
    "milestone": {
      "precision": "day",
      "value": "2026-09-05"
    },
    "end": {
      "precision": "day",
      "value": "2026-09-06"
    },
    "result": "Finalist qualification"
  },
  {
    "id": "sih-2026",
    "title": "SIH 2026 — internal round",
    "evidence": {
      "status": "owner-provided",
      "source": "Phase 00 owner brief"
    },
    "milestone": {
      "precision": "month",
      "value": "2026-09"
    }
  },
  {
    "id": "tcs",
    "title": "TCS Hackathon",
    "evidence": {
      "status": "owner-provided",
      "source": "Phase 00 owner brief"
    },
    "milestone": {
      "precision": "month",
      "value": "2026-10"
    }
  }
]);
