import React from "react";
import Navigation from "./src/navigation/Navigation";
import { AuthProvider } from "./src/context/AuthProvider";

const App = () => {
  return (
    <AuthProvider>
      <Navigation />
    </AuthProvider>
  );
};

export default App;
