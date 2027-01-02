'use client'

import type { Cell } from '@/types/boardGrid'

import {
  JSX,
  useState,
  useCallback,
  useReducer,
  useEffect,
  useMemo,
  useRef,
} from 'react'
import Confetti from 'react-confetti'
import { useSession } from 'next-auth/react'
import { toast } from 'react-toastify'
import { useRouter } from 'next/navigation'
import { Button } from '@heroui/button'
import { Lightbulb } from 'lucide-react'
import { twMerge } from 'tailwind-merge'

import { useSocket } from '@hooks/useSocket'
import {
  WORD_COLORS,
  getWordColor,
} from '@components/wordSearchBoard/constants'
import { type GameMode } from '@/types/game'
import { IUserActive } from '@/types/user'

import WaitingRoom from './components/waitingRoom'
import BoardGrid from './components/board'
import PlayerList from './components/playerList'
import { GameProps, Actions } from './types'
import { getMaskedAnswer, getMaxHints, puzzleReducer } from './utils'

const HINT_MESSAGE = 'Arrastra, o toca la primera y la última letra.'
const SOLO_AUTO_HINT_DELAY_MS = 60_000

function normalizeAnswer(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '')
    .toLowerCase()
}

function getColorIndexFromId(userId: string): number {
  let hash = 0

  for (let i = 0; i < userId.length; i += 1) {
    hash = (hash * 31 + userId.charCodeAt(i)) | 0
  }

  return Math.abs(hash) % WORD_COLORS.length
}

export default function Game(props: GameProps): JSX.Element {
  const {
    puzzle,
    finishedAt,
    responses,
    startedAt,
    users,
    winner,
    gameId,
    owner,
    mode = 'word',
    hints = [],
  } = props

  const [showConfetti, setShowConfetti] = useState<boolean>(false)
  const [gameMode, setGameMode] = useState<GameMode>(mode)
  const [isUpdatingMode, setIsUpdatingMode] = useState<boolean>(false)
  const [isRequestingHint, setIsRequestingHint] = useState<boolean>(false)
  const [revealedHints, setRevealedHints] = useState<Record<string, string>>({})
  const [autoRevealedIds, setAutoRevealedIds] = useState<string[]>([])
  const [statusMessage, setStatusMessage] = useState<string>(HINT_MESSAGE)
  const [state, dispatch] = useReducer(puzzleReducer, {
    finishedAt,
    responses,
    startedAt,
    users,
    winner,
    foundCells: responses?.map((response) => response.coords) || [],
    foundWords:
      responses?.map(
        (response) =>
          puzzle.questions.find(
            (questionItem) => questionItem._id === response.question
          )?.answer ?? ''
      ) || [],
  })

  const { data } = useSession()
  const { socket } = useSocket()
  const router = useRouter()
  const currentUserId = data?.user?.id

  const usersRef = useRef(state.users)
  usersRef.current = state.users

  const questionsRef = useRef(puzzle.questions)
  questionsRef.current = puzzle.questions

  useEffect(() => {
    if (!socket || !currentUserId || !gameId) return

    const joinRoom = () => {
      socket.emit('add-player', JSON.stringify({ gameId, user: currentUserId }))
    }

    const handleUserJoined = (userInfo: IUserActive) => {
      dispatch({ type: Actions.ADD_USER, payload: userInfo })

      if (userInfo.user._id !== currentUserId) {
        toast.success(`${userInfo.user.name} se ha unido a la partida`)
      }
    }

    const handleUserLeft = ({ user }: IUserActive) => {
      dispatch({
        type: Actions.DELETE_USER,
        payload: { userId: user?._id },
      })

      toast.warn(`${user?.name} ha salido de la partida`)
    }

    const handleFoundWord = (info: {
      gameId: string
      user: string
      question: string
      coords: Cell
    }) => {
      if (info.user === currentUserId) return

      const question = questionsRef.current.find(
        (questionItem) => questionItem?._id === info.question
      )

      dispatch({ type: Actions.ADD_WORD, payload: question?.answer ?? '' })
      dispatch({ type: Actions.ADD_CELL, payload: info.coords })
      dispatch({
        type: Actions.ADD_RESPONSE,
        payload: {
          user: info.user,
          question: info.question,
          coords: info.coords,
        },
      })

      const userDetail = usersRef.current.find(
        (userItem) => userItem.user?._id === info.user
      )

      toast.success(
        `${userDetail?.user.name ?? 'Alguien'} ha encontrado la palabra ${question?.answer ?? ''}`
      )
    }

    const handleStartGame = async (date: Date) => {
      if (currentUserId !== owner) {
        try {
          const response = await fetch(`/api/game/${gameId}`, {
            cache: 'no-store',
          })

          if (response.ok) {
            const data: { mode?: GameMode } = await response.json()

            if (data.mode) setGameMode(data.mode)
          }
        } catch (error) {
          console.error(error)
        }
      }

      dispatch({ type: Actions.SET_STARTED_AT, payload: date })
    }

    const handleGameOver = () => router.push(`/game/${gameId}/results`)

    if (socket.connected) joinRoom()

    socket.on('connect', joinRoom)
    socket.on('user-joined', handleUserJoined)
    socket.on('user-left', handleUserLeft)
    socket.on('found-word', handleFoundWord)
    socket.on('start-game', handleStartGame)
    socket.on('game-over', handleGameOver)

    const handleBeforeUnload = () => {
      socket.emit(
        'disconnect-player',
        JSON.stringify({ gameId, user: currentUserId })
      )
    }

    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      socket.off('connect', joinRoom)
      socket.off('user-joined', handleUserJoined)
      socket.off('user-left', handleUserLeft)
      socket.off('found-word', handleFoundWord)
      socket.off('start-game', handleStartGame)
      socket.off('game-over', handleGameOver)
    }
  }, [socket, gameId, currentUserId, owner, router])

  const handleModeChange = useCallback(
    async (nextMode: GameMode) => {
      if (nextMode === gameMode) return

      const previousMode = gameMode

      setGameMode(nextMode)
      setIsUpdatingMode(true)
      try {
        const response = await fetch(`/api/game/${gameId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: nextMode }),
        })

        if (!response.ok) {
          const data = await response.json().catch(() => null)

          throw new Error(data?.error ?? 'No se pudo cambiar el modo')
        }
      } catch (error) {
        setGameMode(previousMode)
        toast.error(
          error instanceof Error
            ? error.message
            : 'No se pudo cambiar el modo de juego'
        )
      } finally {
        setIsUpdatingMode(false)
      }
    },
    [gameId, gameMode]
  )

  const { colorIndexByUser, wordCounts, boardColorIndices } = useMemo(() => {
    const colorMap = new Map<string, number>()

    state.users.forEach(({ user, color }) => {
      if (!colorMap.has(user._id)) {
        const numericColor = Number(color)
        const colorIndex = Number.isFinite(numericColor)
          ? Math.abs(numericColor) % WORD_COLORS.length
          : getColorIndexFromId(user._id)

        colorMap.set(user._id, colorIndex)
      }
    })

    const counts = new Map<string, number>()

    state.responses.forEach((response) => {
      if (!colorMap.has(response.user)) {
        colorMap.set(response.user, getColorIndexFromId(response.user))
      }
      counts.set(response.user, (counts.get(response.user) ?? 0) + 1)
    })

    const colorIndices = state.responses.map(
      (response) =>
        colorMap.get(response.user) ?? getColorIndexFromId(response.user)
    )

    return {
      colorIndexByUser: colorMap,
      wordCounts: counts,
      boardColorIndices: colorIndices,
    }
  }, [state.users, state.responses])

  const currentQuestion = useMemo(
    () =>
      puzzle.questions.find(
        (question) => !state.foundWords.includes(question.answer)
      ) ?? null,
    [puzzle.questions, state.foundWords]
  )

  const checkWord = useCallback(
    (cells: Cell): boolean => {
      const selectedWord = normalizeAnswer(
        cells.map(([row, col]) => puzzle.matrix[row][col]).join('')
      )
      const reversedWord = selectedWord.split('').reverse().join('')

      for (const question of puzzle.questions) {
        const { answer, _id: questionId } = question
        const answerNormalized = normalizeAnswer(answer)

        if (
          selectedWord === answerNormalized ||
          reversedWord === answerNormalized
        ) {
          if (!state.foundWords.includes(answer)) {
            const userId = currentUserId ?? ''

            dispatch({ type: Actions.ADD_WORD, payload: answer })
            dispatch({ type: Actions.ADD_CELL, payload: cells })
            dispatch({
              type: Actions.ADD_RESPONSE,
              payload: { user: userId, question: questionId, coords: cells },
            })

            socket?.emit(
              'found-word',
              JSON.stringify({
                gameId,
                question: questionId,
                coords: cells,
                user: userId,
              })
            )

            setStatusMessage(
              state.foundWords.length + 1 < puzzle.questions.length
                ? `¡Bien! Encontraste «${answer}».`
                : 'Partida terminada.'
            )
            setShowConfetti(true)
            setTimeout(() => {
              setShowConfetti(false)
            }, 3000)
          }

          return true
        }
      }

      setStatusMessage('Esa no es. Inténtalo de nuevo.')

      return false
    },
    [
      puzzle.questions,
      puzzle.matrix,
      state.foundWords,
      currentUserId,
      socket,
      gameId,
    ]
  )

  const foundCount = state.foundWords.length
  const totalQuestions = puzzle.questions.length
  const myFoundCount = currentUserId ? (wordCounts.get(currentUserId) ?? 0) : 0
  const isClueMode = gameMode === 'clue'
  const maxHints = getMaxHints(totalQuestions)
  const hintsUsedCount = Object.keys(revealedHints).length
  const hintsLeft = Math.max(0, maxHints - hintsUsedCount)
  const currentQuestionId = currentQuestion?._id ?? ''
  const currentMaskedHint = currentQuestionId
    ? (revealedHints[currentQuestionId] ??
      (autoRevealedIds.includes(currentQuestionId)
        ? getMaskedAnswer(currentQuestion?.answer ?? '')
        : null))
    : null

  // Hydrate this player's previously used hints from MongoDB so reloads keep state.
  useEffect(() => {
    if (!currentUserId || hints.length === 0) return

    const hydrated: Record<string, string> = {}

    hints.forEach((hint) => {
      if (String(hint.user) !== currentUserId) return

      const questionId = String(hint.question)
      const question = puzzle.questions.find(
        (item) => String(item._id) === questionId
      )

      if (question) {
        hydrated[questionId] = getMaskedAnswer(question.answer)
      }
    })

    if (Object.keys(hydrated).length > 0) {
      setRevealedHints((prev) => ({ ...hydrated, ...prev }))
    }
  }, [currentUserId, hints, puzzle.questions])

  // Solo fallback: auto-reveal masked hint after 60s without consuming a hint.
  useEffect(() => {
    if (
      !isClueMode ||
      !state.startedAt ||
      state.users.length !== 1 ||
      !currentQuestionId ||
      currentMaskedHint
    ) {
      return
    }

    const timer = setTimeout(() => {
      setAutoRevealedIds((prev) =>
        prev.includes(currentQuestionId) ? prev : [...prev, currentQuestionId]
      )
    }, SOLO_AUTO_HINT_DELAY_MS)

    return () => clearTimeout(timer)
  }, [
    isClueMode,
    state.startedAt,
    state.users.length,
    currentQuestionId,
    currentMaskedHint,
  ])

  const handleUseHint = useCallback(async () => {
    if (!isClueMode || !currentQuestionId || hintsLeft <= 0 || isRequestingHint)
      return

    setIsRequestingHint(true)
    try {
      const response = await fetch(`/api/game/${gameId}/hint`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId: currentQuestionId }),
      })
      const payload = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(payload?.error ?? 'No se pudo obtener la pista')
      }

      if (payload?.maskedAnswer) {
        setRevealedHints((prev) => ({
          ...prev,
          [currentQuestionId]: payload.maskedAnswer,
        }))
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'No se pudo obtener la pista'
      )
    } finally {
      setIsRequestingHint(false)
    }
  }, [isClueMode, currentQuestionId, hintsLeft, isRequestingHint, gameId])

  return (
    <div className="w-full text-center">
      <div
        aria-atomic="true"
        aria-live="polite"
        className="mx-auto flex min-h-[88px] max-w-[640px] items-center justify-center"
      >
        {currentQuestion ? (
          <strong
            className={twMerge(
              'font-extrabold text-foreground',
              isClueMode
                ? 'text-balance text-[clamp(1.4375rem,4.6vw,1.875rem)] leading-[1.2] tracking-[-0.025em]'
                : 'break-words text-[clamp(2.375rem,9vw,3.75rem)] leading-[1.05] tracking-[-0.045em]'
            )}
          >
            {isClueMode ? currentQuestion.label : currentQuestion.answer}
          </strong>
        ) : (
          <strong className="text-[clamp(2.375rem,9vw,3.75rem)] font-extrabold leading-[1.05] tracking-[-0.045em] text-foreground">
            ¡Partida terminada!
          </strong>
        )}
      </div>

      <div className="mb-6 mt-1 flex flex-wrap justify-center gap-2">
        {currentQuestion ? (
          isClueMode &&
          (currentMaskedHint ? (
            <span
              aria-label={`Pista: ${currentMaskedHint}`}
              className="inline-flex h-10 items-center rounded-medium bg-primary-100 px-4 font-mono text-lg font-extrabold tracking-[0.18em] text-primary-700 dark:bg-primary/20 dark:text-primary-300"
            >
              {currentMaskedHint}
            </span>
          ) : (
            hintsLeft > 0 && (
              <Button
                className="bg-primary-100 font-bold text-primary-700 hover:bg-primary-200 dark:bg-primary/20 dark:text-primary-300"
                isLoading={isRequestingHint}
                radius="md"
                startContent={
                  !isRequestingHint ? (
                    <Lightbulb aria-hidden="true" size={18} />
                  ) : undefined
                }
                variant="flat"
                onPress={handleUseHint}
              >
                Pista ({hintsLeft})
              </Button>
            )
          ))
        ) : (
          <Button
            className="bg-primary-100 font-bold text-primary-700 hover:bg-primary-200 dark:bg-primary/20 dark:text-primary-300"
            radius="md"
            variant="flat"
            onPress={() => router.push('/explore')}
          >
            Explorar otras sopas
          </Button>
        )}
      </div>

      <div
        aria-hidden="true"
        className="mx-auto mb-2 flex max-w-[600px] gap-[5px]"
      >
        {puzzle.questions.map((_, index) => {
          const response = state.responses[index]
          const colorIndex = response
            ? (colorIndexByUser.get(response.user) ?? index)
            : null
          const isCurrent = index === foundCount

          return (
            <i
              key={index}
              className={twMerge(
                'h-2 flex-1 rounded-[4px]',
                colorIndex !== null
                  ? getWordColor(colorIndex).bg
                  : isCurrent
                    ? 'bg-primary'
                    : 'bg-divider'
              )}
            />
          )
        })}
      </div>

      <p className="mb-5 text-sm text-default-600">
        {currentQuestion
          ? `Palabra ${foundCount + 1} de ${totalQuestions}`
          : `Encontraste ${myFoundCount} de ${totalQuestions} palabras`}
      </p>

      <div className="flex flex-col items-center gap-8">
        <div className="w-full max-w-[620px]">
          <BoardGrid
            checkWord={currentQuestion ? checkWord : undefined}
            colorIndices={boardColorIndices}
            foundCells={state.foundCells}
            grid={puzzle.matrix}
          />
          <p
            aria-atomic="true"
            aria-live="polite"
            className="mt-3 min-h-[22px] text-default-600"
          >
            {statusMessage}
          </p>
        </div>

        <PlayerList
          colorIndexByUser={colorIndexByUser}
          currentUserId={currentUserId}
          users={state.users}
          wordCounts={wordCounts}
        />
      </div>

      {showConfetti && <Confetti numberOfPieces={200} recycle={false} />}
      <WaitingRoom
        colorIndexByUser={colorIndexByUser}
        currentUserId={currentUserId}
        gameId={gameId}
        isOpen={!state.startedAt}
        isUpdatingMode={isUpdatingMode}
        mode={gameMode}
        puzzleTitle={puzzle.title}
        showStartButton={currentUserId === owner}
        users={state.users}
        onModeChange={handleModeChange}
        onStartGame={() =>
          socket?.emit('start-game', JSON.stringify({ gameId }))
        }
      />
    </div>
  )
}
