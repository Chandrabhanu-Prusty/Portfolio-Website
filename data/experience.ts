import { experienceSchema } from "@/types/content";
export const experience = experienceSchema.array().parse([
  {
    "id": "gdg-operations",
    "title": "Operations member",
    "evidence": {
      "status": "owner-provided",
      "source": "Phase 00 owner brief"
    },
    "organization": "GDG on Campus",
    "milestone": {
      "precision": "month",
      "value": "2025-08"
    }
  },
  {
    "id": "ltts",
    "title": "Internship",
    "evidence": {
      "status": "needs-verification",
      "source": "Owner brief",
      "note": "Verify dates and role against resume or profile"
    },
    "organization": "L&T Technology Services",
    "milestone": {
      "precision": "month",
      "value": "2025-12"
    },
    "end": {
      "precision": "month",
      "value": "2026-01"
    },
    "public": false
  },
  {
    "id": "isa",
    "title": "Junior Software Developer",
    "evidence": {
      "status": "owner-provided",
      "source": "Phase 00 owner brief"
    },
    "organization": "ISA-VESIT",
    "milestone": {
      "precision": "month",
      "value": "2026-06"
    }
  },
  {
    "id": "gdg-organizer",
    "title": "GDG on Campus Organizer",
    "evidence": {
      "status": "owner-provided",
      "source": "Phase 00 owner brief"
    },
    "organization": "GDG on Campus",
    "milestone": {
      "precision": "month",
      "value": "2026-08"
    },
    "current": true,
    "ship": "sunny"
  }
]);
