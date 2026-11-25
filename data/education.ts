import { educationSchema } from "@/types/content";
export const education = educationSchema.array().parse([
  {
    "id": "hindu-public",
    "title": "Junior school",
    "evidence": {
      "status": "owner-provided",
      "source": "Phase 00 owner brief"
    },
    "institution": "Hindu Public School, Hyderabad",
    "detail": "Initial three junior years"
  },
  {
    "id": "green-fingers",
    "title": "Classes 1–10",
    "evidence": {
      "status": "owner-provided",
      "source": "Phase 00 owner brief"
    },
    "institution": "Green Fingers Global School, Kharghar",
    "detail": "CBSE Class 10",
    "score": "93.8%"
  },
  {
    "id": "pace",
    "title": "Integrated science, Classes 11–12",
    "evidence": {
      "status": "owner-provided",
      "source": "Phase 00 owner brief"
    },
    "institution": "PACE, Kharghar",
    "detail": "Integrated science studies"
  },
  {
    "id": "radcliffe",
    "title": "Class 12",
    "evidence": {
      "status": "owner-provided",
      "source": "Phase 00 owner brief"
    },
    "institution": "Radcliffe School, Kharghar",
    "detail": "CBSE Class 12 completed",
    "score": "94%"
  },
  {
    "id": "vesit",
    "title": "Computer Engineering",
    "evidence": {
      "status": "owner-provided",
      "source": "Phase 00 owner brief"
    },
    "institution": "VESIT",
    "detail": "Joined 19 September 2024",
    "milestone": {
      "precision": "day",
      "value": "2024-09-19"
    }
  }
]);
