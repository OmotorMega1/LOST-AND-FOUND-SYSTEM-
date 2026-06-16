export const Logo = ({ light = false, className = "" }) => {
  const text = light ? "#FAF7F2" : "#1A1A2E";
  return (
    <div className={`flex items-center gap-2 ${className}`} data-testid="brand-logo">
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M16 1.5L19.6 12.4L31 12.4L21.7 19L25.3 30L16 23.4L6.7 30L10.3 19L1 12.4L12.4 12.4L16 1.5Z"
          fill="#C8852A"
        />
      </svg>
      <span
        className="font-display text-xl font-bold tracking-tight"
        style={{ color: text }}
      >
        StellarStyle<span style={{ color: "#C8852A" }}> AI</span>
      </span>
    </div>
  );
};
