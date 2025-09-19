// components/icons/Andere.tsx

export default function Andere({
  width = 20,
  height = 20,
  className = "",
}: {
  width?: number;
  height?: number;
  className?: string;
}) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM13 18H11V16H13V18ZM13.07 13.25C12.65 13.66 12.35 14 12.35 15H11V14.5C11 13.67 11.35 13.1 11.88 12.62C12.42 12.13 13 11.75 13 11C13 10.17 12.33 9.5 11.5 9.5C10.67 9.5 10 10.17 10 11H8C8 9.34 9.34 8 11 8C12.66 8 14 9.34 14 11C14 11.88 13.56 12.5 13.07 13.25Z"
        fill="currentColor"
      />
    </svg>
  );
}
