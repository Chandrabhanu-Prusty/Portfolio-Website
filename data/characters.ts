import { characterSchema } from "@/types/content";
export const characters = characterSchema.array().parse([
  {
    "id": "crocodile",
    "name": "Crocodile",
    "environment": "Alabasta",
    "assetStatus": "missing"
  },
  {
    "id": "vegapunk",
    "name": "Vegapunk",
    "environment": "Egghead",
    "assetStatus": "missing"
  },
  {
    "id": "mihawk",
    "name": "Mihawk",
    "environment": "Gothic castle",
    "assetStatus": "missing"
  },
  {
    "id": "kid",
    "name": "Eustass Kid",
    "environment": "Industrial scrapyard",
    "assetStatus": "missing"
  },
  {
    "id": "shanks",
    "name": "Shanks",
    "environment": "Coastal village",
    "assetStatus": "missing"
  },
  {
    "id": "law",
    "name": "Trafalgar Law",
    "environment": "ROOM energy field",
    "assetStatus": "missing"
  },
  {
    "id": "whitebeard",
    "name": "Whitebeard",
    "environment": "Moby Dick",
    "assetStatus": "missing"
  },
  {
    "id": "kizaru",
    "name": "Kizaru",
    "environment": "Futuristic light environment",
    "assetStatus": "missing"
  },
  {
    "id": "roger",
    "name": "Gol D. Roger",
    "environment": "Pirate King’s deck",
    "assetStatus": "missing"
  }
]);
