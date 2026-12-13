import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { useTheme } from '../hooks/use-theme';

export function SiteLayout() {
  const { theme, toggleTheme } = useTheme();
  return <div className="site-shell"><Header theme={theme} onToggleTheme={toggleTheme} /><Outlet /><Footer /></div>;
}
