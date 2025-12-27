import { useEffect } from "react";
import { BrowserRouter as Router, useNavigate } from "react-router-dom";
import AppRouter from "./router/AppRouter.jsx";
import { App as CapApp } from "@capacitor/app";

function AppContent() {
  const navigate = useNavigate();

  useEffect(() => {
    const backListener = CapApp.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack) {
        window.history.back();
      } else {
        CapApp.exitApp();
      }
    });

    return () => {
      backListener.then(l => l.remove());
    };
  }, []);

  return <AppRouter />;
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;



// import React from 'react';
// import { BrowserRouter } from 'react-router-dom'; // Import BrowserRouter
// import AppRouter from './router/AppRouter'; // Assuming AppRouter manages your routes

// const App = () => {
//   return (
//     <BrowserRouter> {/* Wrap your app with BrowserRouter */}
//       <AppRouter />
//     </BrowserRouter>
//   );
// };

// export default App;
