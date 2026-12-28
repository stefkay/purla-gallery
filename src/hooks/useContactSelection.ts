import { useSyncExternalStore } from 'react';

// Next's router can already be ready on the first browser render, even when
// the statically generated HTML did not have query parameters. React uses the
// server snapshot during both SSR and hydration, then reads the client value.
const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function useContactSelection<T extends { _id: string }>(
  pieces: readonly T[],
  routerReady: boolean,
  queryPiece: string | string[] | undefined
) {
  const hydrated = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  const ready = hydrated && routerReady;
  const selected = ready ? queryPiece : undefined;
  const piece =
    typeof selected === 'string' ? pieces.find((item) => item._id === selected) : undefined;
  return { ready, piece, unknownPiece: selected !== undefined && !piece };
}
