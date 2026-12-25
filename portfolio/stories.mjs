import { workStories } from './stories-work.mjs';
import { gameStories } from './stories-games.mjs';

export const stories = { ...workStories, ...gameStories };

// 그림 번호와 주소는 1부터 시작한다. 배열 인덱스만 0부터 센다.
export const scenePath = (id, track, cut) => `scenes/${id}-${track + 1}-${cut + 1}.png`;
