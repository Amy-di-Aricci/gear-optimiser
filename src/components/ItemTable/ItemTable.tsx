import { Alert, CircularProgress, Stack } from '@mui/material';
import { memo } from 'react';
import { ItemCell } from './ItemCell';
import { useOptimiserFilters } from '../../contexts/OptimiserFiltersContext';

export const ItemTable = memo(() => {
  const { filteredItems, isLoadingItems, isItemsError } = useOptimiserFilters();

  if (isLoadingItems) {
    return <CircularProgress sx={{ alignSelf: 'center' }} aria-label="Loading items" />;
  }
  if (isItemsError) {
    return <Alert severity="error">Couldn't load this season's items. Try again later.</Alert>;
  }

  return (
    <Stack
      sx={{
        maxHeight: '70vh',
        height: '100%',
        width: '100%',
        gap: 1,
        overflowY: 'scroll',
        overflowX: 'hidden',
      }}
    >
      {filteredItems.map((wowItem) => {
        return <ItemCell key={wowItem.itemId} wowItem={wowItem} />;
      })}
    </Stack>
  );
});
