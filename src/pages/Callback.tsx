import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Loading from "../components/Loading/Loading";

const clientId = import.meta.env.VITE_COGNITO_CLIENT_ID;
const redirectUri = import.meta.env.VITE_COGNITO_REDIRECT_URI;
const tokenUrl = `${import.meta.env.VITE_COGNITO_DOMAIN}/oauth2/token`;

console.log(clientId, redirectUri, tokenUrl, "[TOKEN]");

const Callback = () => {
  const navigate = useNavigate();
  const hasRunRef = useRef(false);

  useEffect(() => {
    if (hasRunRef.current) return;
    hasRunRef.current = true;

    const fetchTokens = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get("code");

      if (!code) {
        console.error("Missing code in callback URL");
        return;
      }

      // Clear query params immediately so a refresh doesn't reuse the code.
      window.history.replaceState({}, document.title, window.location.pathname);

      const body = new URLSearchParams({
        grant_type: "authorization_code",
        client_id: clientId,
        code,
        redirect_uri: redirectUri,
      });

      try {
        const response = await fetch(tokenUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: body.toString(),
          redirect: "manual", // prevent automatic redirects from interfering
        });

        if (!response.ok) {
          // If the status indicates redirect or other error, log it.
          const errorText = await response.text();
          console.error("Token request failed:", response.status, errorText);
          return;
        }

        const data = await response.json();
        console.log("data:", data);

        if (data.id_token) {
          localStorage.setItem("id_token", data.id_token);
          localStorage.setItem("access_token", data.access_token);
          localStorage.setItem("refresh_token", data.refresh_token);
          sessionStorage.setItem("tokenExchangeComplete", "true");
          navigate("/home");
        } else {
          console.error("Token exchange failed:", data);
        }
      } catch (err) {
        console.error("Error exchanging token:", err);
      }
    };

    fetchTokens();
  }, [navigate]);

  return <Loading />;
};

export default Callback;
