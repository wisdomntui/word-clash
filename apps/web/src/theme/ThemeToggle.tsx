import {SegmentedControl} from '../components/SegmentedControl.tsx';
import type {Theme} from './theme.ts';
import {useTheme} from './useTheme.ts';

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