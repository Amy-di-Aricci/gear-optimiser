import { memo } from 'react';
import { TWowItem } from '../../types/items';
import { Box, Stack, Typography } from '@mui/material';
import { AVATAR_SIZE, ITEM_CELL_GAP } from './config';
import { getSlotDisplay, getSecondaryStatsDisplay } from './utils';
import { useGameData } from '../../data/GameDataContext';
import { itemIconUrl } from '../../utils/images';

type TItemCellProps = {
  wowItem: TWowItem;
};

export const ItemCell = memo(({ wowItem }: TItemCellProps) => {
  const { getLootSourceName } = useGameData();
  return (
    <Stack
      sx={[
        {
          gap: 1,
        },
        (theme) => ({
          textDecoration: 'none',
          color: theme.palette.text.primary,
          borderRadius: 1,
          p: 1,
          alignItems: 'start',
          backgroundColor: theme.palette.background.paper,
        }),
      ]}
    >
      <Stack direction="row" sx={() => ({ gap: ITEM_CELL_GAP, width: '100%' })}>
        <Box
          component="a"
          target="_blank"
          rel="noreferrer"
          href={`https://www.wowhead.com/item=${wowItem.itemId}`}
          data-wh-rename-link="false"
          data-wh-iconize-link="false"
          data-wh-color-link="false"
        >
          <Box
            component="img"
            sx={(theme) => ({
              width: AVATAR_SIZE,
              height: AVATAR_SIZE,
              borderRadius: 2,
              border: `1px solid ${theme.palette.primary.main}`,
            })}
            src={itemIconUrl(wowItem.imgId)}
            alt=""
          />
        </Box>
        <Stack
          sx={{
            width: `calc(100% - ${AVATAR_SIZE + 8 * ITEM_CELL_GAP}px)`,
          }}
        >
          <Stack
            direction="row"
            sx={{
              gap: 2,
              width: '100%',
              justifyContent: 'space-between',
            }}
          >
            <Box
              component="a"
              target="_blank"
              rel="noreferrer"
              href={`https://www.wowhead.com/item=${wowItem.itemId}`}
              data-wh-rename-link="false"
              data-wh-iconize-link="false"
              data-wh-color-link="true"
              data-wowhead="bonus=642"
            >
              <Typography
                variant="body2"
                noWrap
                sx={{
                  textAlign: 'start',
                  flex: 1,
                  textDecoration: 'none',
                }}
              >
                {wowItem.name}
              </Typography>
            </Box>
            <Typography
              noWrap
              variant="button"
              sx={{
                textAlign: 'end',
              }}
            >
              {getSecondaryStatsDisplay(wowItem.secondaryStats)}
            </Typography>
          </Stack>

          <Stack
            direction="row"
            sx={{
              justifyContent: 'space-between',
            }}
          >
            <Typography variant="body2">{getSlotDisplay(wowItem)}</Typography>
          </Stack>
        </Stack>
      </Stack>
      <Typography variant="body2">Source: {getLootSourceName(wowItem.lootSource)}</Typography>
    </Stack>
  );
});
