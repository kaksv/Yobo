import { useState } from 'react';
import { WalletConnect } from './components/WalletConnect';
import { SendRemittance } from './components/SendRemittance';
import { TransactionHistory } from './components/TransactionHistory';
import { Send, History } from 'lucide-react';
import './App.css';

type Tab = 'send' | 'history';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('send');

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1 className="logo">Yobo</h1>
          <p className="subtitle">Send money across borders, instantly</p>
        </div>
        <WalletConnect />
      </header>

      <main className="app-main">
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'send' ? 'active' : ''}`}
            onClick={() => setActiveTab('send')}
          >
            <Send size={18} />
            Send Remittance
          </button>
          <button
            className={`tab ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            <History size={18} />
            Transaction History
          </button>
        </div>

        <div className="tab-content">
          {activeTab === 'send' && <SendRemittance />}
          {activeTab === 'history' && <TransactionHistory />}
        </div>
      </main>

      <footer className="app-footer">
        <p>Powered by VeryChain • Secure & Fast</p>
      </footer>
    </div>
  );
}

export default App;
