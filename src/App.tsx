import { Header } from './components/Header';
import { EmiCalculator } from './components/EmiCalculator';

export function App() {
  return (
    <div className="page-shell">
      <main className="page-container">
        <Header />
        <EmiCalculator />
      </main>
    </div>
  );
}

export default App;
