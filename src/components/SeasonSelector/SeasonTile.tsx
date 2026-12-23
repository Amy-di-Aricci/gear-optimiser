import { memo } from 'react';
import type { TApiSeason } from '../../api/types';
import { Box, ButtonBase, Typography } from '@mui/material';
import { theme } from '../../theme';
import { instanceImageUrl } from '../../utils/images';

type TSeasonTileProps = {
  season: TApiSeason;
  onClick: (seasonCode: string) => void;
};

export const SeasonTile = memo(({ season, onClick }: TSeasonTileProps) => {
  return (
    <>
      <ButtonBase
        sx={{
          width: '100%',
          alignContent: 'flex-start',
          border: `solid ${theme.palette.grey[800]}20`,
          borderWidth: '0px 0px 1px 0px',
        }}
        onClick={() => onClick(season.code)}
      >
        <Box
          sx={{
            alignContent: 'center',
            position: 'relative',
            width: '100%',
            minWidth: 0,
            height: '100%',
            p: '12px 24px',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `url(${instanceImageUrl(season.imageKey)})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              background: 'var(--tile-gradient-50)',
            }}
          />
          <Typography
            sx={{
              position: 'relative',
              zIndex: 1,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
            variant="subtitle2"
          >
            {season.tierName}
          </Typography>
        </Box>
      </ButtonBase>
    </>
  );
});
