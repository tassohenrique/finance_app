export interface AvatarPreset {
  id: string;
  emoji: string;
  bg: string;
}

export const AVATAR_PRESETS: AvatarPreset[] = [
  { id: "fox", emoji: "🦊", bg: "#FBE0C4" },
  { id: "cat", emoji: "🐱", bg: "#E3E1FB" },
  { id: "panda", emoji: "🐼", bg: "#E6E6E6" },
  { id: "owl", emoji: "🦉", bg: "#EAD9C2" },
  { id: "rocket", emoji: "🚀", bg: "#D3E7FB" },
  { id: "cactus", emoji: "🌵", bg: "#D8F0DC" },
  { id: "avocado", emoji: "🥑", bg: "#E0F0CB" },
  { id: "ghost", emoji: "👻", bg: "#EDEDED" },
  { id: "alien", emoji: "👽", bg: "#D6F5DE" },
  { id: "robot", emoji: "🤖", bg: "#D9E6F7" },
  { id: "koala", emoji: "🐨", bg: "#E2E2E2" },
  { id: "unicorn", emoji: "🦄", bg: "#FBE1EF" },
];
