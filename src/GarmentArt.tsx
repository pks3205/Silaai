export function GarmentArt({ shape = "skirt" }: { shape?: string }) {
  return (
    <svg viewBox="0 0 200 160" aria-hidden="true">
      <defs>
        <pattern id="pin" width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 0v6" stroke="currentColor" opacity=".08" />
        </pattern>
      </defs>
      {shape === "skirt" ? (
        <>
          <path d="M78 31h44l38 99q-60 24-120 0Z" />
          <path
            d="M78 31v8h44v-8m-40 9-23 91m35-91-7 100m20-100 7 100m2-100 25 92"
            className="detail"
          />
        </>
      ) : shape === "blouse" ? (
        <>
          <path d="m65 35 20-8q15 30 30 0l20 8 26 35-25 17-10-16 2 58H72l2-58-10 16-25-17Z" />
          <path
            d="M85 27q15 52 30 0M86 89l-5 38m33-38 5 38M74 73h52"
            className="detail"
          />
        </>
      ) : (
        <>
          <path
            d={
              shape === "shirt"
                ? "m68 29 20-7 12 15 12-15 20 7 33 57-20 12-19-31 9 73H65l9-73-19 31-20-12Z"
                : "m71 25 15-5q14 26 28 0l15 5 30 47-20 13-15-23 18 80H58l18-80-15 23-20-13Z"
            }
          />
          <path
            d="M100 40v95M78 65l-10 65m54-65 10 65M87 22l13 18 13-18"
            className="detail"
          />
        </>
      )}
      <path d="M36 147h128" className="ground" />
    </svg>
  );
}
