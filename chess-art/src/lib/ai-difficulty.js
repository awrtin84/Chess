export const AI_DIFFICULTIES = {
    easy: { id: "easy", label: "Easy", skillLevel: 2, depth: 6 },
    medium: { id: "medium", label: "Medium", skillLevel: 8, depth: 10 },
    hard: { id: "hard", label: "Hard", skillLevel: 14, depth: 14 },
    master: { id: "master", label: "Master", skillLevel: 20, depth: 18 },
};

export function getDifficulty(id) {
    return AI_DIFFICULTIES[id] || AI_DIFFICULTIES.medium;
}
