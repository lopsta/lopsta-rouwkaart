import { Icon } from '@iconify/react';
import type { IconifyIcon } from '@iconify/react';
import { IconButton, Tooltip } from '@mui/material';

type Props = {
  label: string;
  icon: IconifyIcon;
  onClick?: () => void;
  active?: boolean;
  disabled?: boolean;
};

export function IconOnlyButton({ label, icon, onClick, active = false, disabled = false }: Props) {
  return (
    <Tooltip title={label} placement="right">
      <span>
        <IconButton
          aria-label={label}
          onClick={onClick}
          disabled={disabled}
          sx={{
            width: 42,
            height: 42,
            color: '#ffffff',
            borderRadius: 1,
            bgcolor: active ? 'rgba(255,255,255,0.18)' : 'transparent',
            '&:hover': { bgcolor: 'rgba(255,255,255,0.22)' },
            '&.Mui-disabled': { color: 'rgba(255,255,255,0.45)' }
          }}
        >
          <Icon icon={icon} width={28} height={28} />
        </IconButton>
      </span>
    </Tooltip>
  );
}
