import { memo } from 'react';
import { Box, Stack, Typography } from '@mui/material';

type TExpansionTileProps = {
  name: string;
};

export const ExpansionTile = memo(({ name }: TExpansionTileProps) => {
  return (
    <>
      <Box sx={{ width: '100%' }}>
        <Stack
          direction={'row'}
          sx={{
            p: '0px',
            width: '100%',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Stack
            spacing={2}
            direction={'row'}
            sx={{
              alignContent: 'center',
            }}
          >
            <Typography
              variant="body1"
              sx={{
                fontWeight: 'bold',
              }}
            >
              {name}
            </Typography>
          </Stack>
        </Stack>
      </Box>
    </>
  );
});
