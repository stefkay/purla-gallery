import { useHydrated } from './useHydrated.ts';

export function useContactSelection<T extends { _id: string }>(
  pieces: readonly T[],
  routerReady: boolean,
  queryPiece: string | string[] | undefined
) {
  const hydrated = useHydrated();
  const ready = hydrated && routerReady;
  const selected = ready ? queryPiece : undefined;
  const piece =
    typeof selected === 'string' ? pieces.find((item) => item._id === selected) : undefined;
  return { ready, piece, unknownPiece: selected !== undefined && !piece };
}
