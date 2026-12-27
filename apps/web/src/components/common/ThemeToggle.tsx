import type {Theme} from '../../config/theme.ts';
import {useTheme} from '../../hooks/useTheme.ts';
import {SegmentedControl} from './SegmentedControl.tsx';

const options: {value: Theme; label: string}[] = [
  {value: 'light', label: 'Light'},
  {value: 'dark', label: 'Dark'},
];

export function ThemeToggle() {
  const {theme, setTheme} = useTheme();

  return (
    <SegmentedControl
      ariaLabel="Appearance"
      options={options}
      value={theme}
      onChange={setTheme}
    />
  );
}