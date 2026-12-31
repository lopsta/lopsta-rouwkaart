import { Box } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { icons } from '../icons/iconifyIcons';
import { IconOnlyButton } from './IconOnlyButton';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { createAddress, openDirectory, openFile, selectHasUnsavedChanges } from '../features/addressesSlice';
import { getLopstaApi } from '../services/lopstaApi';

import { useAddressConfirmation } from './useAddressConfirmation';

export function LopstaMenu() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const dirty = useAppSelector(selectHasUnsavedChanges);

  const { confirmLeave, dialog } = useAddressConfirmation(dirty);
  const go = (path: string) => confirmLeave(() => navigate(path));
  const openDir = () => confirmLeave(() => dispatch(openDirectory()));
  const openSingleFile = () => confirmLeave(() => dispatch(openFile()));
  const newAddress = () => confirmLeave(() => {
    navigate('/edit');
    dispatch(createAddress());
  });
  const close = () => confirmLeave(() => getLopstaApi().closeApp());

  return (
    <Box
      sx={{
        width: 64,
        bgcolor: '#bfbfbf',
        display: 'flex',
        justifyContent: 'flex-start',
        alignItems: 'stretch',
        p: '6px 12px 6px 0'
      }}
    >
      {dialog}
      <Box
        sx={{
          width: 52,
          bgcolor: '#ba020e',
          borderRadius: '0 5px 5px 0',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          py: 1,
          gap: 1
        }}
      >
        <IconOnlyButton label="Home" icon={icons.home} active={location.pathname === '/'} onClick={() => go('/')} />
        <IconOnlyButton label="Dashboard" icon={icons.dashboard} active={location.pathname === '/dashboard'} onClick={() => go('/dashboard')} />
        <IconOnlyButton label="Bearbeiten" icon={icons.users} active={location.pathname === '/edit'} onClick={() => go('/edit')} />
        <IconOnlyButton label="Etiketten" icon={icons.labels} active={location.pathname === '/labels'} onClick={() => go('/labels')} />
        <IconOnlyButton label="Ordner oeffnen" icon={icons.folder} onClick={openDir} />
        <IconOnlyButton label="Datei oeffnen" icon={icons.file} onClick={openSingleFile} />
        <IconOnlyButton label="Neue Adresse" icon={icons.plus} onClick={newAddress} />
        <Box sx={{ flex: 1 }} />
        <IconOnlyButton label="Einstellungen" icon={icons.settings} active={location.pathname === '/settings'} onClick={() => go('/settings')} />
        <IconOnlyButton label="App schliessen" icon={icons.power} onClick={close} />
      </Box>
    </Box>
  );
}
