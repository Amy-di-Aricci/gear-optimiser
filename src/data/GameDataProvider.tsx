import { PropsWithChildren, useMemo } from 'react';
import { Alert, Box, Button, CircularProgress } from '@mui/material';
import { useCommonData, useMeta } from './dataFiles';
import { buildGameData } from './gameData';
import { GameDataContext } from './GameDataContext';

/**
 * Loads meta.json and the common data file, then renders its children with
 * the game data available through useGameData(). Shows a spinner until then,
 * and an error with a retry button if loading fails without a cached copy.
 */
export const GameDataProvider = ({ children }: PropsWithChildren) => {
  const meta = useMeta();
  const common = useCommonData();

  const gameData = useMemo(
    () => (meta.data && common.data ? buildGameData(common.data, meta.data) : null),
    [meta.data, common.data],
  );

  if (gameData) {
    return <GameDataContext.Provider value={gameData}>{children}</GameDataContext.Provider>;
  }
  if (meta.isError || common.isError) {
    return (
      <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}>
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => (meta.isError ? meta.refetch() : common.refetch())}
            >
              Retry
            </Button>
          }
        >
          Couldn't load the game data. Check your connection and try again.
        </Alert>
      </Box>
    );
  }
  return (
    <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}>
      <CircularProgress aria-label="Loading game data" />
    </Box>
  );
};
