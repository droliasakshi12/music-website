import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { Toaster } from "react-hot-toast";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { AuthProvider } from "./context/AuthContext";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <AuthProvider>
        <App />
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            style: {
              background: "#FFFDFC",
              color: "#1B1B1B",
              border: "1px solid #E38B1A",
              borderRadius: "18px",
              padding: "16px",
              fontFamily: "Cormorant Garamond, serif",
              fontSize: "18px",
              maxWidth: "90vw",
            },
          }}
        />
      </AuthProvider>
    </GoogleOAuthProvider>
  </React.StrictMode>
);