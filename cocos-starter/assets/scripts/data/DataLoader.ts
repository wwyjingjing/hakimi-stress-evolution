import { resources, JsonAsset } from 'cc';

export interface WeaponData {
  id: string; name: string; type: 'melee' | 'ranged';
  dmg: number; range: number; cd: number; stressDmg: number; stressMult: number;
}
export interface EnemyData {
  id: string; name: string; hp: number; speed: number; dmg: number; radius: number;
}
export interface StressData {
  max: number; kill: number; hurt: number; surround: number;
  decay: number; modeDecay: number; penalty: number; bonus: number;
  modeAttackSpeed: number; modeMoveSpeed: number;
}
export interface EvolutionData {
  id: string; name: string; skills: { name: string; base: number; stress: number; desc: string }[];
}

/** 从 assets/resources/data/<name>.json 加载（路径不带 .json） */
export function loadJson<T>(name: string): Promise<T> {
  return new Promise((resolve, reject) => {
    resources.load('data/' + name, JsonAsset, (err, asset) => {
      if (err || !asset) { reject(err); return; }
      resolve(asset.json as T);
    });
  });
}
