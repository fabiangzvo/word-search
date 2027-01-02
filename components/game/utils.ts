import { Action, Actions, GameReducer } from './types'

export function puzzleReducer(state: GameReducer, action: Action): GameReducer {
  switch (action.type) {
    case Actions.ADD_USER:
      return {
        ...state,
        users: [
          ...state.users.filter(
            ({ user }) => user._id !== action.payload.user._id
          ),
          action.payload,
        ],
      }
    case Actions.DELETE_USER:
      return {
        ...state,
        users: state.users.filter(
          ({ user }) => user._id !== action.payload.userId
        ),
      }
    case Actions.ADD_WINNER:
      return { ...state, winner: action.payload }
    case Actions.SET_STARTED_AT:
      return { ...state, startedAt: action.payload }
    case Actions.SET_FINISHED_AT:
      return { ...state, finishedAt: action.payload }
    case Actions.ADD_RESPONSE:
      return {
        ...state,
        responses: [...state.responses, action.payload],
      }
    case Actions.ADD_CELL:
      return {
        ...state,
        foundCells: [...state.foundCells, action.payload],
      }
    case Actions.ADD_WORD:
      return {
        ...state,
        foundWords: [...state.foundWords, action.payload],
      }
    default:
      return state
  }
}

export function getMaxHints(totalQuestions: number): number {
  return Math.max(2, Math.ceil(totalQuestions / 3))
}

/** Alternates visible and hidden letters (e.g. `CUATRO` -> `C _ A _ R _`). */
export function getMaskedAnswer(answer: string): string {
  return answer
    .trim()
    .toUpperCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) =>
      word
        .split('')
        .map((char, index) => (index % 2 === 0 ? char : '_'))
        .join(' ')
    )
    .join('   ')
}
