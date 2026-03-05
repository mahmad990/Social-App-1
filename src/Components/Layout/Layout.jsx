import { Outlet } from "react-router-dom";
import Navbar from "../Navbar/Navbar";
import Suggestions from "../Suggestions/Suggestions";

export default function Layout() {
  return (
    <div>
      <Navbar />
      <div
        className="layout-grid"
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          padding: "20px 16px",
          display: "grid",
          gridTemplateColumns: "1fr 300px",
          gap: 20,
          alignItems: "start",
        }}
      >
        <main>
          <Outlet />
        </main>
        <aside
          className="layout-sidebar"
          style={{ position: "sticky", top: 76 }}
        >
          <Suggestions />
        </aside>
      </div>
    </div>
  );
}
