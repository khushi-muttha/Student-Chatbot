import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Box, Typography, Tooltip } from '@mui/material';

function TopicNode({ data }) {
  const isRoot = data.nodeType === 'root';
  const isDetail = data.nodeType === 'detail';

  return (
    <Tooltip
      title={
        data.description || data.pageReference ? (
          <Box>
            {data.description && <Typography variant="body2">{data.description}</Typography>}
            {data.pageReference && (
              <Typography variant="caption">Page {data.pageReference}</Typography>
            )}
          </Box>
        ) : ''
      }
      arrow
      placement="top"
    >
      <Box
        sx={{
          px: 2,
          py: 1,
          borderRadius: 2,
          bgcolor: `${data.color}22`,
          border: `2px solid ${data.color}`,
          textAlign: 'center',
          minWidth: isRoot ? 180 : isDetail ? 120 : 150,
          cursor: 'pointer',
          transition: 'all 0.2s',
          '&:hover': {
            bgcolor: `${data.color}44`,
            transform: 'scale(1.05)',
          },
        }}
      >
        <Handle type="target" position={Position.Top} style={{ background: data.color }} />
        <Typography
          variant={isRoot ? 'subtitle1' : isDetail ? 'caption' : 'body2'}
          fontWeight={isRoot ? 700 : 500}
          sx={{ color: '#E8E8F0' }}
        >
          {data.label}
        </Typography>
        {data.pageReference && (
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.6rem' }}>
            p.{data.pageReference}
          </Typography>
        )}
        <Handle type="source" position={Position.Bottom} style={{ background: data.color }} />
      </Box>
    </Tooltip>
  );
}

export default memo(TopicNode);
