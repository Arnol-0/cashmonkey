import React from 'react';
import { AuthProvider } from './contexts/AuthContext';
import StudentCoinSystem from './components/StudentCoinSystem.jsx';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <div className="App">
        <StudentCoinSystem />
      </div>
    </AuthProvider>
  );
}

export default App;
