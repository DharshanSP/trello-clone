export const queryKeys = {
  boards: ['boards'] as const,
  boardDataAll: ['board-data'] as const,
  boardData: (boardId: string) => ['board-data', boardId] as const,
}
