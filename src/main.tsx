import React from "react";
import { createRoot } from "react-dom/client";
import { BlouseApp } from "./blouse/BlouseApp";
import { SimpleStudio } from "./studio/SimpleStudio";
const catalog = new URLSearchParams(location.search).get("view") === "designs";
createRoot(document.getElementById("root")!).render(
  catalog ? (
    <>
      <a className="sCatalogReturn" href="?">
        ← आसान टेम्पलेट पर वापस
      </a>
      <BlouseApp />
    </>
  ) : (
    <SimpleStudio />
  ),
);
