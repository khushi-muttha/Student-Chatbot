import { Autocomplete, TextField, Chip } from '@mui/material';
import useDocumentStore from '../../store/documentStore';

export default function DocumentSelector({
  selectedIds = [],
  onChange,
  multiple = true,
  label = 'Filter by documents',
}) {
  const { documents } = useDocumentStore();
  const readyDocs = documents.filter((d) => d.status === 'ready');

  const selectedDocs = readyDocs.filter((d) => selectedIds.includes(d.id));

  return (
    <Autocomplete
      multiple={multiple}
      options={readyDocs}
      value={multiple ? selectedDocs : selectedDocs[0] || null}
      getOptionLabel={(option) => option.filename}
      isOptionEqualToValue={(option, value) => option.id === value.id}
      onChange={(_, newValue) => {
        if (multiple) {
          onChange(newValue.map((d) => d.id));
        } else {
          onChange(newValue ? [newValue.id] : []);
        }
      }}
      renderInput={(params) => (
        <TextField {...params} label={label} variant="outlined" size="small" />
      )}
      renderTags={(value, getTagProps) =>
        value.map((option, index) => (
          <Chip
            {...getTagProps({ index })}
            key={option.id}
            label={option.filename}
            size="small"
            sx={{ maxWidth: 150 }}
          />
        ))
      }
      sx={{
        '& .MuiOutlinedInput-root': {
          '& fieldset': { borderColor: 'rgba(108, 99, 255, 0.2)' },
        },
      }}
    />
  );
}
