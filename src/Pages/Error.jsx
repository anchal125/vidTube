import { Link, useLocation } from "react-router-dom";

const error = {
  color: "red",
  cursor: "pointer",
};

export const Error = () => {
  const unavailable = useLocation().pathname === "/error";
  return (
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%,-50%)",
      }}
    >
      <div>
        <h1>{unavailable ? "Videos temporarily unavailable" : "Error 404"}</h1>
        <p>
          {unavailable
            ? "VidTube could not load videos. Please try again later."
            : "This page does not exist."}
        </p>
        <Link to="/" style={error}>
          Go Back
        </Link>
      </div>
    </div>
  );
};
