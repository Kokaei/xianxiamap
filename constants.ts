import { MapStyle } from "./types";

export const MAP_STYLES: MapStyle[] = [
  {
    id: "custom",
    name: "自定义 / 无预设",
    description: "不使用预设风格，完全由您的提示词控制生成的地图外观。",
    promptModifier: "",
    previewUrl: "https://via.placeholder.com/150/27272a/d97706?text=Custom",
  },
  {
    id: "mir_classic",
    name: "经典传奇风格",
    description: "经典的暗黑奇幻风格，2.5D 等轴视角，荒凉的废土与石质遗迹。",
    promptModifier: "in the style of Legend of Mir 2, retro isometric RPG, gritty dark fantasy, pixel-art influenced high fidelity, earthy tones, wasteland aesthetic",
    previewUrl: "https://via.placeholder.com/150/3f2c22/fbbf24?text=Mir+Classic",
  },
  {
    id: "xianxia_ethereal",
    name: "飘渺仙侠风格",
    description: "浮空岛屿，神秘云雾，充满灵气的生动场景。",
    promptModifier: "Chinese Xianxia fantasy style, ethereal floating mountains, mystical clouds, vibrant glowing spirit energy, pastel and jade color palette, dreamlike atmosphere",
    previewUrl: "https://via.placeholder.com/150/ecfccb/10b981?text=Xianxia",
  },
  {
    id: "three_kingdoms_war",
    name: "三国古战场",
    description: "写实的战乱地形，泥土道路，木制拒马，古代战争氛围。",
    promptModifier: "Three Kingdoms period historical realism, war-torn battlefield, dirt paths, wooden fortifications, ancient chinese architecture elements, gritty realism",
    previewUrl: "https://via.placeholder.com/150/451a03/a8a29e?text=Three+Kingdoms",
  },
  {
    id: "dungeon_lava",
    name: "地狱熔岩地牢",
    description: "黑暗洞穴，发光的熔岩裂缝，黑曜石质感。",
    promptModifier: "underground lava dungeon, glowing magma cracks, obsidian rock textures, dark atmosphere, dynamic lighting, isometric RPG dungeon tile",
    previewUrl: "https://via.placeholder.com/150/450a0a/ef4444?text=Lava+Dungeon",
  },
  {
    id: "forest_bamboo",
    name: "迷雾竹林",
    description: "茂密的竹林，雾气弥漫的小径，古老的石灯笼。",
    promptModifier: "dense ancient bamboo forest, misty atmosphere, stone lanterns, mossy ground, green and teal color palette, isometric top-down view",
    previewUrl: "https://via.placeholder.com/150/064e3b/34d399?text=Bamboo+Forest",
  },
];

// Map slider values (1-5) to prompt modifiers
export const DETAIL_LEVELS: Record<number, string> = {
  1: "Minimalist style, low poly, simple shapes, flat shading, abstract representation, clean lines",
  2: "Stylized, hand-painted texture style, cartoonish, cell shaded, moderate details, clean look",
  3: "Standard RPG asset quality, balanced details, clear readability, classic game art style",
  4: "High fidelity, detailed textures, realistic lighting, intricate patterns, high resolution",
  5: "Hyper-realistic, 8k resolution, extreme detail, micro-textures, photorealistic, intricate debris and foliage, cinematic lighting"
};

export const DEFAULT_PROMPT = "";