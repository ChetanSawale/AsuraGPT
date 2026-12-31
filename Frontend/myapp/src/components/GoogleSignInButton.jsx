import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

// Sign in with Google via Google Identity Services.
// The official Google button returns an ID token ("credential"), which we send
// to the backend (/api/auth/google) for verification. On success the backend
// sets the same JWT cookie as email/password login and returns the token.
//
// Requires VITE_GOOGLE_CLIENT_ID in the frontend .env (same value as the
// backend's GOOGLE_CLIENT_ID). Without it, this renders nothing so the page
// never shows a broken button.
export default function GoogleSignInButton({ onError }) {
  const navigate = useNavigate();
  const buttonRef = useRef(null);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId || !buttonRef.current) return;

    const handleCredential = async (response) => {
      try {
        const result = await API.post("/api/auth/google", {
          credential: response.credential,
        });
        if (result.data?.token) {
          localStorage.setItem("asura_token", result.data.token);
        }
        navigate("/chat");
      } catch (err) {
        onError?.(
          err.response?.data?.message ||
            "Google sign-in failed. Please try again."
        );
      }
    };

    const renderButton = () => {
      if (!window.google?.accounts?.id || !buttonRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleCredential,
      });
      const width = Math.min(
        400,
        Math.max(200, buttonRef.current.clientWidth || 320)
      );
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: "filled_black",
        size: "large",
        shape: "rectangular",
        text: "signin_with",
        logo_alignment: "left",
        width,
      });
    };

    if (window.google?.accounts?.id) {
      renderButton();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = renderButton;
    script.onerror = () =>
      onError?.("Could not load Google sign-in. Check your connection.");
    document.head.appendChild(script);
  }, [clientId, navigate, onError]);

  if (!clientId) return null;

  return <div ref={buttonRef} className="w-full flex justify-center" />;
}
